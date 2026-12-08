import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Bus,
  Check,
  ChevronDown,
  FileText,
  MapPin,
  MessageCircle,
  Plane,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { cn, optimizeImageUrl } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';
import TierIconBadge, { UmrahTierKey } from '@/src/components/TierIconBadge';

export type UmrahCitySlug = 'lahore' | 'islamabad' | 'karachi' | 'sargodha';

interface CityConfig {
  slug: UmrahCitySlug;
  route: string;
  cityName: string;
  regionLabel: string;
  airportCode: string;
  airportName: string;
  heroImage: string;
  heroImageAlt: string;
  headline: string;
  subheadline: string;
  departureSummary: string;
  airlines: string[];
  localAdvantageTitle: string;
  localAdvantagePoints: string[];
  nearbyAreas: string[];
  faqs: FAQSchemaItem[];
}

const CITY_CONFIGS: Record<UmrahCitySlug, CityConfig> = {
  lahore: {
    slug: 'lahore',
    route: '/umrah-packages-lahore',
    cityName: 'Lahore',
    regionLabel: 'Johar Town HQ · Direct LHE Flights',
    airportCode: 'LHE',
    airportName: 'Allama Iqbal International Airport, Lahore',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 All-Inclusive Umrah Packages from Lahore (LHE) — Masjid al-Haram & 5-Star Makkah Hotels by Agility Travels Johar Town',
    headline: '2026 Umrah Packages From Lahore',
    subheadline:
      'Transparent PKR rates with direct Saudi Airlines & PIA departures from Allama Iqbal International Airport (LHE), backed by in-person visa & BRN hotel support at our 315 Block N, Johar Town head office.',
    departureSummary:
      'Daily direct and 1-stop departures from LHE to Jeddah (JED) and Madinah (MED), plus optional Dubai via Umrah stopover combos.',
    airlines: ['Direct Saudi Airlines (SV)', 'PIA Direct LHE–JED/MED', 'AirSial & SereneAir', 'Emirates / flydubai (via Dubai)'],
    localAdvantageTitle: 'Why Lahore Families Choose Agility Travels Johar Town',
    localAdvantagePoints: [
      'Walk-in document verification at 2nd Floor 315 Block N, Johar Town, Lahore — zero guesswork on Saudi e-Visa or Nusuk permits.',
      'Published PKR pricing for 7, 14, 15, 21, and 25-day stays including exact 21-day Direct Saudi Airlines Sharing/Quad/Triple/Double tiers.',
      'Verified Makkah & Madinah hotel BRN vouchers issued before flight ticketing, plus dedicated Urdu/Punjabi ground coordinators in KSA.',
    ],
    nearbyAreas: ['Johar Town', 'DHA Lahore', 'Model Town', 'Bahria Town', 'Gulberg', 'Wapda Town', 'Cantt', 'Sheikhupura & Kasur'],
    faqs: [
      {
        question: 'What is the 2026 Umrah package price from Lahore with flights?',
        answer:
          'All-inclusive Umrah packages departing Lahore (LHE) start from PKR 235,000 to PKR 265,000 per person for a 7-Day Budget / Group package, PKR 345,000+ for a 7-Day 5-Star / VIP package, PKR 308,000 to PKR 392,000 for a 21-Day Direct Saudi Airlines package (Sharing 308k, Quad 318k, Triple 342k, Double 392k), and up to PKR 610,000+ for a 15-Day Luxury Double Room stay.',
      },
      {
        question: 'Can I book a Land & Visa Only Umrah package from Lahore without airfare?',
        answer:
          'Yes. If you already booked your own LHE–JED or LHE–MED ticket, Agility Travels provides Land & Visa Only Umrah packages starting at PKR 85,000 (7 days), PKR 140,000 (14 days), PKR 195,000 (21 days), and PKR 230,000 (25 days) with verified BRN hotels, Umrah e-Visa, and KSA ground transport.',
      },
      {
        question: 'Can I visit the Agility Travels office in Lahore to submit my passport?',
        answer:
          'Yes, you can visit us at 2nd Floor 315 Block N, Johar Town, Lahore (Mon–Sat, 9 AM – 6 PM) or upload your passport scan and white-background photo securely online through our Visa Application portal.',
      },
      {
        question: 'Do you offer Dubai via Umrah packages departing from Lahore?',
        answer:
          'Yes. Lahore pilgrims frequently combine a 2-to-4-night Dubai stopover with Umrah using Emirates, flydubai, or Air Arabia. We handle both your UAE Visit Visa (30/60 days) and Saudi Umrah e-Visa or 1-Year Golden Visa together.',
      },
    ],
  },
  islamabad: {
    slug: 'islamabad',
    route: '/umrah-packages-islamabad',
    cityName: 'Islamabad',
    regionLabel: 'ISB Direct Flights · Rawalpindi & Twin Cities',
    airportCode: 'ISB',
    airportName: 'Islamabad International Airport',
    heroImage: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Packages from Islamabad & Rawalpindi (ISB) — Direct Saudi Airlines, VIP 5-Star Haram Hotels & Land-Only Umrah by Agility Travels',
    headline: '2026 Umrah Packages From Islamabad & Rawalpindi',
    subheadline:
      'Published PKR pricing for direct Islamabad International Airport (ISB) departures to Jeddah and Madinah — engineered for families across F-6, F-7, Blue Area, DHA, Bahria Town, Rawalpindi, and Chaklala with 100% digital document vault filing.',
    departureSummary:
      'Non-stop Saudi Airlines, PIA, and Airblue flights from ISB to JED/MED, plus seamless Etihad/Emirates via Abu Dhabi & Dubai Umrah combos.',
    airlines: ['Direct Saudi Airlines (ISB–JED/MED)', 'PIA Direct Islamabad', 'Airblue & SereneAir', 'Emirates / Etihad (Dubai & Abu Dhabi Stopover)'],
    localAdvantageTitle: 'Built to Outperform Traditional Blue Area Travel Counters',
    localAdvantagePoints: [
      'No hidden "call for quote" surcharges — every 7-day, 15-day Luxury, 21-day Direct Saudia, and Land-Only rate is published upfront in PKR.',
      'Encrypted online client document folder lets Islamabad, Rawalpindi, Wah Cantt, and Taxila pilgrims upload passports without traffic trips to Blue Area.',
      'Direct Saudi Airlines & 5-star Haram courtyard room blocks (Swissotel, Fairmont, Pullman Zamzam, Hilton Suites) with confirmed BRN numbers.',
    ],
    nearbyAreas: ['Blue Area & F-Sectors', 'DHA Islamabad', 'Bahria Town Phases 1–8', 'Rawalpindi Saddar & Chaklala', 'G-11 / G-13', 'Wah Cantt & Taxila', 'Attock & Jhelum'],
    faqs: [
      {
        question: 'How much do 2026 Umrah packages from Islamabad (ISB) cost?',
        answer:
          '2026 All-Inclusive Umrah packages from Islamabad International Airport (ISB) start at PKR 235,000–265,000 for 7-Day Budget / Group stays, PKR 345,000+ for 7-Day 5-Star / VIP packages near Haram, PKR 308,000–392,000 for 21-Day Direct Saudi Airlines packages, and up to PKR 610,000+ for 15-Day Luxury Double Room packages.',
      },
      {
        question: 'Are direct flights available from Islamabad to Madinah and Jeddah?',
        answer:
          'Yes. Saudi Airlines, PIA, and selected seasonal carriers operate direct ISB–JED and ISB–MED routes. We also arrange Dubai via Umrah multi-city tickets on Emirates and flydubai from Islamabad.',
      },
      {
        question: 'How do Islamabad & Rawalpindi residents submit documents to Agility Travels?',
        answer:
          'You can submit your passport scan, CNIC, and white-background photo online in 3 minutes through our encrypted client document portal (agility/clients vault) and receive digital BRN hotel vouchers, Umrah e-Visa PDFs, and Nusuk permit guidance via WhatsApp and your dashboard.',
      },
      {
        question: 'Do you provide Land & Visa Only Umrah packages for Islamabad travelers with airline miles?',
        answer:
          'Yes. Overseas Pakistanis and Islamabad families booking their own flights can reserve Land & Visa Only packages starting around PKR 85,000 (7 days), PKR 140,000 (14 days), PKR 195,000 (21 days), and PKR 230,000 (25 days).',
      },
    ],
  },
  karachi: {
    slug: 'karachi',
    route: '/umrah-packages-karachi',
    cityName: 'Karachi',
    regionLabel: 'KHI Jinnah International · Shortest Flight to Jeddah',
    airportCode: 'KHI',
    airportName: 'Jinnah International Airport, Karachi',
    heroImage: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Packages from Karachi (KHI) — Economy, 5-Star Haram & 21-Day Direct Saudi Airlines Packages from Jinnah International Airport',
    headline: '2026 Umrah Packages From Karachi',
    subheadline:
      'Shortest direct flight time from Pakistan to Jeddah (under 4 hours) departing Jinnah International Airport (KHI) — featuring transparent 2026 PKR rates for Economy, 21-Day Direct Saudia, 5-Star VIP, Land-Only, and Dubai via Umrah combinations.',
    departureSummary:
      'Multiple daily direct KHI–JED and KHI–MED departures on Saudia, PIA, and flynas, plus frequent flydubai/Emirates Umrah stopovers via Dubai.',
    airlines: ['Direct Saudi Airlines (KHI–JED/MED)', 'flynas & PIA Direct Karachi', 'AirSial & Airblue', 'Emirates / flydubai (KHI–DXB–JED)'],
    localAdvantageTitle: 'Transparent Karachi Umrah Booking Without Hidden Agency Fees',
    localAdvantagePoints: [
      'Direct KHI–JED flights under 4 hours paired with vetted shuttle or walking-distance Makkah & Madinah hotels — ideal for senior citizens.',
      'Full 21-Day Direct Saudi Airlines breakdown (Sharing PKR 308k, Quad 318k, Triple 342k, Double 392k) and Land-Only packages from PKR 85,000.',
      'Fast digital visa submission from DHA, Clifton, Gulshan-e-Iqbal, PECHS, North Nazimabad, and Hyderabad with real-time Visa Status Tracking.',
    ],
    nearbyAreas: ['DHA & Clifton', 'PECHS & Shahrah-e-Faisal', 'Gulshan-e-Iqbal & Gulistan-e-Johar', 'North Nazimabad', 'Bahria Town Karachi', 'Malir Cantt', 'Hyderabad & Sukkur'],
    faqs: [
      {
        question: 'What are the cheapest 2026 Umrah packages from Karachi?',
        answer:
          'All-inclusive 7-Day Budget / Group Umrah packages from Karachi (KHI) start between PKR 235,000 and PKR 265,000 per person (quad sharing or 3-star hotels). For travelers booking their own cheap flynas or Airblue fare from Karachi, our 7-Day Land & Visa Only package starts around PKR 85,000 per person.',
      },
      {
        question: 'How long is the direct flight from Karachi to Jeddah for Umrah?',
        answer:
          'Direct flights from Jinnah International Airport (KHI) to King Abdulaziz International Airport, Jeddah (JED) take approximately 3 hours 45 minutes to 4 hours 15 minutes — the fastest Umrah flight corridor in Pakistan.',
      },
      {
        question: 'Can Karachi pilgrims combine a Dubai visit with their Umrah trip?',
        answer:
          'Yes. Because Karachi has multiple daily Emirates, flydubai, and Air Arabia flights to DXB/SHJ, our Dubai via Umrah packages are among the most affordable in Pakistan, combining a 30-day UAE Visit Visa with your Saudi Umrah e-Visa in one itinerary.',
      },
      {
        question: 'How do I track my Umrah visa from Karachi?',
        answer:
          'Once you submit your passport scan and white-background photo online, your files are stored in your private Agility Travels client folder and you can track every embassy & BRN milestone live at /visa-status.',
      },
    ],
  },
  sargodha: {
    slug: 'sargodha',
    route: '/umrah-packages-sargodha',
    cityName: 'Sargodha',
    regionLabel: 'M-2 Motorway Airport Transfers · LHE & ISB Departures',
    airportCode: 'LHE / ISB',
    airportName: 'Lahore (LHE) & Islamabad (ISB) via M-2 Motorway',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Packages from Sargodha — Complete Family Umrah with LHE & ISB Airport Transfers, BRN Hotels & Saudi Visa by Agility Travels',
    headline: '2026 Umrah Packages From Sargodha',
    subheadline:
      'Dedicated family & group Umrah packages for Sargodha, Bhalwal, Sillanwali, Shahpur, Khushab, and Mandi Bahauddin — pairing direct Lahore (LHE) or Islamabad (ISB) flights with seamless M-2 motorway transfers and 100% online document filing.',
    departureSummary:
      'Choose either Lahore (2.5 hrs via M-2) or Islamabad (2.5 hrs via M-2) direct flights to Jeddah/Madinah with optional private door-to-airport Hiace/Coaster pickup from Sargodha.',
    airlines: ['Direct Saudi Airlines (via LHE or ISB)', 'PIA Direct LHE/ISB–JED/MED', 'AirSial & SereneAir', 'Emirates / flydubai (Dubai via Umrah)'],
    localAdvantageTitle: 'Zero Hassle for Sargodha & Central Punjab Pilgrims',
    localAdvantagePoints: [
      'Same direct Lahore/Islamabad wholesale PKR rates — no extra regional middleman markups for Sargodha families.',
      'Submit passport scans, CNIC, and photos from home in Sargodha via our secure online portal, or visit our Johar Town Lahore office on your way to LHE.',
      'Optional M-2 private family vehicle or group coach transfer directly from Sargodha Satellite Town / University Road to LHE or ISB departure gates.',
    ],
    nearbyAreas: ['Satellite Town Sargodha', 'University Road & Civil Lines', 'Bhalwal & Kot Momin', 'Shahpur & Sillanwali', 'Khushab & Jauharabad', 'Mandi Bahauddin', 'Chiniot & Faisalabad'],
    faqs: [
      {
        question: 'Which airport is best for Umrah packages from Sargodha?',
        answer:
          'Sargodha sits conveniently between both Allama Iqbal International Airport Lahore (LHE) and Islamabad International Airport (ISB) via the M-2 Motorway (~2.5 hours each). We compare flight fares on both airports for your exact travel dates to lock the lowest PKR rate.',
      },
      {
        question: 'What are the 2026 Umrah package rates from Sargodha?',
        answer:
          'Sargodha travelers receive our exact published PKR rates: 7-Day Budget / Group (PKR 235,000–265,000), 7-Day 5-Star / VIP (PKR 345,000+), 21-Day Direct Saudi Airlines (PKR 308,000 Sharing / 318,000 Quad / 342,000 Triple / 392,000 Double), 15-Day Luxury Double Room (up to PKR 610,000+), and Land & Visa Only from PKR 85,000.',
      },
      {
        question: 'Do Sargodha applicants need to travel to Lahore to submit their Umrah visa documents?',
        answer:
          'No. You can upload your passport scan, CNIC, and white-background photo directly through our online Visa Application form. We issue your Saudi Umrah e-Visa, Nusuk guide, flight tickets, and Makkah/Madinah BRN hotel vouchers digitally.',
      },
      {
        question: 'Can Sargodha families book a Dubai via Umrah package?',
        answer:
          'Yes. We arrange combined Dubai stopover + Umrah packages flying Emirates or flydubai out of Lahore (LHE) or Islamabad (ISB), covering both your UAE Visit Visa and Saudi Umrah Visa in one quote.',
      },
    ],
  },
};

