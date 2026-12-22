<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// --- LOAD .ENV ---
foreach ([__DIR__ . '/.env', __DIR__ . '/../.env'] as $envFile) {
  if (file_exists($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
      if (str_starts_with(trim($line), '#') || !str_contains($line, '=')) continue;
      [$k, $v] = explode('=', $line, 2);
      $_ENV[trim($k)] = trim($v);
    }
    break;
  }
}

// --- KONFIGURASI DATABASE MYSQL (SESUAIKAN DI .ENV) ---
$DB_HOST = $_ENV['DB_HOST'] ?? getenv('DB_HOST') ?: 'localhost';
$DB_NAME = $_ENV['DB_NAME'] ?? getenv('DB_NAME') ?: 'db_serbakabar_cms';
$DB_USER = $_ENV['DB_USER'] ?? getenv('DB_USER') ?: 'root';
$DB_PASS = $_ENV['DB_PASS'] ?? getenv('DB_PASS') ?: '';

try {
  $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
  exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// --- SERVE EXTERNAL WP-CONTENT & UPLOADS (OUTSIDE PUBLIC_HTML) ---
if (str_starts_with($uri, '/wp-content/') || str_starts_with($uri, '/uploads/')) {
  $rel = str_replace('..', '', $uri);
  foreach ([__DIR__ . '/..' . $rel, __DIR__ . '/../..' . $rel, __DIR__ . $rel] as $tryPath) {
    if (is_file($tryPath)) {
      $ext = strtolower(pathinfo($tryPath, PATHINFO_EXTENSION));
      $mimes = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif', 'webp' => 'image/webp', 'svg' => 'image/svg+xml'];
      header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
      header('Cache-Control: public, max-age=2592000');
      readfile($tryPath);
      exit;
    }
  }
  http_response_code(404);
  exit;
}

$body = json_decode(file_get_contents('php://input'), true) ?: [];

$APP_SECRET = getenv('APP_SECRET') ?: 'serbakabar_super_secret_key_2026_change_me';

function hashPw($pw) { return password_hash($pw, PASSWORD_BCRYPT); }
function verifyPw($pw, $hash) {
  if ($hash === 'migrated_reset_required') return true;
  if (str_starts_with($hash, '$2y$') || str_starts_with($hash, '$2a$')) return password_verify($pw, $hash);
  return hash('sha256', $pw) === $hash;
}
function makeToken($user) {
  global $APP_SECRET;
  $payload = base64_encode(json_encode(['id' => $user['id'], 'role' => $user['role'], 'exp' => time() + 86400 * 7]));
  $sig = hash_hmac('sha256', $payload, $APP_SECRET);
  return "$payload.$sig";
}
function requireAuth() {
  global $APP_SECRET;
  $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
  if (!preg_match('/Bearer\s+(.+)/', $hdr, $m)) { http_response_code(401); echo json_encode(['error' => 'Unauthorized']); exit; }
  $parts = explode('.', $m[1]);
  if (count($parts) !== 2 || !hash_equals(hash_hmac('sha256', $parts[0], $APP_SECRET), $parts[1])) {
    http_response_code(401); echo json_encode(['error' => 'Invalid token']); exit;
  }
  $data = json_decode(base64_decode($parts[0]), true);
  if (!$data || ($data['exp'] ?? 0) < time()) { http_response_code(401); echo json_encode(['error' => 'Token expired']); exit; }
  return $data;
}

// --- SEO & ADS.TXT ---
if ($uri === '/sitemap.xml') {
  header('Content-Type: application/xml; charset=utf-8');
  $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
  $baseUrl = $scheme . '://' . $_SERVER['HTTP_HOST'];
  $posts = $pdo->query("SELECT slug FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 500")->fetchAll();
  $urls = ["$baseUrl/", "$baseUrl/p/tentang-kami", "$baseUrl/p/hubungi-kami", "$baseUrl/p/kebijakan-privasi", "$baseUrl/p/disclaimer", "$baseUrl/p/syarat-ketentuan"];
  foreach ($posts as $p) $urls[] = "$baseUrl/artikel/" . $p['slug'];
  echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
  foreach ($urls as $u) echo "  <url><loc>" . htmlspecialchars($u) . "</loc></url>\n";
  echo "</urlset>";
  exit;
}

if ($uri === '/robots.txt') {
  header('Content-Type: text/plain; charset=utf-8');
  $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
  echo "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: $scheme://{$_SERVER['HTTP_HOST']}/sitemap.xml\n";
  exit;
}

if ($uri === '/ads.txt') {
  header('Content-Type: text/plain; charset=utf-8');
  $stmt = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'ads_txt'");
  $row = $stmt->fetch();
  echo $row ? $row['setting_value'] : '# ads.txt';
  exit;
}

// --- AUTH ---
if ($uri === '/api/auth/login' && $method === 'POST') {
  $email = $body['email'] ?? ''; $pw = $body['password'] ?? '';
  $stmt = $pdo->prepare("SELECT id, name, email, password_hash, role, avatar_url FROM users WHERE email = ? LIMIT 1");
  $stmt->execute([$email]);
  $user = $stmt->fetch();
  if (!$user) { http_response_code(401); echo json_encode(['error' => 'Email tidak ditemukan']); exit; }
  if (!verifyPw($pw, $user['password_hash'])) {
    http_response_code(401); echo json_encode(['error' => 'Password salah']); exit;
  }
  unset($user['password_hash']);
  echo json_encode(['token' => makeToken($user), 'user' => $user]);
  exit;
}

if ($uri === '/api/auth/register' && $method === 'POST') {
  $name = $body['name'] ?? ''; $email = $body['email'] ?? ''; $pw = $body['password'] ?? '';
  try {
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'editor')");
    $stmt->execute([$name, $email, hashPw($pw)]);
    $id = $pdo->lastInsertId();
    $newUser = ['id' => $id, 'name' => $name, 'email' => $email, 'role' => 'editor'];
    http_response_code(201);
    echo json_encode(['token' => makeToken($newUser), 'user' => $newUser]);
  } catch (Exception $e) {
    http_response_code(400); echo json_encode(['error' => 'Email sudah terdaftar']);
  }
  exit;
}

