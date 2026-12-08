import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plane,
  Building2,
  ShieldCheck,
  Bus,
  Clock,
  Check,
  ArrowRight,
  MessageCircle,
  FileCheck2,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import TierIconBadge, { UmrahTierKey } from '@/src/components/TierIconBadge';

export interface PricingTierRow {
  tier: string;
  iconTier?: UmrahTierKey;
  badge?: string;
  duration: string;
  hotelOrValidity: string;
  flights: string;
  transport: string;
  pricePkr: number;
  priceNote: string;
  ctaPath: string;
  whatsappText: string;
}

const UMRAH_PRICING_TIERS: PricingTierRow[] = [
  {
    tier: '7-Day Budget / Group Umrah',
    iconTier: 'budget',
    badge: 'All-Inclusive',
    duration: '7 Days',
    hotelOrValidity: 'Quad Sharing or 3-Star Hotels',
    flights: 'Return Air Ticket Included',
    transport: 'Umrah Visa + KSA Ground Transport',
    pricePkr: 235000,
    priceNote: 'PKR 235,000 – 265,000 / Person',
    ctaPath: '/umrah-packages-prices',
    whatsappText: 'Hi, I am interested in the 7-Day Budget / Group Umrah Package (PKR 235,000 to PKR 265,000). Can we discuss?',
  },
  {
    tier: '7-Day 5-Star / VIP Umrah',
    iconTier: 'vip',
    badge: 'Near Haram',
    duration: '7 Days',
    hotelOrValidity: '5-Star Closer-to-Haram Hotels',
    flights: 'Upgraded Direct / Preferred Flights',
    transport: 'Umrah Visa + Upgraded VIP Transport',
    pricePkr: 345000,
    priceNote: 'PKR 345,000+ Per Person',
    ctaPath: '/umrah-packages-prices',
    whatsappText: 'Hi, I am interested in the 7-Day 5-Star / VIP Umrah Package (PKR 345,000+). Can we discuss?',
  },
  {
    tier: '21-Day Direct Saudi Airlines',
    iconTier: 'budget',
    badge: 'Popular',
    duration: '21 Days',
    hotelOrValidity: 'Sharing 308k · Quad 318k · Triple 342k · Double 392k',
    flights: 'Direct Saudi Airlines Flights Included',
    transport: 'Umrah Visa + Complete KSA Transport',
    pricePkr: 308000,
    priceNote: 'From PKR 308,000 (Sharing)',
    ctaPath: '/umrah-packages-prices',
    whatsappText: 'Hi, I am interested in the 21-Day Direct Saudi Airlines Umrah Package (PKR 308,000–392,000). Can we discuss?',
  },
  {
    tier: '15-Day Luxury / Double Room',
    iconTier: 'luxury',
    badge: 'VIP Haram View',
    duration: '15 Days',
    hotelOrValidity: '5-Star Double Room (Tier & Airline Dependent)',
    flights: 'Premium Airline Included',
    transport: 'Umrah Visa + Private VIP Transfers',
    pricePkr: 610000,
    priceNote: 'Up to PKR 610,000+ / Person',
    ctaPath: '/umrah-packages-prices',
    whatsappText: 'Hi, I am interested in the 15-Day Luxury Double Room Umrah Package (up to PKR 610,000+). Can we discuss?',
  },
  {
    tier: '7-Day Land & Visa Only',
    iconTier: 'land-only',
    badge: 'Without Airfare',
    duration: '7 / 14 / 21 / 25 Days',
    hotelOrValidity: '7d 85k · 14d 140k · 21d 195k · 25d 230k',
    flights: 'Excluded (Without Airfare)',
    transport: 'Umrah Visa + Hotels + KSA Ground Transport',
    pricePkr: 85000,
    priceNote: 'Starting PKR 85,000 / Person',
    ctaPath: '/umrah-packages-prices',
    whatsappText: 'Hi, I am interested in the Land & Visa Only Umrah Packages without airfare (7d PKR 85,000 / 14d 140,000 / 21d 195,000 / 25d 230,000).',
  },
];

