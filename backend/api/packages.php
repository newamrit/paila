<?php
/**
 * GET    /api/packages.php            → public active packages (featured first)
 * GET    /api/packages.php?all=1      → admin: every package (Bearer token)
 * GET    /api/packages.php?slug=xyz   → single package by slug
 * POST   /api/packages.php            → admin: create
 * PUT    /api/packages.php            → admin: update (id in body, partial-safe)
 * DELETE /api/packages.php?id=12      → admin: delete
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

function map_row(array $r): array
{
    return [
        'id'           => (int) $r['id'],
        'slug'         => $r['slug'],
        'title'        => $r['title'],
        'category'     => $r['category'],
        'region'       => ($r['region'] ?? 'Domestic') === 'International' ? 'International' : 'Domestic',
        'custom'       => (bool) (int) ($r['custom'] ?? 0),
        'durationDays' => (int) $r['duration_days'],
        'groupSize'    => (int) $r['group_size'],
        'price'        => (float) $r['price'],
        'onRequest'    => (bool) (int) ($r['on_request'] ?? 0),
        'difficulty'   => $r['difficulty'],
        'maxAltitude'  => (int) $r['max_altitude'],
        'rating'       => (float) $r['rating'],
        'reviews'      => (int) $r['reviews'],
        'short'        => $r['short'],
        'description'  => (string) ($r['description'] ?? ''),
        'highlights'   => json_arr($r['highlights'] ?? null),
        'itinerary'    => json_arr($r['itinerary'] ?? null),
        'includes'     => json_arr($r['includes'] ?? null),
        'excludes'     => json_arr($r['excludes'] ?? null),
        'departures'   => json_arr($r['departures'] ?? null),
        'image'        => $r['image'],
        'featured'     => (bool) (int) $r['featured'],
        'active'       => (bool) (int) $r['active'],
        'createdAt'    => $r['created_at'],
    ];
}

$m = method();

/* ---------------- GET ---------------- */
if ($m === 'GET') {
    if (isset($_GET['slug'])) {
        $stmt = db()->prepare('SELECT * FROM packages WHERE slug = ? LIMIT 1');
        $stmt->execute([str_or($_GET, 'slug')]);
        $row = $stmt->fetch();
        if (!$row) fail('Package not found.', 404);
        json_out(map_row($row));
    }

    if (isset($_GET['all'])) {
        require_admin();
        $rows = db()->query('SELECT * FROM packages ORDER BY featured DESC, id ASC')->fetchAll();
    } else {
        $rows = db()->query('SELECT * FROM packages WHERE active = 1 ORDER BY featured DESC, id ASC')->fetchAll();
    }
    json_out(array_map('map_row', $rows));
}

/* ---------------- CREATE / UPDATE / DELETE ---------------- */
require_admin();

if ($m === 'POST' || $m === 'PUT') {
    $body     = read_json();
    $isUpdate = $m === 'PUT';
    $id       = int_or($body, 'id');

    /* Partial-update safe: only columns present in the body are written. */
    $fields = [];
    $has = fn(string $k) => array_key_exists($k, $body);
    $put = function (string $col, $val) use (&$fields) { $fields[$col] = $val; };

    if (!$isUpdate || $has('title')) {
        $title = str_or($body, 'title');
        if ($title === '') fail('Title is required.');
        $put('title', mb_substr($title, 0, 200));
    }
    if (!$isUpdate || $has('slug') || $has('title')) {
        $raw = str_or($body, 'slug') !== '' ? str_or($body, 'slug') : str_or($body, 'title', 'package-' . time());
        $put('slug', unique_slug('packages', slugify($raw), $isUpdate ? $id : null));
    }
    if (!$isUpdate || $has('category')) $put('category', str_or($body, 'category', 'Trekking'));
    if (!$isUpdate || $has('region')) {
        $rg = str_or($body, 'region', 'Domestic');
        $put('region', $rg === 'International' ? 'International' : 'Domestic');
    }
    if ($has('custom')) $put('custom', bool_or($body, 'custom') ? 1 : 0);
    if (!$isUpdate || $has('durationDays')) $put('duration_days', max(1, int_or($body, 'durationDays', 1)));
    if (!$isUpdate || $has('groupSize'))    $put('group_size', max(1, int_or($body, 'groupSize', 10)));
    if (!$isUpdate || $has('price'))        $put('price', max(0, float_or($body, 'price')));
    if (!$isUpdate || $has('onRequest'))    $put('on_request', bool_or($body, 'onRequest') ? 1 : 0);
    if (!$isUpdate || $has('difficulty')) {
        $d = str_or($body, 'difficulty', 'Moderate');
        $put('difficulty', in_array($d, ['Easy', 'Moderate', 'Challenging', 'Hard'], true) ? $d : 'Moderate');
    }
    if (!$isUpdate || $has('maxAltitude')) $put('max_altitude', max(0, int_or($body, 'maxAltitude')));
    if ($has('rating'))  $put('rating', min(5, max(0, float_or($body, 'rating', 5))));
    if ($has('reviews')) $put('reviews', max(0, int_or($body, 'reviews')));
    if (!$isUpdate || $has('short'))       $put('short', mb_substr(str_or($body, 'short'), 0, 400));
    if (!$isUpdate || $has('description')) $put('description', str_or($body, 'description'));
    if ($has('highlights')) $put('highlights', arr_json($body, 'highlights'));
    if ($has('itinerary'))  $put('itinerary', arr_json($body, 'itinerary'));
    if ($has('includes'))   $put('includes', arr_json($body, 'includes'));
    if ($has('excludes'))   $put('excludes', arr_json($body, 'excludes'));
    if ($has('departures')) $put('departures', arr_json($body, 'departures'));
    if (!$isUpdate || $has('image')) $put('image', str_or($body, 'image'));
    if ($has('featured')) $put('featured', bool_or($body, 'featured') ? 1 : 0);
    if ($has('active'))   $put('active', bool_or($body, 'active') ? 1 : 0);

    if ($isUpdate) {
        if ($id <= 0) fail('Missing package id.');
        if (!$fields) fail('Nothing to update.');
        $set  = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($fields)));
        $args = array_values($fields);
        $args[] = $id;
        $stmt = db()->prepare("UPDATE packages SET $set WHERE id = ?");
        $stmt->execute($args);
        if ($stmt->rowCount() === 0) fail('Package not found.', 404);
    } else {
        $fields += [
            'region' => 'Domestic', 'custom' => 0, 'description' => '', 'highlights' => '[]',
            'itinerary' => '[]', 'includes' => '[]', 'excludes' => '[]', 'departures' => '[]',
            'image' => '', 'featured' => 0, 'active' => 1, 'on_request' => 0,
        ];
        $cols = implode(', ', array_map(fn($k) => "`$k`", array_keys($fields)));
        $ph   = implode(', ', array_fill(0, count($fields), '?'));
        $stmt = db()->prepare("INSERT INTO packages ($cols) VALUES ($ph)");
        $stmt->execute(array_values($fields));
        $id = (int) db()->lastInsertId();
    }

    $stmt = db()->prepare('SELECT * FROM packages WHERE id = ?');
    $stmt->execute([$id]);
    json_out(map_row($stmt->fetch()), $isUpdate ? 200 : 201);
}

if ($m === 'DELETE') {
    $id = int_or($_GET, 'id');
    if ($id <= 0) fail('Missing id.');
    $stmt = db()->prepare('DELETE FROM packages WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) fail('Package not found.', 404);
    json_out(['ok' => true]);
}

fail('Method not allowed', 405);
