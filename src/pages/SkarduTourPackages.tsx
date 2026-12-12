import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  ChevronDown,
  Clock,
  CloudSun,
  Compass,
  Hotel,
  MapPin,
  MessageCircle,
  Mountain,
  Plane,
  ShieldAlert,
  Waves,
  Wind,
} from 'lucide-react';
import { cn, optimizeImageUrl } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1624522851253-ab05608823f6?q=85&w=1400&auto=format&fit=crop';
const HERO_IMAGE_ALT =
  'Turquoise alpine lake and mountain peaks in Skardu, Gilgit-Baltistan, Pakistan';

const ROUTE_ACCESS_CARDS = [
  {
    icon: Plane,
    badge: 'Fastest Air Route',
    title: 'Daily PIA Flights (ISB & KHI)',
    metric: '$80–$200 one-way',
    detail:
      'Fly directly into Skardu International Airport (KDU) from Islamabad (ISB) or Karachi (KHI) with panoramic Nanga Parbat & Karakoram aerial views.',
  },
  {
    icon: Car,
    badge: 'Overland Adventure',
    title: 'Road via Gilgit & KKH',
    metric: '18–22 hrs + Buffer',
    detail:
      'Travel overland along the Karakoram Highway and Jaglot–Skardu Road via Gilgit. Always allow extra driving margin for mountain weather or landslides.',
  },
  {
    icon: CloudSun,
    badge: 'Essential Planning Tip',
    title: '1-Day Weather Buffer (Both Ends)',
    metric: '+1 Day Pre & Post',
    detail:
      'Because Skardu mountain flights are strictly visual-flight-rules dependent, build a 1-day weather buffer at both ends of your itinerary for flight delays.',
  },
];

const ITINERARY_PHASES = [
  {
    days: 'Day 1–2',
    region: 'Skardu Town & Deosai Plateau',
    highlights: ['Kharpocho Fort (20-min uphill hike)', 'Deosai National Park (2h drive)', 'Sheosar Lake'],
    seasonNote: 'Deosai open June – mid-October',
    summary:
      'Arrive in Skardu and acclimatize with a rewarding 20-minute uphill walk to Kharpocho Fort overlooking the Indus River. On Day 2, drive 2 hours up to Deosai National Park (June–mid-October) to walk beside turquoise alpine Sheosar Lake.',
  },
  {
    days: 'Day 3–4',
    region: 'Shigar Valley, Kachura & Cold Deserts',
    highlights: [
      'Shigar Valley & Shigar Fort',
      'Sarfaranga Cold Desert',
      'Upper & Lower Kachura Lakes (Shangrila)',
      'Katpana Cold Desert Sunsets',
    ],
    seasonNote: 'Lakeside Boating & Desert Dunes',
    summary:
      'Explore historic Shigar Valley, centuries-old Shigar Fort, and the high-altitude sand dunes of Sarfaranga Cold Desert. Spend afternoons boating across Upper and Lower Kachura Lakes (Shangrila) and catching golden sunset views over Katpana Cold Desert.',
  },
  {
    days: 'Day 5–7',
    region: 'Khaplu, Kharmang, Satpara & Basho',
    highlights: [
      'Khaplu Palace (3 hrs east)',
      'Kharmang Valley & Manthoka Waterfall',
      'Seasonal Paragliding',
      'Satpara Lake Carved Stone Buddhas & Basho Meadow',
    ],
    seasonNote: 'Hiking, Boating & Alpine Trekking',
    summary:
      'Head 3 hours east to majestic Khaplu Palace, continue into Kharmang Valley to hike Manthoka Waterfall (with seasonal paragliding flights nearby), take a boat ride across Satpara Lake to the ancient carved stone Buddhas, and finish with alpine forest trekking in Basho Meadow.',
  },
];

