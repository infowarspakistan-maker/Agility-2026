import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  FileText,
  Smartphone,
  Calendar,
  ChevronDown,
  MessageCircle,
  Plane,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import PricingComparisonTable from '@/src/components/PricingComparisonTable';
import VerticalVideoShowcase from '@/src/components/VerticalVideoShowcase';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';

const GOLDEN_VISA_FAQS: FAQSchemaItem[] = [
  {
    question: 'How to apply for a 365-day Umrah visa from Pakistan?',
    answer:
      'You can apply through Agility Travels - Umrah & Dubai Visas Johar Town by submitting your valid passport scan (minimum 6 months validity), 1 white-background passport photo, and CNIC copy online. Eligible applicants receive 365-day multiple-entry clearance in 3–4 working days.',
  },
  {
    question: 'What is the multiple entry Saudi visa price PKR in Lahore?',
    answer:
      'In 2026, the multiple entry Saudi visa price in PKR is from PKR 45,000 including mandatory Saudi medical insurance coverage and Nusuk permit setup.',
  },
  {
    question: 'What are the Umrah visa 90-day max stay rules?',
    answer:
      'Under Umrah visa 90-day max stay rules, holders of the 1-year multiple-entry Saudi visa can enter the Kingdom multiple times over 365 days with a maximum cumulative stay of up to 90 days across the visa year.',
  },
  {
    question: 'What are the Nusuk app requirements for Umrah 2026?',
    answer:
      'Every pilgrim entering Makkah and Madinah must install the official Nusuk app using their visa number and passport details to reserve Umrah time slots and Masjid an-Nabawi Rawdah (Riyadh ul-Jannah) permits ahead of arrival.',
  },
];

