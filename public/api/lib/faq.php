<?php
/**
 * Built-in answers for the website assistant — no external service needed.
 * Used when no AI provider is configured, when the free tier's daily limit is
 * reached, or when the provider is down, so visitors always get a useful reply.
 * The answers and their keywords (English and Roman Urdu) come from the portal.
 */
declare(strict_types=1);

/**
 * The assistant's company details, knowledge and answers: api/lib/assistant.json, written
 * by the website build from the portal (Website → Pages → Chat assistant knowledge;
 * company details from Company settings). Read once per request.
 */
function ea_assistant(): array
{
    static $data = null;
    if ($data === null) {
        $json = json_decode((string) @file_get_contents(__DIR__ . '/assistant.json'), true);
        $data = (is_array($json) ? $json : []) + [
            'company' => '', 'email' => '', 'phone' => '', 'whatsapp' => '',
            'knowledge' => '', 'answers' => [], 'fallback' => '',
        ];
    }
    return $data;
}

/** Built-in answers: keywords (lower case) and the reply, edited in the portal. */
function ea_faq_intents(): array
{
    $intents = [];
    foreach ((array) ea_assistant()['answers'] as $answer) {
        if (!is_array($answer) || trim((string) ($answer['reply'] ?? '')) === '') {
            continue;
        }
        $keys = array_values(array_filter(array_map(fn ($k) => trim((string) $k), (array) ($answer['keys'] ?? [])), 'strlen'));
        if ($keys) {
            $intents[] = ['keys' => $keys, 'reply' => (string) $answer['reply'], 'lead' => !empty($answer['lead'])];
        }
    }
    return $intents;
}

/** @return array{0: string, 1: bool} [reply, askLead] */
function ea_faq_reply(string $question): array
{
    $q = mb_strtolower($question);
    $best = null;
    $bestScore = 0;
    foreach (ea_faq_intents() as $intent) {
        $score = 0;
        foreach ($intent['keys'] as $k) {
            // Whole-word match so "hi" doesn't match "this".
            if (preg_match('/(?<![a-z0-9])' . preg_quote(trim($k), '/') . '(?![a-z0-9])/u', $q)) {
                $score += mb_strlen($k) > 4 ? 2 : 1;
            }
        }
        if ($score > $bestScore) {
            $bestScore = $score;
            $best = $intent;
        }
    }
    if ($best === null) {
        $a = ea_assistant();
        $fallback = trim((string) $a['fallback']);
        if ($fallback === '') {
            $fallback = 'Thanks for your question. I’ll make sure the right person answers it — please share your name and email or phone below'
                . ($a['phone'] !== '' ? ', or WhatsApp us at **' . $a['phone'] . '**.' : '.');
        }
        return [$fallback, true];
    }
    return [$best['reply'], (bool) $best['lead']];
}
