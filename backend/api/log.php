<?php
/**
 * Activity log — every CMS action is recorded with the actor, IP and country.
 *
 * POST   /api/log.php            → admin: append an entry { kind, action, target, country }
 * GET    /api/log.php            → admin: latest entries (newest first)
 * DELETE /api/log.php            → admin: clear the log
 *
 * The IP is always taken server-side (authoritative); the country string is
 * supplied by the client's best-effort geo lookup (never trusted for security).
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

function client_ip(): string
{
    /* Behind a CDN/proxy the real client IP rides in X-Forwarded-For. */
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if ($xff !== '') {
        $first = trim(explode(',', $xff)[0]);
        if ($first !== '' && filter_var($first, FILTER_VALIDATE_IP)) return $first;
    }
    return $_SERVER['REMOTE_ADDR'] ?? '—';
}

function map_log(array $r): array
{
    return [
        'id'      => (int) $r['id'],
        'kind'    => $r['kind'],
        'action'  => $r['action'],
        'target'  => $r['target'] !== null ? (string) $r['target'] : null,
        'user'    => $r['user'],
        'ip'      => $r['ip'] ?? '—',
        'country' => $r['country'] ?? '—',
        'at'      => $r['created_at'],
    ];
}

require_admin();
$m = method();

if ($m === 'GET') {
    $rows = db()->query('SELECT * FROM activity_log ORDER BY created_at DESC, id DESC LIMIT 400')->fetchAll();
    json_out(array_map('map_log', $rows));
}

if ($m === 'POST') {
    $body   = read_json();
    $kind   = str_or($body, 'kind', 'settings');
    $kinds  = ['auth', 'package', 'blog', 'booking', 'settings', 'gallery'];
    if (!in_array($kind, $kinds, true)) $kind = 'settings';

    $action = mb_substr(str_or($body, 'action'), 0, 120);
    if ($action === '') fail('Action is required.');

    /* Resolve the acting username from the token's user id. */
    $user = 'admin';
    try {
        $uid  = auth_uid();
        $stmt = db()->prepare('SELECT username FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$uid]);
        $row = $stmt->fetch();
        if ($row) $user = $row['username'];
    } catch (Throwable $e) { /* keep default */ }

    db()->prepare(
        'INSERT INTO activity_log (kind, action, target, user, ip, country) VALUES (?, ?, ?, ?, ?, ?)'
    )->execute([
        $kind,
        $action,
        str_or($body, 'target') !== '' ? mb_substr(str_or($body, 'target'), 0, 200) : null,
        $user,
        client_ip(),
        mb_substr(str_or($body, 'country', '—'), 0, 80),
    ]);

    json_out(['ok' => true, 'id' => (int) db()->lastInsertId()], 201);
}

if ($m === 'DELETE') {
    db()->exec('DELETE FROM activity_log');
    json_out(['ok' => true]);
}

fail('Method not allowed', 405);
