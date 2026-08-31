<?php
/**
 * POST /api/upload.php  (multipart field "file") → admin: store a logo image
 * → { "url": "/uploads/logo-XXXXXX.png" }
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

if (method() !== 'POST') fail('Method not allowed', 405);
require_admin();

if (empty($_FILES['file']) || !is_uploaded_file($_FILES['file']['tmp_name'] ?? '')) {
    fail('No file uploaded.');
}

$f = $_FILES['file'];
if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) fail('Upload error code ' . (int) $f['error']);
if (($f['size'] ?? 0) > 2 * 1024 * 1024) fail('File too large (max 2 MB).');

$allowed = [
    'image/png'     => 'png',
    'image/jpeg'    => 'jpg',
    'image/gif'     => 'gif',
    'image/webp'    => 'webp',
    'image/svg+xml' => 'svg',
];
$mime = mime_content_type($f['tmp_name']) ?: '';
if (!isset($allowed[$mime])) fail('Only PNG, JPG, GIF, WebP and SVG images are allowed.');

$dir = dirname(__DIR__) . '/uploads';
if (!is_dir($dir)) {
    @mkdir($dir, 0755, true);
    if (!is_dir($dir)) fail('Could not create the uploads folder on the server.');
}

$name = 'logo-' . bin2hex(random_bytes(6)) . '.' . $allowed[$mime];
$dest = $dir . '/' . $name;

if (!move_uploaded_file($f['tmp_name'], $dest)) fail('Failed to save the file.');
@chmod($dest, 0644);

// Relative to the domain root — works on any cPanel subfolder layout.
json_out(['url' => '/uploads/' . $name], 201);
