import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Bookmark, Trash2, ArrowLeft } from 'lucide-react';

export default function BookmarkPage() {
  const [posts, setPosts] = useState([]);
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('serbakabar_bookmarks') || '[]');
    setSavedSlugs(saved);
    Promise.all([
      fetch('/api/posts?limit=100').then((r) => r.json()),
      fetch('/api/categories?type=post').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ]).then(([p, c, s]) => {
      setPosts(Array.isArray(p) ? p : []);
      setCategories(Array.isArray(c) ? c : []);
      setSettings(s || {});
      document.title = `Artikel Tersimpan | ${s?.site_name || 'Serbakabar'}`;
    });
  }, []);

  const bookmarkedPosts = posts.filter((p) => savedSlugs.includes(p.slug));

  const removeBookmark = (slug) => {
    const next = savedSlugs.filter((s) => s !== slug);
    setSavedSlugs(next);
    localStorage.setItem('serbakabar_bookmarks', JSON.stringify(next));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar siteName={settings.site_name || 'Serbakabar'} siteLogo={settings.site_logo_url || ''} categories={categories} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-black">
          <Bookmark className="h-6 w-6 text-amber-500 fill-amber-500" /> Artikel Tersimpan ({bookmarkedPosts.length})
        </h1>

        {bookmarkedPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            Belum ada artikel yang Anda simpan.
          </div>
        ) : (
          <div className="space-y-3">
            {bookmarkedPosts.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <Link to={`/artikel/${p.slug}`} className="flex items-center gap-3.5 min-w-0">
                  {p.featured_image_url && <img src={p.featured_image_url} alt={p.title} className="h-16 w-20 shrink-0 rounded-lg object-cover" />}
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold hover:text-blue-600">{p.title}</h2>
                    <span className="text-xs text-slate-400">{p.category_name || 'Berita'}</span>
                  </div>
                </Link>
                <button onClick={() => removeBookmark(p.slug)} className="shrink-0 rounded-lg p-2 text-red-500 hover:bg-red-50" title="Hapus">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer siteName={settings.site_name || 'Serbakabar'} />
    </div>
  );
}
