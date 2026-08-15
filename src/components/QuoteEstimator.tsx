import React, { useState } from 'react';
import { Sparkles, Calculator, CheckCircle, RotateCcw, ArrowRight, MessageSquare, ChevronRight, ChevronLeft, Landmark, Briefcase, Compass, Moon } from 'lucide-react';
import { GlassButton } from '@/src/components/ui/GlassButton';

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
      setTimeout(() => setStep(prev => prev + 1), 200);
    } else {
      setTimeout(() => setStep(5), 200);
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
    <div className="w-full max-w-lg mx-auto bg-slate-950/70 backdrop-blur-xl border border-white/20 rounded-3xl p-5 md:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)] text-white relative overflow-hidden group/card">
      {/* Decorative Ambient Background Glows */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-orange-500/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />

      {/* Glass Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 shadow-inner">
            <Calculator size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-white tracking-tight leading-none">
                Instant Quote Estimator
              </h3>
              <span className="px-2 py-0.5 bg-orange-500/20 border border-orange-500/40 text-orange-300 text-[9px] font-extrabold uppercase tracking-widest rounded-full">
                Live
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium mt-0.5">
              Customize package & get price in 10s
            </p>
          </div>
        </div>

        {/* Step dots */}
        {step <= 4 && (
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 px-2 py-1 rounded-full">
            {[1, 2, 3, 4].map(s => (
              <button
                key={s}
                onClick={() => setStep(s)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step ? 'w-4 bg-orange-500' : s < step ? 'w-1.5 bg-orange-400/60' : 'w-1.5 bg-white/20'
                }`}
                aria-label={`Go to step ${s}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main Glass Content Body */}
      <div className="relative z-10">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-md border border-orange-500/20">
                Step 1 / 4: Trip Type
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {TRIP_TYPES.map(t => {
                const IconComponent = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => handleSelect('type', t.id)}
                    className={`p-3 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between group/btn cursor-pointer ${
                      selections.type === t.id
                        ? 'bg-orange-500/25 border-orange-500 text-white shadow-lg shadow-orange-500/20'
                        : 'bg-white/5 hover:bg-white/15 border-white/10 text-slate-200 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <IconComponent size={16} className={selections.type === t.id ? 'text-orange-400' : 'text-slate-300'} />
                      <span className="text-xs font-bold">{t.label}</span>
                    </div>
                    <ChevronRight size={14} className="text-white/40 group-hover/btn:text-orange-400 group-hover/btn:translate-x-0.5 transition-all" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-md border border-orange-500/20">
                Step 2 / 4: Group Size
              </span>
              <button onClick={() => setStep(1)} className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-bold">
                <ChevronLeft size={12} /> Back
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {GROUP_SIZES.map(g => (
                <button
                  key={g.id}
                  onClick={() => handleSelect('size', g.id)}
                  className={`p-3 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between group/btn cursor-pointer ${
                    selections.size === g.id
                      ? 'bg-orange-500/25 border-orange-500 text-white shadow-lg shadow-orange-500/20'
                      : 'bg-white/5 hover:bg-white/15 border-white/10 text-slate-200 hover:border-white/30'
                  }`}
                >
                  <span className="text-xs font-bold">{g.label}</span>
                  <ChevronRight size={14} className="text-white/40 group-hover/btn:text-orange-400 group-hover/btn:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-md border border-orange-500/20">
                Step 3 / 4: Accommodation
              </span>
              <button onClick={() => setStep(2)} className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-bold">
                <ChevronLeft size={12} /> Back
              </button>
            </div>
            <div className="space-y-2">
              {BUDGETS.map(b => (
                <button
                  key={b.id}
                  onClick={() => handleSelect('budget', b.id)}
                  className={`w-full p-3 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between group/btn cursor-pointer ${
                    selections.budget === b.id
                      ? 'bg-orange-500/25 border-orange-500 text-white shadow-lg shadow-orange-500/20'
                      : 'bg-white/5 hover:bg-white/15 border-white/10 text-slate-200 hover:border-white/30'
                  }`}
                >
                  <span className="text-xs font-bold">{b.label}</span>
                  <ChevronRight size={14} className="text-white/40 group-hover/btn:text-orange-400 group-hover/btn:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-md border border-orange-500/20">
                Step 4 / 4: Duration
              </span>
              <button onClick={() => setStep(3)} className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-bold">
                <ChevronLeft size={12} /> Back
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 mb-3">
              {DURATIONS.map(d => (
                <button
                  key={d.id}
                  onClick={() => handleSelect('duration', d.id)}
                  className={`p-3 rounded-2xl border text-center transition-all duration-200 cursor-pointer ${
                    selections.duration === d.id
                      ? 'bg-orange-500/25 border-orange-500 text-white shadow-lg shadow-orange-500/20'
                      : 'bg-white/5 hover:bg-white/15 border-white/10 text-slate-200 hover:border-white/30'
                  }`}
                >
                  <span className="text-xs font-bold">{d.label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(5)}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Calculate Estimate</span>
              <Sparkles size={14} />
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="animate-in fade-in zoom-in-95 duration-300 text-center">
            {/* Selection Summary Badges */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3">
              <span className="px-2.5 py-0.5 bg-white/10 border border-white/15 rounded-full text-[10px] font-bold text-slate-200">
                {selections.type}
              </span>
              <span className="px-2.5 py-0.5 bg-white/10 border border-white/15 rounded-full text-[10px] font-bold text-slate-200">
                {selections.size}
              </span>
              <span className="px-2.5 py-0.5 bg-white/10 border border-white/15 rounded-full text-[10px] font-bold text-slate-200">
                {selections.budget}
              </span>
              <span className="px-2.5 py-0.5 bg-white/10 border border-white/15 rounded-full text-[10px] font-bold text-slate-200">
                {selections.duration}
              </span>
            </div>

            {/* Price Box */}
            <div className="bg-slate-900/80 border border-orange-500/40 rounded-2xl p-4 mb-4 shadow-inner relative overflow-hidden">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                Estimated Package Cost Range
              </div>
              <div className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-200 to-orange-400 tracking-tight mb-1">
                PKR {estimate.min} – {estimate.max}
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                Includes accommodation, guidance & core transfers. Indicative rates.
              </p>
            </div>

            {/* Direct WhatsApp Call to Action */}
            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="group/wa w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black uppercase text-xs tracking-wider rounded-2xl transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 mb-3 cursor-pointer"
            >
              <MessageSquare size={16} className="fill-white" />
              <span>Get Exact Quote on WhatsApp</span>
            </a>

            <button
              onClick={() => setStep(1)}
              className="text-[11px] font-bold text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer"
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
