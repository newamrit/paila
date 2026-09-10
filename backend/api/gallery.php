<?php
/**
 * GET    /api/gallery.php            → public: all photos (newest first)
 * POST   /api/gallery.php            → admin: add photo { src, caption, tag }
 * PUT    /api/gallery.php            → admin: update (id in body, partial-safe)
 * DELETE /api/gallery.php?id=12      → admin: delete
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

function map_photo(array $r): array
{
    return [
        'id'        => (int) $r['id'],
        'src'       => $r['src'],
        'caption'   => (string) ($r['caption'] ?? ''),
        'tag'       => (string) ($r['tag'] ?? ''),
        'createdAt' => $r['created_at'],
    ];
}

$m = method();

/* ---------------- GET (public) ---------------- */
if ($m === 'GET') {
    $rows = db()->query('SELECT * FROM gallery ORDER BY id DESC')->fetchAll();
    json_out(array_map('map_photo', $rows));
}

/* ---------------- CREATE / UPDATE / DELETE (admin) ---------------- */
require_admin();

if ($m === 'POST' || $m === 'PUT') {
    $body     = read_json();
    $isUpdate = $m === 'PUT';
    $id       = int_or($body, 'id');

    $fields = [];
    $has = fn(string $k) => array_key_exists($k, $body);
    $put = function (string $col, $val) use (&$fields) { $fields[$col] = $val; };

    if (!$isUpdate || $has('src')) {
        $src = str_or($body, 'src');
        if ($src === '') fail('A photo source (upload URL or link) is required.');
        $put('src', $src);
    }
    if (!$isUpdate || $has('caption')) $put('caption', mb_substr(str_or($body, 'caption'), 0, 300));
    if (!$isUpdate || $has('tag'))     $put('tag', mb_substr(str_or($body, 'tag'), 0, 60));

    if ($isUpdate) {
        if ($id <= 0) fail('Missing photo id.');
        if (!$fields) fail('Nothing to update.');
        $set  = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($fields)));
        $args = array_values($fields);
        $args[] = $id;
        $stmt = db()->prepare("UPDATE gallery SET $set WHERE id = ?");
        $stmt->execute($args);
        if ($stmt->rowCount() === 0) fail('Photo not found.', 404);
    } else {
        $fields += ['caption' => '', 'tag' => ''];
        $cols = implode(', ', array_map(fn($k) => "`$k`", array_keys($fields)));
        $ph   = implode(', ', array_fill(0, count($fields), '?'));
        $stmt = db()->prepare("INSERT INTO gallery ($cols) VALUES ($ph)");
        $stmt->execute(array_values($fields));
        $id = (int) db()->lastInsertId();
    }

    $stmt = db()->prepare('SELECT * FROM gallery WHERE id = ?');
    $stmt->execute([$id]);
    json_out(map_photo($stmt->fetch()), $isUpdate ? 200 : 201);
}

if ($m === 'DELETE') {
    $id = int_or($_GET, 'id');
    if ($id <= 0) fail('Missing id.');
    $stmt = db()->prepare('DELETE FROM gallery WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) fail('Photo not found.', 404);
    json_out(['ok' => true]);
}

fail('Method not allowed', 405);