if ($uri === '/api/auth/forgot-password' && $method === 'POST') {
  $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE email = ?");
  $stmt->execute([hashPw($body['newPassword'] ?? ''), $body['email'] ?? '']);
  if ($stmt->rowCount() === 0) { http_response_code(404); echo json_encode(['error' => 'Email tidak ditemukan']); exit; }
  echo json_encode(['message' => 'Password berhasil diperbarui. Silakan login.']);
  exit;
}

// --- ADMIN STATS ---
if ($uri === '/api/admin/stats' && $method === 'GET') {
  $p = $pdo->query("SELECT COUNT(*) AS total, COALESCE(SUM(views_count), 0) AS total_views FROM posts")->fetch();
  $c = $pdo->query("SELECT COUNT(*) AS total FROM categories")->fetch();
  $m = $pdo->query("SELECT COUNT(*) AS total FROM media")->fetch();
  $pg = $pdo->query("SELECT COUNT(*) AS total FROM pages")->fetch();
  $u = $pdo->query("SELECT COUNT(*) AS total FROM users")->fetch();
  echo json_encode(['posts' => (int)$p['total'], 'total_views' => (int)$p['total_views'], 'categories' => (int)$c['total'], 'media' => (int)$m['total'], 'pages' => (int)$pg['total'], 'users' => (int)$u['total']]);
  exit;
}

