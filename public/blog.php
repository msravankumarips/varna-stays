<?php
// Varna Stays blog. Hostinger runs this file for /blog, /blog/<post> and /blog-sitemap.xml (see .htaccess).
// Posts live in Supabase (table blog_posts) and are written in the dashboard. The page design comes from
// _blog/*.html, which scripts/build.mjs writes, so the blog always matches the rest of the site.
// Google gets complete HTML, and a post is live within a minute of pressing Publish: no rebuild needed.
declare(strict_types=1);
require __DIR__ . '/_blog/render.php';

const SITE = 'https://varnastays.com';
const PER_PAGE = 24;
const FRESH = 60; // seconds before we ask the database again

// Public by design: row-level security only ever returns published posts to this key.
$api = getenv('VARNA_BLOG_API') ?: 'https://tkwbaoujiklnvwjovhzp.supabase.co';
$key = 'sb_publishable_5Hy-qcsR3TR-wJVe0KMn9Q__9qBALbq';

/** Rows from the database, kept for a minute. If the database is unreachable the last good copy is used. */
function rows(string $query): ?array {
  global $api, $key;
  $dir = sys_get_temp_dir() . '/varna-blog-' . substr(sha1(__DIR__), 0, 12);
  $file = "$dir/" . sha1($api . $query) . '.json';
  $read = function () use ($file) { $d = json_decode((string) @file_get_contents($file), true); return is_array($d) ? $d : null; };
  if (is_file($file) && time() - filemtime($file) < FRESH && ($hit = $read()) !== null) return $hit;
  $c = curl_init("$api/rest/v1/blog_posts?$query");
  curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 8, CURLOPT_HTTPHEADER => ["apikey: $key", 'Accept: application/json']]);
  $body = curl_exec($c);
  $ok = $body !== false && curl_getinfo($c, CURLINFO_RESPONSE_CODE) === 200;
  $data = $ok ? json_decode($body, true) : null;
  if (!is_array($data)) {
    error_log('Varna blog: database not reachable, using the saved copy');
    if (is_file($file)) @touch($file, time() - FRESH + 15); // try again in 15 seconds, not on every visit
    return $read() ?? saved($query);
  }
  if (!is_dir($dir)) @mkdir($dir, 0700, true);
  $tmp = "$file." . getmypid();
  if (@file_put_contents($tmp, $body) !== false) @rename($tmp, $file);
  return $data;
}

/** The first posts, shipped with the site, for when the database can't be read and nothing is saved yet. */
function saved(string $query): ?array {
  $posts = json_decode((string) @file_get_contents(__DIR__ . '/_blog/saved.json'), true);
  if (!is_array($posts)) return null;
  return preg_match('/slug=eq\.([a-z0-9-]+)/', $query, $m) ? array_values(array_filter($posts, fn($p) => $p['slug'] === $m[1])) : $posts;
}

function day(string $iso, string $format = 'j F Y'): string {
  return (new DateTimeImmutable($iso))->setTimezone(new DateTimeZone('Asia/Kolkata'))->format($format);
}

/** Absolute address and real size of a cover picture. */
function cover(array $p): array {
  $src = preg_match('#^/images/[\w/.-]+$#', $p['cover']) && !str_contains($p['cover'], '..') ? $p['cover'] : '/images/blog/home-evening.jpg';
  $size = @getimagesize(__DIR__ . $src) ?: [1600, 1000];
  return ['src' => $src, 'url' => SITE . $src, 'w' => $size[0], 'h' => $size[1], 'alt' => $p['cover_alt'] ?: $p['title']];
}

function card(array $p, string $class = ''): string {
  $c = cover($p);
  return '<a class="post-card ' . $class . '" href="/blog/' . h($p['slug']) . '" data-cursor="Read Story">'
    . '<div class="post-card-img"><img src="' . h($c['src']) . '" alt="' . h($c['alt']) . '" width="' . $c['w'] . '" height="' . $c['h'] . '" loading="lazy" decoding="async"></div>'
    . '<div class="chips">' . ($p['category'] ? '<span class="chip">' . h($p['category']) . '</span>' : '') . '<span class="post-date">' . day($p['published_at']) . '</span></div>'
    . '<h2>' . h($p['title']) . '</h2><p>' . h($p['description']) . '</p></a>';
}

