import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  ShieldCheck,
  QrCode,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  MessageCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import PricingComparisonTable from '@/src/components/PricingComparisonTable';
import VerticalVideoShowcase from '@/src/components/VerticalVideoShowcase';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';

const NUSUK_STEPS = [
  {
    step: 'Step 01 • Visa & Border Entry Sync',
    title: 'Register Using Issued Visa & Passport Number',
    desc: 'Download the official Nusuk app on iOS or Android before departing Lahore. Enter your passport number, nationality (Pakistan), date of birth, and the Saudi e-visa number issued by Agility Travels.',
  },
  {
    step: 'Step 02 • OTP & Email Verification',
    title: 'Activate Account With Reachable Email & Number',
    desc: 'Use an email inbox you can access smoothly while roaming in Makkah and Madinah. Your Nusuk account generates a live QR code inspected at Haram and Rawdah checkpoints.',
  },
  {
    step: 'Step 03 • Umrah Slot Reservation',
    title: 'Select Your Makkah Umrah Date & Time Window',
    desc: 'Reserve your preferred Umrah entry interval ahead of landing at Jeddah or Madinah airport to avoid last-minute crowd capacity caps during peak evenings.',
  },
  {
    step: 'Step 04 • Riyadh ul-Jannah (Rawdah) Permit',
    title: 'Book Madinah Rawdah Permit Early',
    desc: 'Rawdah permits refresh periodically in the Nusuk portal (separate male and female windows). Our Lahore desk guides you on peak slot release times prior to your Madinah arrival.',
  },
];

const NUSUK_FAQS: FAQSchemaItem[] = [
  {
    question: 'What are the Nusuk app requirements for Umrah 2026?',
    answer:
      'Every pilgrim entering Saudi Arabia in 2026 requires an active Nusuk app account linked to their passport and valid Umrah or 1-year Tourist visa number. The app is mandatory to reserve Rawdah (Riyadh ul-Jannah) prayer slots in Madinah and verify Umrah permits.',
  },
  {
    question: 'Can I install and register the Nusuk app from Pakistan before departure?',
    answer:
      'Yes. Once Agility Travels issues your Umrah e-Visa or 1-Year Multiple-Entry visa, you can register your Nusuk account in Pakistan immediately and carry printed plus offline screenshots of your active QR permits.',
  },
  {
    question: 'What happens to Nusuk Umrah permits during Hajj season Dhu al-Hijjah?',
    answer:
      'During the Hajj season Dhu al-Hijjah Umrah suspension window, Nusuk disables Umrah and non-Hajj Makkah entry permits until Hajj operations conclude in mid-Dhu al-Hijjah.',
  },
];

export default function NusukGuide2026() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={NUSUK_FAQS} id="faq-nusuk-2026-schema" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Hero */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-surface-sm rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#1E293B]">
              <Smartphone size={14} className="text-[#475569]" />
              <span>2026 Pilgrim Permit Protocol • Nusuk Guide</span>
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#111827] tracking-tight leading-[1.1]">
              Nusuk App Requirements for <span className="text-[#F97316]">Umrah 2026</span> &amp; Rawdah Permits
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Complete 2026 checklist for Pakistani pilgrims on linking your Umrah visa or 365-day Saudi e-visa in the{' '}
              <strong>Nusuk app</strong>, securing <strong>Riyadh ul-Jannah (Rawdah) permits</strong>, and avoiding{' '}
              <strong>Hajj season Dhu al-Hijjah Umrah suspensions</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/visa-application?type=umrah"
                className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
              >
                <ShieldCheck size={14} />
                <span>Apply Umrah Visa Online</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/umrah-suspension-2026"
                className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Calendar size={14} className="text-[#475569]" />
                <span>2026 Dhu al-Hijjah Suspensions</span>
              </Link>
              <a
                href={`https://wa.me/923154256263?text=${encodeURIComponent(
                  'Hi, I need help with Nusuk app requirements for Umrah 2026 and Rawdah permit registration.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle size={15} className="text-[#1E293B]" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>
        </section>

        {/* 4-Step Nusuk Setup Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {NUSUK_STEPS.map((item) => (
            <article key={item.step} className="neu-surface rounded-[28px] p-6 sm:p-7 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                  {item.step}
                </span>
                <QrCode size={16} className="text-[#475569] shrink-0" />
              </div>
              <h2 className="text-lg font-extrabold text-[#111827]">{item.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                {item.desc}
              </p>
            </article>
          ))}
        </section>

        {/* Common Rejections & Quick Fix Banner */}
        <section className="neu-dark-panel rounded-[2rem] p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-slate-300">
              <AlertCircle size={15} />
              <span>Important Nusuk Compliance Note</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              Booking With Agility Travels Includes Complimentary Nusuk Registration
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
              Visit our Johar Town Lahore office or coordinate on WhatsApp after visa issuance—we help link your passport, activate Umrah permits, and schedule Rawdah slots before you board.
            </p>
          </div>
          <Link
            to="/umrah-golden-visa"
            className="neu-orange-btn px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            Explore 1-Year Golden Visa
          </Link>
        </section>

        <VerticalVideoShowcase
          title="Nusuk App Setup & 2026 Umrah Requirements"
          subtitle="9:16 Visual Guide: QR Permits, Rawdah Booking & Entry Rules"
          priceLabel="Included With Visa"
          duration="2026 Protocol"
          highlights={[
            'Step-by-step passport & visa linking on Nusuk from Pakistan',
            'Rawdah (Riyadh ul-Jannah) male & female slot schedule guidance',
            'Seamless compliance check before Jeddah/Madinah departure',
          ]}
        />

        <PricingComparisonTable variant="umrah" />

        {/* FAQ Section */}
        <section className="neu-surface rounded-[2rem] p-6 sm:p-9">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl neu-inset-sm flex items-center justify-center text-[#1E293B]">
              <Clock size={18} />
            </div>
            <h2 className="text-2xl font-black text-[#111827]">
              Nusuk App Requirements 2026 FAQs
            </h2>
          </div>
          <div className="divide-y divide-slate-300/60">
            {NUSUK_FAQS.map((item, idx) => {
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