const SKARDU_PACKAGES = [
  {
    id: 'skardu-7-day-prado-tz-fuel',
    badge: 'Most Popular Charter',
    title: '7-Day Private Prado TZ (With Fuel)',
    scope: 'Private 4x4 Prado TZ + Mountain Driver + Full Fuel Allocation',
    perGroupPrice: '145,000 PKR',
    priceNumeric: 145000,
    perPersonNote: '29,000–36,000 PKR per person (for 4–5 travelers)',
    staysNote: 'Covers all Skardu, Deosai, Shigar, Kachura, Khaplu & Basho tracks',
    whatsappText:
      'Assalam-o-Alaikum, I want to book the 7-Day Private Skardu Prado TZ with Fuel (145,000 PKR total / 29,000-36,000 PKR per person for 4-5 travelers).',
  },
  {
    id: 'skardu-daily-prado-no-fuel',
    badge: 'Flexible Daily Rate',
    title: 'Daily Prado TZ Rental (Without Fuel)',
    scope: 'Dedicated 4x4 Prado TZ + Experienced Baltistan Chauffeur',
    perGroupPrice: '7,000–15,000 PKR / Day',
    priceNumeric: 7000,
    perPersonNote: 'Pay fuel directly as per route distance',
    staysNote: 'Ideal for custom photography, trekking & extended weather-buffer days',
    whatsappText:
      'Assalam-o-Alaikum, I want daily Prado TZ rental rates (7,000-15,000 PKR/day without fuel) for a Skardu trip.',
  },
  {
    id: 'skardu-7-day-economy-group',
    badge: 'Group of 4 Budget',
    title: '7-Day Economy Skardu Tour (Group of 4)',
    scope: 'Clean Verified Guest Houses / 3-Star Lodges + 4x4 Transport + Guided Sightseeing',
    perGroupPrice: '65,000–75,000 PKR',
    priceNumeric: 65000,
    perPersonNote: 'Per person budget (based on group of 4)',
    staysNote: 'Balanced comfort across Skardu Town, Shigar & Kachura',
    whatsappText:
      'Assalam-o-Alaikum, I am interested in the 7-Day Economy Skardu Tour Package (65,000-75,000 PKR per person for a group of 4).',
  },
  {
    id: 'skardu-7-day-premium-resort',
    badge: 'Luxury Heritage & Lake Resorts',
    title: '7-Day Premium Resort Tour (Group of 4)',
    scope: 'Signature Stays at Serena Shigar Fort or Shangrila Resort + Private 4x4 Prado TZ',
    perGroupPrice: '110,000–130,000 PKR',
    priceNumeric: 110000,
    perPersonNote: 'Per person budget (based on group of 4)',
    staysNote: 'Includes luxury heritage suites, lakeside cottages & curated excursions',
    whatsappText:
      'Assalam-o-Alaikum, I am interested in the 7-Day Premium Skardu Resort Package with Serena Shigar Fort / Shangrila Resort (110,000-130,000 PKR per person for 4 travelers).',
  },
];

const SKARDU_FAQS: FAQSchemaItem[] = [
  {
    question: 'How do you reach Skardu from Islamabad or Karachi and how much do flights cost?',
    answer:
      'You can reach Skardu via daily PIA flights from Islamabad (ISB) or Karachi (KHI) costing roughly $80–$200 one-way, or drive overland via Gilgit while allowing extra travel time for potential landslides. Always build a 1-day weather buffer at both ends of your itinerary for flight delays.',
  },
  {
    question: 'When is Deosai National Park open to visit Sheosar Lake?',
    answer:
      'Deosai National Park is accessible from June through mid-October. It sits roughly a 2-hour drive from Skardu Town, letting you walk around Sheosar Lake during the summer wildflowers and clear alpine season.',
  },
  {
    question: 'How much does a 7-day private Prado TZ cost in Skardu?',
    answer:
      'A 7-day private Prado TZ with fuel costs 145,000 PKR total (about 29,000–36,000 PKR per person when split among 4–5 travelers). Daily Prado rentals without fuel run 7,000–15,000 PKR/day depending on season and route terrain.',
  },
  {
    question: 'What is the per-person budget for a 7-day Skardu tour for a group of 4?',
    answer:
      'For a group of 4 travelers, per-person 7-day Skardu budgets run 65,000–75,000 PKR for Economy stays, or 110,000–130,000 PKR for Premium packages featuring heritage and lakefront stays such as Serena Shigar Fort or Shangrila Resort.',
  },
  {
    question: 'Where can you do boating and paragliding during a 7-day Skardu itinerary?',
    answer:
      'Boating is popular at Upper and Lower Kachura Lakes (Shangrila) and on Satpara Lake (with boat rides toward the carved stone Buddhas). Seasonal paragliding is available around Kharmang Valley and Manthoka Waterfall alongside hiking and alpine trekking in Basho Meadow.',
  },
];

