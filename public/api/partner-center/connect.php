<?php
/**
 * One-time sign-in to Microsoft Partner Center for the price list.
 * Open: https://www.excelanbieter.com/api/partner-center/connect.php?key=<admin_key from config.php>
 * Sign in with a Partner Center account that has the Admin Agent or Sales Agent role.
 */
declare(strict_types=1);

require __DIR__ . '/../lib/partner-center.php';

$cfg = ea_config();
$pc = ea_pc_cfg($cfg);
$key = (string) ($_GET['key'] ?? '');
if (empty($pc['admin_key']) || str_starts_with((string) $pc['admin_key'], 'CHANGE-ME') || !hash_equals((string) $pc['admin_key'], $key)) {
    http_response_code(403);
    exit('Forbidden');
}
if (empty($pc['tenant_id']) || empty($pc['client_id']) || empty($pc['client_secret'])) {
    http_response_code(500);
    exit('Partner Center app registration is not configured in config.php.');
}

$state = bin2hex(random_bytes(16));
file_put_contents(ea_storage_dir('secure') . '/partner-center-state.txt', $state . '|' . time(), LOCK_EX);

$url = 'https://login.microsoftonline.com/' . rawurlencode((string) $pc['tenant_id']) . '/oauth2/v2.0/authorize?' . http_build_query([
    'client_id' => $pc['client_id'],
    'response_type' => 'code',
    'redirect_uri' => ea_pc_redirect_uri(),
    'response_mode' => 'query',
    'scope' => EA_PC_SCOPE,
    'state' => $state,
    'prompt' => 'select_account',
]);
header('Location: ' . $url, true, 302);
