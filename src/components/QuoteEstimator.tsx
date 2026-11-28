import React, { useState } from 'react';
import { Sparkles, Calculator, RotateCcw, MessageSquare, ChevronRight, ChevronLeft, Landmark, Briefcase, Compass, Moon } from 'lucide-react';

const TRIP_TYPES = [
  { id: 'Umrah', label: 'Umrah', icon: Moon },
  { id: 'Haj', label: 'Haj', icon: Landmark },
  { id: 'Corporate Expo', label: 'Expo', icon: Briefcase },
  { id: 'Northern Adventure', label: 'Northern', icon: Compass },
];

const GROUP_SIZES = [
  { id: 'Solo', label: 'Solo (1)' },
  { id: 'Couple', label: 'Couple (2)' },
  { id: 'Family (4-6)', label: 'Family (4-6)' },
  { id: 'Group (7+)', label: 'Group (7+)' },
];

const BUDGETS = [
  { id: '3-Star', label: '3-Star Standard' },
  { id: '4-Star', label: '4-Star Deluxe' },
  { id: '5-Star/VIP', label: '5-Star / VIP' },
];

const DURATIONS = [
  { id: '7 Days', label: '7 Days' },
  { id: '10 Days', label: '10 Days' },
  { id: '14 Days', label: '14 Days' },
];

