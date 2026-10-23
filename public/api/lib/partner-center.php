<?php
/**
 * Microsoft Partner Center price sheet → api/storage/pricing.json
 *
 * The price-sheet API supports App+User (delegated) sign-in only, so an
 * Admin Agent or Sales Agent signs in once via /api/partner-center/connect.php.
 * The refresh token is stored in api/storage (blocked from the web) and renewed
 * on every refresh; if it is unused for ~90 days, connect again.
 */
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

const EA_PC_SCOPE = 'https://api.partner.microsoft.com/user_impersonation offline_access';

function ea_pc_cfg(array $cfg): array
{
    $pc = $cfg['partner_center'] ?? [];
    $g = $cfg['graph'] ?? [];
    foreach (['tenant_id', 'client_id', 'client_secret'] as $k) {
        if (empty($pc[$k])) {
            $pc[$k] = $g[$k] ?? '';
        }
    }
    return $pc + ['market' => 'PK', 'view' => 'updatedlicensebased', 'price_column' => 'ERP Price', 'segment' => 'Commercial', 'refresh_hours' => 24];
}

function ea_pc_redirect_uri(): string
{
    $host = (string) ($_SERVER['HTTP_HOST'] ?? 'www.excelanbieter.com');
    return 'https://' . $host . '/api/partner-center/callback.php';
}

function ea_pc_token_file(): string
{
    return ea_storage_dir('secure') . '/partner-center-token.json';
}

/** Exchange an authorization code or refresh token; stores the new tokens. */
function ea_pc_token_request(array $pc, array $params): ?array
{
    $res = ea_http_post(
        'https://login.microsoftonline.com/' . rawurlencode((string) $pc['tenant_id']) . '/oauth2/v2.0/token',
        ['Content-Type: application/x-www-form-urlencoded'],
        http_build_query($params + [
            'client_id' => $pc['client_id'],
            'client_secret' => $pc['client_secret'],
            'scope' => EA_PC_SCOPE,
        ])
    );
    $json = json_decode($res['body'], true);
    if ($res['status'] !== 200 || !is_array($json) || empty($json['access_token'])) {
        ea_log('partner-center', 'Token request failed: HTTP ' . $res['status'] . ' ' . mb_substr($res['body'], 0, 400));
        return null;
    }
    $tokens = [
        'access_token' => $json['access_token'],
        'refresh_token' => $json['refresh_token'] ?? ($params['refresh_token'] ?? ''),
        'expires' => time() + (int) ($json['expires_in'] ?? 3000),
        'saved' => gmdate('c'),
    ];
    @file_put_contents(ea_pc_token_file(), json_encode($tokens), LOCK_EX);
    @chmod(ea_pc_token_file(), 0600);
    return $tokens;
}

function ea_pc_access_token(array $pc): ?string
{
    $file = ea_pc_token_file();
    $t = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    if (!is_array($t) || empty($t['refresh_token'])) {
        return null;
    }
    if (($t['expires'] ?? 0) > time() + 120) {
        return (string) $t['access_token'];
    }
    $new = ea_pc_token_request($pc, ['grant_type' => 'refresh_token', 'refresh_token' => $t['refresh_token']]);
    return $new['access_token'] ?? null;
}

/** Download the price sheet, convert it and save pricing.json. Returns item count or null. */
function ea_pc_refresh_prices(array $cfg): ?int
{
    $pc = ea_pc_cfg($cfg);
    $token = ea_pc_access_token($pc);
    if (!$token) {
        return null;
    }
    $url = "https://api.partner.microsoft.com/v1.0/sales/pricesheets(Market='" . rawurlencode((string) $pc['market'])
        . "',PricesheetView='" . rawurlencode((string) $pc['view']) . "')/\$value";

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $token, 'Accept: */*'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 120,
        CURLOPT_CONNECTTIMEOUT => 15,
    ]);
    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    if ($status !== 200 || !is_string($body) || $body === '') {
        ea_log('partner-center', 'Price sheet failed: HTTP ' . $status . ' ' . mb_substr((string) $body, 0, 300));
        return null;
    }

    // The sheet may arrive as a ZIP containing a CSV.
    if (str_starts_with($body, "PK\x03\x04") && class_exists('ZipArchive')) {
        $tmp = tempnam(sys_get_temp_dir(), 'pcz');
        file_put_contents($tmp, $body);
        $zip = new ZipArchive();
        $csv = '';
        if ($zip->open($tmp) === true) {
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $name = (string) $zip->getNameIndex($i);
                if (str_ends_with(strtolower($name), '.csv')) {
                    $csv = (string) $zip->getFromIndex($i);
                    break;
                }
            }
            $zip->close();
        }
        @unlink($tmp);
        $body = $csv;
    }

    $items = ea_pc_parse_csv($body, $pc);
    if (!$items) {
        ea_log('partner-center', 'Price sheet parsed to 0 items — check columns/segment/price_column.');
        return null;
    }
    file_put_contents(
        EA_STORAGE . '/pricing.json',
        json_encode(['updated' => gmdate('c'), 'source' => 'partner-center', 'market' => $pc['market'], 'items' => $items], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        LOCK_EX
    );
    return count($items);
}

