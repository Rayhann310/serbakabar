import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard, FileText, PlusCircle, FolderTree, Image as ImageIcon,
  FileCheck, Users, Settings, LogOut, Menu, X, ExternalLink, Trash2,
  CheckCircle2, Edit3, PanelLeftClose, PanelLeftOpen, UserCog, Copy, Film, Play, Bell, Eye, Megaphone
} from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import ImageUploader from '../components/ImageUploader';

export default function AdminPage() {
  const navigate = useNavigate();
  const { tab } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menu, setMenu] = useState(tab || 'overview');

  useEffect(() => {
    if (tab) setMenu(tab);
  }, [tab]);

  const [stats, setStats] = useState({ posts: 0, categories: 0, media: 0, pages: 0, users: 0 });
  const [posts, setPosts] = useState([]);
  const [postSearch, setPostSearch] = useState('');
  const [postCatFilter, setPostCatFilter] = useState('');
  const [postStatusFilter, setPostStatusFilter] = useState('');
  const [postSort, setPostSort] = useState('latest');
  const [postPage, setPostPage] = useState(1);
  const [postsPerPage, setPostsPerPage] = useState(10);
  const [categories, setCategories] = useState([]);
  const [media, setMedia] = useState([]);
  const [pages, setPages] = useState([]);
  const [users, setUsers] = useState([]);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState('editor');
  const [uPassword, setUPassword] = useState('');
  const [uAvatar, setUAvatar] = useState('');
  const [message, setMessage] = useState('');

  // Post Form (Create / Edit)
  const [editingPostId, setEditingPostId] = useState(null);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [postStatus, setPostStatus] = useState('published');

  // Category Form
  const [catName, setCatName] = useState('');
  const [catParentId, setCatParentId] = useState('');
  const [catType, setCatType] = useState('post');
  const [editingCatId, setEditingCatId] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);

  // Stories & YouTube
  const [stories, setStories] = useState([]);
  const [storyMakerMode, setStoryMakerMode] = useState(false);
  const [storyText, setStoryText] = useState('Geser teks ini!');
  const [storyImg, setStoryImg] = useState('');
  const [storyBg, setStoryBg] = useState('#0f172a');
  const [storyTextColor, setStoryTextColor] = useState('#ffffff');
  const [storyPos, setStoryPos] = useState({ x: 50, y: 50 });
  const [storyFontSize, setStoryFontSize] = useState(14);
  const [storyWidth, setStoryWidth] = useState(85);
  const [storyImgScale, setStoryImgScale] = useState(1);
  const [storyImgPos, setStoryImgPos] = useState(50);
  const [storyAlign, setStoryAlign] = useState('center');
  const [storyTextBg, setStoryTextBg] = useState(true);
  const [storyDragging, setStoryDragging] = useState(false);
  const [storyMusic, setStoryMusic] = useState('');
  const [storyMusicTitle, setStoryMusicTitle] = useState('');
  const [musicSearch, setMusicSearch] = useState('');
  const [musicResults, setMusicResults] = useState([]);
  const [storyPostSlug, setStoryPostSlug] = useState('');
  const [ytVideos, setYtVideos] = useState([]);
  const [ytModalOpen, setYtModalOpen] = useState(false);
  const [ytTitle, setYtTitle] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [ytCatId, setYtCatId] = useState('');
  const [ytDesc, setYtDesc] = useState('');

  // Ads Management
  const [ads, setAds] = useState([]);
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [adTitle, setAdTitle] = useState('');
  const [adType, setAdType] = useState('image');
  const [adPlacement, setAdPlacement] = useState('sidebar');
  const [adMediaUrl, setAdMediaUrl] = useState('');
  const [adTargetUrl, setAdTargetUrl] = useState('');
  const [adHtml, setAdHtml] = useState('');

  // Media Form
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaPage, setMediaPage] = useState(1);
  const [mediaPerPage, setMediaPerPage] = useState(12);
  const [previewMedia, setPreviewMedia] = useState(null);

  // Page Form (Create / Edit)
  const [editingPageId, setEditingPageId] = useState(null);
  const [pageTitle, setPageTitle] = useState('');
  const [pageContent, setPageContent] = useState('');

  // Profile Form
  const storedUser = JSON.parse(localStorage.getItem('cms_user') || '{"id":1,"name":"Admin","email":"admin@serbakabar.com","role":"admin"}');
  const [profName, setProfName] = useState(storedUser.name || '');
  const [profEmail, setProfEmail] = useState(storedUser.email || '');
  const [profAvatar, setProfAvatar] = useState(storedUser.avatar_url || '');
  const [profPassword, setProfPassword] = useState('');

  // Settings Form
  const [siteName, setSiteName] = useState('Serbakabar');
  const [siteDesc, setSiteDesc] = useState('');
  const [siteLogo, setSiteLogo] = useState('');
  const [siteFavicon, setSiteFavicon] = useState('/favicon.svg');
  const [seoKeywords, setSeoKeywords] = useState('berita terkini, informasi, serbakabar');
  const [googleVerif, setGoogleVerif] = useState('');
  const [showStories, setShowStories] = useState('true');
  const [showYoutube, setShowYoutube] = useState('true');
  const [showNewsletter, setShowNewsletter] = useState('true');
  const [adsEnabled, setAdsEnabled] = useState('false');
  const [clientId, setClientId] = useState('');
  const [adsTxt, setAdsTxt] = useState('');

  const loadAll = async () => {
    const [st, p, c, m, pg, u, s, sto, yt, adList] = await Promise.all([
      fetch('/api/admin/stats').then((r) => r.json()),
      fetch('/api/posts?limit=100').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
      fetch('/api/media').then((r) => r.json()),
      fetch('/api/pages').then((r) => r.json()),
      fetch('/api/users').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
      fetch('/api/stories').then((r) => r.json()),
      fetch('/api/youtube').then((r) => r.json()),
      fetch('/api/ads').then((r) => r.json()),
    ]);
    setStats(st);
    setPosts(Array.isArray(p) ? p : []);
    setCategories(Array.isArray(c) ? c : []);
    setMedia(Array.isArray(m) ? m : []);
    setPages(Array.isArray(pg) ? pg : []);
    setUsers(Array.isArray(u) ? u : []);
    setStories(Array.isArray(sto) ? sto : []);
    setYtVideos(Array.isArray(yt) ? yt : []);
    setAds(Array.isArray(adList) ? adList : []);
    setSiteName(s.site_name || 'Serbakabar');
    setSiteDesc(s.site_description || '');
    setSiteLogo(s.site_logo_url || '');
    setSiteFavicon(s.site_favicon_url || '/favicon.svg');
    setSeoKeywords(s.seo_keywords || 'berita terkini, informasi, serbakabar');
    setGoogleVerif(s.google_site_verification || '');
    setShowStories(s.show_stories !== 'false' ? 'true' : 'false');
    setShowYoutube(s.show_youtube !== 'false' ? 'true' : 'false');
    setShowNewsletter(s.show_newsletter !== 'false' ? 'true' : 'false');
    setAdsEnabled(s.ads_enabled || 'false');
    setClientId(s.adsense_client_id || '');
    setAdsTxt(s.ads_txt || '');
  };

  useEffect(() => {
    if (!localStorage.getItem('cms_token')) {
      navigate('/login');
      return;
    }
    loadAll();
    const timer = setInterval(() => {
      fetch('/api/admin/stats').then((r) => r.json()).then(setStats).catch(() => { });
      fetch('/api/posts?limit=100').then((r) => r.json()).then((p) => { if (Array.isArray(p)) setPosts(p); }).catch(() => { });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const notify = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  // --- POSTS CRUD ---
  const openEditPost = async (post) => {
    const full = await fetch(`/api/posts/${post.slug}`).then((r) => r.json());
    setEditingPostId(full.id);
    setTitle(full.title || '');
    setExcerpt(full.excerpt || '');
    setContent(full.content || '');
    setFeaturedImage(full.featured_image_url || '');
    setCategoryId(full.category_id ? String(full.category_id) : '');
    setPostStatus(full.status || 'published');
    setMenu('new-post');
    navigate('/admin/new-post');
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    const cleanText = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const autoExcerpt = excerpt.trim() || (cleanText.length > 160 ? cleanText.slice(0, 157) + '...' : cleanText);
    const payload = {
      title,
      excerpt: autoExcerpt,
      content: content.startsWith('<') ? content : `<p>${content.replace(/\n/g, '</p><p>')}</p>`,
      featured_image_url: featuredImage,
      category_id: categoryId ? Number(categoryId) : null,
      status: postStatus,
    };
    const url = editingPostId ? `/api/posts/${editingPostId}` : '/api/posts';
    const method = editingPostId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditingPostId(null);
      setTitle(''); setExcerpt(''); setContent(''); setFeaturedImage(''); setCategoryId('');
      notify(editingPostId ? 'Artikel diperbarui!' : 'Artikel dipublikasikan!');
      setMenu('posts');
      navigate('/admin/posts');
      loadAll();
    }
  };

  const handleDeletePost = async (id) => {
    if (!confirm('Hapus artikel ini?')) return;
    await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    notify('Artikel dihapus.');
    loadAll();
  };

  // --- CATEGORIES CRUD ---
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const url = editingCatId ? `/api/categories/${editingCatId}` : '/api/categories';
    const method = editingCatId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: catName, parent_id: catParentId ? Number(catParentId) : null, type: catType }),
    });
    if (res.ok) {
      setCatName(''); setCatParentId(''); setCatType('post'); setEditingCatId(null); setCatModalOpen(false);
      notify(editingCatId ? 'Kategori diperbarui!' : 'Kategori ditambahkan!');
      loadAll();
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Hapus kategori ini?')) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    notify('Kategori dihapus.');
    loadAll();
  };

  // --- MEDIA CRUD ---
  const handleAddMedia = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: mediaUrl, file_name: mediaUrl.split('/').pop() || 'media' }),
    });
    if (res.ok) { setMediaUrl(''); notify('Media ditambahkan!'); loadAll(); }
  };

  const handleDeleteMedia = async (id) => {
    if (!confirm('Hapus media ini?')) return;
    await fetch(`/api/media/${id}`, { method: 'DELETE' });
    notify('Media dihapus.');
    loadAll();
  };

  // --- PAGES CRUD ---
  const handleSavePage = async (e) => {
    e.preventDefault();
    const url = editingPageId ? `/api/pages/${editingPageId}` : '/api/pages';
    const method = editingPageId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: pageTitle, content: pageContent }),
    });
    if (res.ok) {
      setEditingPageId(null); setPageTitle(''); setPageContent('');
      notify('Halaman disimpan!');
      loadAll();
    }
  };

  const handleDeletePage = async (id) => {
    if (!confirm('Hapus halaman ini?')) return;
    await fetch(`/api/pages/${id}`, { method: 'DELETE' });
    notify('Halaman dihapus.');
    loadAll();
  };

  // --- USERS ---
  const handleToggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'editor' : 'admin';
    await fetch(`/api/users/${u.id}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: nextRole }),
    });
    notify(`Role ${u.name} diubah ke ${nextRole}`);
    loadAll();
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Hapus pengguna ini?')) return;
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    notify('Pengguna dihapus.');
    loadAll();
  };

  // --- PROFILE ---
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: storedUser.id || 1,
        name: profName,
        email: profEmail,
        avatar_url: profAvatar,
        newPassword: profPassword || undefined,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem('cms_user', JSON.stringify({ ...storedUser, ...data.user }));
      setProfPassword('');
      notify('Profil berhasil diperbarui!');
    }
  };

  // --- SETTINGS ---
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site_name: siteName,
        site_description: siteDesc,
        site_logo_url: siteLogo,
        site_favicon_url: siteFavicon,
        seo_keywords: seoKeywords,
        google_site_verification: googleVerif,
        show_stories: showStories,
        show_youtube: showYoutube,
        show_newsletter: showNewsletter,
        ads_enabled: adsEnabled,
        adsense_client_id: clientId,
        ads_txt: adsTxt,
      }),
    });
    if (res.ok) notify('Pengaturan Situs & AdSense disimpan!');
  };

  const handleLogout = () => {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_user');
    navigate('/login');
  };

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'posts', label: 'Semua Artikel', icon: FileText },
    { id: 'new-post', label: editingPostId ? 'Edit Artikel' : 'Tulis Artikel', icon: PlusCircle },
    { id: 'categories', label: 'Kategori & Sub', icon: FolderTree },
    { id: 'stories', label: 'Story & Reels', icon: Film },
    { id: 'youtube', label: 'Video YouTube', icon: Play },
    { id: 'ads', label: 'Manajemen Iklan', icon: Megaphone },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'pages', label: 'Halaman Wajib', icon: FileCheck },
    { id: 'users', label: 'Pengguna', icon: Users },
    { id: 'profile', label: 'Profil Saya', icon: UserCog },
    { id: 'settings', label: 'AdSense & SEO', icon: Settings },
  ];

  const filteredPosts = posts
    .filter((p) => p.title.toLowerCase().includes(postSearch.toLowerCase()))
    .filter((p) => (!postCatFilter ? true : String(p.category_id) === postCatFilter))
    .filter((p) => (!postStatusFilter ? true : p.status === postStatusFilter))
    .sort((a, b) => {
      if (postSort === 'views') return (b.views_count || 0) - (a.views_count || 0);
      if (postSort === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

  const totalPostPages = Math.max(1, Math.ceil(filteredPosts.length / postsPerPage));
  const safePostPage = Math.min(postPage, totalPostPages);
  const paginatedPosts = filteredPosts.slice((safePostPage - 1) * postsPerPage, safePostPage * postsPerPage);

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" />
      )}

      {/* Collapsible & Mobile-Friendly Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-slate-950 text-slate-300 transition-all duration-300 lg:static ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${collapsed ? 'lg:w-20' : 'w-64'}`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4">
          {!collapsed && <span className="text-lg font-black tracking-tight text-white truncate">Serbakabar</span>}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            title={collapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto p-3">
          {[
            { title: 'Utama', ids: ['overview'] },
            { title: 'Konten & Media', ids: ['posts', 'new-post', 'categories', 'stories', 'youtube', 'ads', 'media', 'pages'] },
            { title: 'Sistem', ids: ['users', 'profile', 'settings'] },
          ].map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {group.title}
                </div>
              )}
              <div className="space-y-1">
                {navItems
                  .filter((item) => group.ids.includes(item.id))
                  .map((item) => {
                    const Icon = item.icon;
                    const active = menu === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.id === 'new-post' && menu !== 'new-post') {
                            setEditingPostId(null); setTitle(''); setExcerpt(''); setContent(''); setFeaturedImage('');
                          }
                          setMenu(item.id);
                          navigate(`/admin/${item.id}`);
                          setSidebarOpen(false);
                        }}
                        title={collapsed ? item.label : ''}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${collapsed ? 'lg:justify-center' : ''
                          } ${active
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                            : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                          }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-bold sm:text-lg">
              {navItems.find((i) => i.id === menu)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Notifikasi"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>Notifikasi Sistem</span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] text-blue-700">3 Baru</span>
                  </div>
                  <div className="space-y-2.5 text-xs text-slate-600">
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <span className="font-bold text-slate-900">Total Pembacaan:</span> {stats.total_views || 0} kali artikel dibaca.
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <span className="font-bold text-slate-900">Story Aktif:</span> {stories.length} story tayang di beranda.
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <span className="font-bold text-slate-900">Status AdSense:</span> {adsEnabled === 'true' ? 'Aktif' : 'Mode Pengajuan (Bersih)'}.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link to="/" target="_blank" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Lihat Web</span>
            </Link>
            <button onClick={() => { setMenu('profile'); navigate('/admin/profile'); }} className="hidden sm:inline text-xs font-semibold text-slate-600 hover:text-blue-600">
              {storedUser.name}
            </button>
            <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100">
              <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {message && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="h-5 w-5 shrink-0" /> {message}
            </div>
          )}

          {menu === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Card */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-md sm:flex-row sm:items-center">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
                    {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                  <h2 className="mt-1 text-2xl font-black">Selamat datang kembali, {storedUser.name}!</h2>
                  <p className="mt-1 text-sm text-slate-300">Pantau performa artikel, story, dan kesiapan AdSense portal Anda secara realtime.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => { setEditingPostId(null); setTitle(''); setExcerpt(''); setContent(''); setFeaturedImage(''); setMenu('new-post'); navigate('/admin/new-post'); }}
                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
                  >
                    + Tulis Artikel
                  </button>
                  <Link to="/story-maker" target="_blank" className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition-colors">
                    + Buat Story
                  </Link>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total Artikel', val: stats.posts, color: 'bg-blue-600' },
                  { label: 'Total Dibaca', val: stats.total_views || 0, color: 'bg-rose-600' },
                  { label: 'Kategori', val: stats.categories, color: 'bg-indigo-600' },
                  { label: 'Media', val: stats.media, color: 'bg-violet-600' },
                  { label: 'Halaman Wajib', val: stats.pages, color: 'bg-emerald-600' },
                  { label: 'Pengguna', val: stats.users, color: 'bg-amber-600' },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className={`mb-3 h-2 w-10 rounded-full ${s.color}`} />
                    <div className="text-2xl font-black">{s.val}</div>
                    <div className="text-xs font-semibold text-slate-500">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Analisis & Ringkasan */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="mb-4 text-base font-extrabold text-slate-900">Analisis Artikel Terpopuler</h3>
                  <div className="space-y-4">
                    {[...posts]
                      .sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
                      .slice(0, 5)
                      .map((p, idx) => {
                        const maxViews = Math.max(1, ...posts.map((x) => x.views_count || 0));
                        const pct = Math.max(8, Math.round(((p.views_count || 0) / maxViews) * 100));
                        return (
                          <div key={p.id} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-800 truncate pr-4">{idx + 1}. {p.title}</span>
                              <span className="shrink-0 font-bold text-blue-600">{p.views_count || 0}x dibaca</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900">Ringkasan Konten &amp; Sistem</h3>
                  <div className="divide-y divide-slate-100 text-sm">
                    <div className="flex items-center justify-between py-3">
                      <span className="text-slate-600">Story &amp; Reels Aktif</span>
                      <span className="font-bold text-slate-900">{stories.length} Story</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-slate-600">Video YouTube</span>
                      <span className="font-bold text-slate-900">{ytVideos.length} Video</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-slate-600">Status Google AdSense</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${adsEnabled === 'true' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {adsEnabled === 'true' ? 'Aktif' : 'Mode Pengajuan'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {menu === 'posts' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={postSearch}
                    onChange={(e) => setPostSearch(e.target.value)}
                    placeholder="Cari judul artikel..."
                    className="w-full sm:w-56 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs"
                  />
                  <select value={postCatFilter} onChange={(e) => setPostCatFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
                    <option value="">Semua Kategori</option>
                    {categories.filter((c) => c.type !== 'video').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <select value={postStatusFilter} onChange={(e) => setPostStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
                    <option value="">Semua Status</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  <select value={postSort} onChange={(e) => setPostSort(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
                    <option value="latest">Urut: Terbaru</option>
                    <option value="views">Urut: Terbanyak Dibaca</option>
                    <option value="title">Urut: Judul A-Z</option>
                  </select>
                </div>
                <button
                  onClick={() => { setEditingPostId(null); setTitle(''); setExcerpt(''); setContent(''); setFeaturedImage(''); setMenu('new-post'); navigate('/admin/new-post'); }}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <PlusCircle className="h-4 w-4" /> Tulis Artikel Baru
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr><th className="px-5 py-3.5">Judul</th><th className="px-5 py-3.5">Kategori</th><th className="px-5 py-3.5">Dibaca</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedPosts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-semibold"><Link to={`/artikel/${p.slug}`} target="_blank" className="hover:text-blue-600">{p.title}</Link></td>
                        <td className="px-5 py-3.5 text-slate-500">{p.category_name || '-'}</td>
                        <td className="px-5 py-3.5 text-slate-500">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold"><Eye className="h-3.5 w-3.5 text-blue-500" /> {p.views_count || 0}</span>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                          <button onClick={() => openEditPost(p)} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Edit"><Edit3 className="h-4 w-4" /></button>
                          <button onClick={() => handleDeletePost(p.id)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" title="Hapus"><Trash2 className="h-4 w-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-600 shadow-sm">
                <div className="flex items-center gap-2">
                  <span>Tampilkan</span>
                  <select
                    value={postsPerPage}
                    onChange={(e) => { setPostsPerPage(Number(e.target.value)); setPostPage(1); }}
                    className="rounded-lg border border-slate-300 px-2 py-1 font-bold"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                  <span>dari <strong>{filteredPosts.length}</strong> artikel</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={safePostPage <= 1}
                    onClick={() => setPostPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 hover:bg-slate-50"
                  >
                    Sebelumnya
                  </button>
                  <span className="font-bold">Hal {safePostPage} / {totalPostPages}</span>
                  <button
                    disabled={safePostPage >= totalPostPages}
                    onClick={() => setPostPage((p) => Math.min(totalPostPages, p + 1))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 hover:bg-slate-50"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            </div>
          )}

          {menu === 'new-post' && (
            <form onSubmit={handleSavePost} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Editor Column */}
              <div className="lg:col-span-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-slate-900">{editingPostId ? 'Edit Artikel' : 'Tulis Artikel Baru'}</h2>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Judul Artikel</label>
                  <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-bold focus:border-blue-500 focus:outline-none" placeholder="Masukkan judul artikel yang menarik..." />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase text-slate-500">Ringkasan (SEO Excerpt) — {excerpt.length}/160</label>
                    <button
                      type="button"
                      onClick={() => {
                        const clean = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                        setExcerpt(clean.length > 160 ? clean.slice(0, 157) + '...' : clean);
                      }}
                      className="text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      ✨ Auto-Isi SEO
                    </button>
                  </div>
                  <textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none" placeholder="Kosongkan untuk otomatis dibuat dari isi artikel..." />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Konten Artikel</label>
                  <RichTextEditor value={content} onChange={setContent} placeholder="Tulis isi artikel di sini..." />
                </div>
              </div>

              {/* Right Publishing Sidebar */}
              <div className="lg:col-span-4 space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">Publikasi</h3>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                    <select value={postStatus} onChange={(e) => setPostStatus(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold">
                      <option value="published">Published (Tayang)</option>
                      <option value="draft">Draft (Simpan Konsep)</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors shadow-sm">
                    {editingPostId ? 'Simpan Perubahan' : 'Publikasikan Sekarang'}
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">Kategori</h3>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm">
                    <option value="">-- Pilih Kategori Postingan --</option>
                    {categories.filter((c) => c.type !== 'video').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <ImageUploader label="Gambar Utama Artikel" value={featuredImage} onChange={setFeaturedImage} />
                </div>
              </div>
            </form>
          )}

          {menu === 'categories' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Kelola kategori dan subkategori untuk postingan &amp; video.</p>
                <button
                  onClick={() => { setEditingCatId(null); setCatName(''); setCatParentId(''); setCatType('post'); setCatModalOpen(true); }}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <PlusCircle className="h-4 w-4" /> Tambah Kategori
                </button>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
                {categories.map((c) => (
                  <div key={c.id} className="flex items-center justify-between px-5 py-3.5 text-sm hover:bg-slate-50">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${c.type === 'video' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {c.type === 'video' ? 'Video' : 'Post'}
                      </span>
                      {c.parent_name && <span className="text-xs font-semibold text-slate-400">{c.parent_name} &rarr;</span>}
                      <span className="font-bold">{c.name}</span> <span className="text-xs text-slate-400">({c.post_count} artikel)</span>
                    </div>
                    <div className="space-x-2">
                      <button
                        onClick={() => { setEditingCatId(c.id); setCatName(c.name); setCatParentId(c.parent_id || ''); setCatType(c.type || 'post'); setCatModalOpen(true); }}
                        className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDeleteCategory(c.id)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" title="Hapus">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {catModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                  <form onSubmit={handleSaveCategory} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-extrabold">{editingCatId ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
                      <button type="button" onClick={() => setCatModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                    </div>
                    <input required value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Nama kategori / subkategori..." />
                    <select value={catType} onChange={(e) => setCatType(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm">
                      <option value="post">Untuk Postingan</option>
                      <option value="video">Untuk Video</option>
                    </select>
                    <select value={catParentId} onChange={(e) => setCatParentId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm">
                      <option value="">-- Kategori Utama --</option>
                      {categories.filter((c) => !c.parent_id && c.type === catType).map((c) => <option key={c.id} value={c.id}>Sub dari: {c.name}</option>)}
                    </select>
                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => setCatModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Batal</button>
                      <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700">{editingCatId ? 'Simpan' : 'Tambah'}</button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {
            menu === 'stories' && (
              !storyMakerMode ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">Daftar Story &amp; Reels yang tayang di halaman depan.</p>
                    <button
                      onClick={() => { setStoryText('Geser teks ini!'); setStoryImg(''); setStoryPostSlug(''); setStoryMakerMode(true); }}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <PlusCircle className="h-4 w-4" /> Buat Story Baru
                    </button>
                  </div>
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr><th className="px-5 py-3.5">Preview</th><th className="px-5 py-3.5">Teks Story</th><th className="px-5 py-3.5">Pembuat</th><th className="px-5 py-3.5">Musik</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {stories.map((st) => (
                          <tr key={st.id} className="hover:bg-slate-50">
                            <td className="px-5 py-3">
                              <div style={{ backgroundColor: st.bg_color || '#0f172a' }} className="h-14 w-9 overflow-hidden rounded-lg border border-slate-200">
                                {st.image_url && <img src={st.image_url} alt={st.author_name} className="h-full w-full object-cover" />}
                              </div>
                            </td>
                            <td className="px-5 py-3 font-semibold">{st.text_content || '-'}</td>
                            <td className="px-5 py-3 text-slate-500">{st.author_name}</td>
                            <td className="px-5 py-3 text-xs text-slate-500">{st.music_title || '-'}</td>
                            <td className="px-5 py-3 text-right">
                              <button onClick={async () => { await fetch(`/api/stories/${st.id}`, { method: 'DELETE' }); notify('Story dihapus.'); loadAll(); }} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="lg:col-span-5 flex flex-col items-center gap-3">
                    <div
                      onPointerMove={(e) => {
                        if (!storyDragging) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        setStoryPos({
                          x: Math.round(Math.min(75, Math.max(25, ((e.clientX - rect.left) / rect.width) * 100))),
                          y: Math.round(Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100))),
                        });
                      }}
                      onPointerUp={() => setStoryDragging(false)}
                      onPointerLeave={() => setStoryDragging(false)}
                      style={{ backgroundColor: storyBg }}
                      className="relative aspect-[9/16] w-full max-w-[290px] overflow-hidden rounded-3xl border-4 border-slate-900 shadow-2xl select-none touch-none"
                    >
                      {storyImg && (
                        <img
                          src={storyImg}
                          alt="Preview"
                          style={{ transform: `scale(${storyImgScale})`, objectPosition: `${storyImgPos}% center` }}
                          className="h-full w-full object-cover opacity-85 pointer-events-none transition-transform"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50 pointer-events-none" />
                      {storyMusicTitle && (
                        <div className="absolute top-3 left-3 right-3 rounded-full bg-black/50 px-3 py-1 text-[11px] font-semibold text-white truncate">
                          🎵 {storyMusicTitle}
                        </div>
                      )}
                      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                        <button type="button" onClick={() => setStoryFontSize((f) => Math.max(11, f - 1))} className="rounded-full bg-black/50 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm hover:bg-black/70">A-</button>
                        <button type="button" onClick={() => setStoryFontSize((f) => Math.min(28, f + 1))} className="rounded-full bg-black/50 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm hover:bg-black/70">A+</button>
                        <button type="button" onClick={() => setStoryTextBg(!storyTextBg)} className="rounded-full bg-black/50 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm hover:bg-black/70">BG</button>
                      </div>
                      <div
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture?.(e.pointerId);
                          setStoryDragging(true);
                        }}
                        style={{
                          left: `${storyPos.x}%`,
                          top: `${storyPos.y}%`,
                          color: storyTextColor,
                          fontSize: `${storyFontSize}px`,
                          textAlign: storyAlign,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className={`absolute cursor-move rounded-xl px-3.5 py-2 font-extrabold max-w-[85%] leading-snug ${storyTextBg ? 'bg-black/50 backdrop-blur-sm border border-white/20' : 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]'
                          }`}
                      >
                        {storyText || 'Geser teks ini!'}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400">Drag &amp; drop teks di atas kanvas 9:16</span>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const res = await fetch('/api/stories', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          author_name: storedUser.name || 'Admin',
                          image_url: storyImg,
                          bg_color: storyBg,
                          text_content: storyText,
                          text_x: storyPos.x,
                          text_y: storyPos.y,
                          text_color: storyTextColor,
                          music_url: storyMusic,
                          music_title: storyMusicTitle,
                          post_slug: storyPostSlug,
                        }),
                      });
                      if (res.ok) { setStoryMakerMode(false); notify('Story dipublikasikan!'); loadAll(); }
                    }}
                    className="lg:col-span-7 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-slate-900">Story Maker Modern</h2>
                      <button type="button" onClick={() => setStoryMakerMode(false)} className="text-xs font-bold text-slate-500 hover:text-slate-900">&larr; Kembali ke Daftar</button>
                    </div>
                    <select
                      value={storyPostSlug}
                      onChange={(e) => {
                        const slug = e.target.value;
                        setStoryPostSlug(slug);
                        const p = posts.find((x) => x.slug === slug);
                        if (p) { setStoryText(p.title); if (p.featured_image_url) setStoryImg(p.featured_image_url); }
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    >
                      <option value="">-- Ambil dari Artikel (Opsional) --</option>
                      {posts.slice(0, 20).map((p) => <option key={p.id} value={p.slug}>{p.title}</option>)}
                    </select>
                    <input required value={storyText} onChange={(e) => setStoryText(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Teks story..." />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-500">Stiker:</span>
                      {['🔥', '📢', '✨', '❤️', '📌', '⚡'].map((em) => (
                        <button key={em} type="button" onClick={() => setStoryText((t) => `${em} ${t}`)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm hover:bg-slate-100">
                          {em}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Ukuran Teks ({storyFontSize}px)</label>
                        <input type="range" min={11} max={28} value={storyFontSize} onChange={(e) => setStoryFontSize(Number(e.target.value))} className="w-full accent-blue-600" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Lebar Teks ({storyWidth}%)</label>
                        <input type="range" min={40} max={95} value={storyWidth} onChange={(e) => setStoryWidth(Number(e.target.value))} className="w-full accent-blue-600" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Zoom Gambar ({storyImgScale}x)</label>
                        <input type="range" min={1} max={2.5} step={0.1} value={storyImgScale} onChange={(e) => setStoryImgScale(Number(e.target.value))} className="w-full accent-blue-600" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Geser Gambar ({storyImgPos}%)</label>
                        <input type="range" min={0} max={100} value={storyImgPos} onChange={(e) => setStoryImgPos(Number(e.target.value))} className="w-full accent-blue-600" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Perataan</label>
                        <div className="flex gap-1">
                          {['left', 'center', 'right'].map((al) => (
                            <button key={al} type="button" onClick={() => setStoryAlign(al)} className={`flex-1 rounded-lg py-1 text-xs font-bold capitalize ${storyAlign === al ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
                              {al === 'left' ? 'Kiri' : al === 'center' ? 'Tengah' : 'Kanan'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Latar Teks</label>
                        <button type="button" onClick={() => setStoryTextBg(!storyTextBg)} className={`w-full rounded-lg py-1 text-xs font-bold ${storyTextBg ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
                          {storyTextBg ? 'Kotak Aktif' : 'Teks Polos'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Warna Latar</label>
                        <input type="color" value={storyBg} onChange={(e) => setStoryBg(e.target.value)} className="h-10 w-full rounded-xl border border-slate-300 p-1" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Warna Teks</label>
                        <input type="color" value={storyTextColor} onChange={(e) => setStoryTextColor(e.target.value)} className="h-10 w-full rounded-xl border border-slate-300 p-1" />
                      </div>
                    </div>
                    <ImageUploader label="Upload Gambar Story" value={storyImg} onChange={setStoryImg} />
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <label className="block text-xs font-bold text-slate-600">Cari Musik Bebas Royalti (Audius Free Library)</label>
                      <div className="flex gap-2">
                        <input
                          value={musicSearch}
                          onChange={(e) => setMusicSearch(e.target.value)}
                          placeholder="Cari lagu (misal: lofi, chill, acoustic)..."
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!musicSearch.trim()) return;
                            const r = await fetch(`https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(musicSearch)}&app_name=serbakabar`);
                            const d = await r.json();
                            setMusicResults(Array.isArray(d?.data) ? d.data.slice(0, 6) : []);
                          }}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Cari
                        </button>
                      </div>
                      {musicResults.length > 0 && (
                        <div className="max-h-32 overflow-y-auto divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                          {musicResults.map((tr) => (
                            <button
                              key={tr.id}
                              type="button"
                              onClick={() => {
                                setStoryMusic(`https://discoveryprovider.audius.co/v1/tracks/${tr.id}/stream?app_name=serbakabar`);
                                setStoryMusicTitle(`${tr.title} - ${tr.user?.name || 'Artist'}`);
                              }}
                              className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-blue-50"
                            >
                              <span className="truncate font-semibold">{tr.title} — {tr.user?.name}</span>
                              <span className="shrink-0 text-[10px] font-bold text-blue-600">Pilih</span>
                            </button>
                          ))}
                        </div>
                      )}
                      <select
                        value={storyMusic}
                        onChange={(e) => {
                          setStoryMusic(e.target.value);
                          setStoryMusicTitle(e.target.options[e.target.selectedIndex].text);
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="">{storyMusicTitle ? `Terpilih: ${storyMusicTitle}` : 'Atau pilih preset musik...'}</option>
                        <option value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3">Chill Lofi Beat</option>
                        <option value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3">Upbeat News</option>
                        <option value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3">Acoustic Morning</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700">Publikasikan Story</button>
                  </form>
                </div>
              )
            )
          }

          {
            menu === 'youtube' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">Kelola video YouTube yang tampil di sidebar Beranda.</p>
                  <button
                    onClick={() => { setYtTitle(''); setYtUrl(''); setYtCatId(''); setYtModalOpen(true); }}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                  >
                    <PlusCircle className="h-4 w-4" /> Tambah Video
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ytVideos.map((v) => (
                    <div key={v.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                      <div className="aspect-video bg-black">
                        <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${v.youtube_id}`} title={v.title} allowFullScreen />
                      </div>
                      <div className="flex items-center justify-between p-4 text-sm">
                        <div>
                          <div className="font-bold line-clamp-1">{v.title}</div>
                          {v.category_name && <span className="text-xs text-blue-600 font-semibold">{v.category_name}</span>}
                        </div>
                        <button onClick={async () => { await fetch(`/api/youtube/${v.id}`, { method: 'DELETE' }); notify('Video dihapus.'); loadAll(); }} className="text-red-500 p-1.5 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>

                {ytModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const match = ytUrl.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
                        const youtube_id = match ? match[1] : ytUrl.trim();
                        const res = await fetch('/api/youtube', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ title: ytTitle, youtube_id, category_id: ytCatId ? Number(ytCatId) : null }),
                        });
                        if (res.ok) { setYtTitle(''); setYtUrl(''); setYtCatId(''); setYtModalOpen(false); notify('Video YouTube ditambahkan!'); loadAll(); }
                      }}
                      className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold">Tambah Video YouTube</h3>
                        <button type="button" onClick={() => setYtModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                      </div>
                      <input required value={ytTitle} onChange={(e) => setYtTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Judul Video..." />
                      <input required value={ytUrl} onChange={(e) => setYtUrl(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="URL / ID YouTube..." />
                      <select value={ytCatId} onChange={(e) => setYtCatId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm">
                        <option value="">-- Kategori Video --</option>
                        {categories.filter((c) => c.type === 'video').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <textarea rows={3} value={ytDesc} onChange={(e) => setYtDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Deskripsi / ringkasan video..." />
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setYtModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Batal</button>
                        <button type="submit" className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-700">Tambah Video</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )
          }

            {
              menu === 'ads' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">Kelola iklan manual (Banner, Video, HTML) di titik strategis tanpa mengganggu pembaca.</p>
                  <button
                    onClick={() => { setAdTitle(''); setAdType('image'); setAdPlacement('sidebar'); setAdMediaUrl(''); setAdTargetUrl(''); setAdHtml(''); setAdModalOpen(true); }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <PlusCircle className="h-4 w-4" /> Tambah Iklan
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ads.map((ad) => (
                    <div key={ad.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">{ad.placement}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${ad.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {ad.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      {ad.type === 'image' && ad.media_url && <img src={ad.media_url} alt={ad.title} className="h-28 w-full rounded-xl object-cover bg-slate-100" />}
                      {ad.type === 'video' && ad.media_url && <video src={ad.media_url} className="h-28 w-full rounded-xl object-cover bg-black" muted />}
                      <div className="font-bold text-sm">{ad.title}</div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        <button
                          onClick={async () => {
                            await fetch(`/api/ads/${ad.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ is_active: !ad.is_active }),
                            });
                            loadAll();
                          }}
                          className="font-bold text-blue-600 hover:underline"
                        >
                          {ad.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button onClick={async () => { await fetch(`/api/ads/${ad.id}`, { method: 'DELETE' }); notify('Iklan dihapus.'); loadAll(); }} className="text-red-500 hover:underline font-semibold">Hapus</button>
                      </div>
                    </div>
                  ))}
                </div>

                {adModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const res = await fetch('/api/ads', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ title: adTitle, type: adType, placement: adPlacement, media_url: adMediaUrl, target_url: adTargetUrl, html_code: adHtml }),
                        });
                        if (res.ok) { setAdModalOpen(false); notify('Iklan ditambahkan!'); loadAll(); }
                      }}
                      className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold">Tambah Iklan Manual</h3>
                        <button type="button" onClick={() => setAdModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                      </div>
                      <input required value={adTitle} onChange={(e) => setAdTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Judul / Nama Kampanye Iklan..." />
                      <div className="grid grid-cols-2 gap-3">
                        <select value={adPlacement} onChange={(e) => setAdPlacement(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                          <option value="header">Header</option>
                          <option value="in-article">Dalam Artikel</option>
                          <option value="sidebar">Sidebar</option>
                          <option value="footer">Footer</option>
                          <option value="welcome-banner">Saat Masuk Halaman</option>
                        </select>
                        <select value={adType} onChange={(e) => setAdType(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                          <option value="image">Gambar Banner</option>
                          <option value="video">Video</option>
                          <option value="html">HTML / AdSense</option>
                        </select>
                      </div>
                      {adType === 'image' && <ImageUploader label="Upload Banner Iklan" value={adMediaUrl} onChange={setAdMediaUrl} />}
                      {adType === 'video' && <input required value={adMediaUrl} onChange={(e) => setAdMediaUrl(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="URL Video MP4..." />}
                      {adType === 'html' && <textarea rows={3} value={adHtml} onChange={(e) => setAdHtml(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2 text-xs font-mono" placeholder="<ins>...</ins>" />}
                      {adType !== 'html' && <input value={adTargetUrl} onChange={(e) => setAdTargetUrl(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Link Tujuan (https://...)" />}
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setAdModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Batal</button>
                        <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700">Simpan Iklan</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )
          }

          {menu === 'media' && (() => {
            const filteredMedia = media.filter((m) => (m.file_name || '').toLowerCase().includes(mediaSearch.toLowerCase()));
            const totalMediaPages = Math.max(1, Math.ceil(filteredMedia.length / mediaPerPage));
            const safeMediaPage = Math.min(mediaPage, totalMediaPages);
            const paginatedMedia = filteredMedia.slice((safeMediaPage - 1) * mediaPerPage, safeMediaPage * mediaPerPage);
            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <ImageUploader label="Upload Gambar ke Media Library" value="" onChange={() => { notify('Gambar berhasil diunggah ke Media Library!'); loadAll(); }} />
                  <input
                    type="text"
                    value={mediaSearch}
                    onChange={(e) => { setMediaSearch(e.target.value); setMediaPage(1); }}
                    placeholder="Cari nama file..."
                    className="w-full sm:w-64 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {paginatedMedia.map((m) => (
                    <div key={m.id} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm hover:border-blue-300 transition-all">
                      <button type="button" onClick={() => setPreviewMedia(m)} className="block w-full overflow-hidden rounded-lg bg-slate-100">
                        <img src={m.url} alt={m.file_name} className="h-24 w-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                      </button>
                      <div className="mt-1.5 flex items-center justify-between gap-1">
                        <span className="truncate text-[11px] font-medium text-slate-600">{m.file_name}</span>
                        <div className="flex gap-1 shrink-0">
                          <button onClick={() => { navigator.clipboard.writeText(m.url); notify('URL disalin!'); }} className="text-slate-400 hover:text-blue-600" title="Salin URL"><Copy className="h-3.5 w-3.5" /></button>
                          <button onClick={() => handleDeleteMedia(m.id)} className="text-slate-400 hover:text-red-500" title="Hapus"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-600 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span>Tampilkan</span>
                    <select value={mediaPerPage} onChange={(e) => { setMediaPerPage(Number(e.target.value)); setMediaPage(1); }} className="rounded-lg border border-slate-300 px-2 py-1 font-bold">
                      <option value={12}>12</option>
                      <option value={24}>24</option>
                      <option value={48}>48</option>
                    </select>
                    <span>dari <strong>{filteredMedia.length}</strong> media</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button disabled={safeMediaPage <= 1} onClick={() => setMediaPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 hover:bg-slate-50">Sebelumnya</button>
                    <span className="font-bold">Hal {safeMediaPage} / {totalMediaPages}</span>
                    <button disabled={safeMediaPage >= totalMediaPages} onClick={() => setMediaPage((p) => Math.min(totalMediaPages, p + 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 hover:bg-slate-50">Berikutnya</button>
                  </div>
                </div>
                {previewMedia && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="truncate text-sm font-bold">{previewMedia.file_name}</span>
                        <button onClick={() => setPreviewMedia(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                      </div>
                      <img src={previewMedia.url} alt={previewMedia.file_name} className="max-h-[60vh] w-full rounded-xl object-contain bg-slate-100" />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => { navigator.clipboard.writeText(previewMedia.url); notify('URL disalin!'); }} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">Salin URL</button>
                        <button onClick={() => { handleDeleteMedia(previewMedia.id); setPreviewMedia(null); }} className="rounded-xl bg-red-50 px-4 py-2 text-xs font-bold text-red-600">Hapus</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()
          }

          {
            menu === 'pages' && (
              <div className="space-y-6">
                <form onSubmit={handleSavePage} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-base font-bold">{editingPageId ? 'Edit Halaman' : 'Tambah Halaman Baru'}</h2>
                  <input required value={pageTitle} onChange={(e) => setPageTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm" placeholder="Judul Halaman..." />
                  <RichTextEditor value={pageContent} onChange={setPageContent} placeholder="Konten halaman..." />
                  <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white">{editingPageId ? 'Simpan Perubahan' : 'Tambah Halaman'}</button>
                </form>
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
                  {pages.map((pg) => (
                    <div key={pg.id} className="flex items-center justify-between px-5 py-4 text-sm">
                      <div>
                        <div className="font-bold">{pg.title}</div>
                        <div className="text-xs text-slate-400">/p/{pg.slug}</div>
                      </div>
                      <div className="space-x-3">
                        <Link to={`/p/${pg.slug}`} target="_blank" className="text-xs font-bold text-slate-500 hover:underline">Lihat</Link>
                        <button onClick={() => { setEditingPageId(pg.id); setPageTitle(pg.title); setPageContent(pg.content); }} className="text-xs font-bold text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => handleDeletePage(pg.id)} className="text-xs font-bold text-red-500 hover:underline">Hapus</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          {
            menu === 'users' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">Kelola akun admin dan editor.</p>
                  <button
                    onClick={() => { setEditingUserId(null); setUName(''); setUEmail(''); setURole('editor'); setUPassword(''); setUAvatar(''); setUserModalOpen(true); }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <PlusCircle className="h-4 w-4" /> Tambah Pengguna
                  </button>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
                  {users.map((u) => (
                    <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 text-sm">
                      <div className="flex items-center gap-3">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt={u.name} className="h-10 w-10 rounded-full object-cover border border-slate-200" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-xs font-black text-blue-700">
                            {u.name?.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="font-bold">{u.name}</div>
                          <div className="text-xs text-slate-400">{u.email}</div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => handleToggleRole(u)} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700 hover:bg-blue-100 hover:text-blue-700">
                          {u.role}
                        </button>
                        <button
                          onClick={async () => {
                            const pw = prompt(`Masukkan password baru untuk ${u.name}:`);
                            if (!pw) return;
                            await fetch('/api/auth/forgot-password', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ email: u.email, newPassword: pw }),
                            });
                            notify(`Password ${u.name} berhasil direset!`);
                          }}
                          className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 hover:bg-amber-100"
                        >
                          Reset Password
                        </button>
                        <button
                          onClick={() => { setEditingUserId(u.id); setUName(u.name); setUEmail(u.email); setURole(u.role); setUAvatar(u.avatar_url || ''); setUPassword(''); setUserModalOpen(true); }}
                          className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDeleteUser(u.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg" title="Hapus"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>

                {userModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const url = editingUserId ? `/api/users/${editingUserId}` : '/api/users';
                        const method = editingUserId ? 'PUT' : 'POST';
                        const res = await fetch(url, {
                          method,
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ name: uName, email: uEmail, role: uRole, avatar_url: uAvatar, password: uPassword || undefined }),
                        });
                        if (res.ok) { setUserModalOpen(false); notify(editingUserId ? 'Pengguna diperbarui!' : 'Pengguna ditambahkan!'); loadAll(); }
                      }}
                      className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold">{editingUserId ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}</h3>
                        <button type="button" onClick={() => setUserModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                      </div>
                      <input required value={uName} onChange={(e) => setUName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Nama Lengkap" />
                      <input required type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Email" />
                      <select value={uRole} onChange={(e) => setURole(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm">
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <ImageUploader label="Foto Pengguna" value={uAvatar} onChange={setUAvatar} />
                      <input type="password" required={!editingUserId} value={uPassword} onChange={(e) => setUPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder={editingUserId ? 'Password Baru (opsional)' : 'Password'} />
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setUserModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Batal</button>
                        <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700">{editingUserId ? 'Simpan' : 'Tambah'}</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )
          }
            {
              menu === 'profile' && (
              <form onSubmit={handleSaveProfile} className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold">Pengaturan Profil Saya</h2>
                <input required value={profName} onChange={(e) => setProfName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Nama Lengkap" />
                <input required type="email" value={profEmail} onChange={(e) => setProfEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Email" />
                <ImageUploader label="Foto Profil" value={profAvatar} onChange={setProfAvatar} />
                <input type="password" value={profPassword} onChange={(e) => setProfPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Password Baru (kosongkan jika tidak diubah)" />
                <button type="submit" className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Simpan Profil</button>
              </form>
            )
          }

          {
            menu === 'settings' && (
              <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold">Pengaturan Tampilan Publik &amp; Optimasi SEO</h2>
                  <p className="text-xs text-slate-500">Atur section yang tampil di halaman depan, metadata SEO, dan Google AdSense.</p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Tampilkan Story &amp; Reels</label>
                    <select value={showStories} onChange={(e) => setShowStories(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
                      <option value="true">Tampilkan</option>
                      <option value="false">Sembunyikan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Tampilkan Video YouTube</label>
                    <select value={showYoutube} onChange={(e) => setShowYoutube(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
                      <option value="true">Tampilkan</option>
                      <option value="false">Sembunyikan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Tampilkan Newsletter</label>
                    <select value={showNewsletter} onChange={(e) => setShowNewsletter(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
                      <option value="true">Tampilkan</option>
                      <option value="false">Sembunyikan</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-800">Identitas, Logo &amp; Optimasi SEO</h3>
                  <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Nama Situs / Meta Title" />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ImageUploader label="Logo Situs" value={siteLogo} onChange={setSiteLogo} />
                    <ImageUploader label="Favicon Tab Browser" value={siteFavicon} onChange={setSiteFavicon} />
                  </div>
                  <input value={siteDesc} onChange={(e) => setSiteDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Deskripsi Situs (Meta Description)" />
                  <input value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Meta Keywords (pisahkan dengan koma)" />
                  <input value={googleVerif} onChange={(e) => setGoogleVerif(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="Kode Verifikasi Google Search Console (opsional)" />
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <h3 className="text-sm font-bold text-slate-800">Google AdSense &amp; ads.txt</h3>
                  <select value={adsEnabled} onChange={(e) => setAdsEnabled(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm">
                    <option value="false">Iklan Nonaktif (Mode Pengajuan / Bersih)</option>
                    <option value="true">Iklan Aktif (Tampilkan Slot AdSense)</option>
                  </select>
                  <input value={clientId} onChange={(e) => setClientId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" placeholder="ca-pub-xxxxxxxxxxxxxxxx" />
                  <textarea rows={3} value={adsTxt} onChange={(e) => setAdsTxt(e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-xs" />
                </div>

                <button type="submit" className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Simpan Semua Pengaturan</button>
              </form>
            )
          }
        </main>
      </div>
    </div>
  );
}