const VISA_PRICING_TIERS: PricingTierRow[] = [
  {
    tier: 'Umrah Visa Only (2026)',
    badge: '3–4 Days',
    duration: '90-Day Validity',
    hotelOrValidity: 'Mandatory Umrah E-Visa + Health Insurance',
    flights: 'Flights Optional / Not Mandatory',
    transport: 'Pre-arranged Ground Protocol Ready',
    pricePkr: 56000,
    priceNote: 'Visa & Insurance Included',
    ctaPath: '/umrah-without-ticket',
    whatsappText: 'Hi, I want to inquire about Umrah Visa Only Price 2026 (PKR 56,000). Can we discuss?',
  },
  {
    tier: '1-Year Multiple-Entry Golden Visa',
    badge: '365 Days',
    duration: '365 Days (Up to 90 Days/Stay)',
    hotelOrValidity: 'Multiple Entries • Umrah + Tourism Valid',
    flights: 'Flexible Multi-Trip Return Dates',
    transport: 'Nusuk Permit & Rawdah Booking Guidance',
    pricePkr: 45000,
    priceNote: 'Fast-Track E-Visa Filing',
    ctaPath: '/umrah-golden-visa',
    whatsappText: 'Hi, I am interested in the 1-Year Multiple-Entry Umrah Golden Visa (PKR 45,000). Can we discuss?',
  },
  {
    tier: 'Dubai Visit Visa (UAE) 30 Days',
    badge: '24–48 Hours',
    duration: '30 Days Single Entry',
    hotelOrValidity: 'UAE Immigration E-Visa + Travel Insurance',
    flights: 'No Confirmed Ticket Required to File',
    transport: 'Express Online Submission from Lahore',
    pricePkr: 29500,
    priceNote: 'Transparent All-In PKR Rate',
    ctaPath: '/visa-application?type=uae',
    whatsappText: 'Hi, I am interested in the 30-Day Dubai Visit Visa (PKR 29,500). Can we discuss?',
  },
  {
    tier: 'Dubai Visit Visa (UAE) 60 Days',
    badge: 'Best Value',
    duration: '60 Days Single / Family Entry',
    hotelOrValidity: 'Extended Stay UAE Tourist / Family E-Visa',
    flights: 'Flexible Entry Window (60 Days)',
    transport: 'Passport Scan + 1 White-BG Photo Filing',
    pricePkr: 44000,
    priceNote: 'All-Inclusive UAE Processing',
    ctaPath: '/visa-application?type=uae',
    whatsappText: 'Hi, I am interested in the 60-Day Dubai Visit Visa (PKR 44,000). Can we discuss?',
  },
];

