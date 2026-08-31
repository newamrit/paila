<?php
/**
 * Paila Nepal API — shared helpers: CORS, JSON I/O, token auth, sanitising.
 */
require_once __DIR__ . '/config.php';

/* ---------- CORS ---------- */

function cors(): void
{
    $origin  = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = CORS_ORIGINS;

    if (in_array('*', $allowed, true)) {
        header('Access-Control-Allow-Origin: *');
    } elseif ($origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Max-Age: 86400');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/* ---------- JSON I/O ---------- */

function json_out($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $msg, int $code = 400): void
{
    json_out(['error' => $msg], $code);
}

function read_json(): array
{
    $raw  = file_get_contents('php://input');
    $data = json_decode($raw !== false && $raw !== '' ? $raw : 'null', true);
    return is_array($data) ? $data : [];
}

function method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

/* ---------- Token auth (stateless HMAC) ---------- */

function b64u(string $s): string
{
    return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
}

function b64u_decode(string $s): string
{
    return base64_decode(strtr($s, '-_', '+/'));
}

function make_token(int $uid): string
{
    $payload = $uid . '.' . (time() + TOKEN_TTL);
    return b64u($payload) . '.' . hash_hmac('sha256', $payload, TOKEN_SECRET);
}

function auth_uid(): ?int
{
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if ($h === '' && function_exists('getallheaders')) {
        foreach (getallheaders() ?: [] as $k => $v) {
            if (strcasecmp((string) $k, 'Authorization') === 0) { $h = (string) $v; break; }
        }
    }
    if (!preg_match('/^Bearer\s+(.+)$/i', $h, $m)) return null;

    $parts = explode('.', trim($m[1]));
    if (count($parts) !== 2) return null;

    $payload = b64u_decode($parts[0]);
    if ($payload === false) return null;
    if (!hash_equals(hash_hmac('sha256', $payload, TOKEN_SECRET), $parts[1])) return null;

    $bits = explode('.', $payload);
    if (count($bits) !== 2 || (int) $bits[1] < time()) return null;
    return (int) $bits[0];
}

function require_admin(): int
{
    $uid = auth_uid();
    if ($uid === null) fail('Unauthorized', 401);
    return $uid;
}

/* ---------- input coercion ---------- */

function str_or(array $a, string $k, string $def = ''): string
{
    return isset($a[$k]) && is_scalar($a[$k]) ? trim((string) $a[$k]) : $def;
}

function int_or(array $a, string $k, int $def = 0): int
{
    return isset($a[$k]) && is_numeric($a[$k]) ? (int) $a[$k] : $def;
}

function float_or(array $a, string $k, float $def = 0.0): float
{
    return isset($a[$k]) && is_numeric($a[$k]) ? (float) $a[$k] : $def;
}

function bool_or(array $a, string $k, bool $def = false): bool
{
    if (!array_key_exists($k, $a)) return $def;
    $v = $a[$k];
    if (is_bool($v)) return $v;
    if (is_numeric($v)) return ((int) $v) !== 0;
    return in_array(strtolower((string) $v), ['1', 'true', 'yes', 'on'], true);
}

function arr_json(array $a, string $k): string
{
    $v = $a[$k] ?? [];
    return json_encode(is_array($v) ? array_values($v) : [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function json_arr(?string $s): array
{
    $v = json_decode((string) $s, true);
    return is_array($v) ? $v : [];
}

function slugify(string $s): string
{
    $s = strtolower(trim($s));
    $s = preg_replace('/[^a-z0-9\s-]/', '', $s) ?? '';
    $s = preg_replace('/[\s-]+/', '-', $s) ?? '';
    return substr(trim($s, '-'), 0, 60) ?: 'item-' . time();
}

function unique_slug(string $table, string $slug, ?int $exceptId = null): string
{
    $base = $slug;
    $i    = 1;
    while (true) {
        $sql  = "SELECT id FROM `$table` WHERE slug = ?" . ($exceptId !== null ? ' AND id <> ?' : '');
        $args = $exceptId !== null ? [$slug, $exceptId] : [$slug];
        $row  = db()->prepare($sql);
        $row->execute($args);
        if (!$row->fetch()) return $slug;
        $slug = $base . '-' . (++$i);
    }
}
