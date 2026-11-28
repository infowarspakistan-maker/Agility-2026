import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  Headphones,
  Loader2,
  MessageCircle,
  Plane,
  Plus,
  ShieldCheck,
  Upload,
  XCircle,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '@/src/lib/firebase';
import { UserProfile, VisaRequest } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import { cn, compressImage } from '@/src/lib/utils';
import {
  buildVisaQueryText,
  buildVisaWhatsAppUrl,
  evaluateVisaDocuments,
  VisaDocKey,
  VisaDocumentMap,
} from '@/src/lib/visaRequirements';

export default function VisaTracking() {
  const navigate = useNavigate();
  const toast = useToast();

  const [authUser, setAuthUser] = useState<User | null>(auth.currentUser);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [visaRequests, setVisaRequests] = useState<VisaRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [uploadingKey, setUploadingKey] = useState<VisaDocKey | null>(null);

  const fileInputRefs = useRef<Partial<Record<VisaDocKey, HTMLInputElement | null>>>({});

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setAuthUser(u);
      if (!u) {
        setProfile(null);
        setVisaRequests([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const userSnap = await getDoc(doc(db, 'users', u.uid));
        if (userSnap.exists()) {
          setProfile(userSnap.data() as UserProfile);
        }

        const q = query(collection(db, 'visaRequests'), where('userId', '==', u.uid));
        const snap = await getDocs(q);
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as VisaRequest)
          .sort(
            (a, b) =>
              new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime()
          );
        setVisaRequests(list);
        if (list.length > 0) {
          setSelectedId((prev) => prev || list[0].id);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'visaRequests');
        } catch {
          toast.error('Could not load your visa applications.');
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [toast]);

  const activeVisa = visaRequests.find((v) => v.id === selectedId) || visaRequests[0] || null;

  const activeDocs: VisaDocumentMap = activeVisa
    ? {
        passportCopyUrl: activeVisa.passportCopyUrl || profile?.passportCopyUrl,
        photoWhiteBgUrl: activeVisa.photoWhiteBgUrl || profile?.photoWhiteBgUrl,
        idCardUrl: activeVisa.idCardUrl || profile?.idCardUrl,
        vaccinationCertUrl: activeVisa.vaccinationCertUrl || profile?.vaccinationCertUrl,
        bankStatementUrl: activeVisa.bankStatementUrl || profile?.bankStatementUrl,
        employmentLetterUrl: activeVisa.employmentLetterUrl || profile?.employmentLetterUrl,
        educationDegreeUrl: activeVisa.educationDegreeUrl || profile?.educationDegreeUrl,
      }
    : {};

  const evaluation = activeVisa ? evaluateVisaDocuments(activeVisa.visaType, activeDocs) : null;

  const uploadFileToBackend = async (file: File): Promise<string> => {
    let payloadBase64 = '';
    let payloadMime = file.type || 'application/octet-stream';
    let payloadName = file.name;

    if (file.type.startsWith('image/')) {
      const compressed = await compressImage(file, 1400, 0.8);
      payloadBase64 = compressed.base64;
      payloadMime = compressed.mimeType;
      payloadName = file.name.replace(/\.[^.]+$/, '.jpg');
    } else {
      payloadBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: payloadName, fileType: payloadMime, base64: payloadBase64 }),
    });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const json = await res.json();
    if (!json.success || !json.url) throw new Error(json.error || 'Upload error');
    return json.url;
  };

  const handleAttachMissingDoc = async (
    docKey: VisaDocKey,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !authUser || !activeVisa) return;

    setUploadingKey(docKey);
    try {
      let downloadURL = '';
      try {
        const storageRef = ref(
          storage,
          `clients/${authUser.uid}/documents/${docKey}-${Date.now()}`
        );
        const snap = await uploadBytes(storageRef, file);
        downloadURL = await getDownloadURL(snap.ref);
      } catch {
        downloadURL = await uploadFileToBackend(file);
      }

      const nextDocs: VisaDocumentMap = { ...activeDocs, [docKey]: downloadURL };
      const nextEval = evaluateVisaDocuments(activeVisa.visaType, nextDocs);
      const nextMissing = nextEval.missingRequired.map((m) => m.label);
      const updatedAt = new Date().toISOString();

      // Update user profile vault
      try {
        await updateDoc(doc(db, 'users', authUser.uid), {
          [docKey]: downloadURL,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${authUser.uid}`);
      }

      // Update visa request (allowed owner keys in firestore.rules)
      const visaPatch: Record<string, any> = {
        [docKey]: downloadURL,
        documentsComplete: nextEval.isComplete,
        missingDocuments: nextMissing,
        updatedAt,
      };
      try {
        await updateDoc(doc(db, 'visaRequests', activeVisa.id), visaPatch);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `visaRequests/${activeVisa.id}`);
      }

      setProfile((prev) => (prev ? { ...prev, [docKey]: downloadURL } : null));
      setVisaRequests((prev) =>
        prev.map((item) => (item.id === activeVisa.id ? { ...item, ...visaPatch } : item))
      );

      toast.success(
        nextEval.isComplete
          ? 'All required documents are now uploaded and attached to your application!'
          : `${nextEval.config.label}: document attached (${nextEval.uploadedRequiredCount}/${nextEval.totalRequiredCount} ready).`
      );
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to upload document.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E6ECF2] pt-32 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#F97316] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E6ECF2] text-[#111827] pt-28 pb-28 relative overflow-hidden">
      <NeumorphicCornerContours />
      <main className="max-w-2xl mx-auto px-5 space-y-6 relative z-10">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="neu-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-[#1E293B] flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            {activeVisa && (
              <span className="neu-surface-sm px-4 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#C2410C]">
                App #{activeVisa.id.slice(0, 8).toUpperCase()}
              </span>
            )}
            <Link
              to="/visa-application?type=umrah"
              className="neu-orange-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-white inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Visa Application</span>
            </Link>
          </div>
        </div>

        {/* Empty / Signed-Out States */}
        {!authUser ? (
          <section className="neu-surface-lg rounded-[2rem] p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl neu-inset-sm flex items-center justify-center text-[#EA580C]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#111827]">Live Visa Status Tracker</h1>
              <p className="text-sm text-slate-600 font-medium mt-2 max-w-md mx-auto">
                Sign in to track your Umrah or UAE / Dubai visa application and upload any pending
                documents, or start a new online visa submission right away.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="neu-btn px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-[#111827]"
              >
                Sign In to Track
              </Link>
              <Link
                to="/visa-application?type=umrah"
                className="neu-orange-btn px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white"
              >
                Apply Umrah / UAE Visa
              </Link>
            </div>
          </section>
        ) : !activeVisa || !evaluation ? (
          <section className="neu-surface-lg rounded-[2rem] p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl neu-inset-sm flex items-center justify-center text-[#EA580C]">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#111827]">No Visa Applications Yet</h1>
              <p className="text-sm text-slate-600 font-medium mt-2 max-w-md mx-auto">
                Start your Umrah Visa or UAE / Dubai Visit Visa application online with your
                passport copy and 1 white-background picture.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/visa-application?type=umrah"
                className="neu-orange-btn px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white"
              >
                Apply Umrah Visa
              </Link>
              <Link
                to="/visa-application?type=uae"
                className="neu-btn px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-[#111827]"
              >
                Apply UAE / Dubai Visa
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Multiple Applications Switcher */}
            {visaRequests.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-1 no-scrollbar">
                {visaRequests.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      'px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap cursor-pointer transition-all',
                      item.id === activeVisa.id
                        ? 'bg-[#111827] text-white'
                        : 'neu-btn text-[#1E293B]'
                    )}
                  >
                    {item.visaType} · #{item.id.slice(0, 6).toUpperCase()}
                  </button>
                ))}
              </div>
            )}

            {/* Status Summary Card */}
            <section className="neu-surface-lg rounded-[2rem] p-7 flex flex-col items-center text-center">
              <div
                className={cn(
                  'w-18 h-18 rounded-full flex items-center justify-center mb-4 shadow-lg text-white',
                  activeVisa.status === 'approved'
                    ? 'bg-emerald-500 shadow-emerald-500/30'
                    : activeVisa.status === 'rejected'
                    ? 'bg-rose-500 shadow-rose-500/30'
                    : activeVisa.status === 'processing'
                    ? 'bg-sky-600 shadow-sky-500/30'
                    : 'bg-[#F97316] shadow-orange-500/30'
                )}
              >
                {activeVisa.status === 'approved' ? (
                  <CheckCircle2 className="w-9 h-9" />
                ) : activeVisa.status === 'rejected' ? (
                  <XCircle className="w-9 h-9" />
                ) : (
                  <Clock className="w-9 h-9" />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                {evaluation.config.priority === 'high' && (
                  <span className="px-3 py-1 rounded-full bg-orange-100 text-[#C2410C] text-[10px] font-extrabold uppercase tracking-wider">
                    Priority Desk
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-slate-200 text-[#111827] text-[10px] font-extrabold uppercase tracking-wider">
                  {activeVisa.visaType}
                </span>
                {activeVisa.visaDuration && (
                  <span className="px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                    {activeVisa.visaDuration}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-black text-[#111827] capitalize">
                Application {activeVisa.status}
              </h1>
              <p className="text-xs text-[#475569] font-medium max-w-md mt-1.5">
                {activeVisa.status === 'approved'
                  ? 'Your visa has been approved. Keep your passport and digital visa copy ready for departure.'
                  : activeVisa.status === 'processing'
                  ? `Currently under active verification (${evaluation.config.processingTime} typical turnaround).`
                  : evaluation.isComplete
                  ? 'All required documents are attached. Our visa team is reviewing your file.'
                  : 'Your visa query is queued. Please upload the missing required documents below so we can finalize submission.'}
              </p>
            </section>

            {/* Incomplete Document Pointer & Inline Uploader */}
            {!evaluation.isComplete &&
              (activeVisa.status === 'pending' || activeVisa.status === 'processing') && (
                <section className="rounded-[2rem] p-6 bg-amber-50 border-2 border-amber-300 space-y-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-sm font-black text-amber-950">
                        Required Documents Incomplete ({evaluation.uploadedRequiredCount}/
                        {evaluation.totalRequiredCount} Ready)
                      </h2>
                      <p className="text-xs text-amber-900 font-medium mt-1">
                        To complete your {evaluation.config.label} file, please upload the pending
                        items below:
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {evaluation.missingRequired.map((missing) => {
                      const isUploading = uploadingKey === missing.key;
                      return (
                        <div
                          key={missing.key}
                          className="p-3.5 rounded-2xl bg-white border border-amber-200 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            {missing.isPhotoSpec ? (
                              <Camera className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                            ) : (
                              <FileText className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-[#111827]">
                                {missing.label}
                              </p>
                              <p className="text-[11px] text-slate-600 font-medium">
                                {missing.description}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isUploading}
                            onClick={() => fileInputRefs.current[missing.key]?.click()}
                            className="neu-orange-btn px-4 py-2 rounded-full text-[11px] font-extrabold text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            {isUploading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                          </button>

                          <input
                            ref={(el) => {
                              fileInputRefs.current[missing.key] = el;
                            }}
                            type="file"
                            className="hidden"
                            accept={missing.accept}
                            disabled={isUploading}
                            onChange={(e) => handleAttachMissingDoc(missing.key, e)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

            {/* Attached Documents Checklist */}
            <section className="neu-surface rounded-[2rem] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#111827]">
                  Application Document Checklist
                </h2>
                <span
                  className={cn(
                    'text-[11px] font-extrabold px-3 py-1 rounded-full',
                    evaluation.isComplete
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  )}
                >
                  {evaluation.completionPercent}% Complete
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {evaluation.requiredSpecs.map((spec) => (
                  <div
                    key={spec.key}
                    className="neu-inset-sm rounded-2xl p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#111827] truncate">{spec.label}</p>
                      <p className="text-[11px] font-semibold text-slate-600">
                        {spec.uploaded ? 'Attached' : 'Pending upload'}
                      </p>
                    </div>
                    {spec.uploaded && spec.url ? (
                      <a
                        href={spec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-extrabold text-emerald-700 hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-bold text-amber-700 shrink-0">Missing</span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Timeline Tracking Section */}
            <section className="neu-surface rounded-[2rem] p-7">
              <h2 className="font-extrabold text-base text-[#111827] mb-6">Tracking Journey</h2>

              {(() => {
                const step =
                  activeVisa.status === 'approved'
                    ? 4
                    : activeVisa.status === 'processing'
                    ? 3
                    : evaluation.isComplete
                    ? 2
                    : 1;
                const steps = [
                  {
                    title: 'Application / Query Logged',
                    sub: new Date(activeVisa.submissionDate).toLocaleString(),
                    done: step >= 1,
                    active: step === 1,
                  },
                  {
                    title: 'Required Document Verification',
                    sub: evaluation.isComplete
                      ? 'Passport scan, white-background picture & required docs verified'
                      : `Pending: ${evaluation.missingRequired.map((m) => m.shortLabel).join(', ')}`,
                    done: step >= 2,
                    active: step === 2,
                  },
                  {
                    title: 'Embassy / Ministry Processing',
                    sub:
                      step >= 3
                        ? `Under active ${evaluation.config.processingTime} processing`
                        : 'Awaiting document verification',
                    done: step >= 3,
                    active: step === 3,
                  },
                  {
                    title: 'Visa Issued & Ready',
                    sub: step >= 4 ? 'Approved and ready for travel' : 'Pending final issuance',
                    done: step >= 4,
                    active: step === 4,
                  },
                ];

                return (
                  <div className="relative pl-7 border-l-2 border-slate-300 space-y-6">
                    {steps.map((s, idx) => (
                      <div key={idx} className="relative">
                        <div
                          className={cn(
                            'absolute -left-[39px] top-0 w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-[#E6ECF2]',
                            s.done
                              ? idx === 3
                                ? 'bg-emerald-500 text-white'
                                : 'bg-[#F97316] text-white'
                              : 'neu-inset-sm text-slate-400'
                          )}
                        >
                          {idx === 3 && s.done ? (
                            <FileCheck className="w-3.5 h-3.5" />
                          ) : s.done ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Plane className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <h3
                            className={cn(
                              'font-extrabold text-xs',
                              s.done ? 'text-[#111827]' : 'text-slate-500'
                            )}
                          >
                            {s.title}
                          </h3>
                          <p className="text-[11px] font-semibold text-[#475569] mt-0.5">
                            {s.sub}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </section>

            {/* Query & Support Actions */}
            <section className="flex flex-col sm:flex-row gap-3">
              <a
                href={buildVisaWhatsAppUrl(
                  buildVisaQueryText({
                    visaType: activeVisa.visaType,
                    visaDuration: activeVisa.visaDuration,
                    applicantName: activeVisa.applicantName || profile?.displayName,
                    applicantPhone: activeVisa.applicantPhone || profile?.phoneNumber,
                    passportNumber: activeVisa.passportNumber || profile?.passportNumber,
                    preferredTravelDate: activeVisa.preferredTravelDate,
                    docs: activeDocs,
                    notes: activeVisa.notes,
                    requestId: activeVisa.id,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 neu-orange-btn rounded-full font-extrabold text-xs h-12 flex items-center justify-center gap-2 text-white"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Updated Query on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/assistant')}
                className="neu-btn px-6 rounded-full flex items-center justify-center gap-2 text-[#111827] font-extrabold text-xs h-12 cursor-pointer"
              >
                <Headphones className="w-4 h-4 text-orange-500" />
                <span>Concierge Desk</span>
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
