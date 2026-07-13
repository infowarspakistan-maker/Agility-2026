import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '@/src/lib/firebase';
import { MediaItem } from '@/src/types';
import { ImageIcon, Upload, Trash2, Copy, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/src/components/layout/ToastContext';

export default function MediaManager() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'media'), (snapshot) => {
      const items: MediaItem[] = [];
      snapshot.forEach((doc) => items.push({ id: doc.id, ...doc.data() } as MediaItem));
      setMedia(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    });
    return () => unsubscribe();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const storageRef = ref(storage, `media/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(p);
      },
      (error) => {
        console.error('Upload failed', error);
        toast.error('Upload failed');
        setUploading(false);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        await addDoc(collection(db, 'media'), {
          name: file.name,
          url,
          type: file.type,
          size: file.size,
          createdAt: new Date().toISOString()
        });
        toast.success('File uploaded successfully');
        setUploading(false);
        setProgress(0);
      }
    );
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      // Create a reference to the file to delete
      if (item.url.includes('firebase')) {
        const fileRef = ref(storage, item.url);
        await deleteObject(fileRef);
      }
      await deleteDoc(doc(db, 'media', item.id));
      toast.success('File deleted');
    } catch (error) {
      console.error(error);
      // Even if storage deletion fails (e.g., already deleted), remove the document
      await deleteDoc(doc(db, 'media', item.id));
      toast.success('File removed from database');
    }
  };

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('URL copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden p-10">
      <div className="flex justify-between items-center border-b border-slate-100 pb-8 mb-8">
        <div>
          <h3 className="text-2xl font-bold">Media Library</h3>
          <p className="text-sm text-slate-400 font-medium">Manage images and documents for your packages and blogs.</p>
        </div>
        <div>
          <label className="flex items-center space-x-2 bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all cursor-pointer">
            <Upload size={18} />
            <span>{uploading ? `Uploading ${Math.round(progress)}%` : 'Upload File'}</span>
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} accept="image/*,application/pdf" />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {media.map((item) => (
          <div key={item.id} className="group relative bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition-all">
            <div className="aspect-square bg-slate-200 relative">
              {item.type.startsWith('image/') ? (
                <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-100">
                  <ImageIcon size={32} className="mb-2" />
                  <span className="text-[10px] font-bold uppercase">{item.type.split('/')[1] || 'File'}</span>
                </div>
              )}
              
              {/* Overlay Actions */}
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button 
                  onClick={() => handleCopy(item.url, item.id)}
                  className="p-2 bg-white text-slate-900 rounded-full hover:bg-orange-500 hover:text-white transition-colors"
                  title="Copy URL"
                >
                  {copiedId === item.id ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                </button>
                <button 
                  onClick={() => handleDelete(item)}
                  className="p-2 bg-white text-rose-500 rounded-full hover:bg-rose-500 hover:text-white transition-colors"
                  title="Delete File"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="p-3">
              <p className="text-xs font-bold text-slate-900 truncate" title={item.name}>{item.name}</p>
              <p className="text-[10px] text-slate-400 font-medium">{formatBytes(item.size)}</p>
            </div>
          </div>
        ))}
        {media.length === 0 && !uploading && (
          <div className="col-span-full py-20 text-center text-slate-400">
            <ImageIcon size={48} className="mx-auto mb-4 opacity-50" />
            <p>No media files found. Upload some to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