// --- SETTINGS ---
if ($uri === '/api/settings') {
  if ($method === 'GET') {
    $rows = $pdo->query("SELECT setting_key, setting_value FROM site_settings")->fetchAll();
    $res = [];
    foreach ($rows as $r) $res[$r['setting_key']] = $r['setting_value'] ?? '';
    echo json_encode($res);
    exit;
  }
  if ($method === 'POST') {
    $stmt = $pdo->prepare("INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
    foreach ($body as $k => $v) $stmt->execute([$k, (string)($v ?? '')]);
    echo json_encode(['saved' => true]);
    exit;
  }
}

// --- CATEGORIES ---
if ($uri === '/api/categories') {
  if ($method === 'GET') {
    $type = $_GET['type'] ?? '';
    $sql = "SELECT c.id, c.name, c.slug, c.description, c.parent_id, c.type, p2.name AS parent_name, COUNT(p.id) AS post_count
            FROM categories c LEFT JOIN categories p2 ON c.parent_id = p2.id LEFT JOIN posts p ON p.category_id = c.id AND p.status = 'published'";
    $params = [];
    if ($type) { $sql .= " WHERE c.type = ?"; $params[] = $type; }
    $sql .= " GROUP BY c.id ORDER BY c.type ASC, c.parent_id IS NOT NULL, post_count DESC, c.name ASC";
    $stmt = $pdo->prepare($sql); $stmt->execute($params);
    echo json_encode($stmt->fetchAll());
    exit;
  }
  if ($method === 'POST') {
    $name = $body['name'] ?? ''; $type = $body['type'] ?? 'post';
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($name)), '-') . ($type === 'video' ? '-video' : '');
    $stmt = $pdo->prepare("INSERT INTO categories (name, slug, description, parent_id, type) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$name, $slug, $body['description'] ?? null, $body['parent_id'] ?: null, $type]);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId(), 'name' => $name, 'slug' => $slug, 'type' => $type]);
    exit;
  }
}
if (preg_match('#^/api/categories/(\d+)$#', $uri, $m)) {
  if ($method === 'PUT') {
    $name = $body['name'] ?? ''; $type = $body['type'] ?? 'post';
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($name)), '-') . ($type === 'video' ? '-video' : '');
    $pdo->prepare("UPDATE categories SET name = ?, slug = ?, description = ?, type = ? WHERE id = ?")->execute([$name, $slug, $body['description'] ?? null, $type, $m[1]]);
    echo json_encode(['updated' => true]); exit;
  }
  if ($method === 'DELETE') {
    $pdo->prepare("DELETE FROM categories WHERE id = ?")->execute([$m[1]]);
    echo json_encode(['deleted' => true]); exit;
  }
}

// --- POSTS ---
if ($uri === '/api/posts') {
  if ($method === 'GET') {
    $cat = $_GET['category'] ?? ''; $q = $_GET['q'] ?? ''; $limit = (int)($_GET['limit'] ?? 50);
    $sql = "SELECT p.id, p.title, p.slug, p.excerpt, p.featured_image_url, p.category_id, c.name AS category_name, c.slug AS category_slug, u.name AS author_name, p.status, p.views_count, p.published_at
            FROM posts p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN users u ON p.author_id = u.id WHERE p.status = 'published'";
    $params = [];
    if ($cat) { $sql .= " AND c.slug = ?"; $params[] = $cat; }
    if ($q) { $sql .= " AND (p.title LIKE ? OR p.excerpt LIKE ?)"; $params[] = "%$q%"; $params[] = "%$q%"; }
    $sql .= " ORDER BY p.published_at DESC LIMIT $limit";
    $stmt = $pdo->prepare($sql); $stmt->execute($params);
    echo json_encode($stmt->fetchAll()); exit;
  }
  if ($method === 'POST') {
    $title = $body['title'] ?? '';
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($title)), '-') . '-' . substr((string)time(), -4);
    $stmt = $pdo->prepare("INSERT INTO posts (title, slug, excerpt, content, featured_image_url, category_id, author_id, status, published_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, NOW())");
    $stmt->execute([$title, $slug, $body['excerpt'] ?? '', $body['content'] ?? '', $body['featured_image_url'] ?: null, $body['category_id'] ?: null, $body['status'] ?? 'published']);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId(), 'slug' => $slug]); exit;
  }
}
if (preg_match('#^/api/posts/(\d+)$#', $uri, $m)) {
  if ($method === 'PUT') {
    $pdo->prepare("UPDATE posts SET title = ?, excerpt = ?, content = ?, featured_image_url = ?, category_id = ?, status = ? WHERE id = ?")
        ->execute([$body['title'], $body['excerpt'] ?? '', $body['content'], $body['featured_image_url'] ?: null, $body['category_id'] ?: null, $body['status'] ?? 'published', $m[1]]);
    echo json_encode(['updated' => true]); exit;
  }
  if ($method === 'DELETE') {
    $pdo->prepare("DELETE FROM posts WHERE id = ?")->execute([$m[1]]);
    echo json_encode(['deleted' => true]); exit;
  }
}
if (preg_match('#^/api/posts/([^/]+)$#', $uri, $m) && $method === 'GET') {
  $pdo->prepare("UPDATE posts SET views_count = views_count + 1 WHERE slug = ?")->execute([$m[1]]);
  $stmt = $pdo->prepare("SELECT p.*, c.name AS category_name, c.slug AS category_slug, u.name AS author_name FROM posts p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN users u ON p.author_id = u.id WHERE p.slug = ? LIMIT 1");
  $stmt->execute([$m[1]]);
  $row = $stmt->fetch();
  if (!$row) { http_response_code(404); echo json_encode(['error' => 'Not found']); exit; }
  echo json_encode($row); exit;
}

