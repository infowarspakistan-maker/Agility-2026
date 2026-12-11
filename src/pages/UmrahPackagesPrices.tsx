import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Bus,
  Check,
  ChevronDown,
  FileText,
  MessageCircle,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';
import TierIconBadge, { UmrahTierKey } from '@/src/components/TierIconBadge';

type FilterMode = 'all' | 'all-inclusive' | 'land-only';

interface UmrahPriceTier {
  id: string;
  category: 'all-inclusive' | 'land-only';
  iconTier: UmrahTierKey;
  name: string;
  duration: string;
  priceDisplay: string;
  priceNumeric: number;
  priceSubnote: string;
  flights: string;
  hotelsAndRoom: string;
  transportAndVisa: string;
  whatsappText: string;
}

const ALL_INCLUSIVE_TIERS: UmrahPriceTier[] = [
  {
    id: '7-day-budget-group',
    category: 'all-inclusive',
    iconTier: 'budget',
    name: '7-Day Budget / Group Umrah Package',
    duration: '7 Days',
    priceDisplay: 'PKR 235,000 – 265,000',
    priceNumeric: 235000,
    priceSubnote: 'Per person · Quad sharing or 3-star hotels',
    flights: 'Return economy flights included',
    hotelsAndRoom: 'Quad sharing or 3-star Makkah & Madinah hotels',
    transportAndVisa: 'Umrah e-Visa, KSA insurance & AC bus transfers',
    whatsappText:
      'Hi, I need details on the 7-Day Budget / Group All-Inclusive Umrah Package (PKR 235,000 to PKR 265,000 per person) from Lahore.',
  },
  {
    id: '7-day-5-star-vip',
    category: 'all-inclusive',
    iconTier: 'vip',
    name: '7-Day 5-Star / VIP Umrah Package',
    duration: '7 Days',
    priceDisplay: 'PKR 345,000+',
    priceNumeric: 345000,
    priceSubnote: 'Per person · Closer to Haram & upgraded flights/transport',
    flights: 'Upgraded direct / preferred airline flights included',
    hotelsAndRoom: '5-star Haram courtyard or near-Haram hotels',
    transportAndVisa: 'Umrah e-Visa, insurance & VIP GMC / private transport',
    whatsappText:
      'Hi, I need details on the 7-Day 5-Star / VIP All-Inclusive Umrah Package (PKR 345,000+ per person) from Lahore.',
  },
  {
    id: '21-day-direct-saudia',
    category: 'all-inclusive',
    iconTier: 'budget',
    name: '21-Day Direct Saudi Airlines Umrah Package',
    duration: '21 Days',
    priceDisplay: 'PKR 308,000 – 392,000',
    priceNumeric: 308000,
    priceSubnote: 'Sharing 308k · Quad 318k · Triple 342k · Double 392k',
    flights: 'Direct Saudi Airlines return flights included',
    hotelsAndRoom: 'Sharing, Quad, Triple, or Double room options',
    transportAndVisa: 'Umrah e-Visa, insurance, KSA transport & Ziyarat',
    whatsappText:
      'Hi, I need details on the 21-Day Direct Saudi Airlines Umrah Package (Sharing PKR 308,000 / Quad 318,000 / Triple 342,000 / Double 392,000) from Lahore.',
  },
  {
    id: '15-day-luxury-double',
    category: 'all-inclusive',
    iconTier: 'luxury',
    name: '15-Day Luxury / Double Room Umrah Package',
    duration: '15 Days',
    priceDisplay: 'Up to PKR 610,000+',
    priceNumeric: 610000,
    priceSubnote: 'Per person · Depends on hotel tier and airline',
    flights: 'Premium direct airline options included',
    hotelsAndRoom: '5-star Luxury Haram-view Double Room accommodation',
    transportAndVisa: 'Umrah e-Visa, insurance & private VIP transfers',
    whatsappText:
      'Hi, I need details on the 15-Day Luxury / Double Room Umrah Package (up to PKR 610,000+ per person) from Lahore.',
  },
];

