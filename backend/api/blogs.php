<?php
/**
 * GET    /api/blogs.php            → public published posts (newest first)
 * GET    /api/blogs.php?all=1      → admin: every post (Bearer token)
 * GET    /api/blogs.php?slug=xyz   → single post by slug
 * POST   /api/blogs.php            → admin: create
 * PUT    /api/blogs.php            → admin: update (id in body, partial-safe)
 * DELETE /api/blogs.php?id=12      → admin: delete
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

function map_blog(array $r): array
{
    return [
        'id'        => (int) $r['id'],
        'slug'      => $r['slug'],
        'title'     => $r['title'],
        'category'  => $r['category'],
        'excerpt'   => $r['excerpt'],
        'content'   => (string) ($r['content'] ?? ''),
        'image'     => $r['image'],
        'author'    => $r['author'],
        'published' => (bool) (int) $r['published'],
        'readMins'  => (int) $r['read_mins'],
        'createdAt' => $r['created_at'],
    ];
}

$m = method();

/* ---------------- GET ---------------- */
if ($m === 'GET') {
    if (isset($_GET['slug'])) {
        $stmt = db()->prepare('SELECT * FROM blogs WHERE slug = ? LIMIT 1');
        $stmt->execute([str_or($_GET, 'slug')]);
        $row = $stmt->fetch();
        if (!$row) fail('Post not found.', 404);
        json_out(map_blog($row));
    }

    if (isset($_GET['all'])) {
        require_admin();
        $rows = db()->query('SELECT * FROM blogs ORDER BY created_at DESC')->fetchAll();
    } else {
        $rows = db()->query('SELECT * FROM blogs WHERE published = 1 ORDER BY created_at DESC')->fetchAll();
    }
    json_out(array_map('map_blog', $rows));
}

/* ---------------- CREATE / UPDATE / DELETE ---------------- */
require_admin();

if ($m === 'POST' || $m === 'PUT') {
    $body     = read_json();
    $isUpdate = $m === 'PUT';
    $id       = int_or($body, 'id');

    $fields = [];
    $has = fn(string $k) => array_key_exists($k, $body);
    $put = function (string $col, $val) use (&$fields) { $fields[$col] = $val; };

    if (!$isUpdate || $has('title')) {
        $title = str_or($body, 'title');
        if ($title === '') fail('Title is required.');
        $put('title', mb_substr($title, 0, 220));
    }
    if (!$isUpdate || $has('slug') || $has('title')) {
        $raw = str_or($body, 'slug') !== '' ? str_or($body, 'slug') : str_or($body, 'title', 'post-' . time());
        $put('slug', unique_slug('blogs', slugify($raw), $isUpdate ? $id : null));
    }
    if (!$isUpdate || $has('category')) $put('category', str_or($body, 'category', 'Trail Notes'));
    if (!$isUpdate || $has('excerpt'))  $put('excerpt', mb_substr(str_or($body, 'excerpt'), 0, 500));
    if (!$isUpdate || $has('content'))  $put('content', str_or($body, 'content'));
    if (!$isUpdate || $has('image'))    $put('image', str_or($body, 'image'));
    if (!$isUpdate || $has('author'))   $put('author', str_or($body, 'author', 'Paila Desk Team'));
    if ($has('published')) $put('published', bool_or($body, 'published') ? 1 : 0);
    if ($has('readMins')) {
        $put('read_mins', max(1, int_or($body, 'readMins')));
    } elseif (!$isUpdate || $has('content')) {
        $put('read_mins', max(1, (int) round(str_word_count(str_or($body, 'content')) / 180)));
    }

    if ($isUpdate) {
        if ($id <= 0) fail('Missing blog id.');
        if (!$fields) fail('Nothing to update.');
        $set  = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($fields)));
        $args = array_values($fields);
        $args[] = $id;
        $stmt = db()->prepare("UPDATE blogs SET $set WHERE id = ?");
        $stmt->execute($args);
        if ($stmt->rowCount() === 0) fail('Post not found.', 404);
    } else {
        $fields += ['content' => '', 'image' => '', 'published' => 1];
        $cols = implode(', ', array_map(fn($k) => "`$k`", array_keys($fields)));
        $ph   = implode(', ', array_fill(0, count($fields), '?'));
        $stmt = db()->prepare("INSERT INTO blogs ($cols) VALUES ($ph)");
        $stmt->execute(array_values($fields));
        $id = (int) db()->lastInsertId();
    }

    $stmt = db()->prepare('SELECT * FROM blogs WHERE id = ?');
    $stmt->execute([$id]);
    json_out(map_blog($stmt->fetch()), $isUpdate ? 200 : 201);
}

if ($m === 'DELETE') {
    $id = int_or($_GET, 'id');
    if ($id <= 0) fail('Missing id.');
    $stmt = db()->prepare('DELETE FROM blogs WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) fail('Post not found.', 404);
    json_out(['ok' => true]);
}

fail('Method not allowed', 405);
