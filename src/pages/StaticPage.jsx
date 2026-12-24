import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShieldCheck, Zap, Users, Mail, ArrowRight } from 'lucide-react';

const FALLBACK_PAGES = {
  'tentang-kami': {
    title: 'Tentang Kami',
    content: `<p><strong>Serbakabar</strong> adalah portal berita dan informasi digital independen yang menyajikan artikel informatif, berita terkini, gaya hidup, teknologi, pendidikan, dan hiburan untuk pembaca di Indonesia.</p>
    <p>Kami berkomitmen menghadirkan konten yang orisinal, akurat, berimbang, dan mudah dipahami dengan menjunjung tinggi etika jurnalistik serta kenyamanan pembaca.</p>`
  },
  'hubungi-kami': {
    title: 'Hubungi Kami',
    content: `<p>Kami sangat terbuka terhadap masukan, koreksi berita, pertanyaan umum, maupun penawaran kerja sama media.</p>
    <p>Anda dapat menghubungi tim redaksi <strong>Serbakabar</strong> melalui email resmi kami di <strong>redaksi@serbakabar.com</strong>. Tim kami akan berusaha merespons pesan Anda dalam 1–2 hari kerja.</p>`
  },
  'kebijakan-privasi': {
    title: 'Kebijakan Privasi',
    content: `<p>Privasi pengunjung adalah prioritas utama bagi <strong>Serbakabar</strong> (serbakabar.com). Dokumen Kebijakan Privasi ini menjelaskan jenis informasi yang dikumpulkan dan dicatat oleh Serbakabar serta bagaimana kami menggunakannya.</p>
    <h3>Informasi Log &amp; Cookie</h3>
    <p>Serbakabar menggunakan file log standar seperti alamat IP, jenis browser, Penyedia Layanan Internet (ISP), cap tanggal dan waktu, serta halaman rujukan untuk menganalisis tren dan mengelola situs.</p>
    <h3>Google AdSense &amp; Cookie Pihak Ketiga</h3>
    <p>Google adalah salah satu vendor pihak ketiga di situs kami. Google menggunakan cookie (termasuk cookie DART) untuk menayangkan iklan kepada pengunjung berdasarkan kunjungan mereka ke serbakabar.com dan situs lain di internet. Pengunjung dapat memilih untuk menonaktifkan penggunaan cookie iklan yang dipersonalisasi dengan mengunjungi <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Kebijakan Privasi Iklan dan Jaringan Konten Google</a>.</p>
    <h3>Persetujuan</h3>
    <p>Dengan menggunakan situs web kami, Anda menyetujui Kebijakan Privasi kami beserta syarat dan ketentuannya.</p>`
  },
  'disclaimer': {
    title: 'Disclaimer',
    content: `<p>Seluruh informasi yang dipublikasikan di <strong>Serbakabar</strong> (serbakabar.com) disajikan dengan itikad baik dan hanya untuk tujuan informasi umum. Serbakabar tidak memberikan jaminan mutlak atas kelengkapan, keandalan, dan keakuratan informasi ini.</p>
    <p>Segala tindakan yang Anda ambil atas informasi yang Anda temukan di situs ini sepenuhnya merupakan risiko Anda sendiri. Serbakabar tidak bertanggung jawab atas kerugian atau kerusakan sehubungan dengan penggunaan situs web kami.</p>`
  },
  'syarat-ketentuan': {
    title: 'Syarat & Ketentuan',
    content: `<p>Dengan mengakses situs web <strong>Serbakabar</strong> (serbakabar.com), Anda dianggap telah membaca, memahami, dan menyetujui untuk terikat oleh syarat dan ketentuan penggunaan ini.</p>
    <p>Seluruh materi konten, teks, dan gambar yang dipublikasikan di situs ini dilindungi oleh hak cipta. Dilarang menyalin atau menerbitkan ulang konten tanpa izin tertulis atau mencantumkan sumber resmi Serbakabar.</p>`
  }
};

export default function StaticPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    setLoaded(false);
    Promise.all([
      fetch(`/api/pages/${slug}`).then((r) => r.json()).catch(() => null),
      fetch('/api/categories?type=post').then((r) => r.json()).catch(() => []),
      fetch('/api/settings').then((r) => r.json()).catch(() => ({})),
    ]).then(([pg, c, s]) => {
      const fallback = FALLBACK_PAGES[slug] || null;
      const resolved = pg?.id && pg?.content?.trim() ? pg : fallback;
      setPage(resolved);
      setCategories(Array.isArray(c) ? c : []);
      setSettings(s || {});
      setLoaded(true);
      if (resolved?.title) document.title = `${resolved.title} | ${s?.site_name || 'Serbakabar'}`;
    });
  }, [slug]);

  const siteName = settings.site_name || 'Serbakabar';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar siteName={siteName} siteLogo={settings.site_logo_url || ''} categories={categories} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {!loaded ? (
          <div className="py-16 text-center text-slate-500">Memuat halaman...</div>
        ) : !page ? (
          <div className="py-16 text-center space-y-3">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Halaman Tidak Ditemukan</h1>
            <p className="text-sm text-slate-500">Halaman yang Anda cari tidak tersedia.</p>
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">Kembali ke Beranda</Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Modern Hero Header */}
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-8 text-white shadow-lg sm:p-12">
              <span className="inline-block rounded-full bg-blue-600/30 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-blue-300">
                {siteName} Official
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{page.title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                {settings.site_description || 'Portal berita dan informasi terkini yang cepat, ringan, dan terpercaya.'}
              </p>
            </section>

            {/* Value Cards khusus Tentang Kami */}
            {slug === 'tentang-kami' && (
              <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {[
                  { icon: Zap, title: 'Cepat & Ringan', desc: 'Dirancang dengan teknologi modern agar nyaman diakses di semua perangkat.' },
                  { icon: ShieldCheck, title: 'Akurat & Terpercaya', desc: 'Setiap informasi dikurasi dengan standar redaksi yang jelas dan berimbang.' },
                  { icon: Users, title: 'Ramah Pembaca', desc: 'Tampilan bersih, bebas gangguan, dan mendukung mode gelap/terang.' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-base font-extrabold">{item.title}</h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                  );
                })}
              </section>
            )}

            {/* Editable Content from CMS */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
              <div className="article-content text-slate-700 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: page.content }} />
              {slug === 'kebijakan-privasi' && !String(page.content || '').toLowerCase().includes('adsense') && (
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 article-content text-slate-700 dark:text-slate-300">
                  <h3>Iklan Google AdSense &amp; Cookie Pihak Ketiga</h3>
                  <p>
                    Situs ini menggunakan layanan periklanan Google AdSense. Google sebagai vendor pihak ketiga menggunakan cookie untuk menayangkan iklan berdasarkan kunjungan pengguna ke situs ini maupun situs lain di internet. Anda dapat menonaktifkan iklan yang dipersonalisasi melalui{' '}
                    <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Pengaturan Iklan Google</a>.
                  </p>
                </div>
              )}
            </section>

            {/* Contact CTA */}
            {slug === 'tentang-kami' && (
              <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">Punya Pertanyaan atau Kerja Sama?</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Tim redaksi kami siap merespons pesan Anda.</p>
                  </div>
                </div>
                <Link to="/p/hubungi-kami" className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-blue-600 transition-colors">
                  Hubungi Kami <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