interface PricingComparisonTableProps {
  variant?: 'all' | 'umrah' | 'visa';
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function PricingComparisonTable({
  variant = 'all',
  title = '2026 Transparent PKR Pricing & Inclusions',
  subtitle = 'Compare exact package prices, durations, hotel standards, flight coverage, and visa fees at a glance.',
  className,
}: PricingComparisonTableProps) {
  const [activeTab, setActiveTab] = useState<'umrah' | 'visa'>(variant === 'visa' ? 'visa' : 'umrah');
  const currentTab = variant === 'all' ? activeTab : variant;
  const rows = currentTab === 'umrah' ? UMRAH_PRICING_TIERS : VISA_PRICING_TIERS;

  return (
    <section
      aria-label="Structured PKR Pricing Comparison Table"
      className={cn('w-full', className)}
    >
      <div className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 neu-surface-sm rounded-full text-[10px] font-extrabold uppercase tracking-widest text-[#C2410C] mb-3">
              <FileCheck2 size={13} />
              <span>Verified 2026 Rate Card (PKR)</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827] tracking-tight">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1.5 max-w-2xl">
              {subtitle}
            </p>
          </div>

          {variant === 'all' && (
            <div className="neu-inset p-1.5 rounded-full inline-flex items-center gap-1 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab('umrah')}
                className={cn(
                  'px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap',
                  activeTab === 'umrah'
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#111827]'
                )}
              >
                Umrah Packages
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('visa')}
                className={cn(
                  'px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap',
                  activeTab === 'visa'
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#111827]'
                )}
              >
                Saudi &amp; Dubai Visas
              </button>
            </div>
          )}
        </div>

        {/* Semantic HTML Pricing Table for Search & AI Concierge Crawlers */}
        <div className="overflow-x-auto rounded-2xl neu-inset-sm p-2 sm:p-3">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <caption className="sr-only">
              Agility Travels 2026 {currentTab === 'umrah' ? 'Umrah Packages' : 'Saudi and Dubai Visa'} Pricing Tiers in PKR
            </caption>
            <thead>
              <tr className="border-b border-slate-300/70 text-[10px] font-extrabold uppercase tracking-widest text-slate-600">
                <th scope="col" className="py-3.5 px-4">
                  Package Tier
                </th>
                <th scope="col" className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={12} className="text-[#1E293B]" />
                    <span>Duration</span>
                  </span>
                </th>
                <th scope="col" className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 size={12} className="text-[#1E293B]" />
                    <span>{currentTab === 'umrah' ? 'Hotel & Stay' : 'Visa Scope'}</span>
                  </span>
                </th>
                <th scope="col" className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Plane size={12} className="text-[#1E293B]" />
                    <span>Flights &amp; Visa</span>
                  </span>
                </th>
                <th scope="col" className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Bus size={12} className="text-[#1E293B]" />
                    <span>Transport / Support</span>
                  </span>
                </th>
                <th scope="col" className="py-3.5 px-4">
                  Price (PKR)
                </th>
                <th scope="col" className="py-3.5 px-4 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50 text-xs">
              {rows.map((row) => (
                <tr
                  key={row.tier}
                  className="hover:bg-white/45 transition-colors"
                >
                  <th scope="row" className="py-4 px-4 font-extrabold text-[#111827] align-top">
                    <div className="flex items-start gap-3">
                      {row.iconTier && <TierIconBadge tier={row.iconTier} size="sm" />}
                      <div className="flex flex-col gap-1">
                        <span>{row.tier}</span>
                        {row.badge && (
                          <span className="inline-flex w-fit items-center gap-1 px-2.5 py-0.5 rounded-full neu-surface-sm text-[10px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                            <ShieldCheck size={10} />
                            <span>{row.badge}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </th>
                  <td className="py-4 px-4 font-bold text-slate-700 align-top whitespace-nowrap">
                    {row.duration}
                  </td>
                  <td className="py-4 px-4 text-slate-700 font-medium align-top max-w-[200px]">
                    <span className="inline-flex items-start gap-1.5">
                      <Check size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                      <span>{row.hotelOrValidity}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-700 font-medium align-top max-w-[200px]">
                    <span className="inline-flex items-start gap-1.5">
                      <Check size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                      <span>{row.flights}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-700 font-medium align-top max-w-[200px]">
                    <span className="inline-flex items-start gap-1.5">
                      <Check size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                      <span>{row.transport}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 align-top whitespace-nowrap">
                    <div className="text-base font-black text-[#111827]">
                      PKR {row.pricePkr.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                      {row.priceNote}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={row.ctaPath}
                        className="neu-orange-btn text-white text-[10px] font-extrabold uppercase tracking-wider px-4 py-2 rounded-full inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>Details</span>
                        <ArrowRight size={11} />
                      </Link>
                      <a
                        href={`https://wa.me/923154256263?text=${encodeURIComponent(row.whatsappText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Inquire on WhatsApp about ${row.tier}`}
                        className="w-8 h-8 rounded-full neu-btn flex items-center justify-center text-emerald-700 hover:text-emerald-600"
                      >
                        <MessageCircle size={14} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Concise Long-Tail Guide Quick-Links */}
        <div className="mt-6 pt-5 border-t border-slate-300/60 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-extrabold text-slate-600 uppercase tracking-wider text-[10px]">
              Specialized 2026 Guides:
            </span>
            <Link
              to="/umrah-packages-prices"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              2026 Umrah Price List
            </Link>
            <Link
              to="/dubai-via-umrah-visa"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              Dubai via Umrah Visa
            </Link>
            <Link
              to="/umrah-packages-lahore"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              Lahore
            </Link>
            <Link
              to="/umrah-packages-islamabad"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              Islamabad
            </Link>
            <Link
              to="/umrah-packages-karachi"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              Karachi
            </Link>
            <Link
              to="/umrah-packages-sargodha"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              Sargodha
            </Link>
            <Link
              to="/umrah-golden-visa"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              1-Year Golden Visa
            </Link>
            <Link
              to="/umrah-without-ticket"
              className="neu-btn px-3.5 py-1.5 rounded-full text-[11px] font-bold text-[#111827] hover:text-[#EA580C]"
            >
              Land-Only Umrah
            </Link>
          </div>
          <Link
            to="/visa-application"
            className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Submit Visa Documents Online</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