const LAND_ONLY_TIERS: UmrahPriceTier[] = [
  {
    id: 'land-visa-7-days',
    category: 'land-only',
    iconTier: 'land-only',
    name: '7-Day Land & Visa Only Umrah Package',
    duration: '7 Days',
    priceDisplay: 'From PKR 85,000',
    priceNumeric: 85000,
    priceSubnote: 'Per person · Without airfare',
    flights: 'Airfare excluded (bring your own ticket)',
    hotelsAndRoom: '7-day Makkah & Madinah hotel vouchers (BRN ready)',
    transportAndVisa: 'Umrah e-Visa, health insurance & KSA ground transport',
    whatsappText:
      'Hi, I need details on the 7-Day Land & Visa Only Umrah Package (starting around PKR 85,000 per person without airfare).',
  },
  {
    id: 'land-visa-14-days',
    category: 'land-only',
    iconTier: 'land-only',
    name: '14-Day Land & Visa Only Umrah Package',
    duration: '14 Days',
    priceDisplay: 'From PKR 140,000',
    priceNumeric: 140000,
    priceSubnote: 'Per person · Without airfare',
    flights: 'Airfare excluded (bring your own ticket)',
    hotelsAndRoom: '14-day Makkah & Madinah hotel stay included',
    transportAndVisa: 'Umrah e-Visa, health insurance & KSA intercity transport',
    whatsappText:
      'Hi, I need details on the 14-Day Land & Visa Only Umrah Package (starting around PKR 140,000 per person without airfare).',
  },
  {
    id: 'land-visa-21-days',
    category: 'land-only',
    iconTier: 'land-only',
    name: '21-Day Land & Visa Only Umrah Package',
    duration: '21 Days',
    priceDisplay: 'From PKR 195,000',
    priceNumeric: 195000,
    priceSubnote: 'Per person · Without airfare',
    flights: 'Airfare excluded (bring your own ticket)',
    hotelsAndRoom: '21-day extended Makkah & Madinah hotel stay',
    transportAndVisa: 'Umrah e-Visa, health insurance & KSA transport',
    whatsappText:
      'Hi, I need details on the 21-Day Land & Visa Only Umrah Package (starting around PKR 195,000 per person without airfare).',
  },
  {
    id: 'land-visa-25-days',
    category: 'land-only',
    iconTier: 'land-only',
    name: '25-Day Land & Visa Only Umrah Package',
    duration: '25 Days',
    priceDisplay: 'From PKR 230,000',
    priceNumeric: 230000,
    priceSubnote: 'Per person · Without airfare',
    flights: 'Airfare excluded (bring your own ticket)',
    hotelsAndRoom: '25-day long-stay Makkah & Madinah hotel stay',
    transportAndVisa: 'Umrah e-Visa, health insurance & KSA transport',
    whatsappText:
      'Hi, I need details on the 25-Day Land & Visa Only Umrah Package (starting around PKR 230,000 per person without airfare).',
  },
];

const TIER_HIGHLIGHT_CARDS: {
  key: UmrahTierKey;
  title: string;
  subtitle: string;
  rateLabel: string;
  targetFilter: FilterMode;
  sectionId: string;
}[] = [
  {
    key: 'budget',
    title: 'Budget & Group Tier',
    subtitle: '7 & 21 Days · Quad / Sharing',
    rateLabel: 'From PKR 235,000',
    targetFilter: 'all-inclusive',
    sectionId: 'section-all-inclusive',
  },
  {
    key: 'vip',
    title: '5-Star & VIP Tier',
    subtitle: '7 Days · Near-Haram Access',
    rateLabel: 'From PKR 345,000+',
    targetFilter: 'all-inclusive',
    sectionId: 'section-all-inclusive',
  },
  {
    key: 'luxury',
    title: 'Luxury Double Tier',
    subtitle: '15 Days · Premium Haram View',
    rateLabel: 'Up to PKR 610,000+',
    targetFilter: 'all-inclusive',
    sectionId: 'section-all-inclusive',
  },
  {
    key: 'land-only',
    title: 'Land & Visa Only',
    subtitle: '7 to 25 Days · No Airfare',
    rateLabel: 'From PKR 85,000',
    targetFilter: 'land-only',
    sectionId: 'section-land-only',
  },
];

