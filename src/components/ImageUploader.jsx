import { useState, useRef } from 'react';
import { Upload, Loader2, X, Link2, AlertCircle } from 'lucide-react';

// Kompresi & resize gambar di sisi browser agar foto HP Android/iOS (5-12MB) jadi ~200KB
// sehingga tidak kena limit proxy server & cepat diunggah lewat jaringan seluler.
function compressImageToBase64(file, maxWidth = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = reader.result;
      // Lewati kompresi untuk SVG/GIF agar animasi/vektor tetap utuh
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        return resolve({ base64: dataUrl, fileName: file.name, mimeType: file.type });
      }
      const img = new Image();
      img.onerror = () => {
        // Fallback jika browser gagal decode ke canvas
        resolve({ base64: dataUrl, fileName: file.name, mimeType: file.type || 'image/jpeg' });
      };
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const outBase64 = canvas.toDataURL(outMime, quality);
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
          const ext = outMime === 'image/png' ? 'png' : 'jpg';
          resolve({
            base64: outBase64,
            fileName: `${baseName}.${ext}`,
            mimeType: outMime,
          });
        } catch (_) {
          resolve({ base64: dataUrl, fileName: file.name, mimeType: file.type || 'image/jpeg' });
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function ImageUploader({ label = 'Pilih Gambar', value = '', onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const { base64, fileName, mimeType } = await compressImageToBase64(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName, base64, mimeType }),
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch (_) {
        throw new Error(`Respon server tidak valid (HTTP ${res.status})`);
      }
      if (res.ok && data.url) {
        onChange(data.url);
      } else {
        setError(data.error || `Gagal mengunggah gambar (HTTP ${res.status})`);
      }
    } catch (err) {
      setError(err.message || 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-bold uppercase text-slate-500">{label}</label>

      {value && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
          <img
            src={value}
            alt="Preview"
            className="w-full h-36 object-cover"
            onError={(e) => { e.currentTarget.style.opacity = '0.3'; }}
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/75 hover:bg-rose-600 text-white transition cursor-pointer"
            title="Hapus gambar"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          disabled={uploading}
          className="sr-only"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-50 transition"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin text-blue-600" /> : <Upload className="h-4 w-4 text-blue-600" />}
          <span>{uploading ? 'Mengompres & Mengunggah...' : value ? 'Ganti Gambar' : 'Pilih File Gambar'}</span>
        </button>
      </div>

      <div className="relative">
        <Link2 className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => { setError(''); onChange(e.target.value); }}
          placeholder="Atau tempel URL gambar (/uploads/... atau https://...)"
          className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {error && (
        <div className="flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
