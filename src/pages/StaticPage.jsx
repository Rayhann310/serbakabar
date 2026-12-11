import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShieldCheck, Zap, Users, Mail, ArrowRight } from 'lucide-react';

export default function StaticPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    Promise.all([
      fetch(`/api/pages/${slug}`).then((r) => r.json()),
      fetch('/api/categories?type=post').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ]).then(([pg, c, s]) => {
      setPage(pg?.id ? pg : null);
      setCategories(Array.isArray(c) ? c : []);
      setSettings(s || {});
      if (pg?.title) document.title = `${pg.title} | ${s?.site_name || 'Serbakabar'}`;
    });
  }, [slug]);

  const siteName = settings.site_name || 'Serbakabar';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar siteName={siteName} siteLogo={settings.site_logo_url || ''} categories={categories} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {!page ? (
          <div className="py-16 text-center text-slate-500">Memuat halaman...</div>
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