export default function QuoteEstimator({ compact = true }: { compact?: boolean }) {
  const [step, setStep] = useState(1);
  const [selections, setSelections] = useState({
    type: 'Umrah',
    size: 'Couple',
    budget: '4-Star',
    duration: '10 Days'
  });

  const handleSelect = (key: keyof typeof selections, value: string) => {
    setSelections(prev => ({ ...prev, [key]: value }));
    if (step < 4) {
      setTimeout(() => setStep(prev => prev + 1), 180);
    } else {
      setTimeout(() => setStep(5), 180);
    }
  };

  const calculateEstimate = () => {
    let base = 150000;
    if (selections.type === 'Haj') base = 1200000;
    if (selections.type === 'Corporate Expo') base = 250000;
    if (selections.type === 'Northern Adventure') base = 85000;

    if (selections.budget === '4-Star') base *= 1.4;
    if (selections.budget === '5-Star/VIP') base *= 2.2;

    let multiplier = 1;
    if (selections.size === 'Couple') multiplier = 1.9;
    if (selections.size === 'Family (4-6)') multiplier = 4.2;
    if (selections.size === 'Group (7+)') multiplier = 6.5;

    const min = Math.floor((base * multiplier) * 0.9);
    const max = Math.floor((base * multiplier) * 1.18);

    return {
      min: min.toLocaleString(),
      max: max.toLocaleString(),
      rawMin: min,
      rawMax: max
    };
  };

  const getWhatsAppLink = () => {
    const text = `Hello Agility Travels! I estimated a quote on your website for a ${selections.duration} ${selections.budget} ${selections.type} package for ${selections.size}.\nEstimated Range: PKR ${calculateEstimate().min} - ${calculateEstimate().max}.\nPlease share exact availability and customized details.`;
    return `https://wa.me/923154256263?text=${encodeURIComponent(text)}`;
  };

  const estimate = calculateEstimate();

  return (
    <div className={`w-full ${compact ? 'max-w-lg' : 'max-w-2xl'} mx-auto neu-dark-panel rounded-[28px] p-5 md:p-6 text-white relative overflow-hidden`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(249,115,22,0.35)] shrink-0">
            <Calculator size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-white tracking-tight leading-none">
                Instant Quote Estimator
              </h3>
              <span className="px-2 py-0.5 bg-orange-500/20 border border-orange-400/30 text-orange-300 text-[9px] font-extrabold uppercase tracking-widest rounded-full">
                Fast
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium mt-1">
              Customize package & get price in 10s
            </p>
          </div>
        </div>

        {/* Step dots */}
        {step <= 4 && (
          <div className="flex items-center gap-1.5 neu-dark-inset px-2.5 py-1.5 rounded-full">
            {[1, 2, 3, 4].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setStep(s)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  s === step ? 'w-4 bg-[#F97316]' : s < step ? 'w-1.5 bg-orange-300/70' : 'w-1.5 bg-slate-600'
                }`}
                aria-label={`Go to step ${s}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main Content Body */}
      <div>
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-300 bg-orange-500/15 px-3 py-1 rounded-full border border-orange-400/20">
                Step 1 / 4: Trip Type
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {TRIP_TYPES.map(t => {
                const IconComponent = t.icon;
                const active = selections.type === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelect('type', t.id)}
                    className={`p-3.5 rounded-2xl text-left transition-all duration-200 flex items-center justify-between group/btn cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-[0_8px_18px_rgba(249,115,22,0.35)] border border-white/20'
                        : 'neu-dark-card hover:bg-[#232F47] text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent size={16} className={active ? 'text-white' : 'text-orange-400'} />
                      <span className="text-xs font-bold">{t.label}</span>
                    </div>
                    <ChevronRight size={14} className={active ? 'text-white' : 'text-slate-400 group-hover/btn:translate-x-0.5 transition-transform'} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-300 bg-orange-500/15 px-3 py-1 rounded-full border border-orange-400/20">
                Step 2 / 4: Group Size
              </span>
              <button type="button" onClick={() => setStep(1)} className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 font-bold cursor-pointer">
                <ChevronLeft size={13} /> Back
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {GROUP_SIZES.map(g => {
                const active = selections.size === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelect('size', g.id)}
                    className={`p-3.5 rounded-2xl text-left transition-all duration-200 flex items-center justify-between group/btn cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-[0_8px_18px_rgba(249,115,22,0.35)] border border-white/20'
                        : 'neu-dark-card hover:bg-[#232F47] text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-bold">{g.label}</span>
                    <ChevronRight size={14} className={active ? 'text-white' : 'text-slate-400'} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-300 bg-orange-500/15 px-3 py-1 rounded-full border border-orange-400/20">
                Step 3 / 4: Accommodation
              </span>
              <button type="button" onClick={() => setStep(2)} className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 font-bold cursor-pointer">
                <ChevronLeft size={13} /> Back
              </button>
            </div>
            <div className="space-y-2.5">
              {BUDGETS.map(b => {
                const active = selections.budget === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelect('budget', b.id)}
                    className={`w-full p-3.5 rounded-2xl text-left transition-all duration-200 flex items-center justify-between group/btn cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-[0_8px_18px_rgba(249,115,22,0.35)] border border-white/20'
                        : 'neu-dark-card hover:bg-[#232F47] text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-bold">{b.label}</span>
                    <ChevronRight size={14} className={active ? 'text-white' : 'text-slate-400'} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-300 bg-orange-500/15 px-3 py-1 rounded-full border border-orange-400/20">
                Step 4 / 4: Duration
              </span>
              <button type="button" onClick={() => setStep(3)} className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 font-bold cursor-pointer">
                <ChevronLeft size={13} /> Back
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 mb-3.5">
              {DURATIONS.map(d => {
                const active = selections.duration === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleSelect('duration', d.id)}
                    className={`p-3 rounded-2xl text-center transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-[0_8px_18px_rgba(249,115,22,0.35)] border border-white/20'
                        : 'neu-dark-card hover:bg-[#232F47] text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-bold">{d.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#EA580C] text-white text-xs font-extrabold uppercase tracking-wider shadow-[0_8px_20px_rgba(249,115,22,0.4)] hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Calculate Estimate</span>
              <Sparkles size={14} />
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3">
              {[selections.type, selections.size, selections.budget, selections.duration].map((tag) => (
                <span key={tag} className="px-3 py-1 neu-dark-card rounded-full text-[10px] font-bold text-slate-200">
                  {tag}
                </span>
              ))}
            </div>

            <div className="neu-dark-inset border border-orange-500/35 rounded-2xl p-4 mb-4">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">
                Estimated Package Cost Range
              </div>
              <div className="text-2xl md:text-3xl font-black text-white tracking-tight mb-1">
                PKR <span className="text-orange-400">{estimate.min}</span> – {estimate.max}
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Includes accommodation, guidance & core transfers. Indicative rates.
              </p>
            </div>

            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 bg-[#10B981] hover:bg-[#059669] text-white font-extrabold uppercase text-xs tracking-wider rounded-full transition-all shadow-[0_8px_20px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 mb-3 cursor-pointer"
            >
              <MessageSquare size={16} />
              <span>Get Exact Quote on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-[11px] font-bold text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Modify Choices / Start Over</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
