import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  MessageSquare,
  RotateCcw,
  Send,
  Unlock,
  X,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useToast } from '@/src/components/layout/ToastContext';

export type ReviewScriptKey = 'golden-visa' | 'dubai-visa' | 'umrah-package';

export interface ReviewLoopTarget {
  recordId?: string;
  clientName?: string;
  clientPhone?: string;
  contextLabel?: string;
  scriptKey?: ReviewScriptKey;
}

interface ReviewScriptTemplate {
  key: ReviewScriptKey;
  title: string;
  timing: string;
  targetKeywords: string[];
  buildWarmUp: (clientName: string) => string;
  buildAsk: (clientName: string, reviewUrl: string) => string;
}

export interface ReviewLoopProgressEntry {
  step1SentAt?: string;
  positiveReplyConfirmed?: boolean;
  step2SentAt?: string;
  scriptKey?: ReviewScriptKey;
}

export const DEFAULT_GOOGLE_REVIEW_URL = 'https://maps.app.goo.gl/24hdbwgyJhLuvWg97';
export const REVIEW_URL_STORAGE_KEY = 'agility_google_review_url';
export const REVIEW_PROGRESS_STORAGE_KEY = 'agility_review_loop_progress';

export const REVIEW_SCRIPTS: Record<ReviewScriptKey, ReviewScriptTemplate> = {
  'golden-visa': {
    key: 'golden-visa',
    title: '1-Year Umrah Golden Visa',
    timing: 'Send upon visa delivery',
    targetKeywords: [
      '1-Year Umrah Visa',
      'Multiple Entry',
      'Agility Travels',
      'Johar Town',
      'Fast processing',
    ],
    buildWarmUp: (name: string) =>
      `Asalam o Alaikum ${name}! Alhamdulillah, your 1-Year Multiple Entry Umrah Visa is approved and attached. Can you let me know if everything was smooth with the processing on our end?`,
    buildAsk: (name: string, reviewUrl: string) =>
      `JazakAllah for trusting Agility Travels, ${name}!\n\nBecause this new multiple-entry visa is still new to many people, it helps immensely when our clients share their experience online. Would you take 30 seconds to drop us a 5-star rating on Google?\n\n${reviewUrl}\n\nTip for your review: Future travelers always ask us about the speed and reliability of this specific visa. If you aren't sure what to write, just mentioning how easy it was to get your 1-Year Multiple Entry Umrah Visa through our Johar Town office would be a huge help!`,
  },
  'dubai-visa': {
    key: 'dubai-visa',
    title: 'Dubai Tourist Visa',
    timing: 'Send 1 day after landing in Dubai',
    targetKeywords: [
      'Dubai Visit Visa Lahore',
      'smooth process',
      'quick turnaround',
      'reliable travel agency',
    ],
    buildWarmUp: (name: string) =>
      `Asalam o Alaikum ${name}! Hope you landed safely in Dubai and cleared immigration smoothly. Let us know if you need any assistance during your trip!`,
    buildAsk: (name: string, reviewUrl: string) =>
      `Alhamdulillah, glad to hear you are settled in, ${name}! Have an amazing time in Dubai.\n\nIf you have a quick moment while relaxing at the hotel, would you mind leaving Agility Travels a quick Google review?\n\n${reviewUrl}\n\nTip for your review: Mentioning how quickly we got your Dubai tourist visa approved and how smooth the process was from Lahore helps other families find a reliable travel agency!`,
  },
  'umrah-package': {
    key: 'umrah-package',
    title: 'Full Umrah Package (Post-Trip)',
    timing: 'Send 2 days after return to Pakistan',
    targetKeywords: [
      'Best Umrah package from Lahore',
      'family Umrah',
      'close to Haram',
      'affordable',
    ],
    buildWarmUp: (name: string) =>
      `Umrah Mubarak ${name}! Welcome back home safely. We pray your Umrah is accepted (Umrah Maqbool). How was your overall experience with the hotels and transport we arranged?`,
    buildAsk: (name: string, reviewUrl: string) =>
      `Ameen, JazakAllah Khair ${name}! Hearing that you and your family had a peaceful journey makes our entire team's week.\n\nSince Google reviews are the main way new pilgrims verify agencies in Lahore, could you please share your feedback here?\n\n${reviewUrl}\n\nTip for your review: Feel free to mention if you booked a family Umrah package, liked how close the hotels were to Haram, or simply that you found a reliable travel agency in Lahore. Every word helps!`,
  },
};

