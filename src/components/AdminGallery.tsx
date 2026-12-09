import { useEffect, useState, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  Trash2,
  Pencil,
  Loader2,
  Image as ImageIcon,
  Lock,
  LogOut,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD as string | undefined;
const STORAGE_KEY = 'ccc_admin_session';

type Photo = {
  id: string;
  url: string;
  caption: string | null;
  title: string | null;
  description: string | null;
  category: string | null;
  link_url: string | null;
  link_label: string | null;
};

type EditData = {
  caption: string;
  title: string;
  description: string;
  category: string;
  link_url: string;
  link_label: string;
};

const CATEGORIES = ['Tournament', 'Trophy', 'Training', 'Event', 'News'];

const inputCls =
  'w-full rounded-xl bg-ink-950 border border-ink-700/60 px-4 py-3 text-ink-100 placeholder-ink-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/40 transition-colors text-sm';

const labelCls = 'block text-xs uppercase tracking-wider text-ink-300 mb-1.5';

export default function AdminGallery() {
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem(STORAGE_KEY) === '1');

  useEffect(() => {
    document.title = 'Admin — Gallery';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow, noarchive';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
      document.title = 'Coimbatore Chess Centre | Master the Game';
    };
  }, []);

  function handleLogout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setIsAdmin(false);
  }

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100 font-sans">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-gold-600">Admin Tools</span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-50">Gallery Manager</h2>
          </div>
          {isAdmin && (
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-ink-700/60 text-ink-300 hover:border-red-500/40 hover:text-red-400 text-sm transition-colors"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          )}
        </div>

        {!isAdmin ? (
          <PasswordGate onAuthed={() => setIsAdmin(true)} />
        ) : (
          <AdminPanel />
        )}
      </div>
    </div>
  );
}