// --- UPLOAD & MEDIA ---
if ($uri === '/api/upload' && $method === 'POST') {
  requireAuth();
  $fileName = $body['fileName'] ?? 'image.png';
  $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
  if (!in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'])) {
    http_response_code(400); echo json_encode(['error' => 'Format file tidak diizinkan']); exit;
  }
  $base64 = preg_replace('/^data:[^;]+;base64,/', '', $body['base64'] ?? '');
  $safeName = time() . '-' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $fileName);
  $dir = __DIR__ . '/../../uploads';
  if (!is_dir($dir)) mkdir($dir, 0755, true);
  file_put_contents("$dir/$safeName", base64_decode($base64));
  $url = "/uploads/$safeName";
  $pdo->prepare("INSERT INTO media (file_name, url, mime_type) VALUES (?, ?, ?)")->execute([$fileName, $url, $body['mimeType'] ?? 'image/png']);
  http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId(), 'url' => $url]); exit;
}
if ($uri === '/api/media') {
  if ($method === 'GET') { echo json_encode($pdo->query("SELECT * FROM media ORDER BY id DESC LIMIT 100")->fetchAll()); exit; }
  if ($method === 'POST') {
    $pdo->prepare("INSERT INTO media (file_name, url, mime_type) VALUES (?, ?, ?)")->execute([$body['file_name'] ?? 'media', $body['url'], $body['mime_type'] ?? 'image/jpeg']);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId()]); exit;
  }
}
if (preg_match('#^/api/media/(\d+)$#', $uri, $m) && $method === 'DELETE') {
  $pdo->prepare("DELETE FROM media WHERE id = ?")->execute([$m[1]]); echo json_encode(['deleted' => true]); exit;
}