const ALL_INCLUSIVE_TIERS: {
  id: string;
  tier: UmrahTierKey;
  name: string;
  duration: string;
  priceDisplay: string;
  priceNumeric: number;
  subnote: string;
  inclusions: string;
}[] = [
  {
    id: '7-day-budget',
    tier: 'budget',
    name: '7-Day Budget / Group Umrah',
    duration: '7 Days',
    priceDisplay: 'PKR 235,000 – 265,000',
    priceNumeric: 235000,
    subnote: 'Quad sharing or 3-star hotels',
    inclusions: 'Return flights, Umrah e-Visa, insurance, Makkah/Madinah hotels & AC transport',
  },
  {
    id: '7-day-vip',
    tier: 'vip',
    name: '7-Day 5-Star / VIP Umrah',
    duration: '7 Days',
    priceDisplay: 'PKR 345,000+',
    priceNumeric: 345000,
    subnote: 'Closer to Haram & upgraded transport',
    inclusions: 'Preferred/direct flights, 5-star near-Haram hotels, Umrah e-Visa & VIP GMC/transfers',
  },
  {
    id: '21-day-saudia',
    tier: 'budget',
    name: '21-Day Direct Saudi Airlines',
    duration: '21 Days',
    priceDisplay: 'PKR 308,000 – 392,000',
    priceNumeric: 308000,
    subnote: 'Sharing 308k · Quad 318k · Triple 342k · Double 392k',
    inclusions: 'Direct Saudi Airlines return flights, Umrah e-Visa, hotels, KSA transport & Ziyarat',
  },
  {
    id: '15-day-luxury',
    tier: 'luxury',
    name: '15-Day Luxury / Double Room',
    duration: '15 Days',
    priceDisplay: 'Up to PKR 610,000+',
    priceNumeric: 610000,
    subnote: '5-star Haram-view double room tier',
    inclusions: 'Premium airline, 5-star Haram-facing double room, Umrah e-Visa & private VIP transfers',
  },
];

