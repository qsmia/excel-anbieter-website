<?php
/**
 * Sends email through Microsoft 365 using the Microsoft Graph API
 * (app registration with the Mail.Send application permission).
 *
 * Why Graph and not PHP mail(): excelanbieter.com mail is hosted on
 * Microsoft 365 with "v=spf1 include:spf.protection.outlook.com -all",
 * so mail sent directly from Hostinger would fail SPF and be rejected
 * or land in spam. Graph sends from a real Microsoft 365 mailbox.
 */
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

function ea_graph_token(array $cfg): ?string
{
    $cacheFile = ea_storage_dir('cache') . '/graph-token.json';
    if (is_file($cacheFile)) {
        $cached = json_decode((string) file_get_contents($cacheFile), true);
        if (is_array($cached) && ($cached['expires'] ?? 0) > time() + 120) {
            return (string) $cached['token'];
        }
    }

    $g = $cfg['graph'] ?? [];
    if (empty($g['tenant_id']) || empty($g['client_id']) || empty($g['client_secret'])) {
        ea_log('mail', 'Graph credentials missing in config.php');
        return null;
    }

    $res = ea_http_post(
        'https://login.microsoftonline.com/' . rawurlencode((string) $g['tenant_id']) . '/oauth2/v2.0/token',
        ['Content-Type: application/x-www-form-urlencoded'],
        http_build_query([
            'client_id' => $g['client_id'],
            'client_secret' => $g['client_secret'],
            'scope' => 'https://graph.microsoft.com/.default',
            'grant_type' => 'client_credentials',
        ])
    );
    if ($res['status'] !== 200) {
        ea_log('mail', 'Token request failed: HTTP ' . $res['status'] . ' ' . mb_substr($res['body'], 0, 300) . ' ' . $res['error']);
        return null;
    }
    $json = json_decode($res['body'], true);
    $token = is_array($json) ? ($json['access_token'] ?? null) : null;
    if (!$token) {
        return null;
    }
    @file_put_contents($cacheFile, json_encode(['token' => $token, 'expires' => time() + (int) ($json['expires_in'] ?? 3000)]), LOCK_EX);
    return (string) $token;
}

/**
 * @param string[]   $to       Recipient addresses
 * @param array|null $replyTo  ['address' => ..., 'name' => ...]
 */
/**
 * Fallback until the Microsoft 365 app registration is set up: the hosting
 * server's own mail. It may land in Junk (SPF), so add the sender to Safe Senders.
 */
function ea_send_mail_fallback(array $to, string $subject, string $html, ?array $replyTo = null): bool
{
    if (!function_exists('mail')) {
        return false;
    }
    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'X-Mailer: ExcelAnbieter-Website',
    ];
    if ($replyTo && !empty($replyTo['address']) && filter_var($replyTo['address'], FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $replyTo['address'];
    }
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $ok = @mail(implode(',', $to), $encodedSubject, $html, implode("\r\n", $headers));
    if (!$ok) {
        ea_log('mail', 'Fallback mail() failed');
    }
    return $ok;
}

function ea_send_mail(array $cfg, array $to, string $subject, string $html, ?array $replyTo = null): bool
{
    $graphReady = !empty($cfg['graph']['tenant_id']) && !empty($cfg['graph']['client_id']) && !empty($cfg['graph']['client_secret']);
    $token = $graphReady ? ea_graph_token($cfg) : null;
    if (!$token) {
        return ea_send_mail_fallback($to, $subject, $html, $replyTo);
    }

    $message = [
        'subject' => $subject,
        'body' => ['contentType' => 'HTML', 'content' => $html],
        'toRecipients' => array_map(fn($a) => ['emailAddress' => ['address' => $a]], array_values($to)),
    ];
    if ($replyTo && !empty($replyTo['address'])) {
        $message['replyTo'] = [['emailAddress' => array_filter(['address' => $replyTo['address'], 'name' => $replyTo['name'] ?? null])]];
    }

    $sender = (string) ($cfg['graph']['sender'] ?? '');
    $res = ea_http_post(
        'https://graph.microsoft.com/v1.0/users/' . rawurlencode($sender) . '/sendMail',
        ['Authorization: Bearer ' . $token, 'Content-Type: application/json'],
        (string) json_encode(['message' => $message, 'saveToSentItems' => true], JSON_UNESCAPED_UNICODE)
    );
    if ($res['status'] !== 202) {
        ea_log('mail', 'sendMail failed: HTTP ' . $res['status'] . ' ' . mb_substr($res['body'], 0, 300) . ' ' . $res['error']);
        return ea_send_mail_fallback($to, $subject, $html, $replyTo);
    }
    return true;
}

/** A clean, table-based HTML email that renders in Outlook. */
function ea_email_html(string $heading, array $rows, string $footer = ''): string
{
    $trs = '';
    foreach ($rows as $label => $value) {
        if ($value === '' || $value === null) {
            continue;
        }
        $trs .= '<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#5d6372;width:170px;vertical-align:top;font:14px Segoe UI,Arial,sans-serif">'
            . ea_h((string) $label) . '</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#0b0d12;font:14px Segoe UI,Arial,sans-serif">'
            . nl2br(ea_h((string) $value)) . '</td></tr>';
    }
    return '<div style="background:#f4f2ee;padding:24px"><table role="presentation" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden">'
        . '<tr><td style="background:#0b0d12;padding:18px 20px;color:#fff;font:600 16px Segoe UI,Arial,sans-serif">Excel Anbieter <span style="color:#ec4e36">●</span> ' . ea_h($heading) . '</td></tr>'
        . '<tr><td style="padding:8px"><table role="presentation" cellpadding="0" cellspacing="0" width="100%">' . $trs . '</table></td></tr>'
        . ($footer !== '' ? '<tr><td style="padding:14px 20px;color:#878d9b;font:12px Segoe UI,Arial,sans-serif">' . $footer . '</td></tr>' : '')
        . '</table></div>';
}
