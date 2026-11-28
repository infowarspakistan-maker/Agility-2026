import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plane,
  Building2,
  Bus,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronDown,
  MessageCircle,
  FileText,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import VerticalVideoShowcase from '@/src/components/VerticalVideoShowcase';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';

interface WithoutTicketTier {
  name: string;
  badge: string;
  duration: string;
  makkahHotel: string;
  madinahHotel: string;
  transport: string;
  pricePkr: number;
  note: string;
}

const LAND_ONLY_TIERS: WithoutTicketTier[] = [
  {
    name: 'Umrah Visa Only (2026)',
    badge: 'Visa Only',
    duration: '90-Day Validity',
    makkahHotel: 'Pre-booked BRN Ready',
    madinahHotel: 'Optional Hotel Add-on',
    transport: 'Airport Meet & Assist Available',
    pricePkr: 56000,
    note: 'E-Visa + Mandatory KSA Health Insurance',
  },
  {
    name: '7-Day Economy Without Ticket',
    badge: 'Land-Only',
    duration: '7 Nights / 8 Days',
    makkahHotel: 'Shuttle / 750m Economy Hotel',
    madinahHotel: 'Markazia 3-Star Hotel (400m)',
    transport: 'Jeddah–Makkah–Madinah AC Bus',
    pricePkr: 98000,
    note: 'Quad Sharing (Flights Excluded)',
  },
  {
    name: '14-Day Executive Without Ticket',
    badge: 'Best Value',
    duration: '14 Nights / 15 Days',
    makkahHotel: '3-Star Walking Distance (400m Haram)',
    madinahHotel: 'Markazia 4-Star Walking (200m)',
    transport: 'Shared GMC + Guided Ziyarat',
    pricePkr: 118000,
    note: 'Quad Sharing (Flights Excluded)',
  },
  {
    name: '15-Day 5-Star Without Ticket',
    badge: 'Haram Courtyard',
    duration: '15 Nights / 16 Days',
    makkahHotel: '5-Star Swissotel / Clock Tower',
    madinahHotel: '5-Star Anwar Al Madinah / Oberoi',
    transport: 'Private GMC Yukon & Haramain Train Option',
    pricePkr: 285000,
    note: 'Double / Twin (Flights Excluded)',
  },
];

const WITHOUT_TICKET_FAQS: FAQSchemaItem[] = [
  {
    question: 'What is the Umrah visa only price in 2026 from Lahore?',
    answer:
      'In 2026, the Umrah Visa Only price from Lahore starts at PKR 56,000, which covers electronic Umrah visa processing and mandatory Saudi Arabian medical insurance.',
  },
  {
    question: 'Can I book an Umrah package from Lahore without a flight ticket?',
    answer:
      'Yes. Agility Travels specializes in land-only Umrah packages without flight tickets. You purchase your own air ticket using airline miles or preferred carrier deals, while we supply your Umrah visa, Makkah & Madinah hotel vouchers, and inter-city Saudi transport.',
  },
  {
    question: 'Is hotel BRN and Saudi ground transport required for Umrah visa only?',
    answer:
      'Yes. Under 2026 Saudi Ministry of Hajj and Umrah regulations, every Umrah visa requires an approved hotel booking reference (BRN) and verified ground transport protocol. Agility Travels coordinates valid BRN documentation seamlessly with your submission.',
  },
];

