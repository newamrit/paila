<?php
/**
 * GET /sitemap.php → XML sitemap of every public page.
 *
 * In live mode it queries the database for all active packages and published
 * blogs, so new content is indexed automatically. Upload to public_html/ and
 * point robots.txt at /sitemap.php (or rename the static sitemap.xml).
 */
require_once __DIR__ . '/api/db.php';

header('Content-Type: application/xml; charset=utf-8');

// Base URL — edit if your domain differs.
$BASE = 'https://pailanepal.com';

$esc = fn(string $s) => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');

$urls = [];

// Static pages: [path, changefreq, priority]
$pages = [
    ['',  'weekly',  '1.0'],
    ['#/packages', 'weekly',  '0.9'],
    ['#/blogs',    'weekly',  '0.8'],
    ['#/about',    'monthly', '0.7'],
    ['#/contact',  'monthly', '0.6'],
];
foreach ($pages as [$path, $freq, $prio]) {
    $urls[] = [$BASE . '/' . $path, $freq, $prio, date('Y-m-d')];
}

// All active packages
try {
    $rows = db()->query('SELECT slug FROM packages WHERE active = 1 ORDER BY featured DESC, id ASC')->fetchAll();
    foreach ($rows as $r) {
        $urls[] = [$BASE . '/#/packages/' . $r['slug'], 'weekly', '0.8', date('Y-m-d')];
    }
} catch (Throwable $e) { /* db unavailable — skip */ }

// All published blogs
try {
    $rows = db()->query('SELECT slug FROM blogs WHERE published = 1 ORDER BY created_at DESC')->fetchAll();
    foreach ($rows as $r) {
        $urls[] = [$BASE . '/#/blogs/' . $r['slug'], 'monthly', '0.7', date('Y-m-d')];
    }
} catch (Throwable $e) { /* db unavailable — skip */ }

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as [$loc, $freq, $prio, $mod]) {
    echo "  <url>\n";
    echo '    <loc>' . $esc($loc) . "</loc>\n";
    echo '    <lastmod>' . $mod . "</lastmod>\n";
    echo '    <changefreq>' . $freq . "</changefreq>\n";
    echo '    <priority>' . $prio . "</priority>\n";
    echo "  </url>\n";
}
echo "</urlset>\n";