export function detectReviewScript(label?: string): ReviewScriptKey {
  const normalized = (label || '').toLowerCase();
  if (
    normalized.includes('golden') ||
    normalized.includes('365') ||
    normalized.includes('1-year') ||
    normalized.includes('1 year') ||
    normalized.includes('multiple')
  ) {
    return 'golden-visa';
  }
  if (normalized.includes('dubai') || normalized.includes('uae')) {
    return 'dubai-visa';
  }
  return 'umrah-package';
}

export function normalizeWhatsAppDigits(rawPhone?: string): string {
  const digits = (rawPhone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  if (digits.startsWith('3') && digits.length === 10) return `92${digits}`;
  return digits;
}

export function readStoredReviewUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_GOOGLE_REVIEW_URL;
  return window.localStorage.getItem(REVIEW_URL_STORAGE_KEY) || DEFAULT_GOOGLE_REVIEW_URL;
}

export function readStoredReviewProgressMap(): Record<string, ReviewLoopProgressEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(REVIEW_PROGRESS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReviewLoopProgressEntry>) : {};
  } catch {
    return {};
  }
}

export function getReviewButtonStatus(entry?: ReviewLoopProgressEntry): {
  label: string;
  tone: 'idle' | 'warmup' | 'ready' | 'done';
} {
  if (entry?.step2SentAt) {
    return { label: 'Ask Sent', tone: 'done' };
  }
  if (entry?.positiveReplyConfirmed) {
    return { label: 'Send Ask', tone: 'ready' };
  }
  if (entry?.step1SentAt) {
    return { label: 'Warm-Up Sent', tone: 'warmup' };
  }
  return { label: 'Review Loop', tone: 'idle' };
}

interface WhatsAppReviewLoopWorkspaceProps {
  target?: ReviewLoopTarget | null;
  onClose?: () => void;
  isModal?: boolean;
  reviewUrl?: string;
  progressMap?: Record<string, ReviewLoopProgressEntry>;
  onSaveReviewUrl?: (nextUrl: string) => Promise<void> | void;
  onUpdateProgress?: (recordId: string, entry: ReviewLoopProgressEntry) => Promise<void> | void;
  onResetProgress?: (recordId: string) => Promise<void> | void;
}

