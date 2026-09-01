<?php
/**
 * POST /api/upload.php  (multipart field "file") → admin: store a logo image
 * → { "url": "/uploads/logo-XXXXXX.png" }
 *
 * Always answers JSON — every known cPanel failure mode gets a plain-language error.
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

cors();

set_exception_handler(function (Throwable $e) {
    json_out(['error' => 'Upload failed: ' . $e->getMessage()], 500);
});

if (method() !== 'POST') fail('Method not allowed', 405);
require_admin();

/* When the body exceeds post_max_size, PHP silently empties $_FILES —
   detect it so the user gets the real cause instead of "no file". */
if (empty($_FILES['file']) || !is_uploaded_file($_FILES['file']['tmp_name'] ?? '')) {
    $sent = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($sent > 0) {
        fail('The file exceeds the server upload limits (post_max_size/upload_max_filesize). '
           . 'Raise them in cPanel → MultiPHP INI Editor (e.g. 8M) or choose a smaller image.');
    }
    fail('No file received. If this repeats, your host may block multipart uploads to this folder.');
}

$f = $_FILES['file'];
$err = (int) ($f['error'] ?? UPLOAD_ERR_NO_FILE);
if ($err !== UPLOAD_ERR_OK) {
    $why = [
        UPLOAD_ERR_INI_SIZE   => 'The file exceeds the server upload limits. Raise upload_max_filesize in cPanel → MultiPHP INI Editor.',
        UPLOAD_ERR_FORM_SIZE  => 'The file exceeds the form size limit.',
        UPLOAD_ERR_PARTIAL    => 'The file was only partially uploaded — try again.',
        UPLOAD_ERR_NO_TMP_DIR => 'The server is missing a temporary folder — contact your host.',
        UPLOAD_ERR_CANT_WRITE => 'The server could not write the file — check disk space and permissions.',
    ][$err] ?? ('Upload error code ' . $err);
    fail($why);
}
if (($f['size'] ?? 0) > 2 * 1024 * 1024) fail('File too large (max 2 MB).');

$allowed = [
    'image/png'     => 'png',
    'image/jpeg'    => 'jpg',
    'image/gif'     => 'gif',
    'image/webp'    => 'webp',
    'image/svg+xml' => 'svg',
];

/* mime_content_type can be disabled on some hosts — fall back to the extension */
$mime = function_exists('mime_content_type') ? (mime_content_type($f['tmp_name']) ?: '') : '';
if (!isset($allowed[$mime])) {
    $ext = strtolower(pathinfo($f['name'] ?? '', PATHINFO_EXTENSION));
    $byExt = array_flip($allowed);
    if ($ext === 'svg') $mime = 'image/svg+xml';
    elseif (isset($byExt[$ext])) $mime = $byExt[$ext];
}
if (!isset($allowed[$mime])) fail('Only PNG, JPG, GIF, WebP and SVG images are allowed.');

$dir = dirname(__DIR__) . '/uploads';
if (!is_dir($dir)) {
    @mkdir($dir, 0755, true);
    if (!is_dir($dir)) {
        fail('Could not create the uploads folder. Create public_html/uploads manually in cPanel File Manager (permissions 755), then retry.');
    }
}
if (!is_writable($dir)) {
    fail('public_html/uploads exists but is not writable. Set its permissions to 755 in cPanel File Manager, then retry.');
}

$name = 'logo-' . bin2hex(random_bytes(6)) . '.' . $allowed[$mime];
$dest = $dir . '/' . $name;

if (!move_uploaded_file($f['tmp_name'], $dest)) {
    /* last-ditch copy for unusual open_basedir setups */
    if (!@copy($f['tmp_name'], $dest)) fail('Failed to save the file — check that public_html/uploads is writable.');
}
@chmod($dest, 0644);

// Relative to the domain root — works on any cPanel subfolder layout.
json_out(['url' => '/uploads/' . $name], 201);
