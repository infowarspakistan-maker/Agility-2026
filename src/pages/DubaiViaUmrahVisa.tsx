import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Globe,
  MessageCircle,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { cn, optimizeImageUrl } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';
import TierIconBadge from '@/src/components/TierIconBadge';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop';
const HERO_IMAGE_ALT =
  'Dubai via Umrah Visa & 2026 Multi-Country Umrah Packages via Dubai from Lahore, Islamabad, Karachi & Sargodha | Agility Travels Pakistan';

const VISA_PATHWAYS = [
  {
    name: '30-Day UAE Visit Visa + Saudi Umrah e-Visa (Recommended)',
    processing: '24–48 hrs UAE · 3–4 days KSA',
    dubaiStay: '2 to 29 Nights in Dubai / Abu Dhabi',
    umrahStay: '7 to 25 Nights in Makkah & Madinah',
    bestFor: 'Pakistani families wanting sightseeing in Dubai + full Umrah with zero transit restrictions',
    visaPricePkr: 'PKR 29,500 (UAE) + Umrah Package',
  },
  {
    name: '60-Day UAE Visit Visa + 1-Year Saudi Golden Visa',
    processing: '2–3 days UAE · Fast-track KSA',
    dubaiStay: 'Up to 60 Days Flexible UAE Entry',
    umrahStay: 'Multiple Entries · Up to 90 Days/Stay',
    bestFor: 'Business travelers, expat relatives in Dubai & frequent pilgrims across Lahore, Islamabad & Karachi',
    visaPricePkr: 'PKR 44,000 (UAE) + PKR 45,000 (KSA)',
  },
  {
    name: '96-Hour UAE Transit / Stopover + Umrah Package',
    processing: '3–5 working days (Airline-Linked)',
    dubaiStay: 'Up to 96 Hours (4 Days Max)',
    umrahStay: '7 to 21 Days in Makkah & Madinah',
    bestFor: 'Short Emirates or flydubai stopovers (strict confirmed onward DXB–JED/MED ticket required)',
    visaPricePkr: 'Airline-Dependent · Quote on WhatsApp',
  },
];

const COMBO_PACKAGES = [
  {
    id: '12-day-dubai-umrah-economy',
    tier: 'budget' as const,
    name: '12-Day Dubai + Umrah Combo (3 Nights Dubai · 9 Nights KSA)',
    route: 'LHE / ISB / KHI → Dubai (DXB) → Jeddah / Madinah → Pakistan',
    hotels: '3-Star Deira/Bur Dubai + 3-Star Makkah & Madinah Hotels',
    visas: '30-Day UAE Visit Visa + Saudi Umrah e-Visa + Health Insurance',
    priceDisplay: 'From PKR 325,000',
    priceNumeric: 325000,
    subnote: 'Per person · Quad/Sharing basis · Flights & Visas Included',
  },
  {
    id: '14-day-dubai-umrah-family',
    tier: 'vip' as const,
    name: '14-Day Family Dubai + 5-Star Umrah Combo (4 Nights Dubai · 10 Nights KSA)',
    route: 'LHE / ISB / KHI → Dubai (DXB) → Madinah / Jeddah → Pakistan',
    hotels: '4-Star Downtown/Sheikh Zayed Road + 5-Star Near-Haram Hotels',
    visas: '30-Day UAE Visit Visa + Saudi Umrah e-Visa + Private KSA Transfers',
    priceDisplay: 'From PKR 445,000',
    priceNumeric: 445000,
    subnote: 'Per person · Direct Emirates / flydubai + Saudia routing',
  },
  {
    id: 'dubai-umrah-land-visa-only',
    tier: 'land-only' as const,
    name: 'Dubai + Umrah Land & Dual-Visa Only (Without Airfare)',
    route: 'Bring your own Emirates / flydubai / Air Arabia multi-city ticket',
    hotels: '3 Nights Dubai Hotel + 7–14 Nights BRN Makkah & Madinah Hotels',
    visas: '30-Day UAE Visit Visa + Saudi Umrah e-Visa + Airport Transfers',
    priceDisplay: 'From PKR 145,000',
    priceNumeric: 145000,
    subnote: 'Per person · Ideal for airline miles or self-booked fares',
  },
];

