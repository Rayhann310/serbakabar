import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';

export default function Footer({ siteName = 'Serbakabar' }) {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-950 text-slate-300 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Newspaper className="h-5 w-5" />
              </div>
              <span className="text-xl font-black tracking-tight">{siteName}</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              Portal berita dan informasi modern yang menyajikan konten berkualitas, cepat, ringan, dan responsif untuk seluruh pembaca Indonesia.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">Informasi &amp; Kebijakan</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/p/tentang-kami" className="hover:text-blue-400 transition-colors">Tentang Kami</Link></li>
              <li><a href="https://www.instagram.com/serba_kabar" target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition-colors">Instagram @serba_kabar</a></li>
              <li><Link to="/p/kebijakan-privasi" className="hover:text-blue-400 transition-colors">Kebijakan Privasi</Link></li>
              <li><Link to="/p/disclaimer" className="hover:text-blue-400 transition-colors">Disclaimer</Link></li>
              <li><Link to="/p/syarat-ketentuan" className="hover:text-blue-400 transition-colors">Syarat &amp; Ketentuan</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">Kategori Populer</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-blue-400 transition-colors">Beranda</Link></li>
              <li><Link to="/kategori/breaking-news" className="hover:text-blue-400 transition-colors">Breaking News</Link></li>
              <li><Link to="/kategori/pendidikan" className="hover:text-blue-400 transition-colors">Pendidikan</Link></li>
              <li><Link to="/kategori/nasional" className="hover:text-blue-400 transition-colors">Nasional</Link></li>
              <li><Link to="/kategori/dakwah" className="hover:text-blue-400 transition-colors">Dakwah</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>&copy; {new Date().getFullYear()} {siteName}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