function schema(array $nodes): string {
  return '<script type="application/ld+json">' . json_encode(['@context' => 'https://schema.org', '@graph' => $nodes], JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . '</script>';
}

function crumbs(array $trail): array {
  $items = [];
  foreach (array_merge([['Home', '/'], ['Blog', '/blog']], $trail) as $i => [$name, $path]) $items[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'item' => SITE . $path];
  return ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
}

function show(string $template, array $values, bool $index = true): never {
  $html = file_get_contents(__DIR__ . "/_blog/$template.html");
  if (!$index) $html = str_replace('content="max-image-preview:large"', 'content="noindex, follow"', $html);
  header('Content-Type: text/html; charset=utf-8');
  header('Cache-Control: public, max-age=0, must-revalidate');
  echo strtr($html, $values); // strtr goes over the page once, so text inside a post is never treated as a placeholder
  exit;
}

function lists(array $posts, string $title, string $note, bool $index, string $path = '/blog', string $older = ''): never {
  $first = $posts ? card(array_shift($posts), 'is-lead') : '';
  show('list', [
    '%%HEADING%%' => $title, '%%NOTE%%' => $note === '' ? '' : '<p class="blog-note">' . $note . '</p>', '%%PATH%%' => h($path),
    '%%LEAD%%' => $first, '%%CARDS%%' => implode('', array_map('card', $posts)), '%%OLDER%%' => $older, '%%SCHEMA%%' => schema([crumbs([])]),
  ], $index);
}

$all = rows('select=slug,title,description,category,cover,cover_alt,published_at,updated_at&status=eq.published&order=published_at.desc&limit=1000');

if (isset($_GET['sitemap'])) {
  if ($all === null) { http_response_code(503); header('Retry-After: 600'); exit; }
  header('Content-Type: application/xml; charset=utf-8');
  echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";
  if ($all) echo '  <url><loc>' . SITE . "/blog</loc></url>\n";
  foreach ($all as $p) echo '  <url><loc>' . SITE . '/blog/' . h($p['slug']) . '</loc><lastmod>' . day(max($p['updated_at'], $p['published_at']), 'c') . '</lastmod><image:image><image:loc>' . h(cover($p)['url']) . "</image:loc></image:image></url>\n";
  echo "</urlset>\n";
  exit;
}

if ($all === null) {
  http_response_code(503);
  header('Retry-After: 600');
  lists([], 'Blog', 'Our stories are taking a short break. Please try again in a few minutes.', false);
}

$slug = $_GET['slug'] ?? null;
if (!is_string($slug) || $slug === '') {
  $pages = max(1, (int) ceil(count($all) / PER_PAGE));
  $n = min($pages, max(1, (int) (is_string($_GET['page'] ?? null) ? $_GET['page'] : 1)));
  $links = ($n > 1 ? '<a class="btn btn-lg" href="/blog' . ($n > 2 ? '?page=' . ($n - 1) : '') . '">Newer Stories</a>' : '') . ($n < $pages ? '<a class="btn btn-lg" href="/blog?page=' . ($n + 1) . '">Older Stories</a>' : '');
  lists(array_slice($all, ($n - 1) * PER_PAGE, PER_PAGE), 'Blog', $all ? '' : 'The first stories are on their way.', (bool) $all, $n > 1 ? "/blog?page=$n" : '/blog', $links);
}

// only look up posts that are in the list, so made-up addresses never reach the database
$known = array_filter($all, fn($p) => $p['slug'] === $slug);
$post = $known ? (rows('select=*&status=eq.published&limit=1&slug=eq.' . rawurlencode($slug))[0] ?? null) : null;
if (!$post) {
  http_response_code(404);
  lists(array_slice($all, 0, 5), 'Not here', 'We couldn’t find that story. Here are our latest ones.', false);
}

$c = cover($post);
$url = SITE . '/blog/' . $post['slug'];
$words = str_word_count(strip_tags($post['body']));
$edited = day($post['updated_at'], 'Y-m-d') > day($post['published_at'], 'Y-m-d');
$others = array_filter($all, fn($p) => $p['slug'] !== $post['slug']);
$same = array_filter($others, fn($p) => $post['category'] !== '' && $p['category'] === $post['category']);
$more = array_slice(array_values(array_merge($same, array_udiff($others, $same, fn($a, $b) => strcmp($a['slug'], $b['slug'])))), 0, 2);

show('post', [
  '%%SEO_TITLE%%' => h($post['seo_title'] ?: $post['title'] . ' | Varna Stays'),
  '%%DESCRIPTION%%' => h($post['description']),
  '%%SLUG%%' => h($post['slug']),
  '%%TITLE%%' => h($post['title']),
  '%%COVER%%' => h($c['src']), '%%COVER_URL%%' => h($c['url']), '%%COVER_ALT%%' => h($c['alt']), '%%COVER_W%%' => (string) $c['w'], '%%COVER_H%%' => (string) $c['h'],
  '%%COVER_TYPE%%' => str_ends_with($c['src'], '.webp') ? 'image/webp' : (str_ends_with($c['src'], '.png') ? 'image/png' : 'image/jpeg'),
  '%%META%%' => ($post['category'] ? '<span class="chip">' . h($post['category']) . '</span>' : '') . '<span class="chip"><time datetime="' . day($post['published_at'], 'c') . '">' . day($post['published_at']) . '</time></span><span class="chip">' . max(1, (int) round($words / 220)) . ' min read</span>',
  '%%UPDATED%%' => $edited ? '<p class="note">Updated ' . day($post['updated_at']) . '</p>' : '',
  '%%BODY%%' => post_html($post['body']),
  '%%MORE%%' => $more ? '<section class="blog-more" data-bg="cream"><h2 class="sec-title">More stories</h2><div class="blog-grid">' . implode('', array_map('card', $more)) . '</div></section>' : '',
  '%%SCHEMA%%' => schema([
    [
      '@type' => 'BlogPosting', '@id' => "$url#post", 'mainEntityOfPage' => $url, 'headline' => $post['title'], 'description' => $post['description'], 'inLanguage' => 'en-IN',
      'datePublished' => day($post['published_at'], 'c'), 'dateModified' => day(max($post['updated_at'], $post['published_at']), 'c'),
      'image' => ['@type' => 'ImageObject', 'url' => $c['url'], 'width' => $c['w'], 'height' => $c['h'], 'caption' => $c['alt']],
      'author' => ['@type' => 'Organization', '@id' => SITE . '/#organization', 'name' => 'Varna Stays', 'url' => SITE . '/'],
      'publisher' => ['@type' => 'Organization', '@id' => SITE . '/#organization', 'name' => 'Varna Stays', 'logo' => ['@type' => 'ImageObject', 'url' => SITE . '/images/brand/logo-512.png', 'width' => 512, 'height' => 512]],
    ],
    crumbs([[$post['title'], '/blog/' . $post['slug']]]),
  ]),
]);
