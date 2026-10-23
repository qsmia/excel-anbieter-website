<?php
/**
 * GET /api/pricing.php — Microsoft price list for the /pricing/ page.
 * Served from api/storage/pricing.json, refreshed from Microsoft Partner Center
 * once the cached copy is older than `refresh_hours` (see lib/partner-center.php).
 * If Partner Center is not connected or fails, the last good copy is served;
 * with no copy at all the page shows "request current prices".
 *
 * Item shape: { name, category, term: "annual"|"monthly", billing, price, currency }
 */
declare(strict_types=1);

require __DIR__ . '/lib/partner-center.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    ea_json(['ok' => false, 'error' => 'method_not_allowed'], 405);
}

$file = EA_STORAGE . '/pricing.json';
$cfgFile = EA_API_ROOT . '/config.php';

// Refresh from Partner Center when stale (one request at a time).
if (is_file($cfgFile)) {
    $cfg = require $cfgFile;
    $pc = ea_pc_cfg($cfg);
    $maxAge = max(1, (int) $pc['refresh_hours']) * 3600;
    $stale = !is_file($file) || (time() - (int) filemtime($file)) > $maxAge;
    if ($stale && is_file(ea_pc_token_file())) {
        $lock = @fopen(ea_storage_dir('cache') . '/pricing.lock', 'c');
        if ($lock && flock($lock, LOCK_EX | LOCK_NB)) {
            if (ea_pc_refresh_prices($cfg) === null && is_file($file)) {
                @touch($file, time() - $maxAge + 3600); // retry in an hour, keep serving the old copy
            }
            flock($lock, LOCK_UN);
        }
        if ($lock) {
            fclose($lock);
        }
    }
}

$data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
$items = is_array($data) && is_array($data['items'] ?? null) ? $data['items'] : [];

http_response_code(200);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=900');
header('X-Content-Type-Options: nosniff');
echo json_encode([
    'ok' => true,
    'updated' => is_array($data) ? ($data['updated'] ?? null) : null,
    'items' => $items,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
