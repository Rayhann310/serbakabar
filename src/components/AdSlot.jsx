import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function AdSlot({ slotName, adsEnabled = false, clientId = '' }) {
  const [manualAd, setManualAd] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch(`/api/ads?placement=${slotName}&active=1`)
      .then((r) => r.json())
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) setManualAd(rows[0]);
      })
      .catch(() => {});
  }, [slotName]);

  if (dismissed) return null;

  if (manualAd) {
    return (
      <div className="relative my-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
          Iklan
        </span>
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-2.5 top-2.5 z-10 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
          aria-label="Tutup Iklan"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        {manualAd.type === 'image' && manualAd.media_url && (
          <a href={manualAd.target_url || '#'} target="_blank" rel="noopener noreferrer" className="block">
            <img src={manualAd.media_url} alt={manualAd.title} className="max-h-56 w-full object-cover" />
          </a>
        )}
        {manualAd.type === 'video' && manualAd.media_url && (
          <div className="aspect-video w-full bg-black">
            <video src={manualAd.media_url} autoPlay muted loop playsInline controls className="h-full w-full object-cover" />
          </div>
        )}
        {manualAd.type === 'html' && manualAd.html_code && (
          <div className="p-3 text-center" dangerouslySetInnerHTML={{ __html: manualAd.html_code }} />
        )}
      </div>
    );
  }

  if (!adsEnabled || !clientId) return null;

  const heightClass =
    slotName === 'header' || slotName === 'footer'
      ? 'min-h-[90px]'
      : slotName === 'sidebar'
      ? 'min-h-[250px]'
      : 'min-h-[120px]';

  return (
    <div
      className={`w-full ${heightClass} my-6 flex items-center justify-center rounded-2xl border border-slate-200/70 bg-slate-100/60 dark:border-slate-800 dark:bg-slate-900/50 text-xs text-slate-400`}
      aria-label={`Advertisement ${slotName}`}
    >
      <ins
        className="adsbygoogle block w-full text-center"
        data-ad-client={clientId}
        data-ad-slot={slotName}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
