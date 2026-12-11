import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Play, Film, X, Music } from 'lucide-react';

export default function WatchPage() {
  const [tab, setTab] = useState('all');
  const [stories, setStories] = useState([]);
  const [videos, setVideos] = useState([]);
  const [videoCats, setVideoCats] = useState([]);
  const [postCats, setPostCats] = useState([]);
  const [activeVidCat, setActiveVidCat] = useState('');
  const [settings, setSettings] = useState({});
  const [activeStory, setActiveStory] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/stories').then((r) => r.json()),
      fetch('/api/youtube').then((r) => r.json()),
      fetch('/api/categories?type=video').then((r) => r.json()),
      fetch('/api/categories?type=post').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ]).then(([st, yt, vc, pc, s]) => {
      setStories(Array.isArray(st) ? st : []);
      setVideos(Array.isArray(yt) ? yt : []);
      setVideoCats(Array.isArray(vc) ? vc : []);
      setPostCats(Array.isArray(pc) ? pc : []);
      setSettings(s || {});
      document.title = `Video & Reels | ${s?.site_name || 'Serbakabar'}`;
    });
  }, []);

  const filteredVideos = activeVidCat
    ? videos.filter((v) => v.category_name === activeVidCat)
    : videos;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar siteName={settings.site_name || 'Serbakabar'} siteLogo={settings.site_logo_url || ''} categories={postCats} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        {/* Header & Tabs */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Video &amp; Reels</h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Tonton liputan video terbaru dan cerita singkat pilihan redaksi.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900 self-start">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'reels', label: 'Reels & Story' },
              { id: 'video', label: 'YouTube' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors ${
                  tab === t.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reels & Story Section */}
        {(tab === 'all' || tab === 'reels') && stories.length > 0 && (
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-black">
              <Film className="h-5 w-5 text-rose-600" /> Reels &amp; Story
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {stories.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setActiveStory(st)}
                  style={{ backgroundColor: st.bg_color || '#0f172a' }}
                  className="group relative aspect-[9/16] overflow-hidden rounded-2xl text-left shadow-md"
                >
                  {st.image_url && (
                    <img src={st.image_url} alt={st.author_name} className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-sm group-hover:scale-110 transition-transform">
                      <Play className="h-5 w-5 fill-white" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">{(st.author_name || 'Redaksi').split('@')[0]}</span>
                    <p className="mt-0.5 line-clamp-2 text-xs font-bold">{st.text_content}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* YouTube Videos Section */}
        {(tab === 'all' || tab === 'video') && (
          <section className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <Play className="h-5 w-5 text-red-600 fill-red-600" /> Video YouTube
              </h2>
              {videoCats.length > 0 && (
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    onClick={() => setActiveVidCat('')}
                    className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold ${
                      !activeVidCat ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    Semua
                  </button>
                  {videoCats.map((vc) => (
                    <button
                      key={vc.id}
                      onClick={() => setActiveVidCat(vc.name)}
                      className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold ${
                        activeVidCat === vc.name ? 'bg-red-600 text-white' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {vc.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredVideos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                Belum ada video di kategori ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredVideos.map((vid) => (
                  <div key={vid.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="aspect-video w-full bg-black">
                      <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${vid.youtube_id}`} title={vid.title} allowFullScreen />
                    </div>
                    <div className="p-4">
                      {vid.category_name && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">{vid.category_name}</span>
                      )}
                      <h3 className="mt-1 line-clamp-2 text-sm font-bold hover:text-blue-600">
                        <Link to={`/tonton/${vid.id}`}>{vid.title}</Link>
                      </h3>
                      <Link to={`/tonton/${vid.id}`} className="mt-2 inline-block text-xs font-semibold text-blue-600 hover:underline">
                        Tonton &amp; Baca Deskripsi &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer siteName={settings.site_name || 'Serbakabar'} />

      {/* Fullscreen Mobile-Friendly Story Viewer */}
      {activeStory && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 sm:p-4 backdrop-blur-sm">
          <button onClick={() => setActiveStory(null)} className="absolute top-4 right-4 z-20 rounded-full bg-black/50 p-2 text-white hover:bg-white/20">
            <X className="h-6 w-6" />
          </button>
          <div style={{ backgroundColor: activeStory.bg_color || '#0f172a' }} className="relative h-full w-full sm:h-auto sm:aspect-[9/16] sm:max-w-[360px] overflow-hidden sm:rounded-3xl shadow-2xl">
            {activeStory.image_url && <img src={activeStory.image_url} alt={activeStory.author_name} className="h-full w-full object-cover opacity-85" />}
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
                style={{ left: `${activeStory.text_x ?? 50}%`, top: `${activeStory.text_y ?? 50}%`, color: activeStory.text_color || '#ffffff', transform: 'translate(-50%, -50%)' }}
                className="absolute max-w-[85%] rounded-xl bg-black/45 px-4 py-2 text-center text-base font-extrabold backdrop-blur-sm"
              >
                {activeStory.text_content}
              </div>
            )}
            {activeStory.post_slug && (
              <div className="absolute bottom-5 left-0 right-0 flex justify-center">
                <Link to={`/artikel/${activeStory.post_slug}`} onClick={() => setActiveStory(null)} className="rounded-full bg-white px-5 py-2 text-xs font-bold text-slate-900 shadow-lg">
                  Baca Artikel Lengkap &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
