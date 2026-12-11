import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ImageUploader from '../components/ImageUploader';
import { ArrowLeft, Music, Type, Image as ImageIcon, Send, Sparkles, Move } from 'lucide-react';

const PRESET_MUSIC = [
  { title: 'Tanpa Musik', url: '' },
  { title: 'Chill Lofi Beat', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { title: 'Upbeat News', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
];

export default function StoryMakerPage() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [authorName, setAuthorName] = useState('Redaksi');
  const [imageUrl, setImageUrl] = useState('');
  const [bgColor, setBgColor] = useState('#0f172a');
  const [textContent, setTextContent] = useState('Geser teks ini ke mana saja!');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textPos, setTextPos] = useState({ x: 50, y: 50 });
  const [dragging, setDragging] = useState(false);
  const [musicUrl, setMusicUrl] = useState('');
  const [musicTitle, setMusicTitle] = useState('');
  const [postSlug, setPostSlug] = useState('');

  useEffect(() => {
    fetch('/api/posts?limit=30')
      .then((r) => r.json())
      .then((d) => setPosts(Array.isArray(d) ? d : []));
    const u = JSON.parse(localStorage.getItem('cms_user') || '{}');
    if (u?.name) setAuthorName(u.name);
  }, []);

  const handleSelectPost = (slug) => {
    setPostSlug(slug);
    const p = posts.find((item) => item.slug === slug);
    if (p) {
      setTextContent(p.title);
      if (p.featured_image_url) setImageUrl(p.featured_image_url);
    }
  };

  const handlePointerMove = (e) => {
    if (!dragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.min(90, Math.max(10, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(90, Math.max(10, ((e.clientY - rect.top) / rect.height) * 100));
    setTextPos({ x: Math.round(x), y: Math.round(y) });
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author_name: authorName,
        image_url: imageUrl,
        bg_color: bgColor,
        text_content: textContent,
        text_x: textPos.x,
        text_y: textPos.y,
        text_color: textColor,
        music_url: musicUrl,
        music_title: musicTitle,
        post_slug: postSlug,
      }),
    });
    if (res.ok) navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* 9:16 Interactive Drag-and-Drop Canvas */}
          <div className="md:col-span-5 flex justify-center">
            <div
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDragging(false)}
              onPointerLeave={() => setDragging(false)}
              style={{ backgroundColor: bgColor }}
              className="relative aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-3xl border-4 border-slate-900 shadow-2xl select-none touch-none"
            >
              {imageUrl && (
                <img src={imageUrl} alt="Story" className="h-full w-full object-cover opacity-85 pointer-events-none" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50 pointer-events-none" />

              {musicTitle && (
                <div className="absolute top-4 left-4 right-4 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <Music className="h-3.5 w-3.5 animate-pulse text-blue-400" />
                  <span className="truncate">{musicTitle}</span>
                </div>
              )}

              {/* Draggable Text */}
              <div
                onPointerDown={() => setDragging(true)}
                style={{
                  left: `${textPos.x}%`,
                  top: `${textPos.y}%`,
                  color: textColor,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute cursor-move rounded-xl bg-black/40 px-4 py-2 text-center text-base font-extrabold backdrop-blur-sm border border-white/20 max-w-[85%]"
              >
                <span className="mb-1 flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider opacity-70">
                  <Move className="h-3 w-3" /> Geser
                </span>
                {textContent}
              </div>
            </div>
          </div>

          {/* Controls */}
          <form onSubmit={handlePublish} className="md:col-span-7 space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h1 className="flex items-center gap-2 text-xl font-black">
              <Sparkles className="h-5 w-5 text-blue-600" /> Story Maker
            </h1>
            <p className="text-xs text-slate-500">Ambil dari artikel atau buat story kustom dengan teks drag-and-drop dan musik.</p>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">Ambil dari Artikel (Opsional)</label>
              <select
                value={postSlug}
                onChange={(e) => handleSelectPost(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">-- Buat Story Kustom --</option>
                {posts.map((p) => (
                  <option key={p.id} value={p.slug}>{p.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">Nama Pembuat</label>
                <input required value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">Warna Latar</label>
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 p-1" />
              </div>
            </div>

            <ImageUploader label="Upload Gambar Story" value={imageUrl} onChange={setImageUrl} />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <label className="flex items-center gap-1 text-xs font-bold uppercase text-slate-500"><Type className="h-3.5 w-3.5" /> Teks Story</label>
                <input value={textContent} onChange={(e) => setTextContent(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">Warna Teks</label>
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 p-1" />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-bold uppercase text-slate-500"><Music className="h-3.5 w-3.5" /> Musik Latar</label>
              <select
                value={musicUrl}
                onChange={(e) => {
                  setMusicUrl(e.target.value);
                  const found = PRESET_MUSIC.find((m) => m.url === e.target.value);
                  setMusicTitle(found && found.url ? found.title : '');
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {PRESET_MUSIC.map((m) => <option key={m.title} value={m.url}>{m.title}</option>)}
              </select>
            </div>

            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors">
              <Send className="h-4 w-4" /> Publikasikan Story
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