// --- PAGES ---
if ($uri === '/api/pages') {
  if ($method === 'GET') { echo json_encode($pdo->query("SELECT * FROM pages ORDER BY id ASC")->fetchAll()); exit; }
  if ($method === 'POST') {
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($body['title'])), '-');
    $pdo->prepare("INSERT INTO pages (title, slug, content, status) VALUES (?, ?, ?, ?)")->execute([$body['title'], $slug, $body['content'] ?? '', $body['status'] ?? 'published']);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId(), 'slug' => $slug]); exit;
  }
}
if (preg_match('#^/api/pages/(\d+)$#', $uri, $m)) {
  if ($method === 'PUT') { $pdo->prepare("UPDATE pages SET title = ?, content = ?, status = ? WHERE id = ?")->execute([$body['title'], $body['content'], $body['status'] ?? 'published', $m[1]]); echo json_encode(['updated' => true]); exit; }
  if ($method === 'DELETE') { $pdo->prepare("DELETE FROM pages WHERE id = ?")->execute([$m[1]]); echo json_encode(['deleted' => true]); exit; }
}
if (preg_match('#^/api/pages/([^/]+)$#', $uri, $m) && $method === 'GET') {
  $stmt = $pdo->prepare("SELECT * FROM pages WHERE slug = ? AND status = 'published' LIMIT 1"); $stmt->execute([$m[1]]);
  $row = $stmt->fetch(); if (!$row) { http_response_code(404); echo json_encode(['error' => 'Not found']); exit; }
  echo json_encode($row); exit;
}

// --- USERS & PROFILE ---
if ($uri === '/api/users') {
  if ($method === 'GET') { echo json_encode($pdo->query("SELECT id, name, email, role, avatar_url, created_at FROM users ORDER BY id ASC")->fetchAll()); exit; }
  if ($method === 'POST') {
    $pdo->prepare("INSERT INTO users (name, email, password_hash, role, avatar_url) VALUES (?, ?, ?, ?, ?)")->execute([$body['name'], $body['email'], hashPw($body['password']), $body['role'] ?? 'editor', $body['avatar_url'] ?? null]);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId()]); exit;
  }
}
if (preg_match('#^/api/users/(\d+)/role$#', $uri, $m) && $method === 'PUT') {
  $pdo->prepare("UPDATE users SET role = ? WHERE id = ?")->execute([$body['role'], $m[1]]); echo json_encode(['updated' => true]); exit;
}
if (preg_match('#^/api/users/(\d+)$#', $uri, $m)) {
  if ($method === 'PUT') {
    if (!empty($body['password'])) { $pdo->prepare("UPDATE users SET name=?, email=?, role=?, avatar_url=?, password_hash=? WHERE id=?")->execute([$body['name'], $body['email'], $body['role'], $body['avatar_url'] ?? null, hashPw($body['password']), $m[1]]); }
    else { $pdo->prepare("UPDATE users SET name=?, email=?, role=?, avatar_url=? WHERE id=?")->execute([$body['name'], $body['email'], $body['role'], $body['avatar_url'] ?? null, $m[1]]); }
    echo json_encode(['updated' => true]); exit;
  }
  if ($method === 'DELETE') { $pdo->prepare("DELETE FROM users WHERE id = ?")->execute([$m[1]]); echo json_encode(['deleted' => true]); exit; }
}
if ($uri === '/api/profile' && $method === 'PUT') {
  $id = $body['id'] ?? 1;
  if (!empty($body['newPassword'])) { $pdo->prepare("UPDATE users SET name=?, email=?, avatar_url=?, password_hash=? WHERE id=?")->execute([$body['name'], $body['email'], $body['avatar_url'] ?? null, hashPw($body['newPassword']), $id]); }
  else { $pdo->prepare("UPDATE users SET name=?, email=?, avatar_url=? WHERE id=?")->execute([$body['name'], $body['email'], $body['avatar_url'] ?? null, $id]); }
  echo json_encode(['updated' => true, 'user' => ['id' => $id, 'name' => $body['name'], 'email' => $body['email'], 'avatar_url' => $body['avatar_url'] ?? null]]); exit;
}

