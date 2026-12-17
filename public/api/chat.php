<?php
/**
 * POST /api/chat.php — website AI assistant.
 * Body: { "messages": [{ "role": "user"|"assistant", "content": "..." }], "page": "/..." }
 * Returns: { "ok": true, "reply": "...", "askLead": bool }
 *
 * Provider is set in config.php:
 *  - "anthropic": Claude Messages API (raw HTTPS — no Composer needed on shared hosting)
 *  - "openai_compatible": any OpenAI-style /chat/completions endpoint (e.g. a free-tier provider)
 */
declare(strict_types=1);

require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/faq.php';

ea_require_post();
$cfg = ea_config();
ea_same_origin($cfg);
ea_rate_limit('chat', 40, 600);

$ai = $cfg['ai'] ?? [];
$in = ea_input();
$messages = [];
foreach (array_slice((array) ($in['messages'] ?? []), -16) as $m) {
    if (!is_array($m)) {
        continue;
    }
    $content = trim(mb_substr((string) ($m['content'] ?? ''), 0, 2000));
    if ($content === '') {
        continue;
    }
    $messages[] = ['role' => ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user', 'content' => $content];
}
while ($messages && $messages[0]['role'] !== 'user') {
    array_shift($messages);
}
if (!$messages || end($messages)['role'] !== 'user') {
    ea_json(['ok' => false, 'error' => 'invalid'], 422);
}

$reply = null;
$source = 'faq';
if (!empty($ai['api_key'])) {
    $system = ea_system_prompt();
    $provider = (string) ($ai['provider'] ?? 'openai_compatible');
    $reply = $provider === 'anthropic'
        ? ea_chat_anthropic($ai, $system, $messages)
        : ea_chat_openai_compatible($ai, $system, $messages);
    $source = 'ai';
}

$askLead = false;
if ($reply === null) {
    // No AI configured, daily free limit reached, or provider down: answer from built-in FAQ.
    [$reply, $askLead] = ea_faq_reply(end($messages)['content']);
    $source = 'faq';
} elseif (str_contains($reply, '<<LEAD>>')) {
    $askLead = true;
    $reply = trim(str_replace('<<LEAD>>', '', $reply));
}

// Keep a daily log of conversations for quality review (see privacy policy).
if (!empty($cfg['ai']['log_conversations'])) {
    @file_put_contents(
        ea_storage_dir('chats') . '/' . gmdate('Y-m-d') . '.jsonl',
        json_encode([
            't' => gmdate('c'),
            'ip' => hash('sha256', ea_client_ip() . ($cfg['hash_salt'] ?? '')),
            'page' => ea_str($in, 'page', 200),
            'q' => end($messages)['content'],
            'a' => $reply,
            'src' => $source,
        ], JSON_UNESCAPED_UNICODE) . "\n",
        FILE_APPEND | LOCK_EX
    );
}

ea_json(['ok' => true, 'reply' => $reply, 'askLead' => $askLead]);

// ---------------------------------------------------------------------------

function ea_system_prompt(): string
{
    $assistant = ea_assistant();
    $kb = (string) $assistant['knowledge'];
    $company = (string) $assistant['company'] !== '' ? (string) $assistant['company'] : 'this company';
    return <<<PROMPT
You are the website assistant for {$company}. What the company offers, and everything you may say about it, is in the company information below.

Your job is to welcome visitors, understand what they need, answer their questions using the company information below, and help them reach the sales team.

How to respond:
- Reply in the visitor's language: English, Urdu, or Roman Urdu — match how they write.
- Be warm, professional and concise: usually 2–5 short sentences, or a short bullet list when comparing options. No long essays.
- Ask one clarifying question at a time when you need details (for example number of users, current setup, timeline).
- Only state facts, prices and policies that appear in the company information below. Prices there are starting prices or list prices; say that final pricing is confirmed in a quote.
- If you don't know something (a specific price, stock availability, a delivery date, a policy detail that isn't below), say the sales team will confirm it, and offer to take their details. Never invent prices, discounts, stock, deadlines or contract terms, and never promise anything on the company's behalf.
- Never ask for passwords, payment card numbers or bank details. If a visitor shares them, tell them not to and continue.
- Stay on topic: the company's products, services, licensing, renewals and support. Politely decline unrelated requests.
- Link to relevant pages using the paths listed below, in Markdown form like [Microsoft 365](/solutions/microsoft-365/).
- For urgent support issues, give the phone number and WhatsApp.

Lead capture:
- When the visitor wants a quote, a callback, a demo, pricing for their specific needs, or to talk to a person — or once they have described a concrete requirement — invite them to share their name and email or phone so the sales team can follow up, and end your reply with the exact marker <<LEAD>> on its own line. The website shows a short contact form when it sees this marker. Use the marker at most once per conversation unless the visitor asks again.

Company information:
{$kb}
PROMPT;
}

