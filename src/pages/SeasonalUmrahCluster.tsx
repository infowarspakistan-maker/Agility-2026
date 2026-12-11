import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  FileText,
  MapPin,
  MessageCircle,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { cn, optimizeImageUrl } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';
import TierIconBadge, { UmrahTierKey } from '@/src/components/TierIconBadge';
import { CITY_LINKS } from './CityUmrahLanding';

export type SeasonalClusterSlug = 'ramzan' | '21-days' | 'budget' | 'hajj-2026-2027';

interface ClusterTier {
  id: string;
  tier: UmrahTierKey;
  title: string;
  duration: string;
  priceDisplay: string;
  priceNumeric: number;
  subnote: string;
  highlights: string[];
}

interface ClusterConfig {
  slug: SeasonalClusterSlug;
  route: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  subtitle: string;
  heroImage: string;
  heroAlt: string;
  badgeTop: string;
  badgeBottom: string;
  counterNote: string;
  sectionLabel: string;
  tiers: ClusterTier[];
  faqs: FAQSchemaItem[];
}

const CLUSTER_CONFIGS: Record<SeasonalClusterSlug, ClusterConfig> = {
  ramzan: {
    slug: 'ramzan',
    route: '/ramzan-umrah-packages',
    eyebrow: 'Seasonal Pillar · 1st, 2nd & Last 10 Nights (3rd Ashra)',
    title: 'Ramzan Umrah Packages 2026',
    titleAccent: 'Pakistan (PKR)',
    subtitle:
      'Compare confirmed 1st Ashra, 2nd Ashra, and Last 10 Nights (Laylatul Qadr & Eid) Ramzan Umrah Packages from Lahore, Islamabad, Karachi, Rawalpindi, Sialkot, Faisalabad, Multan, and Sargodha with BRN-verified Makkah & Madinah hotels.',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroAlt:
      'Ramzan Umrah Packages 2026 Pakistan — Masjid al-Haram Last 10 Nights Ashra Packages by Agility Travels',
    badgeTop: 'Ramzan 2026 Allocations',
    badgeBottom: '1st Ashra from PKR 295,000',
    counterNote:
      'Unlike Blue Area counters quoting vague Ramzan estimates, Agility locks confirmed hotel BRN numbers before ticket issuance across all 3 Ashras.',
    sectionLabel: '01. Ashra-by-Ashra Ramzan Umrah Rate Card (2026)',
    tiers: [
      {
        id: 'ramzan-1st-ashra',
        tier: 'budget',
        title: '1st Ashra Ramzan Umrah (Days 1–10)',
        duration: '10 – 14 Days',
        priceDisplay: 'From PKR 295,000',
        priceNumeric: 295000,
        subnote: 'Quad / Sharing · LHE, ISB, KHI & Feeder Hubs',
        highlights: [
          'Calmest Haram crowd flow in early Ramzan',
          'Return flights + Umrah e-Visa + KSA insurance',
          'BRN hotels + Sahoor/Iftar scheduling guidance',
        ],
      },
      {
        id: 'ramzan-2nd-ashra',
        tier: 'vip',
        title: '2nd Ashra Ramzan Umrah (Days 11–20)',
        duration: '10 – 14 Days',
        priceDisplay: 'From PKR 335,000',
        priceNumeric: 335000,
        subnote: 'Economy Shuttle or Walking Near-Haram',
        highlights: [
          'Balanced mid-Ramzan rates across Quad/Triple',
          'Makkah & Madinah Ziyarat + AC coach transfers',
          'Option to pair 30-day Dubai stopover en route',
        ],
      },
      {
        id: 'ramzan-3rd-ashra',
        tier: 'luxury',
        title: 'Last 10 Nights (3rd Ashra & Eid)',
        duration: '10 – 14 Days',
        priceDisplay: 'From PKR 485,000',
        priceNumeric: 485000,
        subnote: 'Confirmed BRN · Clock Tower / Haram Courtyard Options',
        highlights: [
          'Guaranteed Laylatul Qadr & Eid-ul-Fitr in Haramain',
          'Pre-allocated hotel beds protected from peak spikes',
          '24/7 WhatsApp & Madinah/Makkah ground team',
        ],
      },
      {
        id: 'ramzan-full-month',
        tier: 'land-only',
        title: 'Full Ramzan Stay / Land & Visa Only',
        duration: '15 – 30 Days',
        priceDisplay: 'Custom / From PKR 140k Land',
        priceNumeric: 140000,
        subnote: 'Book early for Double/Triple family suites',
        highlights: [
          'Complete Shaban + Ramzan or Land-Only visa support',
          'Ideal for families bringing their own airline miles',
          'Nusuk Rawdah appointment walkthrough included',
        ],
      },
    ],
    faqs: [
      {
        question: 'When should Pakistani families book Ramzan Umrah Packages 2026?',
        answer:
          'We recommend booking 1st and 2nd Ashra seats 45–60 days ahead and Last 10 Nights (3rd Ashra) packages 60–90 days in advance so verified BRN rooms near Masjid al-Haram are locked before peak fare increases.',
      },
      {
        question: 'Are Sahoor and Iftar meals included in Ramzan Umrah packages?',
        answer:
          'Breakfast/Sahoor and Iftar options depend on the hotel tier (3-star standard vs 5-star Haram courtyard half-board). Every quote states exact meal inclusions clearly in writing.',
      },
      {
        question: 'Can we perform Ramzan Umrah from Islamabad, Lahore, or Karachi?',
        answer:
          'Yes. We run departures from all 8 major Pakistani hubs: Lahore, Islamabad, Karachi, Rawalpindi, Sialkot, Faisalabad, Multan, and Sargodha.',
      },
    ],
  },
  '21-days': {
    slug: '21-days',
    route: '/21-days-umrah-package',
    eyebrow: 'Extended Stay Pillar · Direct Saudi Airlines (SV)',
    title: '21 Days Umrah Package 2026',
    titleAccent: 'Direct Saudia (PKR)',
    subtitle:
      'Transparent 21-Day Direct Saudi Airlines Umrah Package rates from across Pakistan: Sharing PKR 308,000, Quad PKR 318,000, Triple PKR 342,000, and Double PKR 392,000 — complete with return flights, Umrah e-Visa, BRN hotels, and guided Ziyarat.',
    heroImage: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
    heroAlt:
      '21 Days Umrah Package 2026 on Direct Saudi Airlines from Lahore, Islamabad & Karachi — Agility Travels',
    badgeTop: 'Direct Saudi Airlines',
    badgeBottom: 'From PKR 308,000 (Sharing)',
    counterNote:
      'Clear per-person Sharing (308k), Quad (318k), Triple (342k), and Double (392k) pricing published upfront — outperforming Lahore Expo-area group quotes.',
    sectionLabel: '01. 21-Day Room Occupancy Rate Card (Direct Flights)',
    tiers: [
      {
        id: '21d-sharing',
        tier: 'budget',
        title: '21-Day Direct Saudi Airlines — Sharing',
        duration: '21 Days',
        priceDisplay: 'PKR 308,000',
        priceNumeric: 308000,
        subnote: 'Per person · Most economical 21-day direct rate',
        highlights: [
          'Direct return Saudi Airlines flight from LHE/ISB/KHI',
          'Makkah & Madinah verified hotels + Saudi e-Visa',
          'AC Jeddah–Makkah–Madinah bus + Ziyarat tours',
        ],
      },
      {
        id: '21d-quad',
        tier: 'budget',
        title: '21-Day Direct Saudi Airlines — Quad (4-Bed)',
        duration: '21 Days',
        priceDisplay: 'PKR 318,000',
        priceNumeric: 318000,
        subnote: 'Per person · Ideal for families of four',
        highlights: [
          'Private 4-bed family room allocation in both cities',
          'Confirmed BRN hotel vouchers before ticketing',
          'Nusuk app & Rawdah slot assistance included',
        ],
      },
      {
        id: '21d-triple',
        tier: 'vip',
        title: '21-Day Direct Saudi Airlines — Triple (3-Bed)',
        duration: '21 Days',
        priceDisplay: 'PKR 342,000',
        priceNumeric: 342000,
        subnote: 'Per person · Balanced 3-bed family comfort',
        highlights: [
          'Dedicated 3-bed room with shorter walk/shuttle access',
          'Direct SV baggage allowance + Zamzam facility',
          'Online passport vault & fast visa tracking',
        ],
      },
      {
        id: '21d-double',
        tier: 'luxury',
        title: '21-Day Direct Saudi Airlines — Double (2-Bed)',
        duration: '21 Days',
        priceDisplay: 'PKR 392,000',
        priceNumeric: 392000,
        subnote: 'Per person · Couples & senior citizens',
        highlights: [
          'Private 2-bed room throughout 21-day pilgrimage',
          'Priority wheelchair & elder arrival coordination',
          'Option to upgrade either hotel to 5-star Haram view',
        ],
      },
    ],
    faqs: [
      {
        question: 'How many nights are spent in Makkah and Madinah on a 21-Day Umrah Package?',
        answer:
          'Standard 21-Day itineraries divide the stay into 10–11 nights in Makkah and 9–10 nights in Madinah (allowing full 40 prayers in Masjid an-Nabawi when schedule permits), with flexible family splits available.',
      },
      {
        question: 'Is baggage and Zamzam water included on Direct Saudi Airlines 21-day packages?',
        answer:
          'Yes. Standard Saudia economy fares include checked baggage plus permitted Zamzam bottle carriage at JED/MED return check-in per airline rules.',
      },
      {
        question: 'Can travelers from Sialkot, Faisalabad, Sargodha, or Multan join the 21-day package?',
        answer:
          'Yes. We book direct KHI/ISB/LHE departures or seamless feeder transfers from Sialkot, Faisalabad, Sargodha, Rawalpindi, and Multan at the exact published rates.',
      },
    ],
  },
  budget: {
    slug: 'budget',
    route: '/budget-umrah-packages',
    eyebrow: 'Economy Pillar · Best-Value 7 to 25 Day Options',
    title: 'Budget Umrah Packages 2026',
    titleAccent: 'Economy PKR Deals',
    subtitle:
      'Affordable, verified Budget & Cheap Umrah Packages 2026 across Pakistan starting from PKR 235,000–265,000 All-Inclusive or PKR 85,000 Land & Visa Only — zero surprise hotel downgrades or hidden agency charges.',
    heroImage: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
    heroAlt:
      'Budget Umrah Packages 2026 Pakistan — Cheap Economy & Land-Only Umrah Deals from Agility Travels',
    badgeTop: 'Economy Value',
    badgeBottom: 'All-In 235k · Land-Only 85k',
    counterNote:
      'Every budget package ships with verifiable BRN Makkah & Madinah hotel vouchers before departure so economy never means uncertainty.',
    sectionLabel: '01. Economy All-Inclusive & Land-Only Tier Comparison',
    tiers: [
      {
        id: 'budget-7d-all-in',
        tier: 'budget',
        title: '7-Day Budget / Group All-Inclusive',
        duration: '7 Days',
        priceDisplay: 'PKR 235,000 – 265,000',
        priceNumeric: 235000,
        subnote: 'Flights + Visa + 3-Star / Shuttle Hotels + Bus',
        highlights: [
          'Lowest all-in Umrah entry price in 2026',
          'Return economy flights from LHE, ISB, KHI, MUX, SKT',
          'Saudi Umrah e-Visa + medical insurance included',
        ],
      },
      {
        id: 'budget-7d-land-only',
        tier: 'land-only',
        title: '7-Day Land & Visa Only (No Airfare)',
        duration: '7 Days',
        priceDisplay: 'From PKR 85,000',
        priceNumeric: 85000,
        subnote: 'Bring your own cheap flynas / Airblue ticket',
        highlights: [
          'Umrah e-Visa + BRN hotels + KSA intercity bus',
          '14-Day PKR 140k · 21-Day 195k · 25-Day 230k options',
          'Ideal for expats & airline-promo hunters',
        ],
      },
      {
        id: 'budget-14d-economy',
        tier: 'budget',
        title: '14-Day Economy Family Saver',
        duration: '14 Days',
        priceDisplay: 'From PKR 268,000',
        priceNumeric: 268000,
        subnote: 'Quad / Sharing · 24/7 Haram Shuttle Hotels',
        highlights: [
          'Two full weeks splitting Makkah and Madinah',
          'Dedicated Makkah & Madinah Ziyarat excursions',
          'Digital document submission from any city',
        ],
      },
      {
        id: 'budget-visa-only',
        tier: 'land-only',
        title: 'Umrah Visa Only Price 2026',
        duration: '90-Day Validity',
        priceDisplay: 'PKR 56,000',
        priceNumeric: 56000,
        subnote: 'Or 1-Year Multiple-Entry Golden Visa at PKR 45,000',
        highlights: [
          'Official Saudi Umrah e-Visa + mandatory insurance',
          '3–4 working day processing via digital upload',
          'Available across all 8 Pakistan cities',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why are some agencies cheaper on WhatsApp than Agility Budget Umrah rates?',
        answer:
          'Some unlicensed dealers quote unconfirmed hotel beds or omit visa insurance and airport taxes until the final invoice. Agility includes return flights, official Saudi Umrah e-Visa, health insurance, BRN hotels, and AC transport transparently in PKR.',
      },
      {
        question: 'Which month is cheapest for a Budget Umrah Package from Pakistan?',
        answer:
          'Post-Hajj Muharram/Safar and shoulder periods outside school breaks and Ramzan offer the lowest flight and hotel rates (often right around PKR 235,000 all-in or PKR 85,000 land-only).',
      },
      {
        question: 'Are shuttle hotels far from Masjid al-Haram?',
        answer:
          'Economy shuttle properties typically sit 1.2 km to 2.5 km from Haram with 24-hour complimentary air-conditioned shuttle buses running continuously for every prayer.',
      },
    ],
  },
  'hajj-2026-2027': {
    slug: 'hajj-2026-2027',
    route: '/hajj-packages-2026-2027',
    eyebrow: 'Hajj Advisory Pillar · Private, Short & VIP Maktab A/B',
    title: 'Hajj Packages 2026 & 2027',
    titleAccent: 'Pakistan Registration',
    subtitle:
      'Transparent pre-consultation and priority seat registration for Private, Short Executive (14–18 Days), and Standard VIP Hajj Packages 2026 & 2027 from Karachi, Lahore, Islamabad, and across Pakistan.',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroAlt:
      'Hajj Packages 2026 & 2027 Pakistan — Private & VIP Maktab A/B Consultation by Agility Travels',
    badgeTop: 'Hajj 2026 & 2027 Desk',
    badgeBottom: 'Maktab A/B & Short Hajj',
    counterNote:
      'Built to give Lahore, Islamabad, and Karachi families transparent Maktab A vs B camp comparisons and early Nusuk/biometric preparation.',
    sectionLabel: '01. Private & VIP Hajj 2026–2027 Package Pathways',
    tiers: [
      {
        id: 'hajj-short-vip',
        tier: 'luxury',
        title: 'Short Executive Private Hajj (14–18 Days)',
        duration: '14 – 18 Days',
        priceDisplay: 'Pre-Register Quote',
        priceNumeric: 1450000,
        subnote: 'Maktab A · 5-Star Near-Haram Makkah & Madinah',
        highlights: [
          'Built for professionals & elders wanting zero-walk hotels',
          'Maktab A VIP Mina tents near Jamarat + upgraded Arafat',
          'Dedicated bilingual religious scholar & medical coordination',
        ],
      },
      {
        id: 'hajj-standard-private',
        tier: 'vip',
        title: 'Standard Private Hajj (20–25 Days)',
        duration: '20 – 25 Days',
        priceDisplay: 'Pre-Register Quote',
        priceNumeric: 1150000,
        subnote: 'Maktab B · Direct KHI, LHE & ISB Departures',
        highlights: [
          'Balanced duration across Makkah, Madinah & Aziziyah',
          'Full MORA/Saudi biometric & Tasheer readiness checks',
          'All domestic KSA trains / VIP buses & meals covered',
        ],
      },
      {
        id: 'hajj-family-suite',
        tier: 'luxury',
        title: 'Family Suite Private Hajj 2027 Early List',
        duration: '18 – 28 Days',
        priceDisplay: 'Early Seat Priority',
        priceNumeric: 1350000,
        subnote: '2027 Waitlist · Double/Triple Haram-Facing Options',
        highlights: [
          'Reserve family quota priority before 2027 MORA release',
          'Guaranteed passport expiry & Mehram verification check',
          'Transparent USD/PKR milestone schedule in writing',
        ],
      },
    ],
    faqs: [
      {
        question: 'When should we start preparing for Hajj Packages 2026 & 2027 in Pakistan?',
        answer:
          'Private Hajj quotas under MORA and Saudi Nusuk Hajj sell out rapidly once announced. Pre-registering 6–10 months ahead ensures your machine-readable passport, vaccination certificates, and biometric profiles are ready immediately.',
      },
      {
        question: 'What is the difference between Maktab A and Maktab B in Private Hajj?',
        answer:
          'Maktab A places your Mina camps closest to Jamarat with upgraded tent hospitality, premium catering, and shorter walking distances during the 5 days of Hajj. Maktab B offers standard air-conditioned Mina camps at a lower overall cost.',
      },
      {
        question: 'Which Pakistani cities do your Hajj consultations cover?',
        answer:
          'We handle pre-consultation, document verification, and departure coordination for pilgrims flying from Karachi (KHI), Lahore (LHE), Islamabad (ISB), Rawalpindi, Multan, Sialkot, Faisalabad, and Sargodha.',
      },
    ],
  },
};

interface SeasonalUmrahClusterProps {
  cluster: SeasonalClusterSlug;
}

export default function SeasonalUmrahCluster({ cluster }: SeasonalUmrahClusterProps) {
  const cfg = CLUSTER_CONFIGS[cluster];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    setHeroImgFailed(false);
    setOpenFaq(0);
  }, [cluster]);

  useEffect(() => {
    const schemaId = `image-object-cluster-${cfg.slug}`;
    document.getElementById(schemaId)?.remove();
    const script = document.createElement('script');
    script.id = schemaId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      contentUrl: cfg.heroImage,
      name: `${cfg.title} — Agility Travels`,
      description: cfg.heroAlt,
      caption: cfg.heroAlt,
      representativeOfPage: true,
      creditText: 'Agility Travels Pakistan',
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById(schemaId)?.remove();
    };
  }, [cfg]);

  const whatsappUrl = `https://wa.me/923154256263?text=${encodeURIComponent(
    `Assalam-o-Alaikum, I am inquiring about ${cfg.title} (2026) from Pakistan. Please share available dates and PKR rates.`
  )}`;

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={cfg.faqs} id={`faq-cluster-${cfg.slug}-schema`} />
      <VisaProductSchema
        id={`product-cluster-${cfg.slug}-schema`}
        products={cfg.tiers.map((t) => ({
          id: t.id,
          name: t.title,
          description: `${t.subnote}. ${t.highlights.join('. ')}.`,
          price: t.priceNumeric,
          priceCurrency: 'PKR',
          url: cfg.route,
          category: cfg.title,
          duration: t.duration,
        }))}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Hero */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-bold text-[#C2410C] flex flex-wrap items-center gap-2">
                <span>{cfg.eyebrow}</span>
                <span aria-hidden="true">·</span>
                <span>All 8 Pakistan Cities</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.08] text-balance">
                {cfg.title} <span className="text-[#EA580C]">{cfg.titleAccent}</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                {cfg.subtitle}
              </p>

              <div className="neu-inset rounded-2xl p-4 border border-slate-200/80 text-xs font-medium text-slate-700 flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-[#EA580C] shrink-0 mt-0.5" />
                <span>{cfg.counterNote}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp Quote · 0315 425 6263</span>
                </a>
                <Link
                  to="/visa-application"
                  className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <FileText size={14} className="text-[#EA580C]" />
                  <span>Submit Documents Online</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="neu-surface p-2 rounded-[2rem]">
                <div className="relative h-64 sm:h-72 rounded-[1.5rem] overflow-hidden bg-slate-900">
                  {!heroImgFailed ? (
                    <img
                      src={optimizeImageUrl(cfg.heroImage, 900, 80)}
                      alt={cfg.heroAlt}
                      className="w-full h-full object-cover"
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#9A3412] flex items-center justify-center p-6 text-center">
                      <span className="text-sm font-bold text-slate-200">{cfg.title}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        {cfg.badgeTop}
                      </div>
                      <div className="text-lg font-black leading-tight tabular-nums">
                        {cfg.badgeBottom}
                      </div>
                    </div>
                    <div className="text-right text-[11px] font-bold text-slate-200">
                      BRN &amp; Nusuk Ready
                    </div>
                  </div>
                </div>
              </div>

              {/* Cluster Quick-Switcher */}
              <nav aria-label="Switch Umrah and Hajj Seasonal Clusters" className="neu-inset rounded-2xl p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2 px-1">
                  Seasonal &amp; Value Clusters
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { slug: 'ramzan', label: 'Ramzan Ashra', route: '/ramzan-umrah-packages' },
                    { slug: '21-days', label: '21-Day Direct', route: '/21-days-umrah-package' },
                    { slug: 'budget', label: 'Budget Economy', route: '/budget-umrah-packages' },
                    { slug: 'hajj-2026-2027', label: 'Hajj 2026–2027', route: '/hajj-packages-2026-2027' },
                  ].map((navItem) => {
                    const active = navItem.slug === cfg.slug;
                    return (
                      <Link
                        key={navItem.slug}
                        to={navItem.route}
                        className={cn(
                          'px-3 py-2 rounded-xl text-center text-xs font-extrabold transition-all whitespace-nowrap',
                          active
                            ? 'bg-[#111827] text-white shadow-sm'
                            : 'bg-white/60 text-slate-700 hover:bg-white hover:text-[#EA580C]'
                        )}
                      >
                        {navItem.label}
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </div>
          </div>
        </section>

        {/* Tier Cards Grid */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">{cfg.sectionLabel}</div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                Published 2026 Package Tiers &amp; Inclusions
              </h2>
            </div>
            <Link
              to="/umrah-packages-prices"
              className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Full 2026 Master PKR Rate Card</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {cfg.tiers.map((tier) => (
              <div
                key={tier.id}
                className="neu-inset rounded-3xl p-6 border border-slate-200/80 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <TierIconBadge tier={tier.tier} size="md" />
                      <div>
                        <h3 className="text-base sm:text-lg font-black text-[#111827] leading-snug">
                          {tier.title}
                        </h3>
                        <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                          {tier.subnote}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-600 whitespace-nowrap tabular-nums">
                      {tier.duration}
                    </span>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-700 font-medium">
                    {tier.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-300/60 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">Per Person Rate</div>
                    <div className="text-lg font-black text-[#111827] tabular-nums">
                      {tier.priceDisplay}
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/923154256263?text=${encodeURIComponent(
                      `Hi, I want details and availability for ${tier.title} (${tier.priceDisplay}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neu-orange-btn text-white text-xs font-extrabold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Book Now</span>
                    <ArrowRight size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* All 8 Pakistan Departure Cities */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                02. Book From Your Nearest Pakistan City
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111827]">
                Departures Available Across All 12 Regional Hubs
              </h2>
            </div>
            <Link
              to="/dubai-via-umrah-visa"
              className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Add Dubai Stopover Combo</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CITY_LINKS.map((c) => (
              <Link
                key={c.slug}
                to={c.route}
                className="neu-inset rounded-2xl p-4 hover:bg-white/60 transition-colors flex flex-col justify-between gap-1"
              >
                <div className="flex items-center justify-between gap-1 text-sm font-black text-[#111827]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} className="text-[#EA580C] shrink-0" />
                    <span>Umrah {c.label}</span>
                  </span>
                  <ArrowRight size={13} className="text-[#EA580C] shrink-0" />
                </div>
                <div className="text-[11px] font-bold text-slate-500">Airport: {c.code}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-[#111827]">{cfg.title} FAQs</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Official answers from Agility Travels, 2nd Floor 315 Block N, Johar Town, Lahore.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <Plane size={14} className="text-[#EA580C]" />
              <span>LHE · ISB · KHI · SKT · LYP · MUX</span>
            </div>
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