const SAMPLE_ITINERARY = [
  {
    days: 'Days 1–3',
    city: 'Dubai, UAE',
    detail:
      'Depart Lahore (LHE), Islamabad (ISB), or Karachi (KHI) on Emirates/flydubai. Clear UAE immigration with your pre-approved UAE Visit Visa. Enjoy Burj Khalifa, Dubai Mall, Desert Safari, or family visits.',
  },
  {
    days: 'Days 4–8',
    city: 'Makkah al-Mukarramah',
    detail:
      'Direct 2.5-hour flight from Dubai (DXB) to Jeddah (JED). Wear Ihram at Miqat before landing, clear Saudi immigration via your Umrah e-Visa, and transfer to your BRN-verified Makkah hotel to perform Umrah.',
  },
  {
    days: 'Days 9–12',
    city: 'Madinah al-Munawwarah & Return',
    detail:
      'Travel by Haramain High-Speed Train or AC VIP coach to Madinah. Guided Ziyarat, Rawdah permit assistance via Nusuk, and return flight to Pakistan (LHE, ISB, or KHI).',
  },
];

const DUBAI_UMRAH_FAQS: FAQSchemaItem[] = [
  {
    question: 'Can Pakistani passport holders perform Umrah via Dubai in 2026?',
    answer:
      'Yes. Pakistani passport holders departing from Lahore, Islamabad, Karachi, or Sargodha (via LHE/ISB) can legally combine a Dubai visit with Umrah by obtaining both a UAE Visit Visa (30 or 60 days, or airline-linked 96-hour transit visa) and a Saudi Umrah e-Visa or 1-Year Saudi Multiple-Entry Golden Visa. Agility Travels processes both visas together.',
  },
  {
    question: 'Is a 96-hour UAE transit visa or a 30-day UAE visit visa better for Dubai via Umrah?',
    answer:
      'For Pakistani travelers in 2026, a 30-day UAE Visit Visa (PKR 29,500) is generally faster and more reliable than a 96-hour transit visa because it does not lock you to a single airline ticket class and allows flexible 2-to-29-night family stays in Dubai or Abu Dhabi before flying onward to Jeddah or Madinah.',
  },
  {
    question: 'How much does a 12-Day Dubai via Umrah package cost from Pakistan?',
    answer:
      'All-inclusive 12-Day Dubai + Umrah combo packages (3 nights Dubai + 9 nights Makkah & Madinah with flights, both visas, and hotels) start from approximately PKR 325,000 per person. Land & Dual-Visa Only packages (without airfare) start from PKR 145,000 per person.',
  },
  {
    question: 'Can I travel by road from Dubai to Makkah for Umrah on a Pakistani passport?',
    answer:
      'Road travel by bus/car across the Al Batha UAE–Saudi border is only practical for UAE residents or travelers holding an eligible multiple-entry Saudi visa with approved land-port entry. For most Pakistan-based pilgrims, flying DXB/SHJ to Jeddah or Madinah (2.5 hours) is significantly faster, smoother, and cost-effective.',
  },
  {
    question: 'What documents are required for the Dubai via Umrah visa combo?',
    answer:
      'You need a Pakistani passport valid for at least 6 months, 1 clear white-background passport photo, CNIC front/back scan, and basic family/hotel details. Upload everything online in minutes via Agility Travels Visa Hub.',
  },
];

