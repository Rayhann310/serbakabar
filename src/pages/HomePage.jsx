import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AdSlot from '../components/AdSlot';
import { Calendar, User, Flame, LayoutGrid, List, ArrowRight, Sparkles, Clock, TrendingUp, Mail, CheckCircle2, ChevronLeft, ChevronRight, Plus, Play, X, Music } from 'lucide-react';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function HomePage() {
  const { categorySlug } = useParams();
  const [searchParams] = useSearchParams();
  const activeCategory = categorySlug || searchParams.get('category') || '';
  const searchQuery = searchParams.get('q') || '';

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [stories, setStories] = useState([]);
  const [activeStory, setActiveStory] = useState(null);
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [viewMode, setViewMode] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 'list' : 'grid'));
  const [loading, setLoading] = useState(true);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(9);
  const [hasNewPost, setHasNewPost] = useState(false);

  useEffect(() => {
    if (posts.length === 0) return;
    const latestId = posts[0].id;
    const poll = setInterval(() => {
      fetch('/api/posts?limit=1')
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d) && d[0] && d[0].id > latestId) {
            setHasNewPost(true);
          }
        })
        .catch(() => { });
    }, 15000);
    return () => clearInterval(poll);
  }, [posts]);

  useEffect(() => {
    if (posts.length <= 1) return;
    const t = setInterval(() => {
      setTickerIndex((i) => (i + 1) % Math.min(5, posts.length));
    }, 4000);
    return () => clearInterval(t);
  }, [posts.length]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const catScrollRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (activeCategory) qs.set('category', activeCategory);
    if (searchQuery) qs.set('q', searchQuery);

    Promise.all([
      fetch(`/api/posts?${qs.toString()}`).then((r) => r.json()),
      fetch('/api/categories?type=post').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
      fetch('/api/stories').then((r) => r.json()),
      fetch('/api/youtube').then((r) => r.json()),
    ]).then(([p, c, s, st, yt]) => {
      setPosts(Array.isArray(p) ? p : []);
      setCategories(Array.isArray(c) ? c : []);
      setSettings(s || {});
      setStories(Array.isArray(st) ? st : []);
      setYoutubeVideos(Array.isArray(yt) ? yt : []);
      document.title = `${s?.site_name || 'Serbakabar'} — ${s?.site_description || 'Portal Berita'}`;
      if (s?.site_favicon_url) {
        let link = document.querySelector("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.removeAttribute('type');
        link.href = `${s.site_favicon_url}?v=${Date.now()}`;
      }
      setLoading(false);
    });
  }, [activeCategory, searchQuery]);

  const siteName = settings.site_name || 'Serbakabar';
  const adsEnabled = settings.ads_enabled === 'true';
  const clientId = settings.adsense_client_id || '';

  const heroPost = posts[0];
  const sidePosts = posts.slice(1, 4);
  const feedPosts = activeCategory || searchQuery ? posts : posts.slice(4);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <Navbar siteName={siteName} siteLogo={settings.site_logo_url || ''} categories={categories} />

      {hasNewPost && (
        <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-xl hover:bg-blue-700 animate-bounce"
          >
            <Flame className="h-4 w-4" /> Berita Baru Tersedia — Klik untuk Muat
          </button>
        </div>
      )}

      {posts.length > 0 && (
        <div className="border-b border-blue-100 bg-blue-50/70 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-600 px-3 py-0.5 font-bold uppercase tracking-wider text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <Flame className="h-3.5 w-3.5" /> Terbaru
            </span>
            <div className="truncate font-semibold text-slate-700 dark:text-slate-300">
              <Link to={`/artikel/${posts[tickerIndex % posts.length].slug}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-opacity">
                {posts[tickerIndex % posts.length].title}
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        <AdSlot slotName="welcome-banner" adsEnabled={adsEnabled} clientId={clientId} />
        {/* Instagram-Style Stories Bar */}
        {settings.show_stories !== 'false' && stories.length > 0 && (
          <section className="mb-5 rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">Story &amp; Reels</span>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">{stories.length} aktif</span>
            </div>
            <div className="no-scrollbar flex items-center gap-4 overflow-x-auto pb-1">

              {stories.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setActiveStory(st)}
                  className="group flex shrink-0 flex-col items-center gap-1.5"
                >
                  <div className="rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-violet-600 p-0.5 group-hover:scale-105 transition-transform">
                    <div className="h-15 w-15 overflow-hidden rounded-full border-2 border-white bg-slate-800 dark:border-slate-950">
                      {st.image_url ? (
                        <img src={st.image_url} alt={st.author_name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                          {st.author_name?.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="max-w-[68px] truncate text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    {st.author_name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <AdSlot slotName="header" adsEnabled={adsEnabled} clientId={clientId} />

        {(activeCategory || searchQuery) && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="text-sm text-slate-600 dark:text-slate-300">
              Menampilkan:{' '}
              {activeCategory && <span className="font-bold text-blue-600 dark:text-blue-400">Kategori {activeCategory}</span>}
              {searchQuery && <span className="font-bold text-blue-600 dark:text-blue-400">Pencarian &ldquo;{searchQuery}&rdquo;</span>}
            </div>
            <Link to="/" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Reset</Link>
          </div>
        )}

        {/* Main 2-Column Portal Layout (8 cols Main + 4 cols Sidebar) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-12">
            {/* Hero Featured Banner */}
            {!loading && heroPost && !activeCategory && !searchQuery && (
              <Link
                to={`/artikel/${heroPost.slug}`}
                className="group relative block overflow-hidden rounded-xl bg-slate-900 min-h-[340px] sm:min-h-[400px]"
              >
                {heroPost.featured_image_url ? (
                  <img src={heroPost.featured_image_url} alt={heroPost.title} className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <div className="h-full w-full bg-slate-800" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
                  {heroPost.category_name && (
                    <span className="mb-2 inline-block text-[11px] font-bold uppercase tracking-widest text-amber-400">
                      {heroPost.category_name}
                    </span>
                  )}
                  <h1 className="text-xl font-extrabold leading-snug sm:text-3xl group-hover:text-blue-200 transition-colors">
                    {heroPost.title}
                  </h1>
                  <p className="mt-2 line-clamp-2 text-xs sm:text-sm text-slate-300">{heroPost.excerpt}</p>
                  <span className="mt-4 inline-block rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950">
                    Baca Selengkapnya
                  </span>
                </div>
              </Link>
            )}

            {/* Category Pills */}
            <section className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => catScrollRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
                className="hidden sm:inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                aria-label="Geser kiri"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div ref={catScrollRef} className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto pb-1">
                <Link
                  to="/"
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${!activeCategory ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                >
                  Semua Topik
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/kategori/${cat.slug}`}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${activeCategory === cat.slug ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={() => catScrollRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
                className="hidden sm:inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                aria-label="Geser kanan"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </section>

            {/* Latest News Grid */}
            <section>
              <div className="mb-5 flex items-center justify-between border-l-4 border-rose-600 pl-3">
                <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
                  {activeCategory || searchQuery ? 'Hasil Artikel' : 'Berita Terbaru'}
                </h2>
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
                  <button onClick={() => setViewMode('grid')} className={`rounded p-1 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-500'}`} aria-label="Grid"><LayoutGrid className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setViewMode('list')} className={`rounded p-1 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-500'}`} aria-label="List"><List className="h-3.5 w-3.5" /></button>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-60 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />)}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {feedPosts.slice(0, visibleCount).map((post) => (
                    <article key={post.id} className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition-all">
                      <Link to={`/artikel/${post.slug}`} className="relative aspect-video overflow-hidden bg-slate-200 dark:bg-slate-800">
                        {post.featured_image_url ? (
                          <img src={post.featured_image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="h-full w-full bg-slate-200 dark:bg-slate-800" />
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                          <Link to={`/artikel/${post.slug}`}>{post.title}</Link>
                        </h3>
                        <span className="mt-3 text-[11px] text-slate-400">{formatDate(post.published_at)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {feedPosts.slice(0, visibleCount).map((post) => (
                    <article key={post.id} className="group flex gap-4 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <Link to={`/artikel/${post.slug}`} className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                        {post.featured_image_url && <img src={post.featured_image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover" />}
                      </Link>
                      <div>
                        <h3 className="line-clamp-2 text-sm font-bold group-hover:text-blue-600"><Link to={`/artikel/${post.slug}`}>{post.title}</Link></h3>
                        <span className="mt-1 block text-[11px] text-slate-400">{formatDate(post.published_at)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {feedPosts.length > visibleCount && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setVisibleCount((c) => c + 9)}
                    className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Muat Lebih Banyak ({feedPosts.length - visibleCount} lagi)
                  </button>
                </div>
              )}
            </section>

            {/* SERBA REELS / STORIES */}
            {stories.length > 0 && (
              <section>
                <div className="mb-5 flex items-center justify-between border-l-4 border-rose-600 pl-3">
                  <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">Serba Reels &amp; Story</h2>
                </div>
                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible">
                  {stories.slice(0, 4).map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setActiveStory(st)}
                      style={{ backgroundColor: st.bg_color || '#0f172a' }}
                      className="group relative aspect-[9/16] w-36 shrink-0 overflow-hidden rounded-xl text-left shadow-sm sm:w-auto"
                    >
                      {st.image_url && <img src={st.image_url} alt={st.author_name} className="h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" />}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-sm">
                          <Play className="h-5 w-5 fill-white" />
                        </div>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <p className="line-clamp-2 text-xs font-bold">{st.text_content || st.author_name}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR (4 cols) */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 border-l-4 border-rose-600 pl-3">
                <h2 className="text-base font-black uppercase tracking-tight">Serba Populer</h2>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {posts.slice(0, 5).map((post) => (
                  <Link key={post.id} to={`/artikel/${post.slug}`} className="group flex gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                      {post.featured_image_url && <img src={post.featured_image_url} alt={post.title} className="h-full w-full object-cover" />}
                    </div>
                    <div>
                      <h3 className="line-clamp-2 text-xs font-bold leading-snug group-hover:text-blue-600">{post.title}</h3>
                      <span className="mt-1 block text-[10px] text-slate-400">{formatDate(post.published_at)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {youtubeVideos.length > 0 && settings.show_youtube !== 'false' && (
              <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 border-l-4 border-rose-600 pl-3">
                  <h2 className="text-base font-black uppercase tracking-tight">Serba Video</h2>
                </div>
                <div className="space-y-4">
                  {youtubeVideos.map((vid) => (
                    <div key={vid.id} className="overflow-hidden rounded-lg border border-slate-100 dark:border-slate-800">
                      <div className="aspect-video w-full bg-black">
                        <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${vid.youtube_id}`} title={vid.title} allowFullScreen />
                      </div>
                      <div className="p-2.5 text-xs font-bold">{vid.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 border-l-4 border-rose-600 pl-3">
                <h2 className="text-base font-black uppercase tracking-tight">Serba Iklan</h2>
              </div>
              <AdSlot slotName="sidebar" adsEnabled={adsEnabled} clientId={clientId} />
              {!adsEnabled && <p className="text-xs text-slate-400">Slot iklan siap tayang (aktifkan di CMS Admin).</p>}
            </div>
          </aside>
        </div>

        {/* Category Pills */}
        <section className="mb-8 flex items-center gap-2">
          <button
            type="button"
            onClick={() => catScrollRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
            className="hidden sm:inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            aria-label="Geser kiri"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div ref={catScrollRef} className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto pb-1">
            <Link
              to="/"
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${!activeCategory ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
            >
              Semua Topik
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/kategori/${cat.slug}`}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${activeCategory === cat.slug ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => catScrollRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
            className="hidden sm:inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            aria-label="Geser kanan"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </section>

        {/* Feed Header + View Switcher */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              <Sparkles className="h-5 w-5 text-blue-600" />
              {activeCategory || searchQuery ? 'Hasil Artikel' : 'Artikel Terbaru'}
            </h2>
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              <button onClick={() => setViewMode('grid')} className={`rounded-lg p-1.5 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-500'}`} aria-label="Grid">
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button onClick={() => setViewMode('list')} className={`rounded-lg p-1.5 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-500'}`} aria-label="List">
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {feedPosts.map((post) => (
                <article key={post.id} className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 transition-all duration-300">
                  <Link to={`/artikel/${post.slug}`} className="relative aspect-video overflow-hidden bg-slate-200 dark:bg-slate-800">
                    {post.featured_image_url ? (
                      <img src={post.featured_image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20" />
                    )}
                    {post.category_name && (
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-blue-700 backdrop-blur-md dark:bg-slate-950/80 dark:text-blue-400">
                        {post.category_name}
                      </span>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                        <Link to={`/artikel/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{post.excerpt}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-400 dark:border-slate-800">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatDate(post.published_at)}</span>
                      <Link to={`/artikel/${post.slug}`} className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400 hover:underline">
                        Baca <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {feedPosts.map((post) => (
                <article key={post.id} className="group flex flex-row items-center gap-3.5 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900">
                  <Link to={`/artikel/${post.slug}`} className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800 sm:h-24 sm:w-36">
                    {post.featured_image_url && <img src={post.featured_image_url} alt={post.title} loading="lazy" className="h-full w-full object-cover" />}
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        {post.category_name && <span className="font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">{post.category_name}</span>}
                        <span className="text-slate-400">&bull; {formatDate(post.published_at)}</span>
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white">
                        <Link to={`/artikel/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{post.excerpt}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Trending Section */}
        {!loading && posts.length >= 4 && !activeCategory && !searchQuery && (
          <section className="mt-14 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="mb-6 flex items-center gap-2 text-lg font-black tracking-tight text-slate-900 dark:text-white sm:text-xl">
              <TrendingUp className="h-5 w-5 text-blue-600" /> Pilihan Redaksi
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {posts.slice(0, 4).map((post, idx) => (
                <Link key={post.id} to={`/artikel/${post.slug}`} className="group flex items-start gap-3.5">
                  <span className="text-3xl font-black text-slate-200 group-hover:text-blue-600 dark:text-slate-800 dark:group-hover:text-blue-400 transition-colors">
                    0{idx + 1}
                  </span>
                  <div>
                    {post.category_name && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {post.category_name}
                      </span>
                    )}
                    <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                      {post.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* YouTube Video Section */}
        {youtubeVideos.length > 0 && !activeCategory && !searchQuery && (
          <section className="mt-14">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              <Play className="h-5 w-5 text-red-600 fill-red-600" /> Video &amp; Liputan YouTube
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {youtubeVideos.map((vid) => (
                <div key={vid.id} className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${vid.youtube_id}`}
                      title={vid.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-4 font-bold text-slate-900 dark:text-white">{vid.title}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Newsletter CTA */}
        {settings.show_newsletter !== 'false' && (
          <section className="mt-12 rounded-xl border border-slate-200/80 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 sm:p-10">
            <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-6 md:flex-row">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Berlangganan Ringkasan Berita</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Dapatkan artikel pilihan langsung ke kotak masuk Anda.</p>
              </div>
              {subscribed ? (
                <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Terima kasih sudah berlangganan!
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.trim()) setSubscribed(true);
                  }}
                  className="flex w-full max-w-md gap-2"
                >
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="email@anda.com"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <button type="submit" className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-600 dark:bg-blue-600 transition-colors">
                    Langganan
                  </button>
                </form>
              )}
            </div>
          </section>
        )}
        <AdSlot slotName="footer" adsEnabled={adsEnabled} clientId={clientId} />
      </main>

      <Footer siteName={siteName} />

      {/* Story Viewer Modal */}
      {activeStory && (() => {
        const idx = stories.findIndex((s) => s.id === activeStory.id);
        const goPrev = () => idx > 0 && setActiveStory(stories[idx - 1]);
        const goNext = () => idx < stories.length - 1 && setActiveStory(stories[idx + 1]);
        return (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 sm:p-4 backdrop-blur-sm">
            <button
              onClick={() => setActiveStory(null)}
              className="absolute top-4 right-4 z-20 rounded-full bg-black/50 p-2 text-white hover:bg-white/20"
              aria-label="Tutup Story"
            >
              <X className="h-6 w-6" />
            </button>

            {idx > 0 && (
              <button onClick={goPrev} className="absolute left-3 sm:left-8 z-20 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30" aria-label="Story Sebelumnya">
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            {idx < stories.length - 1 && (
              <button onClick={goNext} className="absolute right-3 sm:right-8 z-20 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30" aria-label="Story Berikutnya">
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            <div
              onTouchStart={(e) => { e.currentTarget.dataset.tx = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                const startX = Number(e.currentTarget.dataset.tx || 0);
                const diff = e.changedTouches[0].clientX - startX;
                if (diff > 50) goPrev();
                else if (diff < -50) goNext();
              }}
              style={{ backgroundColor: activeStory.bg_color || '#0f172a' }}
              className="relative h-full w-full sm:h-auto sm:aspect-[9/16] sm:max-w-[360px] overflow-hidden sm:rounded-3xl shadow-2xl"
            >
              {activeStory.image_url && (
                <img src={activeStory.image_url} alt={activeStory.author_name} className="h-full w-full object-cover opacity-85" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />

              <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-bold">{activeStory.author_name}</span>
                {activeStory.music_title && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold">
                    <Music className="h-3 w-3 animate-pulse text-blue-400" /> {activeStory.music_title}
                  </span>
                )}
              </div>

              {activeStory.music_url && <audio src={activeStory.music_url} autoPlay loop className="hidden" />}

              {activeStory.text_content && (
                <div
                  style={{
                    left: `${activeStory.text_x ?? 50}%`,
                    top: `${activeStory.text_y ?? 50}%`,
                    color: activeStory.text_color || '#ffffff',
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute max-w-[85%] rounded-xl bg-black/45 px-4 py-2 text-center text-base font-extrabold backdrop-blur-sm"
                >
                  {activeStory.text_content}
                </div>
              )}

              {activeStory.post_slug && (
                <div className="absolute bottom-5 left-0 right-0 flex justify-center">
                  <Link
                    to={`/artikel/${activeStory.post_slug}`}
                    onClick={() => setActiveStory(null)}
                    className="rounded-full bg-white px-5 py-2 text-xs font-bold text-slate-900 shadow-lg hover:bg-blue-50"
                  >
                    Baca Artikel Lengkap &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