export default function SkarduTourPackages() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedPhase, setSelectedPhase] = useState<number>(0);

  useEffect(() => {
    const schemaId = 'image-object-skardu-tours';
    document.getElementById(schemaId)?.remove();
    const script = document.createElement('script');
    script.id = schemaId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      contentUrl: HERO_IMAGE,
      name: 'Skardu (Gilgit-Baltistan): Boating, Paragliding & 7-Day Prado Packages',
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
      <FAQSchema items={SKARDU_FAQS} id="faq-skardu-packages-schema" />
      <VisaProductSchema
        id="product-skardu-packages-schema"
        products={SKARDU_PACKAGES.map((pkg) => ({
          id: pkg.id,
          name: pkg.title,
          description: `${pkg.scope}. ${pkg.staysNote}.`,
          price: pkg.priceNumeric,
          priceCurrency: 'PKR',
          url: '/skardu-tour-packages',
          category: 'Skardu & Northern Pakistan Tour Package',
          duration: pkg.id.includes('daily') ? '1 Day' : '7 Days',
        }))}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Hero Section */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-bold text-[#C2410C] flex flex-wrap items-center gap-2">
                <span>Northern Pakistan Expedition</span>
                <span aria-hidden="true">·</span>
                <span>Gilgit-Baltistan</span>
                <span aria-hidden="true">·</span>
                <span>ISB / KHI Flights &amp; Overland</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.08] text-balance">
                Skardu (Gilgit-Baltistan): <span className="text-[#EA580C]">Boating, Paragliding</span> &amp; 7-Day Prado Packages
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                Skardu combines turquoise glacial lakes, high-altitude cold deserts, historic forts, and towering mountain plateaus. Plan your 7-day expedition with private Prado TZ charters, Deosai National Park excursions, Kachura &amp; Satpara boating, and stays at Serena Shigar Fort or Shangrila Resort.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`https://wa.me/923154256263?text=${encodeURIComponent(
                    'Assalam-o-Alaikum, I want a custom quote for a 7-Day Skardu Tour & Prado TZ Package (Boating, Paragliding, Deosai & Shigar).'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  <span>Book Skardu Tour · 0315 425 6263</span>
                </a>
                <Link
                  to="/packages/domestic-group"
                  className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Compass size={14} className="text-[#EA580C]" />
                  <span>All Northern Pakistan Tours</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="neu-surface p-2 rounded-[2rem]">
                <div className="relative h-72 sm:h-80 rounded-[1.5rem] overflow-hidden bg-slate-900">
                  <img
                    src={optimizeImageUrl(HERO_IMAGE, 1100, 85)}
                    alt={HERO_IMAGE_ALT}
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                    <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                      Glacial Lakes · Cold Deserts · Alpine Plateaus
                    </div>
                    <div className="text-lg font-black leading-tight">
                      7-Day Skardu Budget from PKR 65,000 / Person
                    </div>
                    <div className="text-xs text-slate-200 font-medium">
                      Private Prado TZ w/ Fuel: PKR 145,000 · Premium Resort Tier: PKR 110k–130k
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Routes & Access Section */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-8 md:p-10 space-y-6">
          <div>
            <div className="text-xs font-bold text-[#EA580C] uppercase tracking-wider mb-1">
              01. Routes &amp; Access Logistics
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              Flying vs. Overland Road Access to Skardu
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 max-w-3xl">
              Reach Skardu via daily PIA flights from Islamabad or Karachi ($80–$200 one-way) or by road via Gilgit (allow extra time for landslides). Always build a 1-day weather buffer at both ends for flight delays.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROUTE_ACCESS_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="neu-surface rounded-[24px] p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-11 h-11 rounded-2xl neu-inset-sm flex items-center justify-center text-[#EA580C]">
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 neu-surface-sm rounded-full text-[#111827]">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#111827]">{card.title}</h3>
                  <div className="text-xs font-black text-[#C2410C]">{card.metric}</div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">{card.detail}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7-Day Itinerary & Activities */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-8 md:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#EA580C] uppercase tracking-wider mb-1">
                02. 7-Day Itinerary &amp; Activities
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                Kharpocho, Deosai, Shigar, Kachura, Khaplu &amp; Basho
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Explore forts, cold desert dunes, turquoise lakes, seasonal paragliding, and alpine meadows across a balanced 7-day schedule.
              </p>
            </div>

            <div className="neu-inset p-1.5 rounded-full inline-flex items-center gap-1 self-start">
              {ITINERARY_PHASES.map((phase, idx) => (
                <button
                  key={phase.days}
                  type="button"
                  onClick={() => setSelectedPhase(idx)}
                  className={cn(
                    'px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap',
                    selectedPhase === idx
                      ? 'bg-[#111827] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#111827]'
                  )}
                >
                  {phase.days}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ITINERARY_PHASES.map((phase, idx) => {
              const isSelected = selectedPhase === idx;
              return (
                <div
                  key={phase.days}
                  onClick={() => setSelectedPhase(idx)}
                  className={cn(
                    'rounded-[24px] p-6 transition-all cursor-pointer flex flex-col justify-between gap-4',
                    isSelected
                      ? 'neu-dark-panel text-white ring-2 ring-[#F97316]/60'
                      : 'neu-surface text-[#111827] hover:-translate-y-0.5'
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider',
                          isSelected
                            ? 'bg-[#F97316] text-white'
                            : 'neu-inset-sm text-[#EA580C]'
                        )}
                      >
                        {phase.days}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] font-bold uppercase tracking-wider',
                          isSelected ? 'text-orange-300' : 'text-slate-500'
                        )}
                      >
                        {phase.seasonNote}
                      </span>
                    </div>

                    <h3 className={cn('text-lg font-black', isSelected ? 'text-white' : 'text-[#111827]')}>
                      {phase.region}
                    </h3>

                    <p
                      className={cn(
                        'text-xs font-medium leading-relaxed',
                        isSelected ? 'text-slate-200' : 'text-slate-600'
                      )}
                    >
                      {phase.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-400/20 flex flex-wrap gap-1.5">
                    {phase.highlights.map((spot) => (
                      <span
                        key={spot}
                        className={cn(
                          'px-2.5 py-1 rounded-full text-[10px] font-bold',
                          isSelected
                            ? 'bg-white/10 text-slate-100'
                            : 'neu-inset-sm text-slate-700'
                        )}
                      >
                        {spot}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {[
              {
                icon: Waves,
                title: 'Kachura & Satpara Boating',
                desc: 'Boat across Upper/Lower Kachura Lakes (Shangrila) and Satpara Lake to view the ancient carved stone Buddhas.',
              },
              {
                icon: Wind,
                title: 'Manthoka Paragliding',
                desc: 'Experience hiking and seasonal tandem paragliding above Kharmang Valley and Manthoka Waterfall.',
              },
              {
                icon: Mountain,
                title: 'Deosai & Sheosar Lake',
                desc: 'Cross the high-altitude plateau of Deosai National Park (June–mid-October), 2 hours from Skardu.',
              },
              {
                icon: MapPin,
                title: 'Twin Cold Deserts',
                desc: 'Catch golden desert sunsets over Sarfaranga and Katpana Cold Deserts framed by snow-capped peaks.',
              },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <div key={act.title} className="neu-inset-sm rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-[#111827] font-extrabold text-xs">
                    <Icon size={15} className="text-[#EA580C] shrink-0" />
                    <span>{act.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{act.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Packages & Stays Table */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-8 md:p-10 space-y-6">
          <div>
            <div className="text-xs font-bold text-[#EA580C] uppercase tracking-wider mb-1">
              03. Packages, Prado TZ Charters &amp; Resort Stays (PKR)
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              7-Day Skardu Prado TZ &amp; Group Budget Breakdown
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 max-w-3xl">
              Compare private 4x4 Prado TZ transport charters (with or without fuel) alongside complete 7-day group-of-4 Economy and Premium resort packages featuring Serena Shigar Fort or Shangrila Resort.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SKARDU_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className="neu-surface rounded-[24px] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full neu-inset-sm text-[10px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                      {pkg.badge}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                      <Clock size={12} />
                      <span>{pkg.id.includes('daily') ? 'Daily Rental' : '7 Days / 6 Nights'}</span>
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#111827]">{pkg.title}</h3>
                  <p className="text-xs font-semibold text-slate-700">{pkg.scope}</p>

                  <div className="neu-inset-sm rounded-2xl p-4 space-y-1">
                    <div className="text-2xl font-black text-[#111827]">{pkg.perGroupPrice}</div>
                    <div className="text-xs font-extrabold text-[#EA580C]">{pkg.perPersonNote}</div>
                    <div className="text-[11px] text-slate-600 font-medium pt-1 flex items-center gap-1.5">
                      <Hotel size={13} className="text-[#1E293B] shrink-0" />
                      <span>{pkg.staysNote}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`https://wa.me/923154256263?text=${encodeURIComponent(pkg.whatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 neu-orange-btn px-5 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <MessageCircle size={14} />
                    <span>Reserve on WhatsApp</span>
                  </a>
                  <Link
                    to="/contact"
                    className="neu-btn px-4 py-3 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Custom Quote</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="neu-dark-panel rounded-2xl p-5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert size={20} className="text-[#FB923C] shrink-0 mt-0.5" />
              <p className="text-xs text-slate-200 font-medium leading-relaxed">
                <strong className="text-white">Altitude &amp; Buffer Note:</strong> Sheosar Lake &amp; Deosai sit above 4,100m (open June–mid-October). Keep 1 extra buffer day before and after PIA flights (ISB/KHI) to ensure smooth connections.
              </p>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors"
            >
              Speak With Lahore Desk
            </Link>
          </div>
        </section>

        {/* FAQs */}
        <section className="neu-surface-lg rounded-[2rem] p-6 sm:p-8 md:p-10 space-y-5">
          <div>
            <div className="text-xs font-bold text-[#EA580C] uppercase tracking-wider mb-1">
              04. Skardu Travel FAQs
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
              Common Questions on Flights, Prado Costs &amp; Seasons
            </h2>
          </div>

          <div className="space-y-3">
            {SKARDU_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="neu-surface rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-extrabold text-[#111827]">{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={cn(
                        'text-[#EA580C] shrink-0 transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-slate-600 font-medium leading-relaxed border-t border-slate-300/40 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-300/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <Calendar size={15} className="text-[#EA580C]" />
              <span>Peak Deosai Season: June – mid-October · All-Year Valley Tours Available</span>
            </div>
            <Link
              to="/packages/domestic-group"
              className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse All Northern Pakistan Group Packages</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
