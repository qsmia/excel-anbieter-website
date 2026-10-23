<?php
/** Redirect target after the Partner Center sign-in (see connect.php). */
declare(strict_types=1);

require __DIR__ . '/../lib/partner-center.php';

$cfg = ea_config();
$pc = ea_pc_cfg($cfg);

$page = function (string $title, string $message, bool $ok): void {
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    $color = $ok ? '#157a51' : '#b3261e';
    echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . ea_h($title) . '</title>'
        . '<body style="font:16px Segoe UI,Arial,sans-serif;background:#f4f2ee;padding:40px">'
        . '<div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;padding:32px">'
        . '<h1 style="font-size:22px;color:' . $color . '">' . ea_h($title) . '</h1><p>' . $message . '</p>'
        . '<p><a href="/pricing/">Open the price list</a></p></div></body>';
    exit;
};

$stateFile = ea_storage_dir('secure') . '/partner-center-state.txt';
[$expected, $created] = array_pad(explode('|', is_file($stateFile) ? (string) file_get_contents($stateFile) : ''), 2, '0');
@unlink($stateFile);

if (!empty($_GET['error'])) {
    $page('Sign-in cancelled', ea_h((string) ($_GET['error_description'] ?? $_GET['error'])), false);
}
$state = (string) ($_GET['state'] ?? '');
if ($expected === '' || !hash_equals($expected, $state) || time() - (int) $created > 900) {
    $page('Sign-in expired', 'Please start again from the connect link.', false);
}
$code = (string) ($_GET['code'] ?? '');
if ($code === '') {
    $page('Sign-in failed', 'No authorization code was returned.', false);
}

$tokens = ea_pc_token_request($pc, [
    'grant_type' => 'authorization_code',
    'code' => $code,
    'redirect_uri' => ea_pc_redirect_uri(),
]);
if (!$tokens) {
    $page('Could not connect', 'Microsoft did not accept the sign-in. Check the app registration (redirect URI, Partner Center permission, client secret) and try again.', false);
}

$count = ea_pc_refresh_prices($cfg);
if ($count === null) {
    $page('Connected — price list not loaded yet', 'Partner Center is connected, but the price sheet could not be downloaded. Check that the account has the Admin Agent or Sales Agent role, then reload the pricing page later. Details are in api/storage/logs.', false);
}
$page('Partner Center connected', 'Loaded ' . number_format($count) . ' prices. The price list will refresh automatically every day.', true);