export function WhatsAppReviewLoopWorkspace({
  target,
  onClose,
  isModal = false,
  reviewUrl: controlledReviewUrl,
  progressMap: controlledProgressMap,
  onSaveReviewUrl,
  onUpdateProgress,
  onResetProgress,
}: WhatsAppReviewLoopWorkspaceProps) {
  const toast = useToast();

  const [selectedScript, setSelectedScript] = useState<ReviewScriptKey>(
    target?.scriptKey || detectReviewScript(target?.contextLabel)
  );
  const [clientName, setClientName] = useState(target?.clientName || '');
  const [clientPhone, setClientPhone] = useState(target?.clientPhone || '');
  const [localReviewUrl, setLocalReviewUrl] = useState<string>(
    controlledReviewUrl || readStoredReviewUrl()
  );
  const activeReviewUrl = controlledReviewUrl || localReviewUrl;
  const [urlDraft, setUrlDraft] = useState<string>(activeReviewUrl);
  const [editingUrl, setEditingUrl] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'step1' | 'step2' | null>(null);

  const [localProgressMap, setLocalProgressMap] = useState<Record<string, ReviewLoopProgressEntry>>(
    readStoredReviewProgressMap
  );
  const activeProgressMap = controlledProgressMap ?? localProgressMap;

  const [manualConfirmed, setManualConfirmed] = useState(false);
  const [manualStep1Sent, setManualStep1Sent] = useState(false);
  const [manualStep2Sent, setManualStep2Sent] = useState(false);

  useEffect(() => {
    setUrlDraft(activeReviewUrl);
  }, [activeReviewUrl]);

  useEffect(() => {
    if (!target) return;
    const detected = target.scriptKey || detectReviewScript(target.contextLabel);
    setSelectedScript(detected);
    setClientName(target.clientName || '');
    setClientPhone(target.clientPhone || '');
    const stored = activeProgressMap[target.recordId || ''];
    setManualConfirmed(Boolean(stored?.positiveReplyConfirmed));
    setManualStep1Sent(Boolean(stored?.step1SentAt));
    setManualStep2Sent(Boolean(stored?.step2SentAt));
  }, [target, activeProgressMap]);

  const recordKey = target?.recordId;
  const activeProgress: ReviewLoopProgressEntry = useMemo(() => {
    if (recordKey && activeProgressMap[recordKey]) {
      return activeProgressMap[recordKey];
    }
    return {
      step1SentAt: manualStep1Sent ? new Date().toISOString() : undefined,
      positiveReplyConfirmed: manualConfirmed,
      step2SentAt: manualStep2Sent ? new Date().toISOString() : undefined,
    };
  }, [recordKey, activeProgressMap, manualStep1Sent, manualConfirmed, manualStep2Sent]);

  const updateProgress = async (patch: Partial<ReviewLoopProgressEntry>) => {
    if (patch.positiveReplyConfirmed !== undefined) {
      setManualConfirmed(patch.positiveReplyConfirmed);
    }
    if (patch.step1SentAt !== undefined) {
      setManualStep1Sent(Boolean(patch.step1SentAt));
    }
    if (patch.step2SentAt !== undefined) {
      setManualStep2Sent(Boolean(patch.step2SentAt));
    }
    if (!recordKey) return;

    const mergedEntry: ReviewLoopProgressEntry = {
      ...activeProgressMap[recordKey],
      ...patch,
      scriptKey: selectedScript,
    };

    const nextMap: Record<string, ReviewLoopProgressEntry> = {
      ...activeProgressMap,
      [recordKey]: mergedEntry,
    };
    setLocalProgressMap(nextMap);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(REVIEW_PROGRESS_STORAGE_KEY, JSON.stringify(nextMap));
    }
    if (onUpdateProgress) {
      try {
        await onUpdateProgress(recordKey, mergedEntry);
      } catch {
        toast.error('Updated locally, but cloud sync failed.');
      }
    }
  };

  const resetProgress = async () => {
    setManualConfirmed(false);
    setManualStep1Sent(false);
    setManualStep2Sent(false);
    if (!recordKey) return;

    const nextMap = { ...activeProgressMap };
    delete nextMap[recordKey];
    setLocalProgressMap(nextMap);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(REVIEW_PROGRESS_STORAGE_KEY, JSON.stringify(nextMap));
    }
    if (onResetProgress) {
      try {
        await onResetProgress(recordKey);
      } catch {
        toast.error('Reset locally, but cloud sync failed.');
      }
    }
  };

  const saveReviewUrl = async () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      toast.error('Enter a valid Google Review URL.');
      return;
    }
    const normalizedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    setSavingUrl(true);
    try {
      setLocalReviewUrl(normalizedUrl);
      setUrlDraft(normalizedUrl);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(REVIEW_URL_STORAGE_KEY, normalizedUrl);
      }
      if (onSaveReviewUrl) {
        await onSaveReviewUrl(normalizedUrl);
      }
      setEditingUrl(false);
      toast.success('1-Click Google Review URL saved.');
    } catch {
      setEditingUrl(false);
      toast.error('Saved locally, but cloud sync failed. Check admin sign-in.');
    } finally {
      setSavingUrl(false);
    }
  };

  const script = REVIEW_SCRIPTS[selectedScript];
  const displayName = clientName.trim() || '[Client Name]';
  const warmUpText = script.buildWarmUp(displayName);
  const askText = script.buildAsk(displayName, activeReviewUrl);
  const normalizedDigits = normalizeWhatsAppDigits(clientPhone);

  const step1Href = normalizedDigits
    ? `https://wa.me/${normalizedDigits}?text=${encodeURIComponent(warmUpText)}`
    : null;
  const step2Href = normalizedDigits
    ? `https://wa.me/${normalizedDigits}?text=${encodeURIComponent(askText)}`
    : null;

  const handleCopy = async (text: string, which: 'step1' | 'step2') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(which);
      toast.success(which === 'step1' ? 'Warm-up message copied.' : 'Review ask message copied.');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error('Clipboard copy failed.');
    }
  };

  return (
    <div className={cn('space-y-6', isModal ? '' : 'neu-surface rounded-[2.5rem] p-8 md:p-10')}>
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-300/60">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#475569] mb-1">
            <span>3-Step WhatsApp Automation</span>
            <span aria-hidden="true">·</span>
            <span>Keyword-Anchored Reviews</span>
            {target?.contextLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#EA580C] font-bold">{target.contextLabel}</span>
              </>
            )}
          </div>
          <h3 className="text-xl md:text-2xl font-extrabold text-[#111827] tracking-tight">
            WhatsApp Google Review Loop
          </h3>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(activeProgress.step1SentAt || activeProgress.positiveReplyConfirmed || activeProgress.step2SentAt) && (
            <button
              type="button"
              onClick={() => void resetProgress()}
              className="neu-btn px-4 py-2 rounded-xl text-xs font-bold text-[#475569] hover:text-[#111827] flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw size={13} />
              <span>Reset Loop</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close review loop modal"
              className="neu-btn p-2.5 rounded-xl text-[#475569] hover:text-rose-600"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Script Selector (Segmented Control) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 neu-inset rounded-2xl">
          {(Object.keys(REVIEW_SCRIPTS) as ReviewScriptKey[]).map((key) => {
            const item = REVIEW_SCRIPTS[key];
            const active = selectedScript === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedScript(key)}
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0',
                  active
                    ? 'neu-orange-btn text-white'
                    : 'text-[#475569] hover:text-[#111827]'
                )}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        <div className="text-xs font-medium text-[#475569]">
          <span className="font-bold text-[#111827]">Send Window:</span> {script.timing}
        </div>
      </div>

      {/* Target Client + 1-Click Review URL Config */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3">
          <label className="block text-xs font-bold text-[#475569] mb-1.5">Client Name</label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="e.g. Ahmed Raza"
            className="neu-inset w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-[#111827] placeholder:text-[#64748B] outline-none"
          />
        </div>
        <div className="lg:col-span-3">
          <label className="block text-xs font-bold text-[#475569] mb-1.5">
            Client WhatsApp Number
          </label>
          <input
            type="text"
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="0300 1234567"
            className="neu-inset w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-[#111827] tabular-nums placeholder:text-[#64748B] outline-none"
          />
        </div>
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-[#475569] flex items-center gap-1.5">
              <Link2 size={13} className="text-[#EA580C]" />
              <span>1-Click Google Review Link (Used Only in Step 2)</span>
            </label>
            {!editingUrl && (
              <button
                type="button"
                onClick={() => {
                  setUrlDraft(activeReviewUrl);
                  setEditingUrl(true);
                }}
                className="text-xs font-bold text-[#EA580C] hover:underline whitespace-nowrap shrink-0"
              >
                Edit Link
              </button>
            )}
          </div>
          {editingUrl ? (
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://g.page/r/.../review or writereview?placeid=..."
                className="neu-inset flex-1 px-4 py-2.5 rounded-xl text-xs font-mono text-[#111827] outline-none"
              />
              <button
                type="button"
                disabled={savingUrl}
                onClick={() => void saveReviewUrl()}
                className="neu-orange-btn px-4 py-2.5 rounded-xl text-xs font-bold text-white whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                {savingUrl ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setEditingUrl(false)}
                className="neu-btn px-3 py-2.5 rounded-xl text-xs font-bold text-[#475569] whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="neu-inset px-4 py-2.5 rounded-xl flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-[#111827] truncate">{activeReviewUrl}</span>
              <a
                href={activeReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#475569] hover:text-[#EA580C] flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Test</span>
                <ExternalLink size={12} />
              </a>
            </div>
          )}
          <p className="text-[11px] text-[#64748B] mt-1">
            Tip: Paste your direct Google Business Profile 1-click popup link (`g.page/r/.../review` or `search.google.com/local/writereview?placeid=...`).
          </p>
        </div>
      </div>

      {/* Target Keywords Summary */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] py-2 border-y border-slate-300/50">
        <span className="font-bold text-[#111827]">Target Keywords Extracted:</span>
        {script.targetKeywords.map((kw, idx) => (
          <span key={kw} className="font-medium">
            {kw}
            {idx < script.targetKeywords.length - 1 && (
              <span className="ml-2 text-slate-400" aria-hidden="true">
                ·
              </span>
            )}
          </span>
        ))}
      </div>

      {/* 2-Stage Loop Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Step 1: The Warm-Up */}
        <div className="neu-inset rounded-3xl p-6 flex flex-col justify-between gap-4 border border-slate-200/70">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#EA580C]">01. The Warm-Up (No Review Link)</div>
                <h4 className="text-base font-extrabold text-[#111827]">
                  Private Feedback Check First
                </h4>
              </div>
              {activeProgress.step1SentAt && (
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 whitespace-nowrap shrink-0">
                  <CheckCircle2 size={14} />
                  <span>Sent</span>
                </span>
              )}
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Never send the review link in Message 1. Catch any issues privately first and prime happy travelers to articulate what went well.
            </p>

            <div className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 text-xs text-[#111827] leading-relaxed whitespace-pre-wrap font-medium">
              {warmUpText}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopy(warmUpText, 'step1')}
                className="neu-btn px-4 py-2.5 rounded-xl text-xs font-bold text-[#111827] flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {copiedKey === 'step1' ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copiedKey === 'step1' ? 'Copied' : 'Copy Step 1'}</span>
              </button>

              {step1Href ? (
                <a
                  href={step1Href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void updateProgress({ step1SentAt: new Date().toISOString() })}
                  className="neu-orange-btn px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Send size={13} />
                  <span>Send Step 1 on WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-500 cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <MessageSquare size={13} />
                  <span>Add Phone Number to Send</span>
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-slate-300/50 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#475569]">
                Did the client reply positively?
              </span>
              <button
                type="button"
                onClick={() =>
                  void updateProgress({
                    positiveReplyConfirmed: !activeProgress.positiveReplyConfirmed,
                  })
                }
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0',
                  activeProgress.positiveReplyConfirmed
                    ? 'bg-emerald-600 text-white'
                    : 'neu-btn text-[#111827] hover:text-emerald-700'
                )}
              >
                {activeProgress.positiveReplyConfirmed ? (
                  <>
                    <Unlock size={13} />
                    <span>Positive Reply Confirmed</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={13} />
                    <span>Client Replied Positively</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Step 2 & 3: The Ask + Keyword Anchor */}
        <div
          className={cn(
            'neu-inset rounded-3xl p-6 flex flex-col justify-between gap-4 border transition-opacity',
            activeProgress.positiveReplyConfirmed
              ? 'border-emerald-300/70 opacity-100'
              : 'border-slate-200/70 opacity-85'
          )}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#EA580C]">
                  02 & 03. The Ask + Keyword Anchor
                </div>
                <h4 className="text-base font-extrabold text-[#111827]">
                  1-Click Google Review Link + Prompt Cheat Sheet
                </h4>
              </div>
              {activeProgress.step2SentAt ? (
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 whitespace-nowrap shrink-0">
                  <CheckCircle2 size={14} />
                  <span>Ask Sent</span>
                </span>
              ) : !activeProgress.positiveReplyConfirmed ? (
                <span className="text-xs font-bold text-[#475569] flex items-center gap-1 whitespace-nowrap shrink-0">
                  <Lock size={13} />
                  <span>Waiting Reply</span>
                </span>
              ) : null}
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Send only after they reply positively. Includes the 1-click Google review link and the fill-in-the-blank prompt to extract target keywords.
            </p>

            <div className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 text-xs text-[#111827] leading-relaxed whitespace-pre-wrap font-medium max-h-56 overflow-y-auto">
              {askText}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {!activeProgress.positiveReplyConfirmed ? (
              <button
                type="button"
                onClick={() => void updateProgress({ positiveReplyConfirmed: true })}
                className="neu-btn px-4 py-2.5 rounded-xl text-xs font-bold text-[#111827] hover:text-emerald-700 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Unlock size={13} />
                <span>Confirm Positive Reply to Unlock Step 2</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void handleCopy(askText, 'step2')}
                  className="neu-btn px-4 py-2.5 rounded-xl text-xs font-bold text-[#111827] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'step2' ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copiedKey === 'step2' ? 'Copied' : 'Copy Step 2'}</span>
                </button>

                {step2Href ? (
                  <a
                    href={step2Href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void updateProgress({ step2SentAt: new Date().toISOString() })}
                    className="bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send size={13} />
                    <span>Send Step 2 on WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-500 cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <MessageSquare size={13} />
                    <span>Add Phone Number to Send</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface WhatsAppReviewLoopModalProps {
  target: ReviewLoopTarget | null;
  onClose: () => void;
  reviewUrl?: string;
  progressMap?: Record<string, ReviewLoopProgressEntry>;
  onSaveReviewUrl?: (nextUrl: string) => Promise<void> | void;
  onUpdateProgress?: (recordId: string, entry: ReviewLoopProgressEntry) => Promise<void> | void;
  onResetProgress?: (recordId: string) => Promise<void> | void;
}

export function WhatsAppReviewLoopModal({
  target,
  onClose,
  reviewUrl,
  progressMap,
  onSaveReviewUrl,
  onUpdateProgress,
  onResetProgress,
}: WhatsAppReviewLoopModalProps) {
  if (!target) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div
        className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-4xl neu-surface-lg rounded-[2rem] p-6 md:p-8 max-h-[92vh] overflow-y-auto my-auto">
        <WhatsAppReviewLoopWorkspace
          target={target}
          onClose={onClose}
          isModal
          reviewUrl={reviewUrl}
          progressMap={progressMap}
          onSaveReviewUrl={onSaveReviewUrl}
          onUpdateProgress={onUpdateProgress}
          onResetProgress={onResetProgress}
        />
      </div>
    </div>
  );
}