export default function DubaiViaUmrahVisa() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const schemaId = 'image-object-dubai-via-umrah';
    document.getElementById(schemaId)?.remove();
    const script = document.createElement('script');
    script.id = schemaId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      contentUrl: HERO_IMAGE,
      name: 'Dubai via Umrah Visa & Packages from Pakistan 2026 — Agility Travels',
      description: HERO_IMAGE_ALT,
      caption: HERO_IMAGE_ALT,
      representativeOfPage: true,
      creditText: 'Agility Travels Pakistan',
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById(schemaId)?.remove();
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-24 md:pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={DUBAI_UMRAH_FAQS} id="faq-dubai-via-umrah-schema" />
      <VisaProductSchema
        id="product-dubai-via-umrah-schema"
        products={[
          ...COMBO_PACKAGES.map((pkg) => ({
            id: pkg.id,
            name: pkg.name,
            description: `${pkg.route}. ${pkg.hotels}. ${pkg.visas}.`,
            price: pkg.priceNumeric,
            priceCurrency: 'PKR',
            url: '/dubai-via-umrah-visa',
            category: 'Dubai via Umrah Visa Package',
            duration: '12–14 Days',
          })),
          {
            id: 'uae-30-day-visit-visa-umrah',
            name: '30-Day Dubai Visit Visa (UAE) for Umrah Stopover',
            description: 'Fast 24–48 hour UAE tourist e-Visa from Pakistan for combining Dubai with Umrah.',
            price: 29500,
            priceCurrency: 'PKR',
            url: '/dubai-via-umrah-visa',
            category: 'UAE Visit Visa',
            duration: '30 Days',
          },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Hero */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-bold text-[#C2410C] flex flex-wrap items-center gap-2">
                <span>2026 Multi-Country Pillar</span>
                <span aria-hidden="true">·</span>
                <span>UAE Visit Visa + Saudi Umrah e-Visa</span>
                <span aria-hidden="true">·</span>
                <span>LHE · ISB · KHI · Sargodha</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.08] text-balance">
                Dubai via Umrah Visa &amp; <span className="text-[#EA580C]">Combo Packages</span> (2026)
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                Perform Umrah and explore Dubai in one seamless trip from Pakistan. Agility Travels coordinates your 30/60-Day UAE Visit Visa (or 96-hour stopover), Saudi Umrah e-Visa or 1-Year Golden Visa, multi-city Emirates/flydubai flights, and verified Dubai + Haram hotels.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`https://wa.me/923154256263?text=${encodeURIComponent(
                    'Assalam-o-Alaikum, I want a quote for a Dubai via Umrah Visa & Combo Package (2026) from Pakistan.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp Dual-Visa Quote · 0315 425 6263</span>
                </a>
                <Link
                  to="/visa-application?type=uae"
                  className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <FileText size={14} className="text-[#EA580C]" />
                  <span>Apply Online (UAE + Umrah)</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="neu-surface p-2 rounded-[2rem]">
                <div className="relative h-72 rounded-[1.5rem] overflow-hidden bg-slate-900">
                  <img
                    src={optimizeImageUrl(HERO_IMAGE, 900, 80)}
                    alt={HERO_IMAGE_ALT}
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                    <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                      2 Countries · 1 Coordinated Desk
                    </div>
                    <div className="text-lg font-black leading-tight">
                      12-Day Dubai + Umrah from PKR 325,000
                    </div>
                    <div className="text-xs text-slate-200 font-medium">
                      30-Day UAE Visa PKR 29,500 · Dual-Visa Land-Only from PKR 145,000
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visa Pathway Comparison Table */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6">
          <div>
            <div className="text-xs font-bold text-[#EA580C] mb-1">
              01. Pakistani Passport Visa Rules Explained Clearly
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              Compare 2026 Dubai via Umrah Visa Pathways
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              Unlike vague agency listings, here is the exact difference between a 96-hour transit visa, a 30-day UAE visit visa, and a 60-day + 1-year Golden Visa combination.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl neu-inset-sm p-2 sm:p-3">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <caption className="sr-only">
                2026 Dubai via Umrah Visa Pathway Comparison for Pakistani Travelers
              </caption>
              <thead>
                <tr className="border-b border-slate-300/70 text-[11px] font-extrabold text-slate-600">
                  <th scope="col" className="py-3.5 px-4">Visa Pathway</th>
                  <th scope="col" className="py-3.5 px-4">Processing</th>
                  <th scope="col" className="py-3.5 px-4">Dubai &amp; KSA Stay Window</th>
                  <th scope="col" className="py-3.5 px-4">Best Suited For</th>
                  <th scope="col" className="py-3.5 px-4">Starting Cost (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300/50 text-xs">
                {VISA_PATHWAYS.map((row) => (
                  <tr key={row.name} className="hover:bg-white/45 transition-colors">
                    <th scope="row" className="py-4 px-4 font-extrabold text-[#111827] align-top max-w-[230px]">
                      {row.name}
                    </th>
                    <td className="py-4 px-4 font-bold text-slate-700 align-top whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} className="text-[#EA580C] shrink-0" />
                        <span>{row.processing}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium align-top space-y-1">
                      <div><strong>UAE:</strong> {row.dubaiStay}</div>
                      <div><strong>KSA:</strong> {row.umrahStay}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium align-top max-w-[250px]">
                      {row.bestFor}
                    </td>
                    <td className="py-4 px-4 font-black text-[#111827] align-top tabular-nums whitespace-nowrap">
                      {row.visaPricePkr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Combo Packages + Sample Itinerary */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6">
          <div>
            <div className="text-xs font-bold text-[#EA580C] mb-1">
              02. Turnkey Multi-Country Packages
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              2026 Dubai + Umrah Packages (PKR Rates)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              Available from Lahore (LHE), Islamabad (ISB), Karachi (KHI), and Sargodha (via M-2 transfers).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {COMBO_PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className="neu-inset rounded-3xl p-6 border border-slate-200/80 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <TierIconBadge tier={pkg.tier} size="md" />
                    <h3 className="text-base font-black text-[#111827] leading-snug">{pkg.name}</h3>
                  </div>

                  <div className="space-y-2 text-xs text-slate-700 font-medium">
                    <div className="flex items-start gap-2">
                      <Plane size={14} className="text-[#EA580C] shrink-0 mt-0.5" />
                      <span>{pkg.route}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Building2 size={14} className="text-[#1E293B] shrink-0 mt-0.5" />
                      <span>{pkg.hotels}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <ShieldCheck size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pkg.visas}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-300/60 space-y-3">
                  <div>
                    <div className="text-xl font-black text-[#111827] tabular-nums">
                      {pkg.priceDisplay}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                      {pkg.subnote}
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/923154256263?text=${encodeURIComponent(
                      `Hi, I want details on the ${pkg.name} (${pkg.priceDisplay}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neu-orange-btn w-full py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Book Combo on WhatsApp</span>
                    <ArrowRight size={13} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* 12-Day Sample Itinerary */}
          <div className="neu-dark-panel rounded-3xl p-6 sm:p-8 text-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Globe size={14} />
                  <span>Sample 12-Day Multi-Country Flow</span>
                </div>
                <h3 className="text-xl font-black text-white mt-1">
                  Pakistan → Dubai → Makkah &amp; Madinah → Pakistan
                </h3>
              </div>
              <Link
                to="/umrah-packages-prices"
                className="text-xs font-extrabold text-amber-300 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Compare Standard Umrah PKR Rates</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SAMPLE_ITINERARY.map((step) => (
                <div key={step.days} className="neu-dark-card rounded-2xl p-4 space-y-2">
                  <div className="text-xs font-black text-[#FB923C] tabular-nums">{step.days}</div>
                  <div className="text-sm font-extrabold text-white">{step.city}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Departure Cities Cross-Links + Document Checklist */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 neu-surface-lg rounded-[2rem] p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-black text-[#111827]">
              Documents Required for Dubai via Umrah Visa
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 font-medium">
              <li className="flex items-start gap-2.5">
                <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>Clear color scan of Pakistani Passport (minimum 6 months validity)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>1 recent passport-size photograph with plain white background</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>CNIC front &amp; back scan (plus B-Form / FRC for traveling children)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>All files stored privately in your encrypted Agility Travels client document vault</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/visa-application?type=uae"
                className="neu-orange-btn px-6 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>Upload Documents Now</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 neu-surface-lg rounded-[2rem] p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-black text-[#111827]">
              Depart From Your Nearest Pakistan Hub
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              Explore our regional 2026 Umrah package rates and direct airport schedules across Pakistan &amp; Azad Kashmir:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Umrah Packages Lahore (LHE)', to: '/umrah-packages-lahore' },
                { label: 'Umrah Packages Islamabad (ISB)', to: '/umrah-packages-islamabad' },
                { label: 'Umrah Packages Karachi (KHI)', to: '/umrah-packages-karachi' },
                { label: 'Umrah Packages Peshawar (PEW)', to: '/umrah-packages-peshawar' },
                { label: 'Umrah Packages KPK & Swabi', to: '/umrah-packages-kpk' },
                { label: 'Umrah Package Azad Kashmir', to: '/umrah-packages-azad-kashmir' },
                { label: 'Umrah Packages Sindh', to: '/umrah-packages-sindh' },
                { label: 'Umrah Packages Sargodha', to: '/umrah-packages-sargodha' },
              ].map((hub) => (
                <Link
                  key={hub.to}
                  to={hub.to}
                  className="neu-inset rounded-2xl px-4 py-3.5 text-xs font-extrabold text-[#111827] hover:text-[#EA580C] flex items-center justify-between gap-2 transition-colors"
                >
                  <span>{hub.label}</span>
                  <ArrowRight size={13} className="text-[#EA580C] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-10 space-y-6">
          <h2 className="text-2xl font-black text-[#111827]">
            Dubai via Umrah Visa FAQs (Pakistan 2026)
          </h2>
          <div className="space-y-3">
            {DUBAI_UMRAH_FAQS.map((faq, idx) => {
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
