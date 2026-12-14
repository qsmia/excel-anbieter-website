<?php
/**
 * POST /api/contact.php — website contact/quote form and AI-assistant leads.
 * Emails the lead to sales@excelanbieter.com (via Microsoft 365), keeps a
 * JSON copy in storage/leads so nothing is lost if email delivery fails, and
 * (when config.php has a 'portal' section) saves it as a lead in the portal.
 */
declare(strict_types=1);

require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/mailer.php';

ea_require_post();
$cfg = ea_config();
ea_same_origin($cfg);
ea_rate_limit('contact', 6, 600);

$in = ea_input();

// Spam traps: hidden "website" field and a minimum fill time. Pretend success.
if (ea_str($in, 'website') !== '') {
    ea_json(['ok' => true]);
}
$startedAt = (int) ($in['startedAt'] ?? 0);
if ($startedAt > 0 && (int) round(microtime(true) * 1000) - $startedAt < 2500) {
    ea_json(['ok' => true]);
}

$source = ($in['source'] ?? '') === 'chat' ? 'chat' : 'contact-form';
$first = ea_str($in, 'firstName', 80);
$last = ea_str($in, 'lastName', 80);
$name = ea_str($in, 'name', 160) ?: trim($first . ' ' . $last);
$email = (string) (filter_var(ea_str($in, 'email', 200), FILTER_VALIDATE_EMAIL) ?: '');
$phone = (string) preg_replace('/[^0-9+()\-\s]/', '', ea_str($in, 'phone', 40));
$company = ea_str($in, 'company', 160);
$interest = ea_str($in, 'interest', 120);
$size = ea_str($in, 'size', 40);
$timeline = ea_str($in, 'timeline', 60);
$message = ea_str($in, 'message', 5000);
$page = ea_str($in, 'page', 300);

if ($source === 'contact-form') {
    if ($name === '' || $email === '' || $interest === '' || $message === '' || empty($in['consent'])) {
        ea_json(['ok' => false, 'error' => 'invalid'], 422);
    }
} elseif ($name === '' || ($email === '' && $phone === '')) {
    ea_json(['ok' => false, 'error' => 'invalid'], 422);
}

// Chat transcript (assistant leads only).
$transcript = '';
if ($source === 'chat' && is_array($in['transcript'] ?? null)) {
    foreach (array_slice($in['transcript'], -30) as $m) {
        if (!is_array($m)) {
            continue;
        }
        $who = ($m['role'] ?? '') === 'assistant' ? 'Assistant' : 'Visitor';
        $transcript .= $who . ': ' . trim(mb_substr(strip_tags((string) ($m['content'] ?? '')), 0, 2000)) . "\n\n";
    }
}

$lead = [
    'received' => gmdate('c'),
    'source' => $source,
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'company' => $company,
    'interest' => $interest,
    'size' => $size,
    'timeline' => $timeline,
    'message' => $message,
    'page' => $page,
    'transcript' => $transcript,
    'ip_hash' => hash('sha256', ea_client_ip() . ($cfg['hash_salt'] ?? '')),
];

// Always keep a copy.
@file_put_contents(
    ea_storage_dir('leads') . '/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.json',
    json_encode($lead, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE),
    LOCK_EX
);

// Into the portal as a lead with a follow-up (Sales → Leads). Never blocks the email.
$portal = $cfg['portal'] ?? [];
if (!empty($portal['leads_url']) && !empty($portal['token'])) {
    $res = ea_http_post(
        (string) $portal['leads_url'],
        ['Content-Type: application/json', 'Accept: application/json', 'Authorization: Bearer ' . $portal['token']],
        (string) json_encode([
            'source' => $source === 'chat' ? 'chat' : 'website',
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'company' => $company,
            'interest' => $interest,
            'size' => $size,
            'timeline' => $timeline,
            'message' => $message,
            'page' => $page,
            'transcript' => mb_substr($transcript, 0, 30000),
        ], JSON_UNESCAPED_UNICODE),
        8
    );
    if ($res['status'] < 200 || $res['status'] >= 300) {
        ea_log('contact', 'Portal lead not saved (HTTP ' . $res['status'] . ($res['error'] !== '' ? ', ' . $res['error'] : '') . '): ' . $name);
    }
}

$subject = $source === 'chat'
    ? 'New AI assistant lead — ' . $name
    : 'New website enquiry — ' . ($interest ?: 'General') . ' — ' . $name;

$html = ea_email_html(
    $source === 'chat' ? 'New lead from the AI assistant' : 'New website enquiry',
    [
        'Name' => $name,
        'Email' => $email,
        'Phone / WhatsApp' => $phone,
        'Company' => $company,
        'Interested in' => $interest,
        'Users / devices' => $size,
        'Timeline' => $timeline,
        'Message' => $message,
        'Chat transcript' => $transcript,
        'Page' => $page,
        'Received' => gmdate('j M Y, H:i') . ' UTC',
    ],
    'Reply to this email to answer the customer directly.'
);

$to = (array) ($cfg['mail']['to'] ?? ['sales@excelanbieter.com']);
$sent = ea_send_mail($cfg, $to, $subject, $html, $email !== '' ? ['address' => $email, 'name' => $name] : null);

// Courtesy auto-reply to the visitor.
if ($sent && $email !== '' && !empty($cfg['mail']['auto_reply']) && !empty($cfg['graph']['client_secret'])) {
    $reply = ea_email_html(
        'We received your message',
        [
            'Hello' => $name,
            'Thank you' => "Thank you for contacting Excel Anbieter. Our team has received your request and will get back to you within 24 hours.",
            'Your message' => $message !== '' ? $message : 'Request sent from our website assistant.',
        ],
        'Excel Anbieter (Pvt.) Ltd · ' . ea_h((string) ($cfg['mail']['signature'] ?? 'sales@excelanbieter.com'))
    );
    ea_send_mail($cfg, [$email], 'We received your message — Excel Anbieter', $reply);
}

if (!$sent) {
    ea_log('contact', 'Lead saved but email not sent: ' . $name . ' <' . $email . '>');
}

ea_json(['ok' => $sent], $sent ? 200 : 502);
