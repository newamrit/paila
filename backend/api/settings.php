<?php
/**
 * GET /api/settings.php        → PUBLIC: merged site settings
 * PUT /api/settings.php        → admin: merge settings (JSON body)
 *
 * The frontend probes this endpoint on load to decide live-vs-demo mode,
 * so it must always answer with valid JSON and correct Content-Type.
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

$m = method();

function current_settings(): array
{
    try {
        $row = db()->query('SELECT data FROM settings WHERE id = 1 LIMIT 1')->fetch();
    } catch (Throwable $e) {
        $row = null; // table missing → fall back to defaults
    }
    $stored = ($row && $row['data']) ? json_decode($row['data'], true) : [];
    if (!is_array($stored)) $stored = [];
    $merged = array_replace(DEFAULT_SETTINGS, $stored);
    // Deep-merge nested structures so partial saves never drop keys.
    $merged['sections']     = array_replace(DEFAULT_SETTINGS['sections'], is_array($merged['sections'] ?? null) ? $merged['sections'] : []);
    $merged['homeHeadings'] = array_replace(DEFAULT_SETTINGS['homeHeadings'], is_array($merged['homeHeadings'] ?? null) ? $merged['homeHeadings'] : []);
    $merged['whyPoints']    = is_array($merged['whyPoints'] ?? null) && $merged['whyPoints'] !== [] ? array_values($merged['whyPoints']) : DEFAULT_SETTINGS['whyPoints'];
    $merged['faqs']         = is_array($merged['faqs'] ?? null) && $merged['faqs'] !== [] ? array_values($merged['faqs']) : DEFAULT_SETTINGS['faqs'];
    $merged['marqueeItems'] = is_array($merged['marqueeItems'] ?? null) && $merged['marqueeItems'] !== [] ? array_values($merged['marqueeItems']) : DEFAULT_SETTINGS['marqueeItems'];
    return $merged;
}

if ($m === 'GET') {
    json_out(['data' => current_settings()]);
}

if ($m === 'PUT') {
    require_admin();
    $body = read_json();
    if (!$body) fail('Empty settings payload.');

    $merged = array_replace(current_settings(), $body);
    $json   = json_encode($merged, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    db()->prepare('INSERT INTO settings (id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)')
        ->execute([$json]);

    json_out(['ok' => true, 'data' => $merged]);
}

fail('Method not allowed', 405);
