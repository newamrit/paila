<?php
/**
 * POST /api/login.php  { "username", "password" }
 * → { "token", "user": { "id", "name", "username" } }
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

if (method() !== 'POST') fail('Method not allowed', 405);

$body     = read_json();
$username = str_or($body, 'username');
$password = str_or($body, 'password');

if ($username === '' || $password === '') fail('Username and password are required.');

$stmt = db()->prepare('SELECT id, name, username, password_hash FROM users WHERE username = ? LIMIT 1');
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    fail('Invalid credentials.', 401);
}

json_out([
    'token' => make_token((int) $user['id']),
    'user'  => [
        'id'       => (int) $user['id'],
        'name'     => $user['name'],
        'username' => $user['username'],
    ],
]);
