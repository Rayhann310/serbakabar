import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Search, Newspaper, ShieldCheck, Sun, Moon } from 'lucide-react';

export default function Navbar({ siteName = 'Serbakabar', siteLogo = '', categories = [] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => {
      fetch(`/api/posts?q=${encodeURIComponent(query.trim())}&limit=5`)
        .then((r) => r.json())
        .then((d) => setSuggestions(Array.isArray(d) ? d : []))
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [query]);
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = typeof window !== 'undefined' && Boolean(localStorage.getItem('cms_token'));

  useEffect(() => {
    if (localStorage.getItem('theme') === 'dark') {
      document.documentElement.classList.add('dark');
      setDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80 transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          {siteLogo ? (
            <img src={siteLogo} alt={siteName} className="h-9 sm:h-11 w-auto max-w-[180px] object-contain" />
          ) : (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Newspaper className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">{siteName}</span>
                <span className="hidden sm:block text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">
                  Media &amp; Informasi
                </span>
              </div>
            </>
          )}
        </Link>

        <nav className="hidden lg:flex items-center gap-1 rounded-full bg-slate-100/80 p-1 dark:bg-slate-900/80">
          <Link
            to="/"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              location.pathname === '/'
                ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:bg-white hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Beranda
          </Link>
          <Link
            to="/video"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              location.pathname === '/video'
                ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:bg-white hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Video &amp; Reels
          </Link>
          {categories.slice(0, 4).map((cat) => {
            const active = location.pathname === `/kategori/${cat.slug}`;
            return (
              <Link
                key={cat.id}
                to={`/kategori/${cat.slug}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-white hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Toggle Dark Mode">
            {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={() => setSearchOpen(!searchOpen)} className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Cari">
            <Search className="h-4 w-4" />
          </button>
          <Link to={isLoggedIn ? '/admin' : '/login'} className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-blue-600 transition-colors">
            <ShieldCheck className="h-4 w-4" /> {isLoggedIn ? 'Dashboard' : 'Masuk'}
          </Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 lg:hidden" aria-label="Menu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-slate-100 bg-white/95 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-950/95">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari berita, topik, atau artikel..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              autoFocus
            />
            <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Cari</button>
          </form>
          {suggestions.length > 0 && (
            <div className="mx-auto mt-2 max-w-2xl divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-lg dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {suggestions.map((s) => (
                <Link
                  key={s.id}
                  to={`/artikel/${s.slug}`}
                  onClick={() => { setSearchOpen(false); setSuggestions([]); }}
                  className="block px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {s.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
          <div className="flex flex-col space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">Beranda</Link>
            <Link to="/video" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800">Video &amp; Reels</Link>
            {categories.slice(0, 6).map((cat) => (
              <Link key={cat.id} to={`/kategori/${cat.slug}`} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                {cat.name}
              </Link>
            ))}
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-blue-600 dark:text-blue-400">
              <ShieldCheck className="h-4 w-4" /> Masuk ke CMS Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