function ea_pc_category(string $name): string
{
    $s = strtolower($name);
    return match (true) {
        str_contains($s, 'copilot') => 'Copilot',
        str_contains($s, 'dynamics') => 'Dynamics 365',
        (bool) preg_match('/defender|entra|intune|purview|security|sentinel/', $s) => 'Security',
        (bool) preg_match('/power (bi|apps|automate|pages)|power platform/', $s) => 'Power Platform',
        str_contains($s, 'azure') => 'Azure',
        (bool) preg_match('/windows|server|sql/', $s) => 'Windows & server',
        (bool) preg_match('/microsoft 365|office 365|exchange|teams|sharepoint|onedrive|visio|project/', $s) => 'Microsoft 365',
        default => 'Other',
    };
}

/** Parse the price-sheet CSV into public price-list items (retail prices only). */
function ea_pc_parse_csv(string $csv, array $pc): array
{
    $csv = preg_replace('/^\xEF\xBB\xBF/', '', $csv);
    $fh = fopen('php://temp', 'r+');
    fwrite($fh, (string) $csv);
    rewind($fh);
    $header = fgetcsv($fh, 0, ',', '"', '');
    if (!$header) {
        return [];
    }
    $idx = [];
    foreach ($header as $i => $h) {
        $idx[strtolower(trim((string) $h))] = $i;
    }
    $col = function (array $row, string ...$names) use ($idx): string {
        foreach ($names as $n) {
            $k = strtolower($n);
            if (isset($idx[$k], $row[$idx[$k]])) {
                return trim((string) $row[$idx[$k]]);
            }
        }
        return '';
    };

    $priceColumn = (string) ($pc['price_column'] ?? 'ERP Price');
    $segment = strtolower((string) ($pc['segment'] ?? ''));
    $items = [];
    $seen = [];
    while (($row = fgetcsv($fh, 0, ',', '"', '')) !== false) {
        if ($segment !== '' && ($s = strtolower($col($row, 'Segment'))) !== '' && $s !== $segment) {
            continue;
        }
        $term = strtoupper($col($row, 'TermDuration', 'Term'));
        $termKey = $term === 'P1M' ? 'monthly' : ($term === 'P1Y' ? 'annual' : null);
        if ($termKey === null) {
            continue;
        }
        $raw = $col($row, $priceColumn);
        if ($raw === '' || !is_numeric($raw)) {
            continue; // never fall back to partner cost
        }
        $product = $col($row, 'ProductTitle', 'Product');
        $sku = $col($row, 'SkuTitle', 'Sku Title');
        if ($product === '') {
            continue;
        }
        $name = ($sku !== '' && stripos($product, $sku) === false) ? "$product — $sku" : $product;
        $billing = ucfirst(strtolower($col($row, 'BillingPlan', 'Billing') ?: ($termKey === 'monthly' ? 'Monthly' : 'Annual')));
        $key = "$name|$termKey|$billing";
        if (isset($seen[$key])) {
            continue;
        }
        $seen[$key] = true;
        $items[] = [
            'name' => $name,
            'category' => ea_pc_category($name),
            'term' => $termKey,
            'billing' => "$billing billing",
            'price' => round((float) $raw, 2),
            'currency' => $col($row, 'Currency') ?: 'USD',
        ];
    }
    fclose($fh);
    usort($items, fn($a, $b) => [$a['category'], $a['name']] <=> [$b['category'], $b['name']]);
    return $items;
}