export default function UmrahGoldenVisa() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={GOLDEN_VISA_FAQS} id="faq-golden-visa-schema" />
      <VisaProductSchema
        id="product-golden-visa-schema"
        products={[
          {
            id: '1-year-umrah-golden-visa',
            name: '1-Year Multiple-Entry Umrah Golden Visa (365-Day Umrah Visa Pakistan)',
            description:
              '365-day multiple-entry Saudi visa for Pakistani pilgrims allowing Umrah, Ziyarat, and up to 90 days cumulative stay. Includes Nusuk guidance.',
            price: 45000,
            priceCurrency: 'PKR',
            url: '/umrah-golden-visa',
            category: 'Umrah & Saudi Visa Services',
            duration: '365 Days (Max 90 Days Stay)',
          },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Hero Card */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-surface-sm rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#C2410C]">
                <ShieldCheck size={14} />
                <span>365-Day Umrah Visa Pakistan • 2026 Guide</span>
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#111827] tracking-tight leading-[1.1]">
                1-Year Multiple-Entry <span className="text-[#F97316]">Umrah Golden Visa</span> Pakistan
              </h1>
              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                Perform Umrah multiple times throughout the year with complete flight flexibility.
                Compare the <strong>multiple entry Saudi visa price in PKR</strong>,{' '}
                <strong>Umrah visa 90-day max stay rules</strong>, and{' '}
                <strong>Nusuk app requirements for Umrah 2026</strong> before departure from Lahore.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/visa-application?type=saudi-evisa"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <FileText size={14} />
                  <span>Apply 1-Year Visa Online</span>
                  <ArrowRight size={14} />
                </Link>
                <a
                  href={`https://wa.me/923154256263?text=${encodeURIComponent(
                    'Hi, I am interested in the 1-Year Multiple-Entry Umrah Golden Visa (PKR 45,000). Can we check my eligibility?'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <MessageCircle size={15} className="text-emerald-600" />
                  <span>Check Eligibility on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Key Stats Summary */}
            <div className="lg:col-span-5 neu-dark-panel rounded-[2rem] p-6 sm:p-7 text-white space-y-4">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#FB923C]">
                Golden Visa Snapshot (Lahore Desk)
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="neu-dark-card rounded-2xl p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Validity Window</p>
                  <p className="text-lg font-black text-white mt-1">365 Days</p>
                </div>
                <div className="neu-dark-card rounded-2xl p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Stay Limit</p>
                  <p className="text-lg font-black text-white mt-1">Up to 90 Days</p>
                </div>
                <div className="neu-dark-card rounded-2xl p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">2026 Fee (Lahore)</p>
                  <p className="text-lg font-black text-[#FB923C] mt-1">PKR 45,000</p>
                </div>
                <div className="neu-dark-card rounded-2xl p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Processing Time</p>
                  <p className="text-lg font-black text-emerald-400 mt-1">3–4 Days</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Includes official e-Visa submission, mandatory Saudi health insurance, and Nusuk Umrah &amp; Rawdah slot setup support.
              </p>
            </div>
          </div>
        </section>

        {/* Core Rules Breakdown */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Calendar,
              title: '90-Day Cumulative Stay Rule',
              desc: 'Enter Saudi Arabia as many times as you like within 365 days as long as your total cumulative stay does not exceed 90 days across the visa year.',
            },
            {
              icon: Smartphone,
              title: 'Mandatory Nusuk App Setup',
              desc: 'We configure your Nusuk account once your e-visa issues so your Umrah and Rawdah (Riyadh ul-Jannah) permits are reserved prior to boarding.',
            },
            {
              icon: Plane,
              title: 'Complete Airline Freedom',
              desc: 'Fly via Saudia, PIA, Flynas, AirSial, Emirates, or Qatar Airways into Jeddah, Madinah, Riyadh, or Dammam without rigid group departure locks.',
            },
          ].map((rule) => (
            <article key={rule.title} className="neu-surface rounded-[28px] p-6 sm:p-7 space-y-3">
              <div className="w-11 h-11 rounded-2xl neu-inset-sm flex items-center justify-center text-[#1E293B]">
                <rule.icon size={20} />
              </div>
              <h2 className="text-lg font-extrabold text-[#111827]">{rule.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                {rule.desc}
              </p>
            </article>
          ))}
        </section>

        {/* Structured Pricing Table for AI Concierge */}
        <PricingComparisonTable
          variant="visa"
          title="1-Year Golden Visa & Saudi / UAE Visa Rates (PKR)"
          subtitle="Clear visa comparison including 365-day multiple-entry Saudi e-visa, single-entry Umrah visa, and fast-track UAE options."
        />

        {/* 9:16 Quick Visual Guide */}
        <VerticalVideoShowcase
          title="1-Year Multiple-Entry Umrah Visa Walkthrough"
          subtitle="9:16 Visual Guide: Documents, 90-Day Rules & Nusuk Permit"
          priceLabel="From PKR 45,000"
          duration="365 Days Multiple Entry"
          highlights={[
            'Valid passport copy (6+ months) + 1 white-background photograph',
            'Multiple entries over 1 full year (up to 90 days stay total)',
            'Permits Umrah + tourism + Ziyarat across Makkah, Madinah & Jeddah',
          ]}
        />

        {/* Required Checklist */}
        <section className="neu-surface rounded-[2rem] p-6 sm:p-9">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-black text-[#111827]">
                Required Documents for 365-Day Umrah Visa Filing
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Prepare these documents and upload directly to our online visa desk.
              </p>
            </div>
            <Link
              to="/visa-application?type=saudi-evisa"
              className="neu-orange-btn px-6 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider whitespace-nowrap self-start md:self-auto"
            >
              Upload Documents Now
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Original Passport Scan', note: 'Front & second page (6+ months validity)' },
              { label: '1 White-BG Photograph', note: 'Recent passport-size photo, pure white backdrop' },
              { label: 'CNIC Front & Back', note: 'Clear color scan matching passport details' },
              { label: 'Eligibility Proof (If Tourist)', note: 'Active UK/US/Schengen/GCC visa or profile check' },
            ].map((item) => (
              <div key={item.label} className="neu-inset-sm rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#111827]">
                  <CheckCircle2 size={14} className="text-[#1E293B] shrink-0" />
                  <span>{item.label}</span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="neu-surface rounded-[2rem] p-6 sm:p-9">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl neu-inset-sm flex items-center justify-center text-[#EA580C]">
              <Clock size={18} />
            </div>
            <h2 className="text-2xl font-black text-[#111827]">
              1-Year Umrah Golden Visa &amp; Nusuk FAQs
            </h2>
          </div>
          <div className="divide-y divide-slate-300/60">
            {GOLDEN_VISA_FAQS.map((item, idx) => {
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
