<?php
/**
 * ONE-TIME admin account creator for cPanel.
 *
 * Upload this file next to your api/ folder, open it once in the browser
 * (https://yourdomain.com/create_admin.php), then DELETE it immediately.
 */
require_once __DIR__ . '/api/db.php';

header('Content-Type: text/plain; charset=utf-8');

$ADMIN_NAME     = 'Paila Admin';
$ADMIN_USERNAME = 'admin';
$ADMIN_PASSWORD = 'admin123';   // ← CHANGE ME before running, then change again after first login

try {
    $hash = password_hash($ADMIN_PASSWORD, PASSWORD_DEFAULT);
    $stmt = db()->prepare(
        'INSERT INTO users (name, username, password_hash) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name)'
    );
    $stmt->execute([$ADMIN_NAME, $ADMIN_USERNAME, $hash]);

    echo "OK — admin account ready.\n";
    echo "Username: $ADMIN_USERNAME\n";
    echo "Password: $ADMIN_PASSWORD\n\n";
    echo "Now DELETE create_admin.php from the server and log in at /#/admin/login\n";
} catch (Throwable $e) {
    echo "FAILED: " . $e->getMessage() . "\n";
    echo "Check DB credentials in api/config.php and make sure schema.sql was imported.\n";
}
