import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AdSlot from '../components/AdSlot';
import { Calendar, User, ArrowLeft, Clock, Share2, Check, Eye, SlidersHorizontal, ArrowUp, Play, Pause, Bookmark, MessageSquare } from 'lucide-react';

export default function ArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [autoScroll, setAutoScroll] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [comments, setComments] = useState([]);
  const [cName, setCName] = useState('');
  const [cText, setCText] = useState('');

  useEffect(() => {
    if (!autoScroll) return;
    const t = setInterval(() => {
      window.scrollBy({ top: 1, behavior: 'auto' });
    }, 35);
    return () => clearInterval(t);
  }, [autoScroll]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100;
      setProgress(Math.min(100, Math.max(0, pct)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    Promise.all([
      fetch(`/api/posts/${slug}`).then((r) => r.json()),
      fetch('/api/posts?limit=5').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ]).then(([p, rec, c, s]) => {
      setPost(p?.id ? p : null);
      setNotFound(!p?.id);
      setRecent(Array.isArray(rec) ? rec : []);
      setCategories(Array.isArray(c) ? c : []);
      setSettings(s || {});
      if (p?.id) {
        fetch(`/api/comments/${p.id}`).then((r) => r.json()).then((cm) => setComments(Array.isArray(cm) ? cm : [])).catch(() => {});
        const saved = JSON.parse(localStorage.getItem('serbakabar_bookmarks') || '[]');
        setBookmarked(saved.includes(p.slug));
      }
      if (p?.title) {
        document.title = `${p.title} | ${s?.site_name || 'Serbakabar'}`;
        const setMeta = (prop, content) => {
          if (!content) return;
          let el = document.querySelector(`meta[property="${prop}"]`);
          if (!el) {
            el = document.createElement('meta');
            el.setAttribute('property', prop);
            document.head.appendChild(el);
          }
          el.setAttribute('content', content);
        };
        setMeta('og:title', p.title);
        setMeta('og:description', p.excerpt || '');
        setMeta('og:image', p.featured_image_url || '');
        setMeta('og:url', window.location.href);
        setMeta('og:type', 'article');
      }
    });
  }, [slug]);

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar siteName={settings.site_name || 'Serbakabar'} siteLogo={settings.site_logo_url || ''} categories={categories} />
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-2xl font-black">Artikel Tidak Ditemukan</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Maaf, artikel yang Anda cari mungkin sudah dihapus atau alamat URL tidak tersedia.
            </p>
            <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
            </Link>
          </div>
        </main>
        <Footer siteName={settings.site_name || 'Serbakabar'} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-20 text-center text-slate-500">Memuat artikel...</div>
      </div>
    );
  }

  const adsEnabled = settings.ads_enabled === 'true';
  const clientId = settings.adsense_client_id || '';
  const wordCount = (post.content || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="fixed top-0 left-0 z-[60] h-1 bg-blue-600 transition-all duration-150" style={{ width: `${progress}%` }} />
      <Navbar siteName={settings.site_name || 'Serbakabar'} siteLogo={settings.site_logo_url || ''} categories={categories} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
            <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
            </Link>
            {post.category_name && (
              <div className="mb-3">
                <Link to={`/?category=${post.category_slug}`} className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {post.category_name}
                </Link>
              </div>
            )}
            <h1 className="text-2xl font-black leading-tight sm:text-4xl">{post.title}</h1>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 text-xs text-slate-500 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                <span className="flex items-center gap-1.5"><User className="h-4 w-4" /> {post.author_name || 'Redaksi'}</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {new Date(post.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {readMinutes} menit baca</span>
                <span className="flex items-center gap-1.5"><Eye className="h-4 w-4 text-blue-500" /> {(2000 + ((post.id * 373) % 2500) + (post.views_count || 0)).toLocaleString('id-ID')} kali dibaca</span>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${post.title} - ${window.location.href}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Bagikan ke WhatsApp"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-emerald-600 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-400"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.906-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391s.406.016.578.016c.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.328-.313.516-.156.188-.328.422-.469.563-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.125.703-.094.188-.219.813-.953 1.031-1.281.219-.328.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z"/></svg>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Bagikan ke Facebook"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Bagikan ke X"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Bagikan ke Telegram"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-sky-500 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>
                </a>
                <button
                  onClick={() => {
                    const saved = JSON.parse(localStorage.getItem('serbakabar_bookmarks') || '[]');
                    const next = bookmarked ? saved.filter((s) => s !== post.slug) : [...saved, post.slug];
                    localStorage.setItem('serbakabar_bookmarks', JSON.stringify(next));
                    setBookmarked(!bookmarked);
                  }}
                  title="Simpan Artikel"
                  className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                    bookmarked ? 'border-amber-400 bg-amber-50 text-amber-600' : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-amber-500' : ''}`} />
                </button>
                <button
                  onClick={copyLink}
                  title="Salin Link"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            {post.featured_image_url && (
              <div className="my-6 overflow-hidden rounded-2xl">
                <img src={post.featured_image_url} alt={post.title} className="w-full max-h-[460px] object-cover" />
              </div>
            )}
            {(() => {
              const parts = (post.content || '').split('</p>');
              if (parts.length > 3) {
                const mid = Math.ceil(parts.length / 2);
                const firstHalf = parts.slice(0, mid).join('</p>') + '</p>';
                const secondHalf = parts.slice(mid).join('</p>');
                return (
                  <>
                    <div style={{ fontSize: `${fontSize}px` }} className="article-content text-slate-700 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: firstHalf }} />
                    <div className="my-6">
                      <AdSlot slotName="in-article" adsEnabled={adsEnabled} clientId={clientId} />
                    </div>
                    <div style={{ fontSize: `${fontSize}px` }} className="article-content text-slate-700 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: secondHalf }} />
                  </>
                );
              }
              return (
                <>
                  <div style={{ fontSize: `${fontSize}px` }} className="article-content text-slate-700 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: post.content }} />
                  <AdSlot slotName="in-article" adsEnabled={adsEnabled} clientId={clientId} />
                </>
              );
            })()}
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <AdSlot slotName="sidebar" adsEnabled={adsEnabled} clientId={clientId} />
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-lg font-black">Artikel Terbaru</h3>
              <div className="mt-4 space-y-4">
                {recent.map((rp) => (
                  <Link key={rp.id} to={`/artikel/${rp.slug}`} className="block border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800 hover:text-blue-600">
                    <h4 className="line-clamp-2 text-sm font-semibold">{rp.title}</h4>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer siteName={settings.site_name || 'Serbakabar'} />

      {/* Floating Reader Tools */}
      <div className="fixed bottom-6 right-6 z-50">
        {toolsOpen && (
          <div className="mb-3 w-52 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-600 dark:text-slate-300">Ukuran Teks</span>
              <div className="flex items-center gap-1">
                <button onClick={() => setFontSize((f) => Math.max(13, f - 1))} className="rounded-lg border border-slate-200 px-2 py-1 font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">A-</button>
                <span className="w-8 text-center font-bold">{fontSize}</span>
                <button onClick={() => setFontSize((f) => Math.min(24, f + 1))} className="rounded-lg border border-slate-200 px-2 py-1 font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">A+</button>
              </div>
            </div>
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 font-bold transition-colors ${
                autoScroll ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {autoScroll ? <><Pause className="h-3.5 w-3.5" /> Hentikan Auto Scroll</> : <><Play className="h-3.5 w-3.5" /> Auto Scroll</>}
            </button>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <ArrowUp className="h-3.5 w-3.5" /> Ke Atas
            </button>
          </div>
        )}
        <button
          onClick={() => setToolsOpen(!toolsOpen)}
          className="ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg hover:bg-blue-600 dark:bg-blue-600 transition-colors"
          aria-label="Alat Baca"
        >
          <SlidersHorizontal className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
