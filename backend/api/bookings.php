<?php
/**
 * POST   /api/bookings.php            → PUBLIC: create booking/inquiry (returns ref)
 * GET    /api/bookings.php            → admin: list all (?status=pending to filter)
 * PUT    /api/bookings.php?id=12      → admin: update status { "status": "confirmed" }
 * DELETE /api/bookings.php?id=12      → admin: delete
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

function map_booking(array $r): array
{
    return [
        'id'           => (int) $r['id'],
        'ref'          => $r['ref'],
        'packageId'    => $r['package_id'] !== null ? (int) $r['package_id'] : null,
        'packageTitle' => $r['package_title'],
        'name'         => $r['name'],
        'email'        => $r['email'],
        'phone'        => $r['phone'],
        'country'      => $r['country'],
        'travelDate'   => $r['travel_date'],
        'travelers'    => (int) $r['travelers'],
        'total'        => (float) $r['total'],
        'notes'        => (string) ($r['notes'] ?? ''),
        'type'         => $r['type'],
        'status'       => $r['status'],
        'createdAt'    => $r['created_at'],
    ];
}

function new_ref(): string
{
    do {
        $ref  = 'PN-' . date('Y') . '-' . str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT);
        $stmt = db()->prepare('SELECT id FROM bookings WHERE ref = ?');
        $stmt->execute([$ref]);
    } while ($stmt->fetch());
    return $ref;
}

$m = method();

/* ---------------- PUBLIC CREATE ---------------- */
if ($m === 'POST') {
    $body = read_json();

    $name  = str_or($body, 'name');
    $email = str_or($body, 'email');
    if ($name === '' || $email === '') fail('Name and email are required.');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please provide a valid email address.');

    $type  = str_or($body, 'type', 'booking') === 'inquiry' ? 'inquiry' : 'booking';
    $pkgId = int_or($body, 'packageId');

    $stmt = db()->prepare(
        'INSERT INTO bookings (ref, package_id, package_title, name, email, phone, country, travel_date, travelers, total, notes, type, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "pending")'
    );
    $stmt->execute([
        new_ref(),
        $pkgId > 0 ? $pkgId : null,
        mb_substr(str_or($body, 'packageTitle', $type === 'inquiry' ? 'General inquiry' : ''), 0, 160),
        mb_substr($name, 0, 100),
        mb_substr($email, 0, 160),
        mb_substr(str_or($body, 'phone'), 0, 40),
        mb_substr(str_or($body, 'country'), 0, 80),
        str_or($body, 'travelDate') !== '' ? str_or($body, 'travelDate') : null,
        max(1, int_or($body, 'travelers', 1)),
        max(0, float_or($body, 'total')),
        str_or($body, 'notes'),
        $type,
    ]);

    $id   = (int) db()->lastInsertId();
    $stmt = db()->prepare('SELECT * FROM bookings WHERE id = ?');
    $stmt->execute([$id]);
    json_out(map_booking($stmt->fetch()), 201);
}

/* ---------------- ADMIN ---------------- */
require_admin();

if ($m === 'GET') {
    if (isset($_GET['status']) && in_array($_GET['status'], ['pending', 'confirmed', 'cancelled'], true)) {
        $stmt = db()->prepare('SELECT * FROM bookings WHERE status = ? ORDER BY created_at DESC');
        $stmt->execute([$_GET['status']]);
    } else {
        $stmt = db()->query('SELECT * FROM bookings ORDER BY created_at DESC');
    }
    json_out(array_map('map_booking', $stmt->fetchAll()));
}

if ($m === 'PUT') {
    $id     = int_or($_GET, 'id');
    $body   = read_json();
    $status = str_or($body, 'status');
    if ($id <= 0) fail('Missing id.');
    if (!in_array($status, ['pending', 'confirmed', 'cancelled'], true)) fail('Invalid status.');

    $stmt = db()->prepare('UPDATE bookings SET status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);
    if ($stmt->rowCount() === 0) fail('Booking not found.', 404);
    json_out(['ok' => true, 'status' => $status]);
}

if ($m === 'DELETE') {
    $id = int_or($_GET, 'id');
    if ($id <= 0) fail('Missing id.');
    $stmt = db()->prepare('DELETE FROM bookings WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) fail('Booking not found.', 404);
    json_out(['ok' => true]);
}

fail('Method not allowed', 405);