const TWENTY_ONE_DAY_ROOM_RATES = [
  { roomType: 'Sharing Room', pricePkr: 308000, note: 'Most economical 21-day Direct Saudi Airlines rate' },
  { roomType: 'Quad Room (4-Bed)', pricePkr: 318000, note: 'Ideal for families of four traveling together' },
  { roomType: 'Triple Room (3-Bed)', pricePkr: 342000, note: 'Balanced space for 3-person family groups' },
  { roomType: 'Double Room (2-Bed)', pricePkr: 392000, note: 'Private 2-bed room for couples or seniors' },
];

const UMRAH_PRICE_FAQS: FAQSchemaItem[] = [
  {
    question: 'What are the 2026 All-Inclusive Umrah package prices from Pakistan?',
    answer:
      'All-inclusive Umrah packages (covering flights, Umrah visa, hotels, and Saudi transport) from Agility Travels Lahore range from PKR 235,000 to PKR 265,000 per person for a 7-Day Budget / Group package (quad sharing or 3-star hotels), PKR 345,000+ for a 7-Day 5-Star / VIP package, PKR 308,000 to PKR 392,000 for a 21-Day Direct Saudi Airlines package, and up to PKR 610,000+ for a 15-Day Luxury Double Room package.',
  },
  {
    question: 'How much does a 21-Day Direct Saudi Airlines Umrah package cost by room type?',
    answer:
      'For the 21-Day All-Inclusive Umrah Package on Direct Saudi Airlines, rates per person are approximately PKR 308,000 for Sharing, PKR 318,000 for Quad, PKR 342,000 for Triple, and PKR 392,000 for Double room occupancy.',
  },
  {
    question: 'What are the Land & Visa Only Umrah package prices without airfare?',
    answer:
      'Land and Visa Only Umrah packages (excluding flight tickets) start around PKR 85,000 per person for 7 days, PKR 140,000 for 14 days, PKR 195,000 for 21 days, and PKR 230,000 for 25 days.',
  },
  {
    question: 'What is included in Agility Travels All-Inclusive vs Land-Only Umrah packages?',
    answer:
      'All-Inclusive packages cover return airfare, Saudi Umrah e-visa with mandatory health insurance, Makkah and Madinah hotel accommodations, and Saudi ground transport. Land & Visa Only packages cover the Umrah visa, hotel accommodations (BRN-compliant), and KSA ground transport while allowing you to book your own flights.',
  },
];

