import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
fs.mkdirSync(path.join(process.cwd(), 'public', 'uploads'), { recursive: true });
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_serbakabar_cms',
  waitForConnections: true,
  connectionLimit: 10,
});

function hashPassword(pw) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

// --- AUTH ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email dan password wajib diisi' });
  const [rows] = await pool.query('SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1', [email]);
  const user = rows[0];
  if (!user) return res.status(401).json({ error: 'Email tidak ditemukan' });

  const hashed = hashPassword(password);
  if (user.password_hash !== hashed && user.password_hash !== 'migrated_reset_required') {
    return res.status(401).json({ error: 'Password salah' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Semua field wajib diisi' });
  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hashPassword(password), 'editor']
    );
    const token = crypto.randomBytes(24).toString('hex');
    res.status(201).json({ token, user: { id: result.insertId, name, email, role: 'editor' } });
  } catch {
    res.status(400).json({ error: 'Email sudah terdaftar' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) return res.status(400).json({ error: 'Email dan password baru wajib diisi' });
  const [result] = await pool.query('UPDATE users SET password_hash = ? WHERE email = ?', [hashPassword(newPassword), email]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Email tidak ditemukan' });
  res.json({ message: 'Password berhasil diperbarui. Silakan login.' });
});

// --- ADMIN STATS ---
app.get('/api/admin/stats', async (_req, res) => {
  const [[posts]] = await pool.query('SELECT COUNT(*) AS total, COALESCE(SUM(views_count), 0) AS total_views FROM posts');
  const [[cats]] = await pool.query('SELECT COUNT(*) AS total FROM categories');
  const [[media]] = await pool.query('SELECT COUNT(*) AS total FROM media');
  const [[pages]] = await pool.query('SELECT COUNT(*) AS total FROM pages');
  const [[users]] = await pool.query('SELECT COUNT(*) AS total FROM users');
  res.json({
    posts: posts.total,
    total_views: posts.total_views,
    categories: cats.total,
    media: media.total,
    pages: pages.total,
    users: users.total,
  });
});

// --- SETTINGS ---
app.get('/api/settings', async (_req, res) => {
  const [rows] = await pool.query('SELECT setting_key, setting_value FROM site_settings');
  const settings = {};
  for (const r of rows) settings[r.setting_key] = r.setting_value ?? '';
  res.json(settings);
});

app.post('/api/settings', async (req, res) => {
  for (const [k, v] of Object.entries(req.body)) {
    await pool.query(
      'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
      [k, String(v ?? '')]
    );
  }
  res.json({ saved: true });
});

// --- CATEGORIES ---
app.get('/api/categories', async (req, res) => {
  const { type } = req.query;
  let sql = `
    SELECT c.id, c.name, c.slug, c.description, c.parent_id, c.type, p2.name AS parent_name, COUNT(p.id) AS post_count
    FROM categories c
    LEFT JOIN categories p2 ON c.parent_id = p2.id
    LEFT JOIN posts p ON p.category_id = c.id AND p.status = 'published'
  `;
  const params = [];
  if (type) {
    sql += ' WHERE c.type = ?';
    params.push(type);
  }
  sql += ' GROUP BY c.id ORDER BY c.type ASC, c.parent_id IS NOT NULL, post_count DESC, c.name ASC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

app.post('/api/categories', async (req, res) => {
  const { name, description, parent_id = null, type = 'post' } = req.body;
  if (!name) return res.status(400).json({ error: 'Nama kategori wajib diisi' });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (type === 'video' ? '-video' : '');
  const [result] = await pool.query(
    'INSERT INTO categories (name, slug, description, parent_id, type) VALUES (?, ?, ?, ?, ?)',
    [name, slug, description || null, parent_id || null, type]
  );
  res.status(201).json({ id: result.insertId, name, slug, type });
});

app.delete('/api/categories/:id', async (req, res) => {
  await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

// --- POSTS ---
app.get('/api/posts', async (req, res) => {
  const { category, q, limit = 50 } = req.query;
  let sql = `
    SELECT p.id, p.title, p.slug, p.excerpt, p.featured_image_url, p.category_id,
           c.name AS category_name, c.slug AS category_slug,
           u.name AS author_name, p.status, p.views_count, p.published_at
    FROM posts p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published'
  `;
  const params = [];
  if (category) { sql += ' AND c.slug = ?'; params.push(category); }
  if (q) { sql += ' AND (p.title LIKE ? OR p.excerpt LIKE ?)'; params.push(`%${q}%`, `%${q}%`); }
  sql += ' ORDER BY p.published_at DESC LIMIT ?';
  params.push(Number(limit));
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

app.get('/api/posts/:slug', async (req, res) => {
  await pool.query('UPDATE posts SET views_count = views_count + 1 WHERE slug = ?', [req.params.slug]);
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, u.name AS author_name
     FROM posts p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN users u ON p.author_id = u.id
     WHERE p.slug = ? LIMIT 1`,
    [req.params.slug]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

app.post('/api/posts', async (req, res) => {
  const { title, excerpt, content, featured_image_url, category_id, status = 'published' } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-4);
  const [result] = await pool.query(
    `INSERT INTO posts (title, slug, excerpt, content, featured_image_url, category_id, author_id, status, published_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, NOW())`,
    [title, slug, excerpt || '', content, featured_image_url || null, category_id || null, status]
  );
  res.status(201).json({ id: result.insertId, slug });
});

app.delete('/api/posts/:id', async (req, res) => {
  await pool.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

app.put('/api/posts/:id', async (req, res) => {
  const { title, excerpt, content, featured_image_url, category_id, status = 'published' } = req.body;
  await pool.query(
    `UPDATE posts SET title = ?, excerpt = ?, content = ?, featured_image_url = ?, category_id = ?, status = ? WHERE id = ?`,
    [title, excerpt || '', content, featured_image_url || null, category_id || null, status, req.params.id]
  );
  res.json({ updated: true });
});

app.put('/api/categories/:id', async (req, res) => {
  const { name, description, type = 'post' } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (type === 'video' ? '-video' : '');
  await pool.query('UPDATE categories SET name = ?, slug = ?, description = ?, type = ? WHERE id = ?', [name, slug, description || null, type, req.params.id]);
  res.json({ updated: true });
});

// --- UPLOAD IMAGE TO MEDIA LIBRARY ---
app.post('/api/upload', async (req, res) => {
  try {
    const { fileName = 'image.png', base64, mimeType = 'image/png' } = req.body;
    if (!base64) return res.status(400).json({ error: 'File gambar wajib dipilih' });
    const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '');
    const safeName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const filePath = path.join(process.cwd(), 'public', 'uploads', safeName);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, Buffer.from(cleanBase64, 'base64'));
    const url = `/uploads/${safeName}`;
    let insertId = null;
    try {
      const [result] = await pool.query(
        'INSERT INTO media (file_name, url, mime_type) VALUES (?, ?, ?)',
        [fileName, url, mimeType]
      );
      insertId = result.insertId;
    } catch (dbErr) {
      console.warn('Media table insert warning (non-fatal):', dbErr.message);
    }
    res.status(201).json({ id: insertId, url });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// --- MEDIA ---
app.get('/api/media', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM media ORDER BY id DESC LIMIT 60');
  res.json(rows);
});

app.post('/api/media', async (req, res) => {
  const { file_name, url, mime_type = 'image/jpeg' } = req.body;
  if (!url) return res.status(400).json({ error: 'URL media wajib diisi' });
  const [result] = await pool.query('INSERT INTO media (file_name, url, mime_type) VALUES (?, ?, ?)', [file_name || 'media', url, mime_type]);
  res.status(201).json({ id: result.insertId });
});

app.delete('/api/media/:id', async (req, res) => {
  await pool.query('DELETE FROM media WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

// --- PAGES ---
app.get('/api/pages', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM pages ORDER BY id ASC');
  res.json(rows);
});

app.post('/api/pages', async (req, res) => {
  const { title, content, status = 'published' } = req.body;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const [result] = await pool.query('INSERT INTO pages (title, slug, content, status) VALUES (?, ?, ?, ?)', [title, slug, content || '', status]);
  res.status(201).json({ id: result.insertId, slug });
});

app.put('/api/pages/:id', async (req, res) => {
  const { title, content, status = 'published' } = req.body;
  await pool.query('UPDATE pages SET title = ?, content = ?, status = ? WHERE id = ?', [title, content, status, req.params.id]);
  res.json({ updated: true });
});

app.delete('/api/pages/:id', async (req, res) => {
  await pool.query('DELETE FROM pages WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

app.get('/api/pages/:slug', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM pages WHERE slug = ? AND status = "published" LIMIT 1', [req.params.slug]);
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// --- USERS & PROFILE ---
app.get('/api/users', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, role, avatar_url, created_at FROM users ORDER BY id ASC');
  res.json(rows);
});

app.post('/api/users', async (req, res) => {
  const { name, email, password, role = 'editor', avatar_url = null } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Semua field wajib diisi' });
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, role, avatar_url) VALUES (?, ?, ?, ?, ?)',
    [name, email, hashPassword(password), role, avatar_url]
  );
  res.status(201).json({ id: result.insertId });
});

app.put('/api/users/:id', async (req, res) => {
  const { name, email, role, password, avatar_url } = req.body;
  if (password) {
    await pool.query('UPDATE users SET name = ?, email = ?, role = ?, avatar_url = ?, password_hash = ? WHERE id = ?', [name, email, role, avatar_url || null, hashPassword(password), req.params.id]);
  } else {
    await pool.query('UPDATE users SET name = ?, email = ?, role = ?, avatar_url = ? WHERE id = ?', [name, email, role, avatar_url || null, req.params.id]);
  }
  res.json({ updated: true });
});

app.put('/api/users/:id/role', async (req, res) => {
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [req.body.role, req.params.id]);
  res.json({ updated: true });
});

app.delete('/api/users/:id', async (req, res) => {
  await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

app.put('/api/profile', async (req, res) => {
  const { id = 1, name, email, avatar_url, newPassword } = req.body;
  if (newPassword) {
    await pool.query('UPDATE users SET name = ?, email = ?, avatar_url = ?, password_hash = ? WHERE id = ?', [name, email, avatar_url || null, hashPassword(newPassword), id]);
  } else {
    await pool.query('UPDATE users SET name = ?, email = ?, avatar_url = ? WHERE id = ?', [name, email, avatar_url || null, id]);
  }
  res.json({ updated: true, user: { id, name, email, avatar_url } });
});

// --- STORIES ---
app.get('/api/stories', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM stories ORDER BY id DESC LIMIT 30');
  res.json(rows);
});

app.post('/api/stories', async (req, res) => {
  const { author_name = 'User', image_url, bg_color = '#1e293b', text_content, text_x = 50, text_y = 50, text_color = '#ffffff', music_url, music_title, post_slug } = req.body;
  const [result] = await pool.query(
    `INSERT INTO stories (author_name, image_url, bg_color, text_content, text_x, text_y, text_color, music_url, music_title, post_slug)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [author_name, image_url || null, bg_color, text_content || '', Number(text_x), Number(text_y), text_color, music_url || null, music_title || null, post_slug || null]
  );
  res.status(201).json({ id: result.insertId });
});

app.delete('/api/stories/:id', async (req, res) => {
  await pool.query('DELETE FROM stories WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

// --- YOUTUBE ---
app.get('/api/youtube', async (_req, res) => {
  const [rows] = await pool.query(`
    SELECT y.*, c.name AS category_name
    FROM youtube_videos y
    LEFT JOIN categories c ON y.category_id = c.id
    ORDER BY y.id DESC LIMIT 20
  `);
  res.json(rows);
});

app.post('/api/youtube', async (req, res) => {
  const { title, youtube_id, category_id = null } = req.body;
  if (!title || !youtube_id) return res.status(400).json({ error: 'Judul dan YouTube ID wajib diisi' });
  const [result] = await pool.query('INSERT INTO youtube_videos (title, youtube_id, category_id) VALUES (?, ?, ?)', [title, youtube_id, category_id || null]);
  res.status(201).json({ id: result.insertId });
});

app.delete('/api/youtube/:id', async (req, res) => {
  await pool.query('DELETE FROM youtube_videos WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

// --- ADS MANAGEMENT ---
app.get('/api/ads', async (req, res) => {
  const { placement, active } = req.query;
  let sql = 'SELECT * FROM ads WHERE 1=1';
  const params = [];
  if (placement) { sql += ' AND placement = ?'; params.push(placement); }
  if (active === '1') { sql += ' AND is_active = 1'; }
  sql += ' ORDER BY id DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

app.post('/api/ads', async (req, res) => {
  const { title, type = 'image', placement = 'sidebar', media_url, target_url, html_code, is_active = 1 } = req.body;
  if (!title) return res.status(400).json({ error: 'Judul iklan wajib diisi' });
  const [result] = await pool.query(
    'INSERT INTO ads (title, type, placement, media_url, target_url, html_code, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, type, placement, media_url || null, target_url || null, html_code || null, is_active ? 1 : 0]
  );
  res.status(201).json({ id: result.insertId });
});

app.put('/api/ads/:id', async (req, res) => {
  const { is_active } = req.body;
  await pool.query('UPDATE ads SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, req.params.id]);
  res.json({ updated: true });
});

app.delete('/api/ads/:id', async (req, res) => {
  await pool.query('DELETE FROM ads WHERE id = ?', [req.params.id]);
  res.json({ deleted: true });
});

// --- COMMENTS ---
app.get('/api/comments/:postId', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM comments WHERE post_id = ? ORDER BY id DESC', [req.params.postId]);
  res.json(rows);
});

app.post('/api/comments', async (req, res) => {
  const { post_id, author_name, content } = req.body;
  if (!post_id || !author_name || !content) return res.status(400).json({ error: 'Semua field wajib diisi' });
  const [result] = await pool.query('INSERT INTO comments (post_id, author_name, content) VALUES (?, ?, ?)', [post_id, author_name, content]);
  res.status(201).json({ id: result.insertId });
});

// --- SEO ---
function getPublicBaseUrl(req) {
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const host = (req.get('x-forwarded-host') || req.get('host') || 'serbakabar.com').split(',')[0].trim();
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    return `${proto}://${host}`;
  }
  return `https://${host}`;
}

app.get('/sitemap.xml', async (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  const [posts] = await pool.query("SELECT slug, updated_at, published_at FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 500");
  const staticUrls = [
    `${baseUrl}/`,
    `${baseUrl}/p/tentang-kami`,
    `${baseUrl}/p/hubungi-kami`,
    `${baseUrl}/p/kebijakan-privasi`,
    `${baseUrl}/p/disclaimer`,
    `${baseUrl}/p/syarat-ketentuan`,
  ];
  const postUrls = posts.map((p) => `${baseUrl}/artikel/${p.slug}`);
  const urls = [...staticUrls, ...postUrls];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>`);
});

app.get('/robots.txt', (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nDisallow: /register\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

app.get('/ads.txt', async (_req, res) => {
  const [rows] = await pool.query("SELECT setting_value FROM site_settings WHERE setting_key = 'ads_txt'");
  res.type('text/plain').send(rows[0]?.setting_value || '# ads.txt');
});

// Serve built React app (dist/) with dynamic Open Graph meta tags for WhatsApp/social preview
const distPath = path.join(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, { index: false }));

  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const stripHtml = (str = '', maxLen = 160) => {
    const clean = String(str).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return clean.length > maxLen ? clean.slice(0, maxLen - 3) + '...' : clean;
  };

  app.get('*', async (req, res) => {
    try {
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
      const host = req.get('host') || 'localhost';
      const baseUrl = `${protocol}://${host}`;
      const cleanPath = (req.path || '/').replace(/\/+$/, '') || '/';
      const toAbs = (u) => {
        if (!u) return '';
        const t = String(u).trim();
        return /^https?:\/\//i.test(t) ? t : `${baseUrl}/${t.replace(/^\/+/, '')}`;
      };

      let siteName = 'Serbakabar';
      let ogTitle = 'Serbakabar — Portal Berita & Informasi';
      let ogDesc = 'Portal berita dan informasi terkini, artikel pilihan, dan video terbaru di Serbakabar.';
      let ogImage = '';
      let ogType = 'website';
      const ogUrl = `${baseUrl}${cleanPath}`;

      try {
        const [sRows] = await pool.query(
          "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('site_name','site_title','site_description','site_tagline','site_logo','default_og_image')"
        );
        const s = {};
        for (const r of sRows) s[r.setting_key] = r.setting_value || '';
        if (s.site_name) siteName = s.site_name;
        if (s.site_title) ogTitle = s.site_title;
        if (s.site_description) ogDesc = s.site_description;
        else if (s.site_tagline) ogDesc = s.site_tagline;
        if (s.default_og_image) ogImage = toAbs(s.default_og_image);
        else if (s.site_logo) ogImage = toAbs(s.site_logo);
      } catch {}

      let m;
      if ((m = cleanPath.match(/^\/tonton\/(\d+)$/))) {
        const [rows] = await pool.query(
          'SELECT y.*, c.name AS category_name FROM youtube_videos y LEFT JOIN categories c ON y.category_id = c.id WHERE y.id = ? LIMIT 1',
          [m[1]]
        );
        if (rows[0]) {
          ogTitle = `${rows[0].title} | ${siteName}`;
          ogDesc = rows[0].category_name
            ? `Tonton video ${rows[0].category_name}: ${rows[0].title}`
            : `Tonton video terbaru di ${siteName}: ${rows[0].title}`;
          if (rows[0].youtube_id) {
            ogImage = `https://img.youtube.com/vi/${encodeURIComponent(rows[0].youtube_id)}/hqdefault.jpg`;
          }
          ogType = 'video.other';
        }
      } else if (cleanPath === '/video') {
        ogTitle = `Video Terbaru | ${siteName}`;
        ogDesc = `Kumpulan video pilihan dan liputan terbaru dari ${siteName}.`;
      } else if ((m = cleanPath.match(/^\/kategori\/([^/]+)$/))) {
        const [rows] = await pool.query('SELECT name, description FROM categories WHERE slug = ? LIMIT 1', [decodeURIComponent(m[1])]);
        if (rows[0]) {
          ogTitle = `${rows[0].name} | ${siteName}`;
          if (rows[0].description) ogDesc = stripHtml(rows[0].description);
        }
      } else if ((m = cleanPath.match(/^\/p\/([^/]+)$/))) {
        const [rows] = await pool.query("SELECT title, content FROM pages WHERE slug = ? AND status = 'published' LIMIT 1", [decodeURIComponent(m[1])]);
        if (rows[0]) {
          ogTitle = `${rows[0].title} | ${siteName}`;
          if (rows[0].content) ogDesc = stripHtml(rows[0].content);
        }
      } else if ((m = cleanPath.match(/^\/(?:artikel\/)?([^/]+)$/))) {
        const slugCandidate = decodeURIComponent(m[1]);
        const reserved = new Set(['admin', 'login', 'register', 'forgot-password', 'bookmark', 'video', 'tonton', 'kategori', 'p']);
        if (!reserved.has(slugCandidate)) {
          const [rows] = await pool.query(
            "SELECT title, excerpt, content, featured_image_url FROM posts WHERE slug = ? AND status = 'published' LIMIT 1",
            [slugCandidate]
          );
          if (rows[0]) {
            ogTitle = rows[0].title;
            ogDesc = stripHtml(rows[0].excerpt || rows[0].content || '');
            if (rows[0].featured_image_url) ogImage = toAbs(rows[0].featured_image_url);
            ogType = 'article';
          }
        }
      }

      let html = fs.readFileSync(path.join(distPath, 'index.html'), 'utf8');
      html = html.replace(/<title>.*?<\/title>/is, '');
      html = html.replace(/<meta\s+(?:name|property)=["'](?:description|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi, '');

      const metaTags = `
    <title>${escapeHtml(ogTitle)}</title>
    <meta name="description" content="${escapeHtml(ogDesc)}" />
    <meta property="og:site_name" content="${escapeHtml(siteName)}" />
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(ogDesc)}" />
    <meta property="og:url" content="${escapeHtml(ogUrl)}" />${ogImage ? `
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(ogDesc)}" />${ogImage ? `
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ''}
    <link rel="canonical" href="${escapeHtml(ogUrl)}" />
`;
      html = html.replace(/<\/head>/i, `${metaTags}  </head>`);
      res.type('html').send(html);
    } catch {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
