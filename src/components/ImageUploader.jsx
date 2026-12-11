import { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';

export default function ImageUploader({ label = 'Pilih Gambar', value = '', onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            base64: reader.result,
            mimeType: file.type,
          }),
        });
        const data = await res.json();
        if (res.ok && data.url) {
          onChange(data.url);
        }
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase text-slate-500">{label}</label>
      <div className="flex items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 text-blue-600" />}
          {uploading ? 'Mengunggah...' : 'Pilih File Gambar'}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        {value && (
          <img src={value} alt="Preview" className="h-10 w-10 rounded-lg border border-slate-200 object-cover" />
        )}
      </div>
    </div>
  );
}