/** Claude Messages API (https://api.anthropic.com/v1/messages). */
function ea_chat_anthropic(array $ai, string $system, array $messages): ?string
{
    $model = (string) ($ai['model'] ?? 'claude-opus-5-5');
    $body = [
        'model' => $model,
        'max_tokens' => (int) ($ai['max_tokens'] ?? 2048),
        // The long, stable system prompt is cached so repeat requests cost less.
        'system' => [['type' => 'text', 'text' => $system, 'cache_control' => ['type' => 'ephemeral']]],
        'messages' => $messages,
        'output_config' => ['effort' => (string) ($ai['effort'] ?? 'low')],
    ];
    $headers = [
        'Content-Type: application/json',
        'x-api-key: ' . $ai['api_key'],
        'anthropic-version: 2023-06-01',
    ];
    // Server-side refusal fallback: re-runs a declined request on a recommended model.
    // Not available for Haiku models.
    if (!str_contains($model, 'haiku')) {
        $body['fallbacks'] = 'default';
        $headers[] = 'anthropic-beta: server-side-fallback-2026-07-01';
    }

    $res = ea_http_post('https://api.anthropic.com/v1/messages', $headers, (string) json_encode($body, JSON_UNESCAPED_UNICODE), 60);
    if ($res['status'] !== 200) {
        ea_log('chat', 'Anthropic HTTP ' . $res['status'] . ' ' . mb_substr($res['body'], 0, 500) . ' ' . $res['error']);
        return null;
    }
    $json = json_decode($res['body'], true);
    if (!is_array($json)) {
        return null;
    }
    if (($json['stop_reason'] ?? '') === 'refusal') {
        $email = (string) ea_assistant()['email'];
        return "I’m not able to help with that here. For anything about our products, licences or support, I’m happy to help"
            . ($email !== '' ? " — or you can reach our team at {$email}." : '.');
    }
    $text = '';
    foreach ((array) ($json['content'] ?? []) as $block) {
        if (is_array($block) && ($block['type'] ?? '') === 'text') {
            $text .= (string) $block['text'];
        }
    }
    $text = trim($text);
    return $text !== '' ? $text : null;
}

/** Any OpenAI-style chat completions endpoint (used for free-tier providers). */
function ea_chat_openai_compatible(array $ai, string $system, array $messages): ?string
{
    $body = [
        'model' => (string) ($ai['model'] ?? ''),
        'messages' => array_merge([['role' => 'system', 'content' => $system]], $messages),
        'max_tokens' => (int) ($ai['max_tokens'] ?? 1024),
        'temperature' => 0.3,
    ];
    $res = ea_http_post(
        rtrim((string) ($ai['base_url'] ?? ''), '/') . '/chat/completions',
        ['Content-Type: application/json', 'Authorization: Bearer ' . $ai['api_key']],
        (string) json_encode($body, JSON_UNESCAPED_UNICODE),
        60
    );
    if ($res['status'] !== 200) {
        ea_log('chat', 'Provider HTTP ' . $res['status'] . ' ' . mb_substr($res['body'], 0, 500) . ' ' . $res['error']);
        return null;
    }
    $json = json_decode($res['body'], true);
    $text = is_array($json) ? trim((string) ($json['choices'][0]['message']['content'] ?? '')) : '';
    return $text !== '' ? $text : null;
}
