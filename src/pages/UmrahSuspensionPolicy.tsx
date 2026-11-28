import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  MessageCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import PricingComparisonTable from '@/src/components/PricingComparisonTable';

const POLICY_TIMELINE = [
  {
    phase: 'Phase 1 • Mid-Shawwal Cutoff',
    window: 'Last Umrah Visa Issuance Window',
    detail:
      'Umrah visa issuance pauses roughly 4–6 weeks before Hajj operations begin so Saudi authorities can clear hotel capacity across Makkah and Madinah.',
  },
  {
    phase: 'Phase 2 • Dhu al-Qi’dah Departure Deadline',
    window: 'Mandatory Umrah Pilgrim Exit Cutoff',
    detail:
      'All seasonal Umrah visa holders must depart Makkah before the official Ministry deadline prior to Dhu al-Hijjah entry checkpoints.',
  },
  {
    phase: 'Phase 3 • Dhu al-Hijjah 1–13',
    window: 'Hajj-Only Restriction Window',
    detail:
      'Makkah entry is strictly restricted to official Nusuk Hajj permit holders. Visit and Tourist visas cannot enter Makkah for Umrah during these days.',
  },
  {
    phase: 'Phase 4 • Post-Hajj Reopening (Mid-Dhu al-Hijjah / Muharram)',
    window: '2026 New Umrah Season Opens',
    detail:
      'Umrah permits reopen cleanly on Nusuk immediately after Hajj rituals conclude. Pre-book post-Hajj Umrah packages now for first-flight savings.',
  },
];

const SUSPENSION_FAQS: FAQSchemaItem[] = [
  {
    question: 'When are Umrah visas suspended for Hajj Season Dhu al-Hijjah 2026?',
    answer:
      'Saudi authorities pause standard Umrah visa entry in late Shawwal / Dhu al-Qi’dah ahead of the 2026 Hajj season (Dhu al-Hijjah). Pilgrims on seasonal Umrah visas must exit before the cutoff date, and new Umrah bookings reopen right after Hajj concludes.',
  },
  {
    question: 'Can 1-year tourist visa holders perform Umrah during Dhu al-Hijjah?',
    answer:
      'No. During the restricted Hajj operational window (Dhu al-Qi’dah through mid-Dhu al-Hijjah), Saudi regulations prohibit performing Hajj or entering Makkah on tourist or visit visas without an official Hajj permit.',
  },
  {
    question: 'Should I book my post-Hajj 2026 Umrah package before the reopening?',
    answer:
      'Yes. Airline seats and courtyard hotels fill rapidly as soon as Muharram 1448H Umrah visas reopen. Pre-registering with Agility Travels secures current PKR rates and priority visa queue filing.',
  },
];

export default function UmrahSuspensionPolicy() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={SUSPENSION_FAQS} id="faq-suspension-schema" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Policy Advisory Hero */}
        <section className="neu-dark-panel rounded-[2.2rem] p-6 sm:p-10 md:p-12 text-white">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-dark-card rounded-full text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
              <AlertTriangle size={14} />
              <span>Official Travel Policy Update • 2026</span>
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.1]">
              Hajj Season <span className="text-[#F97316]">Dhu al-Hijjah Umrah Suspensions</span> 2026 Guide
            </h1>
            <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
              Avoid airport turn-backs and visa rejections. Review the exact 2026 seasonal Umrah cutoff rules,
              Nusuk permit closures during Dhu al-Hijjah, and how to lock in post-Hajj Umrah packages or
              1-Year Multiple-Entry visas seamlessly from Lahore.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/visa-application?type=umrah"
                className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Pre-Queue Next Umrah Slot</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/umrah-golden-visa"
                className="px-6 py-3.5 rounded-full neu-dark-card hover:bg-white/10 text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <ShieldCheck size={15} className="text-slate-300" />
                <span>Explore 1-Year Golden Visa</span>
              </Link>
              <Link
                to="/nusuk-umrah-2026"
                className="px-6 py-3.5 rounded-full neu-dark-card hover:bg-white/10 text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <Calendar size={15} className="text-slate-300" />
                <span>Nusuk App Requirements 2026</span>
              </Link>
              <a
                href={`https://wa.me/923154256263?text=${encodeURIComponent(
                  'Hi, I read your 2026 Dhu al-Hijjah Umrah suspension update and want to confirm exact cutoff & reopening travel dates.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <MessageCircle size={15} />
                <span>Verify Travel Dates on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>

        {/* Semantic Seasonal Calendar Table */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl neu-inset-sm flex items-center justify-center text-[#EA580C]">
              <Calendar size={18} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#111827]">
                2026 Hajj Season Umrah Cutoff &amp; Reopening Phases
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Key regulatory milestones every Pakistani traveler should verify before purchasing flights.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {POLICY_TIMELINE.map((step) => (
              <article key={step.phase} className="neu-inset-sm rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                    {step.phase}
                  </span>
                  <Clock size={14} className="text-slate-500 shrink-0" />
                </div>
                <h3 className="text-base font-black text-[#111827]">{step.window}</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 neu-surface-sm rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 font-medium">
              <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
              <span>
                Planning Hajj 2026 or post-Hajj Muharram Umrah? Our Lahore desk provides daily Ministry updates before ticket issuance.
              </span>
            </div>
            <Link
              to="/packages/haj"
              className="neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-[#111827] whitespace-nowrap"
            >
              View Haj 2026 Packages
            </Link>
          </div>
        </section>

        {/* Funnel directly to Pricing Table */}
        <PricingComparisonTable
          variant="umrah"
          title="Pre-Book Post-Hajj 2026 Umrah Packages (PKR)"
          subtitle="Lock in your post-suspension departure seats and Courtyard hotels at 2026 early-bird rates."
        />

        {/* Policy FAQs */}
        <section className="neu-surface rounded-[2rem] p-6 sm:p-9">
          <h2 className="text-2xl font-black text-[#111827] mb-5">
            2026 Umrah Suspension Rules FAQs
          </h2>
          <div className="divide-y divide-slate-300/60">
            {SUSPENSION_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-extrabold text-sm sm:text-base text-[#111827]">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={cn(
                        'text-slate-600 transition-transform shrink-0',
                        isOpen && 'rotate-180 text-[#EA580C]'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 neu-inset-sm p-4 rounded-2xl text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
