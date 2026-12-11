import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowLeft, Calendar, Share2, Check, Play } from 'lucide-react';

export default function VideoDetailPage() {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [otherVideos, setOtherVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/youtube/${id}`).then((r) => r.json()),
      fetch('/api/youtube').then((r) => r.json()),
      fetch('/api/categories?type=post').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ]).then(([v, all, c, s]) => {
      setVideo(v?.id ? v : null);
      setOtherVideos(Array.isArray(all) ? all.filter((x) => String(x.id) !== String(id)).slice(0, 5) : []);
      setCategories(Array.isArray(c) ? c : []);
      setSettings(s || {});
      if (v?.title) document.title = `${v.title} | ${s?.site_name || 'Serbakabar'}`;
    });
  }, [id]);

  if (!video) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-20 text-center text-slate-500">Memuat video...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar siteName={settings.site_name || 'Serbakabar'} siteLogo={settings.site_logo_url || ''} categories={categories} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <Link to="/video" className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Video &amp; Reels
            </Link>

            <div className="overflow-hidden rounded-2xl bg-black shadow-lg aspect-video">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${video.youtube_id}?autoplay=1`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
              {video.category_name && (
                <span className="inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600 dark:bg-red-950 dark:text-red-400">
                  {video.category_name}
                </span>
              )}
              <h1 className="text-xl font-black sm:text-2xl">{video.title}</h1>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-xs text-slate-500 dark:border-slate-800">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {new Date(video.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:bg-slate-50 dark:border-slate-700"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
                  {copied ? 'Disalin' : 'Bagikan'}
                </button>
              </div>
              <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {video.description || 'Tidak ada deskripsi tambahan untuk video ini.'}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-base font-black">Video Lainnya</h2>
              <div className="space-y-3">
                {otherVideos.map((v) => (
                  <Link key={v.id} to={`/tonton/${v.id}`} className="group flex items-start gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
                      <Play className="h-5 w-5 fill-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-xs font-bold group-hover:text-blue-600">{v.title}</h3>
                      {v.category_name && <span className="text-[10px] text-slate-400">{v.category_name}</span>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer siteName={settings.site_name || 'Serbakabar'} />
    </div>
  );
}
