<?php
/**
 * Excel Anbieter — shared helpers for the website API (PHP 8.0+).
 * No framework, no Composer: runs on Hostinger shared hosting as-is.
 */
declare(strict_types=1);

const EA_API_ROOT = __DIR__ . '/..';
const EA_STORAGE = EA_API_ROOT . '/storage';

/** Load config.php (copy config.sample.php → config.php and fill it in). */
function ea_config(): array
{
    static $cfg = null;
    if ($cfg === null) {
        $file = EA_API_ROOT . '/config.php';
        if (!is_file($file)) {
            ea_json(['ok' => false, 'error' => 'not_configured'], 503);
        }
        $cfg = require $file;
    }
    return $cfg;
}

/** Send a JSON response and stop. */
function ea_json(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ea_require_post(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        ea_json(['ok' => false, 'error' => 'method_not_allowed'], 405);
    }
}

/** Reject cross-site POSTs. Browsers send Origin on POST; allow only our own domains. */
function ea_same_origin(array $cfg): void
{
    $origin = rtrim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
    if ($origin === '') {
        return;
    }
    $allowed = array_map(fn($o) => rtrim((string) $o, '/'), $cfg['allowed_origins'] ?? []);
    if (!in_array($origin, $allowed, true)) {
        ea_json(['ok' => false, 'error' => 'forbidden_origin'], 403);
    }
}

/** Decode a JSON request body (max ~200 KB). */
function ea_input(): array
{
    $raw = file_get_contents('php://input', false, null, 0, 200000);
    $data = json_decode($raw ?: '', true);
    return is_array($data) ? $data : [];
}

/** Visitor IP. Hostinger's CDN forwards the original IP in X-Forwarded-For. */
function ea_client_ip(): string
{
    $xff = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    if ($xff !== '') {
        $first = trim(explode(',', $xff)[0]);
        if (filter_var($first, FILTER_VALIDATE_IP)) {
            return $first;
        }
    }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

function ea_storage_dir(string $sub): string
{
    $dir = EA_STORAGE . '/' . $sub;
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    return $dir;
}

/** Simple sliding-window rate limit per IP, stored in files. */
function ea_rate_limit(string $bucket, int $max, int $windowSeconds): void
{
    $file = ea_storage_dir('ratelimit') . '/' . hash('sha256', $bucket . '|' . ea_client_ip()) . '.json';
    $fp = @fopen($file, 'c+');
    if (!$fp) {
        return;
    }
    flock($fp, LOCK_EX);
    $now = time();
    $hits = json_decode((string) stream_get_contents($fp), true);
    $hits = is_array($hits) ? array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - $windowSeconds)) : [];
    $limited = count($hits) >= $max;
    if (!$limited) {
        $hits[] = $now;
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($hits));
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    if ($limited) {
        ea_json(['ok' => false, 'error' => 'rate_limited'], 429);
    }
}

function ea_log(string $channel, string $message): void
{
    $line = sprintf("[%s] %s: %s\n", gmdate('c'), $channel, str_replace(["\r", "\n"], ' ', $message));
    @file_put_contents(ea_storage_dir('logs') . '/app-' . gmdate('Y-m') . '.log', $line, FILE_APPEND | LOCK_EX);
}

/** POST with cURL. Returns ['status' => int, 'body' => string, 'error' => string]. */
function ea_http_post(string $url, array $headers, string $body, int $timeout = 30): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $body,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CONNECTTIMEOUT => 10,
    ]);
    $response = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    return ['status' => $status, 'body' => $response === false ? '' : (string) $response, 'error' => $error];
}

/** Trimmed, tag-free, length-limited string from an input array. */
function ea_str(array $in, string $key, int $max = 200): string
{
    $value = $in[$key] ?? '';
    if (!is_scalar($value)) {
        return '';
    }
    return trim(mb_substr(strip_tags((string) $value), 0, $max));
}

function ea_h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
