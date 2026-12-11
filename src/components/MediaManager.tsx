import { useState, useEffect, useMemo, ChangeEvent } from 'react';
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import {
  ImageIcon,
  Upload,
  Trash2,
  Copy,
  CheckCircle2,
  FolderOpen,
  Search,
  ShieldCheck,
  FileText,
  Code2,
  Pencil,
  Save,
  X,
  HardDrive,
} from 'lucide-react';
import { auth, db, storage, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { MediaItem } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { cn } from '@/src/lib/utils';
import {
  AGILITY_STORAGE_BUCKET,
  AGILITY_STORAGE_ROOT,
  AGILITY_PRIMARY_ADMIN_EMAIL,
  StorageCategory,
  SeoPillar,
  SeoCity,
  WebsiteUploadSection,
  SEO_PILLAR_OPTIONS,
  SEO_CITY_OPTIONS,
  WEBSITE_SECTION_OPTIONS,
  STORAGE_RULES_TEMPLATE,
  STORAGE_CORS_JSON_TEMPLATE,
  buildSeoImagePath,
  buildWebsiteUploadPath,
  buildClientDocumentPath,
} from '@/src/lib/storageSeo';

const CLIENT_DOC_TYPES = [
  { value: 'passport-copy', label: 'Passport Copy' },
  { value: 'photo-white-bg', label: 'White-BG Photo' },
  { value: 'cnic-id-card', label: 'CNIC / ID Card' },
  { value: 'bank-statement', label: 'Bank Statement' },
  { value: 'employment-letter', label: 'Employment Letter' },
  { value: 'education-degree', label: 'Education Degree' },
  { value: 'vaccination-cert', label: 'Vaccination Certificate' },
  { value: 'visa-approval-pdf', label: 'Approved Visa PDF' },
];

export default function MediaManager() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showRulesDrawer, setShowRulesDrawer] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Upload composer controls
  const [uploadCategory, setUploadCategory] = useState<StorageCategory>('images');
  const [selectedPillar, setSelectedPillar] = useState<SeoPillar>('umrah-packages');
  const [selectedCity, setSelectedCity] = useState<SeoCity>('lahore');
  const [selectedSection, setSelectedSection] = useState<WebsiteUploadSection>('packages');
  const [seoSubject, setSeoSubject] = useState('');
  const [customAltText, setCustomAltText] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientUid, setClientUid] = useState('');
  const [clientDocType, setClientDocType] = useState('passport-copy');

  // Filter & explorer state
  const [filterCategory, setFilterCategory] = useState<'all' | StorageCategory>('all');
  const [filterCityOrPillar, setFilterCityOrPillar] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline alt-text editor state
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [editingAltDraft, setEditingAltDraft] = useState('');
  const [savingAltId, setSavingAltId] = useState<string | null>(null);

  const toast = useToast();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'media'),
      (snapshot) => {
        const items: MediaItem[] = [];
        snapshot.forEach((snapDoc) =>
          items.push({ id: snapDoc.id, ...snapDoc.data() } as MediaItem)
        );
        setMedia(
          items.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'media');
      }
    );
    return () => unsubscribe();
  }, []);

  const previewSpec = useMemo(() => {
    const sampleFile = uploadCategory === 'documents' ? 'document.pdf' : 'umrah-photo.jpg';
    if (uploadCategory === 'documents') {
      return buildClientDocumentPath({
        clientName: clientName || 'Ahmed Raza',
        uid: clientUid || auth.currentUser?.uid || 'clientuid',
        email: auth.currentUser?.email,
        clientLocation: selectedCity,
        packageType: selectedPillar,
        docType: clientDocType,
        fileName: sampleFile,
      });
    }
    if (uploadCategory === 'website-uploads') {
      return buildWebsiteUploadPath({
        section: selectedSection,
        pillar: selectedPillar,
        city: selectedCity,
        subject: seoSubject,
        fileName: sampleFile,
      });
    }
    return buildSeoImagePath({
      pillar: selectedPillar,
      city: selectedCity,
      subject: seoSubject,
      fileName: sampleFile,
    });
  }, [
    uploadCategory,
    selectedPillar,
    selectedCity,
    selectedSection,
    seoSubject,
    clientName,
    clientUid,
    clientDocType,
  ]);

  const effectiveAltPreview = customAltText.trim() || previewSpec.altText;

  const uploadViaBackendFallback = async (
    file: File,
    folderPath: string,
    seoFileName: string
  ): Promise<string> => {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(((reader.result as string) || '').split(',')[1] || '');
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: seoFileName,
        folderPath,
        fileType: file.type,
        base64,
      }),
    });
    if (!response.ok) throw new Error(`Fallback upload failed (${response.status})`);
    const json = await response.json();
    if (!json.success || !json.url) throw new Error(json.error || 'Server upload failed');
    return json.url;
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (uploadCategory === 'documents' && !clientName.trim()) {
      toast.error('Enter the client name first so the agility/clients/{name-uid} folder is organized.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);
    setStorageWarning(null);

    const pathSpec =
      uploadCategory === 'documents'
        ? buildClientDocumentPath({
            clientName: clientName.trim(),
            uid: clientUid.trim() || auth.currentUser?.uid || 'manual',
            email: auth.currentUser?.email,
            clientLocation: selectedCity,
            packageType: selectedPillar,
            docType: clientDocType,
            fileName: file.name,
            mimeType: file.type,
          })
        : uploadCategory === 'website-uploads'
        ? buildWebsiteUploadPath({
            section: selectedSection,
            pillar: selectedPillar,
            city: selectedCity,
            subject: seoSubject,
            fileName: file.name,
            mimeType: file.type,
          })
        : buildSeoImagePath({
            pillar: selectedPillar,
            city: selectedCity,
            subject: seoSubject,
            fileName: file.name,
            mimeType: file.type,
          });

    const finalAltText = (customAltText.trim() || pathSpec.altText).slice(0, 390);
    const storageRef = ref(storage, pathSpec.storagePath);

    try {
      let downloadUrl = '';
      try {
        downloadUrl = await new Promise<string>((resolve, reject) => {
          const uploadTask = uploadBytesResumable(storageRef, file, {
            contentType: file.type || 'application/octet-stream',
            cacheControl:
              uploadCategory === 'documents'
                ? 'private, max-age=3600'
                : 'public, max-age=31536000, immutable',
            customMetadata: {
              altText: finalAltText,
              category: uploadCategory,
              pillarTag: selectedPillar,
              cityTag: selectedCity,
              seoFileName: pathSpec.seoFileName,
              uploadedBy: auth.currentUser?.email || AGILITY_PRIMARY_ADMIN_EMAIL,
            },
          });

          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const pct = (snapshot.bytesTransferred / Math.max(1, snapshot.totalBytes)) * 100;
              setProgress(pct);
            },
            (err) => reject(err),
            async () => {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            }
          );
        });
      } catch (storageErr: any) {
        const msg = storageErr?.message || String(storageErr);
        console.warn('Target bucket upload blocked; falling back to organized local storage:', msg);
        setStorageWarning(
          `Direct upload to ${AGILITY_STORAGE_BUCKET}/${AGILITY_STORAGE_ROOT} was blocked (${msg}). Saved cleanly via organized server fallback—open Storage Rules & CORS Setup to authorize browser writes on studio-5367437135-24ac6.`
        );
        downloadUrl = await uploadViaBackendFallback(file, pathSpec.folder, pathSpec.seoFileName);
      }

      const mediaRecord = {
        name: file.name.slice(0, 240),
        seoFileName: pathSpec.seoFileName.slice(0, 240),
        url: downloadUrl.slice(0, 1000),
        storagePath: pathSpec.storagePath.slice(0, 500),
        folder: pathSpec.folder.slice(0, 300),
        category: uploadCategory,
        pillarTag: uploadCategory === 'documents' ? clientDocType : selectedPillar,
        cityTag: uploadCategory === 'documents' ? 'client-vault' : selectedCity,
        altText: finalAltText,
        seoTitle: pathSpec.seoTitle.slice(0, 200),
        ...(pathSpec.clientFolder ? { clientFolder: pathSpec.clientFolder.slice(0, 160) } : {}),
        uploadedBy: (auth.currentUser?.email || AGILITY_PRIMARY_ADMIN_EMAIL).slice(0, 160),
        type: (file.type || 'application/octet-stream').slice(0, 120),
        size: file.size,
        createdAt: new Date().toISOString(),
      };

      try {
        await addDoc(collection(db, 'media'), mediaRecord);
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, 'media');
      }

      toast.success(`Uploaded to ${pathSpec.folder}`);
      setSeoSubject('');
      setCustomAltText('');
    } catch (error) {
      console.error('Upload failed', error);
      toast.error('Upload failed. Check file size and Storage rules.');
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = '';
    }
  };

  const handleSaveAltText = async (item: MediaItem) => {
    const trimmed = editingAltDraft.trim();
    if (!trimmed) {
      toast.error('Alt text cannot be empty for visual SEO.');
      return;
    }
    setSavingAltId(item.id);
    try {
      await updateDoc(doc(db, 'media', item.id), {
        altText: trimmed.slice(0, 400),
      });
      toast.success('SEO alt text updated');
      setEditingAltId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `media/${item.id}`);
    } finally {
      setSavingAltId(null);
    }
  };

  const handleDelete = async (item: MediaItem) => {
    try {
      if (item.storagePath && item.url.includes('firebasestorage')) {
        const fileRef = ref(storage, item.storagePath);
        await deleteObject(fileRef).catch(() => {});
      } else if (item.url.includes('firebasestorage')) {
        const fileRef = ref(storage, item.url);
        await deleteObject(fileRef).catch(() => {});
      }
      await deleteDoc(doc(db, 'media', item.id));
      toast.success('Asset removed from library');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `media/${item.id}`);
    }
  };

  const handleCopyText = (text: string, key: string, message: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(message);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const categoryCounts = useMemo(() => {
    let images = 0;
    let websiteUploads = 0;
    let documents = 0;
    for (const item of media) {
      const cat = item.category || (item.type?.startsWith('image/') ? 'images' : 'documents');
      if (cat === 'images') images++;
      else if (cat === 'website-uploads') websiteUploads++;
      else documents++;
    }
    return { all: media.length, images, websiteUploads, documents };
  }, [media]);

  const filteredMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return media.filter((item) => {
      const itemCat = item.category || (item.type?.startsWith('image/') ? 'images' : 'documents');
      if (filterCategory !== 'all' && itemCat !== filterCategory) return false;
      if (filterCityOrPillar !== 'all') {
        const matchCity = (item.cityTag || '').toLowerCase() === filterCityOrPillar;
        const matchPillar = (item.pillarTag || '').toLowerCase() === filterCityOrPillar;
        if (!matchCity && !matchPillar) return false;
      }
      if (q) {
        const haystack = [
          item.name,
          item.seoFileName,
          item.altText,
          item.folder,
          item.clientFolder,
          item.cityTag,
          item.pillarTag,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [media, filterCategory, filterCityOrPillar, searchQuery]);

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 space-y-8">
      {/* Header & Active Bucket Info */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <HardDrive size={14} className="text-[#EA580C]" />
            <span className="font-mono text-slate-700">
              {AGILITY_STORAGE_BUCKET}/{AGILITY_STORAGE_ROOT}
            </span>
            <span aria-hidden="true">·</span>
            <span>Admin: {AGILITY_PRIMARY_ADMIN_EMAIL}</span>
          </div>
          <h3 className="text-2xl font-black text-[#111827] tracking-tight">
            Organized Storage &amp; Visual SEO Library
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Categorized cloud folders for Umrah Packages (Lahore, Islamabad, Karachi, Sargodha), Dubai via Umrah Visa imagery, website assets, and client vaults.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRulesDrawer((prev) => !prev)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#111827] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <ShieldCheck size={15} className="text-[#EA580C]" />
          <span>{showRulesDrawer ? 'Hide Bucket Rules' : 'Storage Rules & CORS Setup'}</span>
        </button>
      </div>

      {/* Collapsible Storage Rules & CORS Setup Drawer */}
      {showRulesDrawer && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-extrabold text-[#111827]">
                Firebase Storage Rules for studio-5367437135-24ac6
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Paste these rules in Firebase Console &rarr; Storage &rarr; Rules for bucket{' '}
                <code className="font-mono text-slate-800">studio-5367437135-24ac6.firebasestorage.app</code>{' '}
                so <code className="font-mono text-slate-800">{AGILITY_PRIMARY_ADMIN_EMAIL}</code> has full access to{' '}
                <code className="font-mono text-slate-800">/agility</code>.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleCopyText(STORAGE_RULES_TEMPLATE, 'storage-rules', 'Storage rules copied')
                }
                className="px-3.5 py-2 rounded-lg bg-[#111827] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Copy size={13} />
                <span>{copiedKey === 'storage-rules' ? 'Copied Rules' : 'Copy Rules'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(STORAGE_CORS_JSON_TEMPLATE, 'cors-json', 'CORS JSON copied')
                }
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-[#111827] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Code2 size={13} />
                <span>{copiedKey === 'cors-json' ? 'Copied CORS' : 'Copy CORS JSON'}</span>
              </button>
            </div>
          </div>
          <pre className="text-[11px] leading-relaxed font-mono bg-[#0F172A] text-slate-200 p-4 rounded-xl overflow-x-auto max-h-60">
            {STORAGE_RULES_TEMPLATE}
          </pre>
        </div>
      )}

      {storageWarning && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 font-medium flex items-start justify-between gap-3">
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={() => setStorageWarning(null)}
            className="text-amber-800 hover:text-amber-950 shrink-0 cursor-pointer"
            aria-label="Dismiss storage notice"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Categorized Upload Composer */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold text-[#111827]">
              Upload with Auto SEO Naming &amp; Folder Routing
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose destination category, city, and pillar before uploading to enforce clean visual SEO slugs.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
            {(
              [
                { id: 'images', label: 'SEO Images' },
                { id: 'website-uploads', label: 'Website Uploads' },
                { id: 'documents', label: 'Client Docs' },
              ] as { id: StorageCategory; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setUploadCategory(tab.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  uploadCategory === tab.id
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#111827]'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {uploadCategory === 'documents' ? (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Client Full Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Muhammad Bilal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Client UID / Reference ID
                </label>
                <input
                  type="text"
                  value={clientUid}
                  onChange={(e) => setClientUid(e.target.value)}
                  placeholder="Optional (defaults to current UID)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Document Type
                </label>
                <select
                  value={clientDocType}
                  onChange={(e) => setClientDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#EA580C]"
                >
                  {CLIENT_DOC_TYPES.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {dt.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {uploadCategory === 'website-uploads' ? 'Website Section' : 'SEO Content Pillar'}
                </label>
                {uploadCategory === 'website-uploads' ? (
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value as WebsiteUploadSection)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  >
                    {WEBSITE_SECTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={selectedPillar}
                    onChange={(e) => setSelectedPillar(e.target.value as SeoPillar)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  >
                    {SEO_PILLAR_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target City (Local Visual SEO)
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value as SeoCity)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#EA580C]"
                >
                  {SEO_CITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Descriptive SEO Subject (Slug Seed)
                </label>
                <input
                  type="text"
                  value={seoSubject}
                  onChange={(e) => setSeoSubject(e.target.value)}
                  placeholder="e.g., 5-star Makkah Clock Tower Hotel"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>
            </>
          )}
        </div>

        {/* Alt Text & Live Destination Path Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-8 space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Visual SEO Alt Text (Auto-generated — editable before upload)
            </label>
            <input
              type="text"
              value={customAltText}
              onChange={(e) => setCustomAltText(e.target.value)}
              placeholder={previewSpec.altText}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#111827] focus:outline-none focus:border-[#EA580C]"
            />
            <div className="text-[11px] text-slate-500 font-mono truncate" title={previewSpec.storagePath}>
              Destination: /{previewSpec.folder}/{previewSpec.seoFileName}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-stretch">
            <label
              className={cn(
                'flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap',
                uploading
                  ? 'bg-slate-400 text-white cursor-not-allowed'
                  : 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-sm'
              )}
            >
              <Upload size={15} />
              <span className="tabular-nums">
                {uploading ? `Uploading ${Math.round(progress)}%` : 'Select File & Upload'}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={handleUpload}
                disabled={uploading}
                accept="image/*,application/pdf"
              />
            </label>
            {uploading && (
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[#EA580C] transition-all duration-150"
                  style={{ width: `${Math.round(progress)}%` }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Explorer Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          {(
            [
              { id: 'all', label: `All (${categoryCounts.all})` },
              { id: 'images', label: `Images (${categoryCounts.images})` },
              { id: 'website-uploads', label: `Website (${categoryCounts.websiteUploads})` },
              { id: 'documents', label: `Client Docs (${categoryCounts.documents})` },
            ] as { id: 'all' | StorageCategory; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCategory(tab.id)}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer',
                filterCategory === tab.id
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-slate-600 hover:text-[#111827]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            value={filterCityOrPillar}
            onChange={(e) => setFilterCityOrPillar(e.target.value)}
            aria-label="Filter by city or pillar"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#EA580C]"
          >
            <option value="all">All Cities &amp; Pillars</option>
            <option value="lahore">Lahore</option>
            <option value="islamabad">Islamabad</option>
            <option value="karachi">Karachi</option>
            <option value="peshawar">Peshawar</option>
            <option value="kpk">KPK &amp; Swabi</option>
            <option value="azad-kashmir">Azad Kashmir</option>
            <option value="sindh">Sindh</option>
            <option value="sargodha">Sargodha</option>
            <option value="umrah-packages">Pillar: Umrah Packages</option>
            <option value="dubai-via-umrah-visa">Pillar: Dubai via Umrah Visa</option>
          </select>

          <div className="relative min-w-[230px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search slug, alt text, client..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#111827] focus:outline-none focus:border-[#EA580C]"
            />
          </div>
        </div>
      </div>

      {/* Asset Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-4 space-y-2">
                <div className="h-3.5 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredMedia.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 space-y-2">
          <FolderOpen size={36} className="mx-auto text-slate-400" />
          <p className="text-sm font-bold text-[#111827]">No matching assets in this folder</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Upload SEO-named images or client documents above, or clear the active category/city filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredMedia.map((item) => {
            const isImage = item.type?.startsWith('image/');
            const displayAlt = item.altText || item.name;
            const imgTagSnippet = `<img src="${item.url}" alt="${displayAlt.replace(/"/g, '&quot;')}" loading="lazy" />`;
            const isEditing = editingAltId === item.id;

            return (
              <div
                key={item.id}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                    {isImage ? (
                      <img
                        src={item.url}
                        alt={displayAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-slate-100 p-4 text-center">
                        <FileText size={30} className="mb-2 text-slate-400" />
                        <span className="text-[11px] font-bold uppercase tracking-wider">
                          {item.type?.split('/')[1] || 'PDF / DOC'}
                        </span>
                        {item.clientFolder && (
                          <span className="text-[10px] font-mono text-slate-500 mt-1 truncate max-w-full">
                            {item.clientFolder}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Quick Action Bar on Hover */}
                    <div className="absolute inset-0 bg-slate-900/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText(item.url, `url-${item.id}`, 'Storage URL copied')}
                        className="p-2.5 bg-white text-slate-900 rounded-xl hover:bg-[#EA580C] hover:text-white transition-colors cursor-pointer"
                        title="Copy Direct URL"
                      >
                        {copiedKey === `url-${item.id}` ? <CheckCircle2 size={15} /> : <Copy size={15} />}
                      </button>
                      {isImage && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(imgTagSnippet, `html-${item.id}`, 'SEO <img> snippet copied')
                          }
                          className="p-2.5 bg-white text-slate-900 rounded-xl hover:bg-[#EA580C] hover:text-white transition-colors cursor-pointer"
                          title="Copy SEO <img> HTML Tag"
                        >
                          {copiedKey === `html-${item.id}` ? <CheckCircle2 size={15} /> : <Code2 size={15} />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="p-2.5 bg-white text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        title="Delete Asset"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span className="text-[#C2410C] font-bold">
                        {item.category || (isImage ? 'images' : 'documents')}
                      </span>
                      {item.cityTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{item.cityTag}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatBytes(item.size)}</span>
                    </div>

                    <p
                      className="text-xs font-bold text-[#111827] font-mono truncate"
                      title={item.seoFileName || item.name}
                    >
                      {item.seoFileName || item.name}
                    </p>

                    {item.folder && (
                      <p className="text-[10px] font-mono text-slate-500 truncate" title={item.folder}>
                        /{item.folder}
                      </p>
                    )}

                    {/* Inline Visual SEO Alt Text Editor */}
                    <div className="pt-2 border-t border-slate-100">
                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={editingAltDraft}
                            onChange={(e) => setEditingAltDraft(e.target.value)}
                            className="w-full p-2 text-[11px] rounded-lg border border-slate-300 text-[#111827] focus:outline-none focus:border-[#EA580C]"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingAltId(null)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={savingAltId === item.id}
                              onClick={() => handleSaveAltText(item)}
                              className="px-2.5 py-1 rounded-lg bg-[#111827] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Save size={11} />
                              <span>{savingAltId === item.id ? 'Saving...' : 'Save Alt'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed"
                            title={displayAlt}
                          >
                            <span className="font-bold text-slate-700">Alt:</span> {displayAlt}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAltId(item.id);
                              setEditingAltDraft(displayAlt);
                            }}
                            className="p-1 text-slate-400 hover:text-[#EA580C] shrink-0 cursor-pointer"
                            title="Edit SEO Alt Text"
                          >
                            <Pencil size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