export default function UmrahPackagesPrices() {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const showAllInclusive = filterMode === 'all' || filterMode === 'all-inclusive';
  const showLandOnly = filterMode === 'all' || filterMode === 'land-only';

  const handleTierJump = (targetFilter: FilterMode, sectionId: string) => {
    setFilterMode(targetFilter);
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={UMRAH_PRICE_FAQS} id="faq-umrah-packages-prices-schema" />
      <VisaProductSchema
        id="product-umrah-packages-prices-schema"
        products={[
          {
            id: 'umrah-7-day-budget-group',
            name: '7-Day Budget / Group All-Inclusive Umrah Package',
            description:
              '7-day all-inclusive Umrah package with flights, visa, quad sharing or 3-star hotels, and Saudi transport.',
            price: 235000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'All-Inclusive Umrah Package',
            duration: '7 Days',
          },
          {
            id: 'umrah-7-day-5-star-vip',
            name: '7-Day 5-Star / VIP All-Inclusive Umrah Package',
            description:
              '7-day 5-star VIP Umrah package closer to Haram with upgraded flights, visa, and Saudi transport.',
            price: 345000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'All-Inclusive Umrah Package',
            duration: '7 Days',
          },
          {
            id: 'umrah-21-day-direct-saudia',
            name: '21-Day Direct Saudi Airlines Umrah Package',
            description:
              '21-day all-inclusive Umrah package on Direct Saudi Airlines: PKR 308,000 sharing, PKR 318,000 quad, PKR 342,000 triple, PKR 392,000 double.',
            price: 308000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'All-Inclusive Umrah Package',
            duration: '21 Days',
          },
          {
            id: 'umrah-15-day-luxury-double',
            name: '15-Day Luxury / Double Room Umrah Package',
            description:
              '15-day luxury double-room Umrah package with flights, visa, near-Haram 5-star hotels, and VIP transport (up to PKR 610,000+).',
            price: 610000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'All-Inclusive Umrah Package',
            duration: '15 Days',
          },
          {
            id: 'umrah-land-only-7-days',
            name: '7-Day Land & Visa Only Umrah Package (Without Airfare)',
            description: '7-day land-only Umrah package without airfare including visa, hotels, and KSA transport.',
            price: 85000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'Land & Visa Only Umrah Package',
            duration: '7 Days',
          },
          {
            id: 'umrah-land-only-14-days',
            name: '14-Day Land & Visa Only Umrah Package (Without Airfare)',
            description: '14-day land-only Umrah package without airfare including visa, hotels, and KSA transport.',
            price: 140000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'Land & Visa Only Umrah Package',
            duration: '14 Days',
          },
          {
            id: 'umrah-land-only-21-days',
            name: '21-Day Land & Visa Only Umrah Package (Without Airfare)',
            description: '21-day land-only Umrah package without airfare including visa, hotels, and KSA transport.',
            price: 195000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'Land & Visa Only Umrah Package',
            duration: '21 Days',
          },
          {
            id: 'umrah-land-only-25-days',
            name: '25-Day Land & Visa Only Umrah Package (Without Airfare)',
            description: '25-day land-only Umrah package without airfare including visa, hotels, and KSA transport.',
            price: 230000,
            priceCurrency: 'PKR',
            url: '/umrah-packages-prices',
            category: 'Land & Visa Only Umrah Package',
            duration: '25 Days',
          },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Hero & Quick AI-Extractable Price Summary */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="text-xs font-bold text-[#C2410C] flex flex-wrap items-center gap-2">
                  <span>2026 Umrah Rate Card</span>
                  <span aria-hidden="true">·</span>
                  <span>Johar Town, Lahore</span>
                  <span aria-hidden="true">·</span>
                  <span>PKR Transparent Pricing</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.1] text-balance">
                  2026 Umrah Packages &amp; <span className="text-[#EA580C]">PKR Price List</span> From Pakistan
                </h1>
                <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                  Compare transparent 2026 All-Inclusive Umrah packages (flights, Saudi Umrah visa, Makkah and Madinah hotels, and ground transport) alongside flexible Land &amp; Visa Only packages without airfare from Agility Travels Lahore.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`https://wa.me/923154256263?text=${encodeURIComponent(
                    'Hi, I am viewing your 2026 Umrah Packages & PKR Price List and would like to book or customize a package from Lahore.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  <span>Book on WhatsApp · 0315 425 6263</span>
                </a>
                <Link
                  to="/packages/umrah"
                  className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Browse Live Umrah Inventory</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Direct Structured Summary Card for AI Bots & Fast Comparison */}
            <aside
              aria-label="2026 Umrah Package Rates Quick Reference"
              className="lg:col-span-5 neu-inset rounded-3xl p-6 flex flex-col justify-between space-y-4 border border-slate-200/80"
            >
              <div>
                <h2 className="text-base font-extrabold text-[#111827]">
                  At-a-Glance 2026 Umrah Rates (Per Person)
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  All rates quoted in Pakistani Rupees (PKR) from Lahore:
                </p>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-slate-300/60">
                  <dt className="font-bold text-slate-700">7-Day Budget / Group (All-Inclusive)</dt>
                  <dd className="font-black text-[#111827] tabular-nums whitespace-nowrap">
                    PKR 235k – 265k
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-slate-300/60">
                  <dt className="font-bold text-slate-700">7-Day 5-Star / VIP (All-Inclusive)</dt>
                  <dd className="font-black text-[#111827] tabular-nums whitespace-nowrap">
                    PKR 345,000+
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-slate-300/60">
                  <dt className="font-bold text-slate-700">21-Day Direct Saudi Airlines</dt>
                  <dd className="font-black text-[#111827] tabular-nums whitespace-nowrap">
                    PKR 308k – 392k
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-slate-300/60">
                  <dt className="font-bold text-slate-700">15-Day Luxury / Double Room</dt>
                  <dd className="font-black text-[#111827] tabular-nums whitespace-nowrap">
                    Up to PKR 610,000+
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="font-bold text-slate-700">Land &amp; Visa Only (7 to 25 Days)</dt>
                  <dd className="font-black text-[#EA580C] tabular-nums whitespace-nowrap">
                    PKR 85k – 230k
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        {/* 4-Tier Visual Category Legend */}
        <section
          aria-label="Pilgrimage and Travel Tiers Overview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {TIER_HIGHLIGHT_CARDS.map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={() => handleTierJump(card.targetFilter, card.sectionId)}
              className="neu-surface-sm rounded-3xl p-4 sm:p-5 text-left flex items-center gap-4 hover:-translate-y-0.5 transition-all cursor-pointer border border-white/60"
            >
              <TierIconBadge tier={card.key} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-black text-[#111827] leading-tight">{card.title}</div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                  {card.subtitle}
                </div>
                <div className="text-xs font-black text-[#C2410C] tabular-nums mt-1.5">
                  {card.rateLabel}
                </div>
              </div>
            </button>
          ))}
        </section>

        {/* Segmented Filter Control */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 neu-inset rounded-2xl w-fit">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0',
                filterMode === 'all' ? 'neu-orange-btn text-white' : 'text-slate-600 hover:text-[#111827]'
              )}
            >
              All 2026 Packages
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all-inclusive')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0',
                filterMode === 'all-inclusive'
                  ? 'neu-orange-btn text-white'
                  : 'text-slate-600 hover:text-[#111827]'
              )}
            >
              All-Inclusive (With Flights)
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('land-only')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0',
                filterMode === 'land-only'
                  ? 'neu-orange-btn text-white'
                  : 'text-slate-600 hover:text-[#111827]'
              )}
            >
              Land &amp; Visa Only (Without Airfare)
            </button>
          </div>

          <div className="text-xs font-medium text-slate-600">
            Updated for 2026 departures from Lahore, Islamabad &amp; Karachi
          </div>
        </div>

        {/* Section 1: All-Inclusive Umrah Packages */}
        {showAllInclusive && (
          <section
            id="section-all-inclusive"
            className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6 scroll-mt-24"
          >
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                01. Complete Turnkey Pilgrimage
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                All-Inclusive Umrah Packages (Flights, Visa, Hotels, Transport)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Every all-inclusive package includes return airfare, Saudi Umrah e-visa with insurance, Makkah &amp; Madinah hotel stays, and Saudi ground transport.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl neu-inset-sm p-2 sm:p-3">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <caption className="sr-only">
                  All-Inclusive 2026 Umrah Packages and PKR Prices Including Flights, Visa, Hotels, and Transport
                </caption>
                <thead>
                  <tr className="border-b border-slate-300/70 text-[11px] font-extrabold text-slate-600">
                    <th scope="col" className="py-3.5 px-4">Package Tier</th>
                    <th scope="col" className="py-3.5 px-4">Duration</th>
                    <th scope="col" className="py-3.5 px-4">Flights &amp; Hotels</th>
                    <th scope="col" className="py-3.5 px-4">Visa &amp; Transport</th>
                    <th scope="col" className="py-3.5 px-4">Price Per Person (PKR)</th>
                    <th scope="col" className="py-3.5 px-4 text-right">Inquire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300/50 text-xs">
                  {ALL_INCLUSIVE_TIERS.map((tier) => (
                    <tr key={tier.id} className="hover:bg-white/45 transition-colors">
                      <th scope="row" className="py-4 px-4 font-extrabold text-[#111827] align-top">
                        <div className="flex items-start gap-3">
                          <TierIconBadge tier={tier.iconTier} size="md" />
                          <div>
                            <div>{tier.name}</div>
                            <div className="text-[11px] font-medium text-slate-500 mt-1">
                              All-Inclusive · Flights + Visa + Hotels + Transport
                            </div>
                          </div>
                        </div>
                      </th>
                      <td className="py-4 px-4 font-bold text-slate-700 align-top whitespace-nowrap tabular-nums">
                        {tier.duration}
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium align-top space-y-1">
                        <div className="inline-flex items-start gap-1.5">
                          <Plane size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                          <span>{tier.flights}</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <Building2 size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                          <span>{tier.hotelsAndRoom}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium align-top">
                        <span className="inline-flex items-start gap-1.5">
                          <Bus size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                          <span>{tier.transportAndVisa}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <div className="text-base font-black text-[#111827] tabular-nums">
                          {tier.priceDisplay}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                          {tier.priceSubnote}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                        <a
                          href={`https://wa.me/923154256263?text=${encodeURIComponent(tier.whatsappText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="neu-orange-btn text-white text-[11px] font-extrabold px-4 py-2 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <span>WhatsApp Quote</span>
                          <ArrowRight size={11} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dedicated 21-Day Direct Saudi Airlines Room Breakdown */}
            <div className="neu-inset rounded-3xl p-6 space-y-4 border border-slate-200/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-[#111827]">
                    21-Day Package Breakdown (Direct Saudi Airlines)
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    Exact per-person PKR rates across room-sharing configurations for 21-day departures:
                  </p>
                </div>
                <span className="text-xs font-bold text-[#EA580C] whitespace-nowrap shrink-0">
                  Flights + Visa + Hotels + Transport
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {TWENTY_ONE_DAY_ROOM_RATES.map((rate) => (
                  <div
                    key={rate.roomType}
                    className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-600">{rate.roomType}</div>
                      <div className="text-xl font-black text-[#111827] tabular-nums mt-1">
                        ~PKR {rate.pricePkr.toLocaleString()}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                      {rate.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Section 2: Land & Visa Only Packages (Without Airfare) */}
        {showLandOnly && (
          <section
            id="section-land-only"
            className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6 scroll-mt-24"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#EA580C] mb-1">
                  02. Flexible Airfare Option
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                  Land &amp; Visa Only Umrah Packages (Without Airfare)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                  Ideal when booking your own flight ticket or redeeming airline miles. Includes Saudi Umrah visa, BRN hotel vouchers, and KSA ground transport.
                </p>
              </div>
              <Link
                to="/umrah-without-ticket"
                className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>View Visa-Only &amp; BRN Rules</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="overflow-x-auto rounded-2xl neu-inset-sm p-2 sm:p-3">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <caption className="sr-only">
                  2026 Land and Visa Only Umrah Packages Without Airfare in PKR for 7, 14, 21, and 25 Days
                </caption>
                <thead>
                  <tr className="border-b border-slate-300/70 text-[11px] font-extrabold text-slate-600">
                    <th scope="col" className="py-3.5 px-4">Duration Tier</th>
                    <th scope="col" className="py-3.5 px-4">Airfare</th>
                    <th scope="col" className="py-3.5 px-4">Hotels &amp; Visa Coverage</th>
                    <th scope="col" className="py-3.5 px-4">Starting Price (PKR)</th>
                    <th scope="col" className="py-3.5 px-4 text-right">Inquire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300/50 text-xs">
                  {LAND_ONLY_TIERS.map((tier) => (
                    <tr key={tier.id} className="hover:bg-white/45 transition-colors">
                      <th scope="row" className="py-4 px-4 font-extrabold text-[#111827] align-top">
                        <div className="flex items-start gap-3">
                          <TierIconBadge tier={tier.iconTier} size="md" />
                          <div>
                            <div>{tier.duration} · Land &amp; Visa Only</div>
                            <div className="text-[11px] font-medium text-slate-500 mt-1">
                              {tier.name}
                            </div>
                          </div>
                        </div>
                      </th>
                      <td className="py-4 px-4 text-slate-700 font-semibold align-top">
                        {tier.flights}
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium align-top space-y-1">
                        <div className="inline-flex items-start gap-1.5">
                          <Check size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                          <span>{tier.hotelsAndRoom}</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <ShieldCheck size={13} className="text-[#1E293B] shrink-0 mt-0.5" />
                          <span>{tier.transportAndVisa}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <div className="text-base font-black text-[#111827] tabular-nums">
                          {tier.priceDisplay}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                          {tier.priceSubnote}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                        <a
                          href={`https://wa.me/923154256263?text=${encodeURIComponent(tier.whatsappText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="neu-orange-btn text-white text-[11px] font-extrabold px-4 py-2 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <span>Reserve Land-Only</span>
                          <ArrowRight size={11} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Regional Departure Hubs & Seasonal / Dubai via Umrah Pillar Strip */}
        <section
          aria-label="12-Hub Pakistan & Azad Kashmir Umrah Packages, Seasonal Clusters & Dubai via Umrah Visa"
          className="neu-surface-lg rounded-[2rem] p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                03. 12 Regional Hubs &amp; Seasonal Umrah Clusters
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111827]">
                Explore Regional Umrah Rates, Ramzan Ashra &amp; Dubai Combos
              </h2>
            </div>
            <Link
              to="/dubai-via-umrah-visa"
              className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Dubai via Umrah Visa Combos</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Lahore (LHE)', sub: 'Direct Saudia & Johar Town HQ', to: '/umrah-packages-lahore' },
              { label: 'Islamabad (ISB)', sub: 'Direct ISB Flights & F-Sectors', to: '/umrah-packages-islamabad' },
              { label: 'Karachi (KHI)', sub: '4-Hr Direct KHI–JED Flights', to: '/umrah-packages-karachi' },
              { label: 'Peshawar (PEW)', sub: 'Direct PEW & Mardan Flights', to: '/umrah-packages-peshawar' },
              { label: 'KPK & Swabi', sub: 'Swabi, Mardan, Swat & Hazara', to: '/umrah-packages-kpk' },
              { label: 'Azad Kashmir (AJK)', sub: 'Mirpur, Muzaffarabad & Kotli', to: '/umrah-packages-azad-kashmir' },
              { label: 'Sindh Province', sub: 'Hyderabad, Sukkur & Larkana', to: '/umrah-packages-sindh' },
              { label: 'Rawalpindi (ISB)', sub: 'Saddar, Chaklala & Bahria Town', to: '/umrah-packages-rawalpindi' },
              { label: 'Sargodha', sub: 'M-2 LHE/ISB Wholesale Transfers', to: '/umrah-packages-sargodha' },
              { label: 'Sialkot (SKT)', sub: 'SKT Direct & M-11 LHE Link', to: '/umrah-packages-sialkot' },
              { label: 'Faisalabad (LYP)', sub: 'LYP Flights & M-3 Express', to: '/umrah-packages-faisalabad' },
              { label: 'Multan (MUX)', sub: 'South Punjab Direct Flights', to: '/umrah-packages-multan' },
              { label: 'Ramzan Umrah 2026', sub: '1st, 2nd & Last 10 Nights Ashra', to: '/ramzan-umrah-packages' },
              { label: '21 Days Umrah', sub: 'Direct Saudia 308k–392k PKR', to: '/21-days-umrah-package' },
              { label: 'Budget Umrah', sub: 'Economy 235k · Land-Only 85k', to: '/budget-umrah-packages' },
              { label: 'Hajj 2026 & 2027', sub: 'Private Maktab A/B & Short VIP', to: '/hajj-packages-2026-2027' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="neu-inset rounded-2xl p-4 hover:bg-white/60 transition-colors flex flex-col justify-between gap-1.5"
              >
                <div className="text-sm font-black text-[#111827] flex items-center justify-between gap-1">
                  <span>{item.label}</span>
                  <ArrowRight size={13} className="text-[#EA580C] shrink-0" />
                </div>
                <div className="text-[11px] font-semibold text-slate-600">{item.sub}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ Section for Rich Snippets & AI Answers */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-[#111827]">
                Umrah Pricing &amp; Booking FAQs (2026)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Verified answers from Agility Travels, 2nd Floor 315 Block N, Johar Town, Lahore.
              </p>
            </div>
            <Link
              to="/visa-application?type=umrah"
              className="neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold text-[#111827] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <FileText size={14} className="text-[#EA580C]" />
              <span>Start Online Visa Filing</span>
            </Link>
          </div>

          <div className="space-y-3">
            {UMRAH_PRICE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="neu-inset rounded-2xl overflow-hidden border border-slate-200/70"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-bold text-[#111827]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={16}
                      className={cn(
                        'shrink-0 text-slate-500 transition-transform duration-200',
                        isOpen ? 'rotate-180 text-[#EA580C]' : ''
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                      {faq.answer}
                    </div>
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