export default function UmrahWithoutTicket() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={WITHOUT_TICKET_FAQS} id="faq-without-ticket-schema" />
      <VisaProductSchema
        id="product-without-ticket-schema"
        products={[
          {
            id: 'umrah-visa-only-2026',
            name: 'Umrah Visa Only 2026 (Lahore)',
            description: '2026 Umrah e-Visa with mandatory Saudi health insurance and hotel BRN coordination.',
            price: 56000,
            priceCurrency: 'PKR',
            url: '/umrah-without-ticket',
            category: 'Umrah Visa Only',
            duration: '90-Day Validity',
          },
          {
            id: 'umrah-without-ticket-14-day',
            name: '14-Day Executive Umrah Package Without Ticket',
            description: 'Land-only Umrah package from Lahore without flight ticket including visa, 3/4-star hotels, and KSA transfers.',
            price: 118000,
            priceCurrency: 'PKR',
            url: '/umrah-without-ticket',
            category: 'Land-Only Umrah Package',
            duration: '14 Nights / 15 Days',
          },
        ]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Hero */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-surface-sm rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#C2410C]">
              <Plane size={14} />
              <span>Land-Only &amp; Visa-Only 2026 • Lahore</span>
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#111827] tracking-tight leading-[1.1]">
              Umrah Package From Lahore <span className="text-[#F97316]">Without Ticket</span> &amp; Visa-Only Rates
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Already have airline miles, staff tickets, or a preferred international fare? Book transparent{' '}
              <strong>Umrah packages without air ticket</strong> or check our{' '}
              <strong>Umrah visa only price 2026</strong> with full BRN, Makkah/Madinah hotels, and Saudi transfers included.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/visa-application?type=umrah"
                className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
              >
                <FileText size={14} />
                <span>Apply Umrah Visa Only</span>
                <ArrowRight size={14} />
              </Link>
              <a
                href={`https://wa.me/923154256263?text=${encodeURIComponent(
                  'Hi, I am looking for an Umrah package from Lahore without ticket / Umrah visa only price 2026. Can we discuss?'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle size={15} className="text-emerald-600" />
                <span>WhatsApp Land-Only Quote</span>
              </a>
            </div>
          </div>
        </section>

        {/* Semantic HTML Table for AI Concierge */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              2026 Umrah Visa Only &amp; Without-Ticket Package Pricing (PKR)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              Every land-only tier includes Saudi Ministry-compliant BRN coordination so your airport entry is seamless.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl neu-inset-sm p-2 sm:p-3">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <caption className="sr-only">
                2026 Umrah Package Without Ticket and Umrah Visa Only Pricing in PKR from Lahore
              </caption>
              <thead>
                <tr className="border-b border-slate-300/70 text-[10px] font-extrabold uppercase tracking-widest text-slate-600">
                  <th scope="col" className="py-3.5 px-4">Tier</th>
                  <th scope="col" className="py-3.5 px-4">Duration</th>
                  <th scope="col" className="py-3.5 px-4">Makkah Hotel</th>
                  <th scope="col" className="py-3.5 px-4">Madinah Hotel</th>
                  <th scope="col" className="py-3.5 px-4">KSA Transport</th>
                  <th scope="col" className="py-3.5 px-4">Price (PKR)</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Book</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300/50 text-xs">
                {LAND_ONLY_TIERS.map((tier) => (
                  <tr key={tier.name} className="hover:bg-white/45 transition-colors">
                    <th scope="row" className="py-4 px-4 font-extrabold text-[#111827] align-top">
                      <div>{tier.name}</div>
                      <span className="inline-flex mt-1 items-center gap-1 px-2.5 py-0.5 rounded-full neu-surface-sm text-[10px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                        <ShieldCheck size={10} />
                        <span>{tier.badge}</span>
                      </span>
                    </th>
                    <td className="py-4 px-4 font-bold text-slate-700 align-top whitespace-nowrap">
                      {tier.duration}
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium align-top">
                      <span className="inline-flex items-start gap-1.5">
                        <Building2 size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                        <span>{tier.makkahHotel}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium align-top">
                      <span className="inline-flex items-start gap-1.5">
                        <Building2 size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                        <span>{tier.madinahHotel}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium align-top">
                      <span className="inline-flex items-start gap-1.5">
                        <Bus size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                        <span>{tier.transport}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <div className="text-base font-black text-[#111827]">
                        PKR {tier.pricePkr.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">{tier.note}</div>
                    </td>
                    <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                      <a
                        href={`https://wa.me/923154256263?text=${encodeURIComponent(
                          `Hi, I am interested in the ${tier.name} (PKR ${tier.pricePkr.toLocaleString()}). Can we discuss?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="neu-orange-btn text-white text-[10px] font-extrabold uppercase tracking-wider px-4 py-2 rounded-full inline-flex items-center gap-1"
                      >
                        <span>Reserve</span>
                        <ArrowRight size={11} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Included vs Excluded Clarity */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="neu-surface rounded-[28px] p-7 space-y-4">
            <h2 className="text-xl font-black text-[#111827]">What Is Included (Land-Only)</h2>
            <ul className="space-y-2.5">
              {[
                'Electronic Umrah Visa & Saudi Medical Insurance',
                'Ministry-approved Makkah & Madinah Hotel Vouchers (BRN)',
                'Jeddah / Madinah Airport Arrival & Inter-City Transfers',
                'Makkah & Madinah Historical Ziyarat Tour (Group / Private)',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm font-bold text-[#111827]">
                  <CheckCircle2 size={16} className="text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="neu-surface rounded-[28px] p-7 space-y-4">
            <h2 className="text-xl font-black text-[#111827]">What You Arrange Yourself</h2>
            <ul className="space-y-2.5">
              {[
                'International Return Air Ticket (Lahore / Islamabad / Karachi to Jeddah or Madinah)',
                'Optional upgrade to Haramain High-Speed Rail tickets if preferred',
                'Personal meals unless Half-Board / Full-Board 5-star plan is selected',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-700">
                  <XCircle size={16} className="text-slate-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <VerticalVideoShowcase
          title="Land-Only Umrah Without Flight Ticket Guide"
          subtitle="9:16 Quick Breakdown: BRN Hotels, Transfers & Visa-Only Filing"
          priceLabel="Visa From PKR 56,000"
          duration="Flexible 7–28 Days"
          highlights={[
            'Sync your own airline itinerary with our KSA transport desk',
            'Instant hotel BRN matching for smooth Jeddah/Madinah immigration',
            'Upgrade anytime between Economy Shuttle and Clock Tower 5-Star',
          ]}
        />

        {/* FAQ Section */}
        <section className="neu-surface rounded-[2rem] p-6 sm:p-9">
          <h2 className="text-2xl font-black text-[#111827] mb-5">
            Without-Ticket &amp; Visa-Only Umrah FAQs
          </h2>
          <div className="divide-y divide-slate-300/60">
            {WITHOUT_TICKET_FAQS.map((item, idx) => {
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