function PasswordGate({ onAuthed }: { onAuthed: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  function auth(e: React.FormEvent) {
    e.preventDefault();
    if (ADMIN_PASSWORD && code === ADMIN_PASSWORD) {
      sessionStorage.setItem(STORAGE_KEY, '1');
      onAuthed();
      setError('');
    } else {
      setError('Incorrect password.');
    }
  }

  return (
    <form onSubmit={auth} className="max-w-sm mx-auto mt-16 space-y-4 rounded-2xl border border-gold-500/20 bg-ink-900 p-8 shadow-card">
      <Lock className="w-8 h-8 text-gold-600 mx-auto" />
      <p className="text-center text-sm text-ink-300">Enter the admin password to continue.</p>
      <input
        type="password"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Admin password"
        className={inputCls}
        autoFocus
      />
      {error && <p className="text-sm text-red-600 text-center">{error}</p>}
      <button
        type="submit"
        className="w-full px-5 py-3 rounded-full bg-gradient-to-r from-gold-500 to-gold-400 text-white font-semibold"
      >
        Unlock
      </button>
    </form>
  );
}

function AdminPanel() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const fetchPhotos = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('gallery_photos')
      .select('id, url, caption, title, description, category, link_url, link_label')
      .order('created_at', { ascending: false });
    if (!error && data) setPhotos(data as Photo[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  async function handleUpload(files: FileList, edit: EditData) {
    if (!supabase || !files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${fileExt}`;
        const filePath = `gallery/${fileName}`;

        const { error: upErr } = await supabase.storage
          .from('gallery')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type || 'image/jpeg',
          });
        if (upErr) throw upErr;

        const { data: pub } = supabase.storage.from('gallery').getPublicUrl(filePath);

        const { error: dbErr } = await supabase.from('gallery_photos').insert({
          url: pub.publicUrl,
          caption: edit.caption || null,
          title: edit.title || null,
          description: edit.description || null,
          category: edit.category || null,
          link_url: edit.link_url || null,
          link_label: edit.link_label || null,
        });
        if (dbErr) throw dbErr;
      }
      await fetchPhotos();
    } catch (err) {
      console.error('[AdminGallery] Upload failed:', err);
      alert(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  async function handleEdit(id: string, edit: EditData) {
    if (!supabase) return;
    const { error } = await supabase
      .from('gallery_photos')
      .update({
        caption: edit.caption || null,
        title: edit.title || null,
        description: edit.description || null,
        category: edit.category || null,
        link_url: edit.link_url || null,
        link_label: edit.link_label || null,
      })
      .eq('id', id);
    if (error) {
      alert(error.message);
      return;
    }
    await fetchPhotos();
  }

  async function handleDelete(id: string, url: string) {
    if (!supabase) return;
    if (!confirm('Remove this photo? This cannot be undone.')) return;
    try {
      const match = url.match(/\/gallery\/(.+)$/);
      if (match) {
        await supabase.storage.from('gallery').remove([`gallery/${match[1]}`]);
      }
      const { error } = await supabase.from('gallery_photos').delete().eq('id', id);
      if (error) console.error('[AdminGallery] Delete DB error:', error);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('[AdminGallery] Delete failed:', err);
      alert(err instanceof Error ? err.message : 'Could not delete photo.');
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="w-8 h-8 text-gold-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <UploadForm onUpload={handleUpload} uploading={uploading} />

      {photos.length === 0 ? (
        <div className="grid place-items-center py-16 text-ink-400">
          <ImageIcon className="w-10 h-10 mb-3 opacity-50" />
          <p>No photos yet. Upload your first one above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {photos.map((p, i) => (
            <div key={p.id} className="relative group rounded-xl overflow-hidden border border-ink-700/60 bg-ink-900">
              <button
                className="w-full block aspect-[4/3] cursor-zoom-in"
                onClick={() => setViewerIndex(i)}
                aria-label="View photo"
              >
                <img src={p.url} alt={p.title || 'Gallery photo'} width={640} height={480} className="w-full h-full object-cover" loading="lazy" />
              </button>
              <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                {p.category && (
                  <span className="px-2 py-0.5 rounded-full bg-ink-950/80 text-[9px] uppercase tracking-wider text-gold-300 border border-gold-500/20">
                    {p.category}
                  </span>
                )}
              </div>
              <div className="absolute top-2 right-2 flex gap-1.5">
                <button
                  onClick={() => setEditingPhoto(p)}
                  className="grid place-items-center w-8 h-8 rounded-full bg-ink-800/90 text-gold-300 hover:bg-ink-700 transition-colors"
                  title="Edit photo"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(p.id, p.url)}
                  className="grid place-items-center w-8 h-8 rounded-full bg-red-500/80 text-white hover:bg-red-600 transition-colors"
                  title="Delete photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {(p.title || p.caption) && (
                <div className="px-3 py-2 text-xs text-ink-300 truncate">
                  {p.title || p.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {viewerIndex !== null && photos[viewerIndex] && (
        <PhotoViewer
          photos={photos}
          index={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onNav={setViewerIndex}
        />
      )}

      {editingPhoto && (
        <EditModal
          photo={editingPhoto}
          onClose={() => setEditingPhoto(null)}
          onSave={(edit) => {
            handleEdit(editingPhoto.id, edit);
            setEditingPhoto(null);
          }}
        />
      )}
    </div>
  );
}

function UploadForm({
  onUpload,
  uploading,
}: {
  onUpload: (files: FileList, edit: EditData) => void;
  uploading: boolean;
}) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [edit, setEdit] = useState<EditData>({
    caption: '',
    title: '',
    description: '',
    category: 'Tournament',
    link_url: '',
    link_label: '',
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (files) onUpload(files, edit);
      }}
      className="rounded-2xl border border-gold-500/20 bg-ink-900 p-7 space-y-4"
    >
      <h2 className="font-display text-xl font-semibold text-ink-50">Upload Photos</h2>
      <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-700/60 hover:border-gold-500/40 px-4 py-8 cursor-pointer transition-colors">
        <UploadCloud className="w-8 h-8 text-gold-600/70" />
        <span className="text-sm text-ink-300">
          {files ? `${files.length} file(s) selected` : 'Click to choose images'}
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => setFiles(e.target.files)}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Title (optional)</label>
          <input
            value={edit.title}
            onChange={(e) => setEdit({ ...edit, title: e.target.value })}
            className={inputCls}
            placeholder="e.g. State Championship 2026"
          />
        </div>
        <div>
          <label className={labelCls}>Category</label>
          <select
            value={edit.category}
            onChange={(e) => setEdit({ ...edit, category: e.target.value })}
            className={inputCls}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelCls}>Description (optional)</label>
        <textarea
          value={edit.description}
          onChange={(e) => setEdit({ ...edit, description: e.target.value })}
          className={`${inputCls} resize-none`}
          rows={2}
        />
      </div>

      <div>
        <label className={labelCls}>Short Caption (optional)</label>
        <input
          value={edit.caption}
          onChange={(e) => setEdit({ ...edit, caption: e.target.value })}
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Link URL (optional)</label>
          <input
            value={edit.link_url}
            onChange={(e) => setEdit({ ...edit, link_url: e.target.value })}
            className={inputCls}
            placeholder="https://..."
          />
        </div>
        <div>
          <label className={labelCls}>Link Button Label</label>
          <input
            value={edit.link_label}
            onChange={(e) => setEdit({ ...edit, link_label: e.target.value })}
            className={inputCls}
            placeholder="View Tournament Details"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={!files || uploading}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-gold-500 to-gold-400 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
          </>
        ) : (
          <>
            <UploadCloud className="w-4 h-4" /> Upload
          </>
        )}
      </button>
    </form>
  );
}

function PhotoViewer({
  photos,
  index,
  onClose,
  onNav,
}: {
  photos: Photo[];
  index: number;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-[110] bg-ink-950/90 backdrop-blur-sm grid place-items-center p-6"
      onClick={onClose}
    >
      <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-ink-300 hover:text-gold-300"
          aria-label="Close viewer"
        >
          <X className="w-6 h-6" />
        </button>
        <img src={photo.url} alt={photo.title || 'Gallery photo'} width={1200} height={900} className="w-full rounded-xl" />
        <button
          onClick={() => onNav((index - 1 + photos.length) % photos.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-ink-800/80 text-ink-100 hover:text-gold-300"
          aria-label="Previous"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => onNav((index + 1) % photos.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-ink-800/80 text-ink-100 hover:text-gold-300"
          aria-label="Next"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

function EditModal({
  photo,
  onClose,
  onSave,
}: {
  photo: Photo;
  onClose: () => void;
  onSave: (edit: EditData) => void;
}) {
  const [edit, setEdit] = useState<EditData>({
    caption: photo.caption || '',
    title: photo.title || '',
    description: photo.description || '',
    category: photo.category || 'Tournament',
    link_url: photo.link_url || '',
    link_label: photo.link_label || '',
  });

  return (
    <div
      className="fixed inset-0 z-[110] bg-ink-950/80 backdrop-blur-sm grid place-items-center p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-gold-500/20 bg-ink-900 p-7 shadow-card my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-xl font-semibold text-ink-50">Edit Photo</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-gold-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl overflow-hidden max-h-48">
          <img src={photo.url} alt={photo.title || 'Gallery photo preview'} width={640} height={480} className="w-full object-cover" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(edit);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Title</label>
              <input
                value={edit.title}
                onChange={(e) => setEdit({ ...edit, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select
                value={edit.category}
                onChange={(e) => setEdit({ ...edit, category: e.target.value })}
                className={inputCls}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              value={edit.description}
              onChange={(e) => setEdit({ ...edit, description: e.target.value })}
              className={`${inputCls} resize-none`}
              rows={2}
            />
          </div>

          <div>
            <label className={labelCls}>Short Caption</label>
            <input
              value={edit.caption}
              onChange={(e) => setEdit({ ...edit, caption: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Link URL</label>
              <input
                value={edit.link_url}
                onChange={(e) => setEdit({ ...edit, link_url: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Link Button Label</label>
              <input
                value={edit.link_label}
                onChange={(e) => setEdit({ ...edit, link_label: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-gold-500 to-gold-400 text-white font-semibold"
          >
            <Pencil className="w-4 h-4" /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
