import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Loader2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType, storage } from '@/src/lib/firebase';
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { UserProfile, VisaRequest } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { cn, compressImage } from '@/src/lib/utils';
import {
  buildVisaQueryText,
  buildVisaWhatsAppUrl,
  evaluateVisaDocuments,
  getVisaConfig,
  VISA_PRIORITY_CONFIGS,
  VisaDocKey,
  VisaDocumentMap,
} from '@/src/lib/visaRequirements';

interface VisaApplicationFormProps {
  profile: UserProfile | null;
  initialVisaType?: string;
  onProfileDocsUpdated?: (updates: Partial<UserProfile>) => void;
  onSubmitted?: (created: VisaRequest) => void;
  onCancel?: () => void;
  compact?: boolean;
}

export default function VisaApplicationForm({
  profile,
  initialVisaType = 'Umrah Visa',
  onProfileDocsUpdated,
  onSubmitted,
  onCancel,
  compact = false,
}: VisaApplicationFormProps) {
  const toast = useToast();
  const navigate = useNavigate();

  const initialCfg = getVisaConfig(initialVisaType);

  const [selectedVisaType, setSelectedVisaType] = useState<string>(initialCfg.label);
  const [visaDuration, setVisaDuration] = useState<string>(initialCfg.durationOptions[0] || '');
  const [applicantName, setApplicantName] = useState<string>(
    profile?.displayName || auth.currentUser?.displayName || ''
  );
  const [applicantPhone, setApplicantPhone] = useState<string>(profile?.phoneNumber || '');
  const [passportNumber, setPassportNumber] = useState<string>(profile?.passportNumber || '');
  const [preferredTravelDate, setPreferredTravelDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [docs, setDocs] = useState<VisaDocumentMap>({
    passportCopyUrl: profile?.passportCopyUrl,
    photoWhiteBgUrl: profile?.photoWhiteBgUrl,
    idCardUrl: profile?.idCardUrl,
    vaccinationCertUrl: profile?.vaccinationCertUrl,
    bankStatementUrl: profile?.bankStatementUrl,
    employmentLetterUrl: profile?.employmentLetterUrl,
    educationDegreeUrl: profile?.educationDegreeUrl,
  });

  const [uploadingKey, setUploadingKey] = useState<VisaDocKey | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [attemptedCompleteSubmit, setAttemptedCompleteSubmit] = useState<boolean>(false);
  const [highlightedDocKey, setHighlightedDocKey] = useState<VisaDocKey | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<VisaRequest | null>(null);

  const missingBannerRef = useRef<HTMLDivElement>(null);
  const docInputRefs = useRef<Partial<Record<VisaDocKey, HTMLInputElement | null>>>({});

  useEffect(() => {
    const cfg = getVisaConfig(initialVisaType);
    setSelectedVisaType(cfg.label);
    setVisaDuration(cfg.durationOptions[0] || '');
  }, [initialVisaType]);

  useEffect(() => {
    if (profile) {
      setApplicantName((prev) => prev || profile.displayName || auth.currentUser?.displayName || '');
      setApplicantPhone((prev) => prev || profile.phoneNumber || '');
      setPassportNumber((prev) => prev || profile.passportNumber || '');
      setDocs((prev) => ({
        passportCopyUrl: prev.passportCopyUrl || profile.passportCopyUrl,
        photoWhiteBgUrl: prev.photoWhiteBgUrl || profile.photoWhiteBgUrl,
        idCardUrl: prev.idCardUrl || profile.idCardUrl,
        vaccinationCertUrl: prev.vaccinationCertUrl || profile.vaccinationCertUrl,
        bankStatementUrl: prev.bankStatementUrl || profile.bankStatementUrl,
        employmentLetterUrl: prev.employmentLetterUrl || profile.employmentLetterUrl,
        educationDegreeUrl: prev.educationDegreeUrl || profile.educationDegreeUrl,
      }));
    }
  }, [profile]);

  const evaluation = evaluateVisaDocuments(selectedVisaType, docs);

  const handleSelectVisa = (label: string) => {
    const cfg = getVisaConfig(label);
    setSelectedVisaType(cfg.label);
    setVisaDuration(cfg.durationOptions[0] || '');
    setAttemptedCompleteSubmit(false);
  };

  const uploadFileToBackend = async (file: File): Promise<string> => {
    let payloadBase64 = '';
    let payloadMime = file.type || 'application/octet-stream';
    let payloadName = file.name;

    if (file.type.startsWith('image/')) {
      const compressed = await compressImage(file, 1500, 0.85);
      payloadBase64 = compressed.base64;
      payloadMime = compressed.mimeType;
      payloadName = `${file.name.split('.')[0]}.jpg`;
    } else {
      payloadBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(((reader.result as string) || '').split(',')[1] || '');
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
      });
    }

    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: payloadName,
        fileType: payloadMime,
        base64: payloadBase64,
      }),
    });

    if (!response.ok) {
      throw new Error(`Upload error (${response.status})`);
    }
    const json = await response.json();
    if (!json.success || !json.url) {
      throw new Error(json.error || 'Server upload failed');
    }
    return json.url;
  };

  const handleDocumentUpload = async (docKey: VisaDocKey, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!auth.currentUser) {
      toast.info('Please sign in first so your uploaded documents are saved securely to your application.');
      navigate(`/login?redirect=${encodeURIComponent('/visa-application')}`);
      return;
    }

    if (file.size > 6 * 1024 * 1024) {
      toast.error('File exceeds 6MB limit. Please upload a smaller scan or photo.');
      e.target.value = '';
      return;
    }

    setUploadingKey(docKey);
    try {
      let downloadURL = '';
      try {
        const storageRef = ref(
          storage,
          `clients/${auth.currentUser.uid}/documents/${docKey}-${Date.now()}`
        );
        const snapshot = await uploadBytes(storageRef, file);
        downloadURL = await getDownloadURL(snapshot.ref);
      } catch (storageErr) {
        console.warn('Firebase Storage fallback to backend upload:', storageErr);
        downloadURL = await uploadFileToBackend(file);
      }

      const userRef = doc(db, 'users', auth.currentUser.uid);
      try {
        await updateDoc(userRef, { [docKey]: downloadURL });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
      }

      setDocs((prev) => ({ ...prev, [docKey]: downloadURL }));
      onProfileDocsUpdated?.({ [docKey]: downloadURL });
      setHighlightedDocKey(null);
      toast.success('Document uploaded & attached to your visa checklist!');
    } catch (error) {
      console.error('Document upload error:', error);
      toast.error('Failed to upload document. Please try again.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  };

  const triggerUploadForDoc = (docKey: VisaDocKey) => {
    setHighlightedDocKey(docKey);
    const input = docInputRefs.current[docKey];
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.click();
    }
  };

  const submitToFirestore = async (allowIncompleteQuery: boolean) => {
    if (!applicantName.trim()) {
      toast.error('Please enter your full name as written on your passport.');
      return;
    }
    if (!applicantPhone.trim()) {
      toast.error('Please enter your WhatsApp or phone number.');
      return;
    }

    if (!allowIncompleteQuery && !evaluation.isComplete) {
      setAttemptedCompleteSubmit(true);
      const missingNames = evaluation.missingRequired.map((d) => d.shortLabel).join(', ');
      toast.error(`Missing required documents: ${missingNames}. Please upload them below.`);
      missingBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (evaluation.missingRequired[0]) {
        setHighlightedDocKey(evaluation.missingRequired[0].key);
      }
      return;
    }

    if (!auth.currentUser) {
      const queryText = buildVisaQueryText({
        visaType: evaluation.config.label,
        visaDuration,
        applicantName: applicantName.trim(),
        applicantPhone: applicantPhone.trim(),
        passportNumber: passportNumber.trim(),
        preferredTravelDate,
        docs,
        notes: notes.trim(),
      });
      toast.info('Opening WhatsApp visa desk with your structured query...');
      window.open(buildVisaWhatsAppUrl(queryText), '_blank', 'noopener,noreferrer');
      return;
    }

    setSubmitting(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const profileUpdate: Record<string, string> = {
        displayName: applicantName.trim(),
        phoneNumber: applicantPhone.trim(),
      };
      if (passportNumber.trim()) {
        profileUpdate.passportNumber = passportNumber.trim().toUpperCase();
      }
      try {
        await updateDoc(userRef, profileUpdate);
      } catch (err) {
        console.warn('Non-blocking profile sync notice:', err);
      }
      onProfileDocsUpdated?.(profileUpdate);

      const missingLabels = evaluation.missingRequired.map((d) => d.label);
      const queryMessage = buildVisaQueryText({
        visaType: evaluation.config.label,
        visaDuration,
        applicantName: applicantName.trim(),
        applicantPhone: applicantPhone.trim(),
        passportNumber: passportNumber.trim(),
        preferredTravelDate,
        docs,
        notes: notes.trim(),
      });

      const payload: Record<string, any> = {
        userId: auth.currentUser.uid,
        applicantName: applicantName.trim(),
        applicantPhone: applicantPhone.trim(),
        applicantEmail: auth.currentUser.email || '',
        visaType: evaluation.config.label,
        visaDuration: visaDuration || evaluation.config.durationOptions[0] || '',
        priorityLevel: evaluation.config.priority,
        status: 'pending',
        documentsComplete: evaluation.isComplete,
        missingDocuments: missingLabels,
        queryMessage,
        submissionDate: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (passportNumber.trim()) payload.passportNumber = passportNumber.trim().toUpperCase();
      if (preferredTravelDate) payload.preferredTravelDate = preferredTravelDate;
      if (notes.trim()) payload.notes = notes.trim();
      if (docs.passportCopyUrl) payload.passportCopyUrl = docs.passportCopyUrl;
      if (docs.photoWhiteBgUrl) payload.photoWhiteBgUrl = docs.photoWhiteBgUrl;
      if (docs.idCardUrl) payload.idCardUrl = docs.idCardUrl;
      if (docs.bankStatementUrl) payload.bankStatementUrl = docs.bankStatementUrl;
      if (docs.employmentLetterUrl) payload.employmentLetterUrl = docs.employmentLetterUrl;
      if (docs.educationDegreeUrl) payload.educationDegreeUrl = docs.educationDegreeUrl;
      if (docs.vaccinationCertUrl) payload.vaccinationCertUrl = docs.vaccinationCertUrl;

      let createdId = '';
      try {
        const docRef = await addDoc(collection(db, 'visaRequests'), payload);
        createdId = docRef.id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'visaRequests');
      }

      const createdRecord: VisaRequest = {
        id: createdId,
        ...(payload as Omit<VisaRequest, 'id'>),
      };

      setSubmittedRequest(createdRecord);
      onSubmitted?.(createdRecord);

      if (evaluation.isComplete) {
        toast.success('Complete visa application submitted & added to advisor queue!');
      } else {
        toast.success('Visa query saved! Upload remaining documents anytime from Visa Tracker.');
      }
    } catch (error) {
      console.error('Visa submission failed:', error);
      toast.error('Could not save visa application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRequest) {
    const whatsappHref = buildVisaWhatsAppUrl(
      buildVisaQueryText({
        visaType: submittedRequest.visaType,
        visaDuration: submittedRequest.visaDuration,
        applicantName: submittedRequest.applicantName,
        applicantPhone: submittedRequest.applicantPhone,
        passportNumber: submittedRequest.passportNumber,
        preferredTravelDate: submittedRequest.preferredTravelDate,
        docs,
        notes: submittedRequest.notes,
        requestId: submittedRequest.id,
      })
    );

    return (
      <div className="neu-surface-lg rounded-[2rem] p-7 md:p-10 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
          <CheckCircle2 size={32} />
        </div>
        <div>
          <span className="inline-block px-4 py-1 rounded-full neu-inset-sm text-[11px] font-extrabold uppercase tracking-widest text-[#C2410C] mb-3">
            Ref #{submittedRequest.id.slice(0, 8).toUpperCase()} • {submittedRequest.visaType}
          </span>
          <h3 className="text-2xl md:text-3xl font-black text-[#111827]">
            {submittedRequest.documentsComplete
              ? 'Complete Application Submitted!'
              : 'Visa Query Registered (Documents Pending)'}
          </h3>
          <p className="text-sm text-slate-600 font-medium mt-2 max-w-lg mx-auto">
            {submittedRequest.documentsComplete
              ? 'All required documents are attached. Our Lahore Umrah & UAE Visa Desk is reviewing your file now.'
              : `Your query is saved. Please upload the remaining documents (${submittedRequest.missingDocuments?.join(', ')}) to begin embassy processing.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="neu-orange-btn px-7 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center gap-2"
          >
            <MessageCircle size={15} />
            <span>Send Query on WhatsApp Desk</span>
            <ExternalLink size={13} />
          </a>
          <Link
            to="/visa-status"
            className="neu-btn px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-[#111827] inline-flex items-center gap-2"
          >
            <span>Open Visa Tracker</span>
            <ArrowRight size={14} />
          </Link>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="neu-btn px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-slate-600 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-7', compact && 'space-y-5')}>
      {/* Step 1: Priority Visa Selector */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-extrabold uppercase tracking-widest text-[#111827] flex items-center gap-2">
            <Sparkles size={14} className="text-[#EA580C]" />
            <span>1. Select Visa Category (Umrah &amp; UAE Priority)</span>
          </label>
          <span className="text-[11px] font-bold text-[#C2410C]">
            Processing: {evaluation.config.processingTime} • {evaluation.config.successRate} Approval
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {VISA_PRIORITY_CONFIGS.map((cfg) => {
            const active = evaluation.config.id === cfg.id;
            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => handleSelectVisa(cfg.label)}
                className={cn(
                  'p-4 rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between gap-2',
                  active
                    ? 'neu-inset border-2 border-[#F97316]/60 bg-white/40'
                    : 'neu-btn hover:bg-white/50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#111827] leading-snug">
                    {cfg.label}
                  </span>
                  {cfg.priority === 'high' && (
                    <span className="px-2 py-0.5 rounded-full bg-[#C2410C] text-white text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                      Priority
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-slate-600">
                  {cfg.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Applicant Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#475569] block">
            Full Name (As on Passport) *
          </label>
          <input
            type="text"
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
            placeholder="e.g. Muhammad Tariq"
            className="neu-inset w-full rounded-2xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#475569] block">
            WhatsApp / Phone Number *
          </label>
          <input
            type="tel"
            value={applicantPhone}
            onChange={(e) => setApplicantPhone(e.target.value)}
            placeholder="e.g. 0315 425 6263"
            className="neu-inset w-full rounded-2xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#475569] block">
            Duration / Option
          </label>
          <select
            value={visaDuration}
            onChange={(e) => setVisaDuration(e.target.value)}
            className="neu-inset w-full rounded-2xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
          >
            {evaluation.config.durationOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#475569] block">
              Passport No. (Optional)
            </label>
            <input
              type="text"
              value={passportNumber}
              onChange={(e) => setPassportNumber(e.target.value)}
              placeholder="e.g. AB1234567"
              className="neu-inset w-full rounded-2xl px-4 py-3 text-sm font-semibold text-[#111827] uppercase outline-none focus:ring-2 focus:ring-[#F97316]/30"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#475569] block">
              Travel Date
            </label>
            <input
              type="date"
              value={preferredTravelDate}
              onChange={(e) => setPreferredTravelDate(e.target.value)}
              className="neu-inset w-full rounded-2xl px-3 py-3 text-sm font-semibold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
            />
          </div>
        </div>
      </div>

      {/* Step 3: Required Documents Checklist & Incomplete Pointer */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#111827] flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#EA580C]" />
              <span>2. Required Documents for {evaluation.config.label}</span>
            </h3>
            <p className="text-xs text-slate-600 font-medium mt-0.5">
              Upload clear scans including Passport &amp; 1 Passport-Size Picture with White Background.
            </p>
          </div>
          <span
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap self-start sm:self-auto',
              evaluation.isComplete
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900'
            )}
          >
            {evaluation.uploadedRequiredCount} / {evaluation.totalRequiredCount} Required Ready
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full neu-inset-sm overflow-hidden p-0.5">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              evaluation.isComplete ? 'bg-emerald-500' : 'bg-[#F97316]'
            )}
            style={{ width: `${evaluation.completionPercent}%` }}
          />
        </div>

        {/* Incomplete Documents Pointer Box */}
        {!evaluation.isComplete && (
          <div
            ref={missingBannerRef}
            className={cn(
              'rounded-2xl p-4 md:p-5 border transition-all space-y-3',
              attemptedCompleteSubmit
                ? 'bg-rose-50 border-rose-300 text-rose-950 shadow-sm'
                : 'bg-amber-50/90 border-amber-300/80 text-amber-950'
            )}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={18}
                className={cn(
                  'shrink-0 mt-0.5',
                  attemptedCompleteSubmit ? 'text-rose-600' : 'text-amber-600'
                )}
              />
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wide">
                  {attemptedCompleteSubmit
                    ? 'Cannot Submit Complete Application — Missing Required Documents'
                    : 'Incomplete Document Checklist — Upload Required Files Below'}
                </p>
                <p className="text-xs font-medium leading-relaxed">
                  For <strong>{evaluation.config.label}</strong>, please upload:{' '}
                  <strong>{evaluation.missingRequired.map((d) => d.label).join(', ')}</strong>. Click
                  any missing item below to upload right now, or choose &ldquo;Add to Visa Query&rdquo; to
                  send your inquiry first and upload later.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {evaluation.missingRequired.map((missing) => (
                <button
                  key={missing.key}
                  type="button"
                  onClick={() => triggerUploadForDoc(missing.key)}
                  className="px-3.5 py-2 rounded-full bg-white border border-amber-300 hover:border-[#F97316] text-xs font-extrabold text-[#111827] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                >
                  <Upload size={12} className="text-[#EA580C]" />
                  <span>Upload {missing.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Required Upload Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {evaluation.requiredSpecs.map((spec) => {
            const isUploading = uploadingKey === spec.key;
            const isHighlighted = highlightedDocKey === spec.key && !spec.uploaded;
            return (
              <div
                key={spec.key}
                className={cn(
                  'rounded-2xl p-4 transition-all flex flex-col justify-between gap-3',
                  spec.uploaded
                    ? 'neu-surface-sm border border-emerald-400/50'
                    : isHighlighted
                    ? 'neu-inset border-2 border-[#F97316] ring-2 ring-[#F97316]/25'
                    : 'neu-inset-sm border border-slate-300/60'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                        spec.uploaded
                          ? 'bg-emerald-100 text-emerald-700'
                          : spec.isPhotoSpec
                          ? 'bg-orange-100 text-[#C2410C]'
                          : 'neu-surface-sm text-[#1E293B]'
                      )}
                    >
                      {spec.isPhotoSpec ? <Camera size={18} /> : <FileText size={18} />}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="text-xs font-extrabold text-[#111827]">{spec.label}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[9px] font-extrabold uppercase">
                          Required
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium mt-1 leading-snug">
                        {spec.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-300/40">
                  {spec.uploaded && spec.url ? (
                    <a
                      href={spec.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-extrabold text-emerald-700 hover:underline inline-flex items-center gap-1"
                    >
                      <CheckCircle2 size={13} />
                      <span>Uploaded • View File</span>
                    </a>
                  ) : (
                    <span className="text-[11px] font-bold text-amber-700">Not uploaded yet</span>
                  )}

                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => docInputRefs.current[spec.key]?.click()}
                    className={cn(
                      'px-3.5 py-2 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0',
                      spec.uploaded
                        ? 'neu-btn text-[#1E293B]'
                        : 'neu-orange-btn text-white'
                    )}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 size={12} className="animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={12} />
                        <span>{spec.uploaded ? 'Replace' : 'Upload Now'}</span>
                      </>
                    )}
                  </button>

                  <input
                    ref={(el) => {
                      docInputRefs.current[spec.key] = el;
                    }}
                    type="file"
                    className="hidden"
                    accept={spec.accept}
                    disabled={isUploading}
                    onChange={(e) => handleDocumentUpload(spec.key, e)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional Supporting Documents */}
        {evaluation.optionalSpecs.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Recommended Supporting Documents (Optional)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {evaluation.optionalSpecs.map((spec) => {
                const isUploading = uploadingKey === spec.key;
                return (
                  <div
                    key={spec.key}
                    className="rounded-2xl p-4 neu-inset-sm border border-slate-300/50 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-[#111827] truncate">{spec.label}</h4>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5 line-clamp-1">
                        {spec.description}
                      </p>
                      {spec.uploaded && spec.url && (
                        <a
                          href={spec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-extrabold text-emerald-700 hover:underline inline-flex items-center gap-1 mt-1"
                        >
                          <CheckCircle2 size={12} />
                          <span>Attached</span>
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => docInputRefs.current[spec.key]?.click()}
                      className="neu-btn px-3.5 py-2 rounded-full text-[11px] font-extrabold text-[#1E293B] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {isUploading ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Upload size={12} />
                      )}
                      <span>{spec.uploaded ? 'Replace' : 'Attach'}</span>
                    </button>
                    <input
                      ref={(el) => {
                        docInputRefs.current[spec.key] = el;
                      }}
                      type="file"
                      className="hidden"
                      accept={spec.accept}
                      disabled={isUploading}
                      onChange={(e) => handleDocumentUpload(spec.key, e)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#475569] block">
          Additional Query Notes (Family size, hotel preference, urgent departure, etc.)
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Applying for 2 adults & 1 child, need 60-day Dubai visa or Makkah hotel near Haram..."
          className="neu-inset w-full rounded-2xl px-4 py-3 text-sm font-medium text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30 resize-none"
        />
      </div>

      {/* Info Footer & Submission CTAs */}
      <div className="p-4 neu-inset-sm rounded-2xl text-[#475569] text-xs leading-relaxed flex items-start gap-2.5">
        <Info size={15} className="shrink-0 text-[#EA580C] mt-0.5" />
        <span>
          <strong>Umrah &amp; UAE Priority Desk:</strong> Complete applications enter express verification
          immediately. If any file is pending, use <strong>Add to Visa Query</strong> to reserve your
          request and upload remaining files later.
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="neu-btn px-5 py-3 rounded-full text-xs font-extrabold text-[#1E293B] cursor-pointer"
            >
              Cancel
            </button>
          )}
          <a
            href="tel:+923154256263"
            className="neu-btn px-4 py-3 rounded-full text-xs font-extrabold text-[#111827] inline-flex items-center gap-1.5"
          >
            <Phone size={13} className="text-[#EA580C]" />
            <span>0315 425 6263</span>
          </a>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {!evaluation.isComplete && (
            <button
              type="button"
              disabled={submitting || uploadingKey !== null}
              onClick={() => submitToFirestore(true)}
              className="neu-btn px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-[#111827] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <MessageCircle size={14} className="text-emerald-600" />
              <span>Add to Visa Query (Upload Missing Later)</span>
            </button>
          )}

          <button
            type="button"
            disabled={submitting || uploadingKey !== null}
            onClick={() => submitToFirestore(false)}
            className="neu-orange-btn px-7 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : evaluation.isComplete ? (
              <>
                <ShieldCheck size={15} />
                <span>Submit Application &amp; Add to Query</span>
              </>
            ) : (
              <>
                <Upload size={14} />
                <span>Check Docs &amp; Submit Complete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