const LAND_ONLY_TIERS = [
  { duration: '7 Days', price: 85000, label: 'Starting around PKR 85,000' },
  { duration: '14 Days', price: 140000, label: 'Starting around PKR 140,000' },
  { duration: '21 Days', price: 195000, label: 'Starting around PKR 195,000' },
  { duration: '25 Days', price: 230000, label: 'Starting around PKR 230,000' },
];

const CITY_LINKS: { slug: UmrahCitySlug; label: string; route: string; code: string }[] = [
  { slug: 'lahore', label: 'Lahore', route: '/umrah-packages-lahore', code: 'LHE' },
  { slug: 'islamabad', label: 'Islamabad', route: '/umrah-packages-islamabad', code: 'ISB' },
  { slug: 'karachi', label: 'Karachi', route: '/umrah-packages-karachi', code: 'KHI' },
  { slug: 'sargodha', label: 'Sargodha', route: '/umrah-packages-sargodha', code: 'LHE / ISB' },
];

interface CityUmrahLandingProps {
  city: UmrahCitySlug;
}

export default function CityUmrahLanding({ city }: CityUmrahLandingProps) {
  const cfg = CITY_CONFIGS[city];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Inject page-specific ImageObject JSON-LD for visual SEO indexing
  useEffect(() => {
    const schemaId = `image-object-city-${cfg.slug}`;
    document.getElementById(schemaId)?.remove();
    const script = document.createElement('script');
    script.id = schemaId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      contentUrl: cfg.heroImage,
      name: `${cfg.headline} — Agility Travels`,
      description: cfg.heroImageAlt,
      caption: cfg.heroImageAlt,
      representativeOfPage: true,
      creditText: 'Agility Travels Pakistan',
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById(schemaId)?.remove();
    };
  }, [cfg]);

  const whatsappBase = `https://wa.me/923154256263?text=${encodeURIComponent(
    `Assalam-o-Alaikum, I am inquiring about 2026 Umrah Packages from ${cfg.cityName} (${cfg.airportCode}). Please share available departure dates and room rates.`
  )}`;

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={cfg.faqs} id={`faq-umrah-${cfg.slug}-schema`} />
      <VisaProductSchema
        id={`product-umrah-${cfg.slug}-schema`}
        products={ALL_INCLUSIVE_TIERS.map((t) => ({
          id: `${cfg.slug}-${t.id}`,
          name: `${t.name} from ${cfg.cityName}`,
          description: `${t.inclusions} Departing ${cfg.airportName}.`,
          price: t.priceNumeric,
          priceCurrency: 'PKR',
          url: cfg.route,
          category: `Umrah Packages ${cfg.cityName}`,
          duration: t.duration,
        }))}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Hero Section */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-bold text-[#C2410C] flex flex-wrap items-center gap-2">
                <span>{cfg.regionLabel}</span>
                <span aria-hidden="true">·</span>
                <span>2026 Verified PKR Rates</span>
                <span aria-hidden="true">·</span>
                <span>BRN &amp; Nusuk Compliant</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.08] text-balance">
                {cfg.headline} <span className="text-[#EA580C]">(PKR 2026)</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                {cfg.subheadline}
              </p>

              <div className="neu-inset rounded-2xl p-4 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#111827]">
                  <Plane size={15} className="text-[#EA580C] shrink-0" />
                  <span>Departure Hub: {cfg.airportName}</span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  {cfg.departureSummary}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-slate-700 pt-1">
                  {cfg.airlines.map((airline, i) => (
                    <span key={airline} className="inline-flex items-center gap-1.5">
                      {i > 0 && <span className="text-slate-400" aria-hidden="true">·</span>}
                      <span>{airline}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappBase}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  <span>Get {cfg.cityName} Quote · 0315 425 6263</span>
                </a>
                <Link
                  to="/visa-application?type=umrah"
                  className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <FileText size={14} className="text-[#EA580C]" />
                  <span>Upload Documents Online</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="neu-surface p-2 rounded-[2rem]">
                <div className="relative h-64 sm:h-72 rounded-[1.5rem] overflow-hidden bg-slate-900">
                  <img
                    src={optimizeImageUrl(cfg.heroImage, 900, 80)}
                    alt={cfg.heroImageAlt}
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        Departing {cfg.airportCode}
                      </div>
                      <div className="text-lg font-black leading-tight">
                        All-Inclusive from PKR 235,000
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-slate-300 uppercase">Land Only</div>
                      <div className="text-sm font-black text-emerald-300 tabular-nums">PKR 85,000+</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* City Switcher Strip */}
              <nav aria-label="Switch Pakistan Umrah Departure City" className="neu-inset rounded-2xl p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2 px-1">
                  Compare Departure Cities Across Pakistan
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CITY_LINKS.map((item) => {
                    const active = item.slug === cfg.slug;
                    return (
                      <Link
                        key={item.slug}
                        to={item.route}
                        className={cn(
                          'px-3 py-2 rounded-xl text-center text-xs font-extrabold transition-all whitespace-nowrap',
                          active
                            ? 'bg-[#111827] text-white shadow-sm'
                            : 'bg-white/60 text-slate-700 hover:bg-white hover:text-[#EA580C]'
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </div>
          </div>
        </section>

        {/* Transparent All-Inclusive PKR Pricing Table */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                01. {cfg.cityName} All-Inclusive Rate Card
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                All-Inclusive Umrah Packages From {cfg.cityName} (Flights + Visa + Hotels + Transport)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Verified 2026 per-person PKR tiers departing {cfg.airportName}. Zero hidden booking fees.
              </p>
            </div>
            <Link
              to="/umrah-packages-prices"
              className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Full 2026 Master Price List</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl neu-inset-sm p-2 sm:p-3">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <caption className="sr-only">
                2026 All-Inclusive Umrah Packages and PKR Prices from {cfg.cityName}
              </caption>
              <thead>
                <tr className="border-b border-slate-300/70 text-[11px] font-extrabold text-slate-600">
                  <th scope="col" className="py-3.5 px-4">Package Tier</th>
                  <th scope="col" className="py-3.5 px-4">Duration</th>
                  <th scope="col" className="py-3.5 px-4">Included Services ({cfg.airportCode})</th>
                  <th scope="col" className="py-3.5 px-4">Rate Per Person (PKR)</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Book</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300/50 text-xs">
                {ALL_INCLUSIVE_TIERS.map((tier) => (
                  <tr key={tier.id} className="hover:bg-white/45 transition-colors">
                    <th scope="row" className="py-4 px-4 font-extrabold text-[#111827] align-top">
                      <div className="flex items-start gap-3">
                        <TierIconBadge tier={tier.tier} size="md" />
                        <div>
                          <div>{tier.name}</div>
                          <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {tier.subnote}
                          </div>
                        </div>
                      </div>
                    </th>
                    <td className="py-4 px-4 font-bold text-slate-700 align-top whitespace-nowrap tabular-nums">
                      {tier.duration}
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium align-top max-w-[300px]">
                      <span className="inline-flex items-start gap-1.5">
                        <Check size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tier.inclusions}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <div className="text-base font-black text-[#111827] tabular-nums">
                        {tier.priceDisplay}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Per person · {cfg.cityName}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                      <a
                        href={`https://wa.me/923154256263?text=${encodeURIComponent(
                          `Hi, I want to book the ${tier.name} (${tier.priceDisplay}) from ${cfg.cityName} (${cfg.airportCode}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="neu-orange-btn text-white text-[11px] font-extrabold px-4 py-2 rounded-full inline-flex items-center gap-1 whitespace-nowrap"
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

          {/* Land & Visa Only Strip */}
          <div className="neu-inset rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <TierIconBadge tier="land-only" size="md" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#111827]">
                    Land &amp; Visa Only Umrah Packages From {cfg.cityName} (Without Airfare)
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    Book your own flight ticket — we issue your Saudi Umrah e-Visa, BRN Makkah/Madinah hotels, and KSA transport.
                  </p>
                </div>
              </div>
              <Link
                to="/umrah-without-ticket"
                className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>BRN &amp; Visa-Only Details</span>
                <ArrowRight size={13} />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {LAND_ONLY_TIERS.map((item) => (
                <div
                  key={item.duration}
                  className="bg-white/75 rounded-2xl p-4 border border-slate-200/80"
                >
                  <div className="text-xs font-bold text-slate-500">{item.duration} · No Airfare</div>
                  <div className="text-lg font-black text-[#111827] tabular-nums mt-1">
                    PKR {item.price.toLocaleString()}
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700 mt-1">
                    Visa + BRN Hotels + Bus
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Local Advantage + Dubai via Umrah Cross-Sell */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 neu-surface-lg rounded-[2rem] p-6 sm:p-8 space-y-5">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                02. Local Logistics &amp; Coverage
              </div>
              <h2 className="text-2xl font-black text-[#111827]">{cfg.localAdvantageTitle}</h2>
            </div>

            <ul className="space-y-3">
              {cfg.localAdvantagePoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-700 font-medium leading-relaxed">
                  <ShieldCheck size={18} className="text-[#EA580C] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-slate-300/60">
              <div className="text-xs font-extrabold text-slate-600 mb-2 flex items-center gap-1.5">
                <MapPin size={14} className="text-[#EA580C]" />
                <span>Serving Pilgrims Across {cfg.cityName} &amp; Surrounding Areas:</span>
              </div>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                {cfg.nearbyAreas.join(' · ')}
              </p>
            </div>
          </div>

          {/* Pillar 2 Spotlight: Dubai via Umrah Visa */}
          <aside className="lg:col-span-5 neu-dark-panel rounded-[2rem] p-6 sm:p-8 text-white flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                <Sparkles size={14} />
                <span>Core Pillar 2 · Multi-Country Pilgrimage</span>
              </div>
              <h2 className="text-2xl font-black text-white leading-tight">
                Combine Dubai + Umrah From {cfg.cityName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Turn your {cfg.airportCode} flight into a memorable 2-country family journey. Stay 2 to 4 nights in Dubai (30-Day UAE Visit Visa from PKR 29,500) before flying onward to Jeddah or Madinah on your Saudi Umrah e-Visa or 1-Year Golden Visa.
              </p>
              <ul className="space-y-2 text-xs text-slate-200 pt-2">
                <li className="flex items-center gap-2">
                  <Building2 size={14} className="text-amber-300 shrink-0" />
                  <span>UAE Visit Visa (30/60 Days) + Saudi Umrah e-Visa bundled</span>
                </li>
                <li className="flex items-center gap-2">
                  <Bus size={14} className="text-amber-300 shrink-0" />
                  <span>Emirates, flydubai &amp; Air Arabia routing from {cfg.airportCode}</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/dubai-via-umrah-visa"
                className="neu-orange-btn px-6 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Explore Dubai via Umrah Visa</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/umrah-golden-visa"
                className="neu-dark-card hover:bg-white/10 px-5 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider"
              >
                1-Year Golden Visa
              </Link>
            </div>
          </aside>
        </section>

        {/* City-Specific FAQs */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-[#111827]">
                {cfg.cityName} Umrah Packages FAQs (2026)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Verified flight, BRN hotel, visa, and PKR pricing answers for {cfg.cityName} travelers.
              </p>
            </div>
            <Link
              to="/packages/umrah"
              className="neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold text-[#111827] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>View Live Umrah Packages</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="space-y-3">
            {cfg.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="neu-inset rounded-2xl overflow-hidden border border-slate-200/70"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-bold text-[#111827] cursor-pointer"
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