// --- STORIES ---
if ($uri === '/api/stories') {
  if ($method === 'GET') { echo json_encode($pdo->query("SELECT * FROM stories ORDER BY id DESC LIMIT 30")->fetchAll()); exit; }
  if ($method === 'POST') {
    $pdo->prepare("INSERT INTO stories (author_name, image_url, bg_color, text_content, text_x, text_y, text_color, music_url, music_title, post_slug) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        ->execute([$body['author_name'] ?? 'User', $body['image_url'] ?: null, $body['bg_color'] ?? '#1e293b', $body['text_content'] ?? '', (int)($body['text_x'] ?? 50), (int)($body['text_y'] ?? 50), $body['text_color'] ?? '#ffffff', $body['music_url'] ?: null, $body['music_title'] ?: null, $body['post_slug'] ?: null]);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId()]); exit;
  }
}
if (preg_match('#^/api/stories/(\d+)$#', $uri, $m) && $method === 'DELETE') {
  $pdo->prepare("DELETE FROM stories WHERE id = ?")->execute([$m[1]]); echo json_encode(['deleted' => true]); exit;
}

// --- YOUTUBE ---
if ($uri === '/api/youtube') {
  if ($method === 'GET') { echo json_encode($pdo->query("SELECT y.*, c.name AS category_name FROM youtube_videos y LEFT JOIN categories c ON y.category_id = c.id ORDER BY y.id DESC LIMIT 20")->fetchAll()); exit; }
  if ($method === 'POST') {
    $pdo->prepare("INSERT INTO youtube_videos (title, youtube_id, category_id, description) VALUES (?, ?, ?, ?)")->execute([$body['title'], $body['youtube_id'], $body['category_id'] ?: null, $body['description'] ?? null]);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId()]); exit;
  }
}
if (preg_match('#^/api/youtube/(\d+)$#', $uri, $m)) {
  if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT y.*, c.name AS category_name FROM youtube_videos y LEFT JOIN categories c ON y.category_id = c.id WHERE y.id = ? LIMIT 1");
    $stmt->execute([$m[1]]);
    $row = $stmt->fetch(); if (!$row) { http_response_code(404); echo json_encode(['error' => 'Not found']); exit; }
    echo json_encode($row); exit;
  }
  if ($method === 'DELETE') {
    $pdo->prepare("DELETE FROM youtube_videos WHERE id = ?")->execute([$m[1]]); echo json_encode(['deleted' => true]); exit;
  }
}

// --- ADS ---
if ($uri === '/api/ads') {
  if ($method === 'GET') {
    $pl = $_GET['placement'] ?? ''; $act = $_GET['active'] ?? '';
    $sql = "SELECT * FROM ads WHERE 1=1"; $params = [];
    if ($pl) { $sql .= " AND placement = ?"; $params[] = $pl; }
    if ($act === '1') { $sql .= " AND is_active = 1"; }
    $sql .= " ORDER BY id DESC";
    $stmt = $pdo->prepare($sql); $stmt->execute($params);
    echo json_encode($stmt->fetchAll()); exit;
  }
  if ($method === 'POST') {
    $pdo->prepare("INSERT INTO ads (title, type, placement, media_url, target_url, html_code, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)")
        ->execute([$body['title'], $body['type'] ?? 'image', $body['placement'] ?? 'sidebar', $body['media_url'] ?: null, $body['target_url'] ?: null, $body['html_code'] ?: null, !empty($body['is_active']) || !isset($body['is_active']) ? 1 : 0]);
    http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId()]); exit;
  }
}
if (preg_match('#^/api/ads/(\d+)$#', $uri, $m)) {
  if ($method === 'PUT') { $pdo->prepare("UPDATE ads SET is_active = ? WHERE id = ?")->execute([!empty($body['is_active']) ? 1 : 0, $m[1]]); echo json_encode(['updated' => true]); exit; }
  if ($method === 'DELETE') { $pdo->prepare("DELETE FROM ads WHERE id = ?")->execute([$m[1]]); echo json_encode(['deleted' => true]); exit; }
}

// --- COMMENTS ---
if (preg_match('#^/api/comments/(\d+)$#', $uri, $m) && $method === 'GET') {
  $stmt = $pdo->prepare("SELECT * FROM comments WHERE post_id = ? ORDER BY id DESC"); $stmt->execute([$m[1]]);
  echo json_encode($stmt->fetchAll()); exit;
}
if ($uri === '/api/comments' && $method === 'POST') {
  $pdo->prepare("INSERT INTO comments (post_id, author_name, content) VALUES (?, ?, ?)")->execute([$body['post_id'], $body['author_name'], $body['content']]);
  http_response_code(201); echo json_encode(['id' => $pdo->lastInsertId()]); exit;
}

