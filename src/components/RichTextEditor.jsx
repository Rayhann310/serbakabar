import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExt from '@tiptap/extension-link';
import ImageExt from '@tiptap/extension-image';
import {
  Bold, Italic, Strikethrough, Heading2, Heading3, List, ListOrdered,
  Quote, Link2, Image as ImageIcon, Undo, Redo, Code, Eye, X
} from 'lucide-react';
import ImageUploader from './ImageUploader';

export default function RichTextEditor({ value = '', onChange, placeholder = 'Tulis konten di sini...' }) {
  const [htmlMode, setHtmlMode] = useState(false);
  const [mediaModal, setMediaModal] = useState(false);
  const [mediaList, setMediaList] = useState([]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExt.configure({ openOnClick: false }),
      ImageExt,
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'article-content min-h-[260px] p-4 text-sm text-slate-800 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  const insertLink = () => {
    const url = prompt('Masukkan URL link:', 'https://');
    if (url && editor) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
  };

  const openMediaModal = async () => {
    setMediaModal(true);
    const res = await fetch('/api/media');
    if (res.ok) setMediaList(await res.json());
  };

  const handleSelectImage = (url) => {
    if (editor) {
      editor.chain().focus().setImage({ src: url }).run();
    }
    setMediaModal(false);
  };

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={`rounded p-1.5 ${editor.isActive('bold') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Bold"><Bold className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={`rounded p-1.5 ${editor.isActive('italic') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Italic"><Italic className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={`rounded p-1.5 ${editor.isActive('strike') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Strike"><Strikethrough className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().setParagraph().run()} className={`rounded px-2 py-1 text-xs font-bold ${editor.isActive('paragraph') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Paragraf Normal">P</button>
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`rounded p-1.5 ${editor.isActive('heading', { level: 2 }) ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Heading 2"><Heading2 className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={`rounded p-1.5 ${editor.isActive('heading', { level: 3 }) ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Heading 3"><Heading3 className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={`rounded p-1.5 ${editor.isActive('bulletList') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Bullet List"><List className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`rounded p-1.5 ${editor.isActive('orderedList') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Numbered List"><ListOrdered className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={`rounded p-1.5 ${editor.isActive('blockquote') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Quote"><Quote className="h-4 w-4" /></button>
          <button type="button" onClick={insertLink} className={`rounded p-1.5 ${editor.isActive('link') ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-200'}`} title="Link"><Link2 className="h-4 w-4" /></button>
          <button type="button" onClick={openMediaModal} className="rounded p-1.5 text-slate-600 hover:bg-slate-200" title="Gambar"><ImageIcon className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().undo().run()} className="rounded p-1.5 text-slate-600 hover:bg-slate-200" title="Undo"><Undo className="h-4 w-4" /></button>
          <button type="button" onClick={() => editor.chain().focus().redo().run()} className="rounded p-1.5 text-slate-600 hover:bg-slate-200" title="Redo"><Redo className="h-4 w-4" /></button>
        </div>
        <button
          type="button"
          onClick={() => setHtmlMode(!htmlMode)}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300"
        >
          {htmlMode ? <><Eye className="h-3.5 w-3.5" /> Visual</> : <><Code className="h-3.5 w-3.5" /> HTML</>}
        </button>
      </div>

      {htmlMode ? (
        <textarea
          rows={12}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-4 text-sm text-slate-800 focus:outline-none font-mono"
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      {mediaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Pilih dari Media Library atau Upload</h3>
              <button type="button" onClick={() => setMediaModal(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <ImageUploader label="Upload Gambar Baru" value="" onChange={handleSelectImage} />
            </div>
            <div className="max-h-64 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-3 pt-2">
              {mediaList.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectImage(m.url)}
                  className="group overflow-hidden rounded-xl border border-slate-200 hover:border-blue-500 text-left"
                >
                  <img src={m.url} alt={m.file_name} className="h-20 w-full object-cover group-hover:scale-105 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