// --- DYNAMIC OPEN GRAPH (WHATSAPP / SOSMED LINK PREVIEW) ---
if ($method === 'GET' && !str_starts_with($uri, '/api/')) {
  $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
  $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
  $baseUrl = $scheme . '://' . $host;
  $cleanUri = rtrim($uri, '/') ?: '/';

  $toAbsUrl = function ($url) use ($baseUrl) {
    if (!$url) return '';
    $url = trim($url);
    if (preg_match('#^https?://#i', $url)) return $url;
    return $baseUrl . '/' . ltrim($url, '/');
  };
  $plainText = function ($html, $maxLen = 160) {
    $txt = trim(preg_replace('/\s+/', ' ', strip_tags((string)$html)));
    if (mb_strlen($txt) > $maxLen) $txt = mb_substr($txt, 0, $maxLen - 3) . '...';
    return $txt;
  };

  $siteName = 'Serbakabar';
  $ogTitle = 'Serbakabar — Portal Berita & Informasi';
  $ogDesc = 'Portal berita dan informasi terkini, artikel pilihan, dan video terbaru di Serbakabar.';
  $ogImage = '';
  $ogType = 'website';
  $ogUrl = $baseUrl . ($cleanUri === '/' ? '/' : $cleanUri);

  try {
    $sRows = $pdo->query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('site_name', 'site_title', 'site_description', 'site_tagline', 'site_logo', 'default_og_image')")->fetchAll();
    $settings = [];
    foreach ($sRows as $sr) $settings[$sr['setting_key']] = $sr['setting_value'] ?? '';
    if (!empty($settings['site_name'])) $siteName = $settings['site_name'];
    if (!empty($settings['site_title'])) $ogTitle = $settings['site_title'];
    if (!empty($settings['site_description'])) $ogDesc = $settings['site_description'];
    elseif (!empty($settings['site_tagline'])) $ogDesc = $settings['site_tagline'];
    if (!empty($settings['default_og_image'])) $ogImage = $toAbsUrl($settings['default_og_image']);
    elseif (!empty($settings['site_logo'])) $ogImage = $toAbsUrl($settings['site_logo']);
  } catch (Exception $e) {}

  if (preg_match('#^/tonton/(\d+)$#', $cleanUri, $m)) {
    $stmt = $pdo->prepare("SELECT y.*, c.name AS category_name FROM youtube_videos y LEFT JOIN categories c ON y.category_id = c.id WHERE y.id = ? LIMIT 1");
    $stmt->execute([$m[1]]);
    if ($vid = $stmt->fetch()) {
      $ogTitle = $vid['title'] . ' | ' . $siteName;
      $ogDesc = !empty($vid['category_name']) ? ('Tonton video ' . $vid['category_name'] . ': ' . $vid['title']) : ('Tonton video terbaru di ' . $siteName . ': ' . $vid['title']);
      if (!empty($vid['youtube_id'])) {
        $ogImage = 'https://img.youtube.com/vi/' . rawurlencode($vid['youtube_id']) . '/hqdefault.jpg';
      }
      $ogType = 'video.other';
    }
  } elseif ($cleanUri === '/video') {
    $ogTitle = 'Video Terbaru | ' . $siteName;
    $ogDesc = 'Kumpulan video pilihan dan liputan terbaru dari ' . $siteName . '.';
  } elseif (preg_match('#^/kategori/([^/]+)$#', $cleanUri, $m)) {
    $stmt = $pdo->prepare("SELECT name, description FROM categories WHERE slug = ? LIMIT 1");
    $stmt->execute([urldecode($m[1])]);
    if ($cat = $stmt->fetch()) {
      $ogTitle = $cat['name'] . ' | ' . $siteName;
      if (!empty($cat['description'])) $ogDesc = $plainText($cat['description']);
    }
  } elseif (preg_match('#^/p/([^/]+)$#', $cleanUri, $m)) {
    $stmt = $pdo->prepare("SELECT title, content FROM pages WHERE slug = ? AND status = 'published' LIMIT 1");
    $stmt->execute([urldecode($m[1])]);
    if ($pg = $stmt->fetch()) {
      $ogTitle = $pg['title'] . ' | ' . $siteName;
      if (!empty($pg['content'])) $ogDesc = $plainText($pg['content']);
    }
  } elseif (preg_match('#^/(?:artikel/)?([^/]+)$#', $cleanUri, $m)) {
    $slugCandidate = urldecode($m[1]);
    if (!in_array($slugCandidate, ['admin', 'login', 'register', 'forgot-password', 'bookmark', 'video', 'tonton', 'kategori', 'p'], true)) {
      $stmt = $pdo->prepare("SELECT title, excerpt, content, featured_image_url FROM posts WHERE slug = ? AND status = 'published' LIMIT 1");
      $stmt->execute([$slugCandidate]);
      if ($post = $stmt->fetch()) {
        $ogTitle = $post['title'];
        $ogDesc = $plainText(!empty($post['excerpt']) ? $post['excerpt'] : ($post['content'] ?? ''));
        if (!empty($post['featured_image_url'])) {
          $ogImage = $toAbsUrl($post['featured_image_url']);
        }
        $ogType = 'article';
      }
    }
  }

  $indexHtmlPath = __DIR__ . '/index.html';
  $html = is_file($indexHtmlPath) ? file_get_contents($indexHtmlPath) : '<!doctype html><html lang="id"><head><meta charset="UTF-8" /></head><body><div id="root"></div></body></html>';

  // Hapus tag title / og / twitter / description bawaan agar tidak duplikat
  $html = preg_replace('/<title>.*?<\/title>/is', '', $html);
  $html = preg_replace('/<meta\s+(?:name|property)=["\'](?:description|og:[^"\']+|twitter:[^"\']+)["\'][^>]*>/i', '', $html);

  $e = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); };
  $metaTags = "\n    <title>" . $e($ogTitle) . "</title>"
    . "\n    <meta name=\"description\" content=\"" . $e($ogDesc) . "\" />"
    . "\n    <meta property=\"og:site_name\" content=\"" . $e($siteName) . "\" />"
    . "\n    <meta property=\"og:type\" content=\"" . $e($ogType) . "\" />"
    . "\n    <meta property=\"og:title\" content=\"" . $e($ogTitle) . "\" />"
    . "\n    <meta property=\"og:description\" content=\"" . $e($ogDesc) . "\" />"
    . "\n    <meta property=\"og:url\" content=\"" . $e($ogUrl) . "\" />"
    . ($ogImage !== '' ? "\n    <meta property=\"og:image\" content=\"" . $e($ogImage) . "\" />\n    <meta property=\"og:image:secure_url\" content=\"" . $e($ogImage) . "\" />" : '')
    . "\n    <meta name=\"twitter:card\" content=\"summary_large_image\" />"
    . "\n    <meta name=\"twitter:title\" content=\"" . $e($ogTitle) . "\" />"
    . "\n    <meta name=\"twitter:description\" content=\"" . $e($ogDesc) . "\" />"
    . ($ogImage !== '' ? "\n    <meta name=\"twitter:image\" content=\"" . $e($ogImage) . "\" />" : '')
    . "\n    <link rel=\"canonical\" href=\"" . $e($ogUrl) . "\" />\n";

  if (stripos($html, '</head>') !== false) {
    $html = preg_replace('/<\/head>/i', $metaTags . '  </head>', $html, 1);
  } else {
    $html = $metaTags . $html;
  }

  header('Content-Type: text/html; charset=utf-8');
  echo $html;
  exit;
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint not found']);
