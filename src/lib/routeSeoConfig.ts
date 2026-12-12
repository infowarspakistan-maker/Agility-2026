export interface RouteProductSpec {
  id: string;
  name: string;
  description: string;
  price: number;
  url: string;
  duration?: string;
}

export interface RouteFaqSpec {
  question: string;
  answer: string;
}

export type SitemapSection =
  | 'Core Hub'
  | 'Pillar & Pricing'
  | '12 Regional Hubs'
  | 'Seasonal Clusters'
  | 'Visa & Ritual Guides'
  | 'Directory & Info'
  | 'Legal';

export interface RouteSEOConfig {
  title: string;
  description: string;
  keywords: string;
  noindex?: boolean;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  sitemap?: {
    changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority: string;
    section: SitemapSection;
    imageTitle?: string;
    imageCaption?: string;
  };
  products?: RouteProductSpec[];
  faqs?: RouteFaqSpec[];
}

export const SITE_CANONICAL_DOMAIN = 'https://agilitytravels.com';

export const DEFAULT_SEO_IMAGES = {
  kaaba: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
  madinah: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
  haramCourtyard: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
  dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop',
  finland: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop',
  northernPakistan: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?q=80&w=1200&auto=format&fit=crop',
  expo: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop',
};

export const AUTHORITATIVE_OFFER_CATALOG = [
  {
    id: 'umrah-7-day-budget-group',
    name: '7-Day Budget / Group All-Inclusive Umrah Package',
    description: '7-day all-inclusive Umrah package (flights, visa, quad/3-star hotels, KSA AC transport) from PKR 235,000–265,000.',
    price: 235000,
    url: '/umrah-packages-prices',
    duration: '7 Days',
  },
  {
    id: 'umrah-7-day-5-star-vip',
    name: '7-Day 5-Star / VIP All-Inclusive Umrah Package',
    description: '7-day 5-star Haram courtyard Umrah package with upgraded flights and VIP transfers from PKR 345,000+.',
    price: 345000,
    url: '/umrah-packages-prices',
    duration: '7 Days',
  },
  {
    id: 'umrah-21-day-direct-saudia',
    name: '21-Day Direct Saudi Airlines Umrah Package',
    description: 'Direct Saudi Airlines 21-day Umrah package: PKR 308k sharing, 318k quad, 342k triple, or 392k double.',
    price: 308000,
    url: '/21-days-umrah-package',
    duration: '21 Days',
  },
  {
    id: 'umrah-15-day-luxury-double',
    name: '15-Day Luxury / Double Room Umrah Package',
    description: '15-day luxury 5-star double room Clock Tower & Madinah Umrah package up to PKR 610,000+.',
    price: 610000,
    url: '/umrah-packages-prices',
    duration: '15 Days',
  },
  {
    id: 'umrah-land-only-7-days',
    name: '7-Day Land & Visa Only Umrah Package (Without Airfare)',
    description: 'Land & Visa Only Umrah package without ticket starting around PKR 85,000 per person.',
    price: 85000,
    url: '/umrah-without-ticket',
    duration: '7 Days',
  },
  {
    id: '1-year-umrah-golden-visa',
    name: '1-Year Multiple-Entry Umrah Golden Visa',
    description: '365-day multiple-entry Saudi Tourist & Umrah e-visa with 90-day max stay rules.',
    price: 45000,
    url: '/umrah-golden-visa',
    duration: '365 Days',
  },
  {
    id: 'umrah-visa-only-2026',
    name: 'Umrah Visa Only Price 2026 (Without Ticket)',
    description: 'Official 2026 Saudi Umrah e-visa filing from Pakistan with mandatory Saudi health insurance.',
    price: 56000,
    url: '/umrah-without-ticket',
    duration: '90 Days',
  },
  {
    id: 'dubai-visit-visa-30',
    name: 'Dubai Visit Visa (UAE) 30 Days',
    description: 'Express 24-48 hour UAE Dubai Tourist Visa processed fast from Pakistan.',
    price: 29500,
    url: '/packages/visa',
    duration: '30 Days',
  },
];

export const ROUTE_SEO_MAP: Record<string, RouteSEOConfig> = {
  '/': {
    title: 'Agility Travels | Umrah, Visa & Global Tour Experts',
    description: 'Book Umrah packages, Saudi & Dubai visit visas, Study in Finland admissions, and Northern Pakistan tours with Agility Travels. Call 0315 425 6263 today.',
    keywords: 'Umrah packages Lahore Islamabad Karachi Peshawar Swabi KPK, Umrah package Azad Kashmir Sindh, Saudi Arab visa, Dubai visit visa, Haj 2026, Agility Travels',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '1.0',
      section: 'Core Hub',
      imageTitle: 'Agility Travels — Umrah Packages & Dubai via Umrah Visa across 12 Pakistan & AJK Hubs',
    },
    products: [
      AUTHORITATIVE_OFFER_CATALOG[0],
      AUTHORITATIVE_OFFER_CATALOG[2],
      AUTHORITATIVE_OFFER_CATALOG[5],
      AUTHORITATIVE_OFFER_CATALOG[7],
    ],
  },
  '/umrah-packages-prices': {
    title: '2026 Umrah Packages & PKR Price List | Agility Travels',
    description: 'Compare 2026 Umrah prices in PKR: 7-day budget (235k–265k), VIP (345k+), 21-day Saudia (308k–392k), luxury (610k+), and land-only from PKR 85,000.',
    keywords: 'Umrah package price 2026 Pakistan Azad Kashmir Sindh KPK Peshawar Swabi, 7 day budget Umrah price, 21 day Saudi Airlines Umrah package, land only PKR',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: 'Pillar & Pricing',
      imageTitle: '2026 Umrah Packages & PKR Price List — All-Inclusive & Land-Only from Pakistan',
    },
    products: [
      AUTHORITATIVE_OFFER_CATALOG[0],
      AUTHORITATIVE_OFFER_CATALOG[1],
      AUTHORITATIVE_OFFER_CATALOG[2],
      AUTHORITATIVE_OFFER_CATALOG[3],
      AUTHORITATIVE_OFFER_CATALOG[4],
      {
        id: 'umrah-land-only-14-days',
        name: '14-Day Land & Visa Only Umrah Package (Without Airfare)',
        description: 'Land and Visa only without airfare for 14 days starting around PKR 140,000 per person.',
        price: 140000,
        url: '/umrah-packages-prices',
        duration: '14 Days',
      },
      {
        id: 'umrah-land-only-21-days',
        name: '21-Day Land & Visa Only Umrah Package (Without Airfare)',
        description: 'Land and Visa only without airfare for 21 days starting around PKR 195,000 per person.',
        price: 195000,
        url: '/umrah-packages-prices',
        duration: '21 Days',
      },
      {
        id: 'umrah-land-only-25-days',
        name: '25-Day Land & Visa Only Umrah Package (Without Airfare)',
        description: 'Land and Visa only without airfare for 25 days starting around PKR 230,000 per person.',
        price: 230000,
        url: '/umrah-packages-prices',
        duration: '25 Days',
      },
    ],
    faqs: [
      {
        question: 'What are the 2026 All-Inclusive Umrah package prices from Pakistan?',
        answer: 'All-inclusive Umrah packages (flights, visa, hotels, transport) cost approximately PKR 235,000 to PKR 265,000 for 7-Day Budget/Group, PKR 345,000+ for 7-Day 5-Star/VIP, PKR 308,000 to PKR 392,000 for 21-Day Direct Saudi Airlines, and up to PKR 610,000+ for 15-Day Luxury Double Room.',
      },
      {
        question: 'What are the Land & Visa Only Umrah package prices without airfare?',
        answer: 'Land & Visa Only Umrah packages without airfare start around PKR 85,000 for 7 days, PKR 140,000 for 14 days, PKR 195,000 for 21 days, and PKR 230,000 for 25 days per person.',
      },
    ],
  },
  '/umrah-packages-lahore': {
    title: 'Umrah Package Lahore | 2026 Umrah Packages Lahore',
    description: 'Book 2026 Umrah Package Lahore (LHE) & Umrah Packages Lahore with direct Saudi Airlines, Johar Town HQ visa filing & PKR rates from 235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Lahore, Umrah Packages Lahore, Umrah packages Lahore 2026, 21 day Umrah package Lahore Saudi Airlines, Land only Umrah Lahore',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages from Lahore (LHE) — Direct Saudi Airlines & 5-Star Haram Hotels',
    },
    products: [
      { id: 'lhe-7d-budget', name: '7-Day Budget Umrah Package from Lahore (LHE)', description: 'All-inclusive flights, Umrah visa, hotels & transport departing Lahore.', price: 235000, url: '/umrah-packages-lahore', duration: '7 Days' },
      { id: 'lhe-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Lahore', description: 'Direct LHE-JED/MED Saudia flights: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-lahore', duration: '21 Days' },
      { id: 'lhe-7d-vip', name: '7-Day 5-Star VIP Umrah Package from Lahore', description: 'Near-Haram 5-star hotels, upgraded flights & VIP KSA transport from Lahore.', price: 345000, url: '/umrah-packages-lahore', duration: '7 Days' },
    ],
    faqs: [
      { question: 'What is the 2026 Umrah package price from Lahore with flights?', answer: 'All-inclusive Umrah packages from Lahore (LHE) start from PKR 235,000 to PKR 265,000 (7-day budget), PKR 345,000+ (7-day 5-star VIP), PKR 308,000 to PKR 392,000 (21-day Direct Saudi Airlines), and up to PKR 610,000+ (15-day Luxury Double).' },
    ],
  },
  '/umrah-packages-islamabad': {
    title: 'Umrah Package Islamabad | 2026 Umrah Packages ISB',
    description: 'Compare 2026 Umrah Package Islamabad & Rawalpindi (ISB) with direct Saudia/PIA flights, Ramzan Ashra & 21-day packages from PKR 235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Islamabad, Umrah Packages Islamabad, Umrah Azad Kashmir Mirpur Swabi KPK via ISB, Umrah agency Islamabad Rawalpindi, direct ISB Umrah flights',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages from Islamabad & Rawalpindi (ISB) — Direct Flights & PKR Rates',
    },
    products: [
      { id: 'isb-7d-budget', name: '7-Day Budget Umrah Package from Islamabad (ISB)', description: 'All-inclusive flights from Islamabad International Airport, Umrah e-Visa & hotels.', price: 235000, url: '/umrah-packages-islamabad', duration: '7 Days' },
      { id: 'isb-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Islamabad', description: 'Direct ISB-JED/MED Saudia departures: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-islamabad', duration: '21 Days' },
      { id: 'isb-7d-vip', name: '7-Day 5-Star VIP Umrah Package from Islamabad', description: '5-star Haram courtyard hotels & direct ISB flights for Islamabad & Rawalpindi families.', price: 345000, url: '/umrah-packages-islamabad', duration: '7 Days' },
    ],
    faqs: [
      { question: 'How much do 2026 Umrah packages from Islamabad (ISB) cost?', answer: '2026 All-Inclusive Umrah packages departing Islamabad (ISB) range from PKR 235,000–265,000 (7-day budget) to PKR 345,000+ (7-day VIP) and PKR 308,000–392,000 (21-day Direct Saudi Airlines). Land & Visa Only packages start at PKR 85,000.' },
    ],
  },
  '/umrah-packages-karachi': {
    title: 'Umrah Package Karachi | 2026 Umrah Packages KHI',
    description: 'Explore 2026 Umrah Package Karachi (KHI) with 4-hour direct Jeddah flights, budget PKR 235k, 21-day Saudia & Land-Only deals from PKR 85k. Call 0315 425 6263.',
    keywords: 'Umrah Package Karachi, Umrah Packages Karachi, Umrah Packages Sindh Hyderabad Sukkur, cheap Umrah packages from Karachi, KHI to Jeddah Umrah packages',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages from Karachi (KHI) — Direct Jeddah Flights & Land-Only Umrah',
    },
    products: [
      { id: 'khi-7d-budget', name: '7-Day Budget Umrah Package from Karachi (KHI)', description: 'Direct KHI-JED flights under 4 hours with Umrah e-Visa, hotels & KSA transport.', price: 235000, url: '/umrah-packages-karachi', duration: '7 Days' },
      { id: 'khi-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Karachi', description: 'Direct KHI Saudi Airlines package: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-karachi', duration: '21 Days' },
      { id: 'khi-land-only', name: '7-Day Land & Visa Only Umrah Package from Karachi', description: 'Without airfare: Umrah e-Visa, BRN hotels & KSA ground transfers from PKR 85,000.', price: 85000, url: '/umrah-packages-karachi', duration: '7 Days' },
    ],
    faqs: [
      { question: 'What are the cheapest 2026 Umrah packages from Karachi?', answer: 'All-inclusive 7-Day Budget Umrah packages from Karachi (KHI) start from PKR 235,000–265,000 per person. Land & Visa Only packages (without airfare) start at PKR 85,000.' },
    ],
  },
  '/umrah-packages-sargodha': {
    title: 'Umrah Package Sargodha | 2026 Umrah Packages PKR',
    description: 'Book 2026 family Umrah Package Sargodha with M-2 transfers to Lahore & Islamabad, Ramzan Ashra & 21-day deals from PKR 235k & Land-Only PKR 85k. 0315 425 6263.',
    keywords: 'Umrah Package Sargodha, Umrah Packages Sargodha, Umrah travel agency Sargodha, family Umrah from Sargodha, Sargodha to Lahore airport Umrah',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Package Sargodha & Family Umrah Deals — LHE & ISB Airport Transfers',
    },
    products: [
      { id: 'sgd-7d-budget', name: '7-Day Budget Umrah Package from Sargodha (via LHE/ISB)', description: 'Wholesale Lahore/Islamabad PKR rates with optional M-2 Sargodha transfers & online filing.', price: 235000, url: '/umrah-packages-sargodha', duration: '7 Days' },
      { id: 'sgd-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Sargodha', description: '21-day Saudia flights via LHE or ISB: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-sargodha', duration: '21 Days' },
    ],
    faqs: [
      { question: 'Which airport is best for Umrah packages from Sargodha?', answer: 'Sargodha pilgrims can depart from either Lahore (LHE) or Islamabad (ISB) via the M-2 Motorway (~2.5 hours each). Agility Travels compares both airports to secure the lowest PKR rate.' },
    ],
  },
  '/umrah-packages-sialkot': {
    title: 'Umrah Package Sialkot | 2026 Umrah Packages SKT',
    description: 'Book 2026 Umrah Package Sialkot (SKT) & Gujranwala flights, BRN hotels, 21-day direct packages & Land-Only deals from PKR 85k–235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Sialkot, Umrah Packages Sialkot, Sialkot airport Umrah flights, Gujranwala Umrah packages 2026, Sialkot travel agency Umrah',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Package Sialkot (SKT) & Gujranwala Direct & 1-Stop Umrah Packages',
    },
    products: [
      { id: 'skt-7d-budget', name: '7-Day Budget Umrah Package from Sialkot (SKT)', description: 'All-inclusive Sialkot Airport (SKT) & LHE/Dubai via Umrah connections with BRN hotels.', price: 235000, url: '/umrah-packages-sialkot', duration: '7 Days' },
      { id: 'skt-21d-saudia', name: '21-Day Direct Umrah Package for Sialkot & Gujranwala', description: '21-day Saudia/AirSial options: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-sialkot', duration: '21 Days' },
    ],
    faqs: [
      { question: 'Are Umrah flights available directly from Sialkot International Airport (SKT)?', answer: 'Yes. Sialkot (SKT) serves direct and Gulf-hub flights (AirSial, PIA, flydubai, Emirates) plus 2-hour M-11 motorway access to direct Saudi Airlines flights from Lahore (LHE).' },
    ],
  },
  '/umrah-packages-faisalabad': {
    title: 'Umrah Package Faisalabad | 2026 Umrah Packages LYP',
    description: 'Compare 2026 Umrah Package Faisalabad (LYP) & M-4 Lahore/ISB departures, budget 7-day, 21-day Saudia & Ramzan Ashra tiers from PKR 235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Faisalabad, Umrah Packages Faisalabad, Faisalabad LYP Umrah flights, budget Umrah Faisalabad 2026, family Umrah Faisalabad',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Package Faisalabad (LYP) — M-4 LHE/ISB Transfers & PKR Family Deals',
    },
    products: [
      { id: 'lyp-7d-budget', name: '7-Day Budget Umrah Package from Faisalabad (LYP)', description: 'Transparent 2026 PKR rates via LYP direct/1-stop or M-3/M-4 Lahore airport transfers.', price: 235000, url: '/umrah-packages-faisalabad', duration: '7 Days' },
      { id: 'lyp-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah for Faisalabad', description: 'Published 21-day rates: Sharing 308k, Quad 318k, Triple 342k, Double 392k per person.', price: 308000, url: '/umrah-packages-faisalabad', duration: '21 Days' },
    ],
    faqs: [
      { question: 'What is the 2026 Umrah package price from Faisalabad?', answer: 'Faisalabad pilgrims pay exact transparent PKR pricing: PKR 235,000–265,000 (7-Day Budget), PKR 308,000–392,000 (21-Day Direct Saudi Airlines), PKR 345,000+ (7-Day VIP), and PKR 85,000+ (Land-Only).' },
    ],
  },
  '/umrah-packages-rawalpindi': {
    title: 'Umrah Package Rawalpindi | 2026 Umrah Packages ISB',
    description: 'Reserve 2026 Umrah Package Rawalpindi (Saddar, Chaklala, Bahria) via ISB direct flights, 5-star Haram hotels & wholesale PKR rates from 235k. 0315 425 6263.',
    keywords: 'Umrah Package Rawalpindi, Umrah Packages Rawalpindi, Rawalpindi Umrah travel agency, Saddar Chaklala Umrah packages, ISB Umrah deals 2026',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Package Rawalpindi (ISB) — Saddar, Chaklala & Bahria Direct Flights',
    },
    products: [
      { id: 'rwp-7d-budget', name: '7-Day Budget Umrah Package from Rawalpindi (via ISB)', description: 'Direct Islamabad Airport departures with online visa filing for Rawalpindi families.', price: 235000, url: '/umrah-packages-rawalpindi', duration: '7 Days' },
      { id: 'rwp-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Rawalpindi', description: 'Direct ISB-JED flights: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-rawalpindi', duration: '21 Days' },
    ],
    faqs: [
      { question: 'Do Rawalpindi residents need to visit Blue Area Islamabad to book?', answer: 'No. Rawalpindi families across Saddar, Chaklala, Bahria Town, and Satellite Town can upload passports online in 3 minutes and depart directly via ISB with digital BRN hotel vouchers.' },
    ],
  },
  '/umrah-packages-multan': {
    title: 'Umrah Package Multan | 2026 Umrah Packages MUX',
    description: 'Book 2026 Umrah Package Multan (MUX) direct flights for South Punjab families, budget PKR 235k, 21-day packages & Land-Only from PKR 85k. Call 0315 425 6263.',
    keywords: 'Umrah Package Multan, Umrah Packages Multan, Multan MUX direct Umrah flights, South Punjab Umrah packages 2026, Bahawalpur Umrah packages',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Package Multan (MUX) — South Punjab Direct Jeddah & Madinah Flights',
    },
    products: [
      { id: 'mux-7d-budget', name: '7-Day Budget Umrah Package from Multan (MUX)', description: 'Direct & 1-stop MUX flights to Jeddah/Madinah for Multan, Bahawalpur & DG Khan.', price: 235000, url: '/umrah-packages-multan', duration: '7 Days' },
      { id: 'mux-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Multan', description: 'Extended 21-day Umrah stay: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-multan', duration: '21 Days' },
    ],
    faqs: [
      { question: 'Can South Punjab families fly directly from Multan International Airport (MUX)?', answer: 'Yes. Saudi Airlines, PIA, flydubai, and Airblue operate direct and Gulf-hub flights from Multan (MUX), paired with transparent PKR hotel and visa rates.' },
    ],
  },
  '/umrah-packages-azad-kashmir': {
    title: 'Umrah Package Azad Kashmir | 2026 AJK Packages ISB',
    description: 'Book 2026 Umrah Package Azad Kashmir (Mirpur, Muzaffarabad, Kotli, Bhimber) via Islamabad ISB flights, PKR 235k–610k tiers & online e-Visa. 0315 425 6263.',
    keywords: 'Umrah Package Azad Kashmir, Umrah Packages Azad Kashmir, AJK Umrah packages 2026, Mirpur Azad Kashmir Umrah, Muzaffarabad Umrah packages, Kotli Bhimber Rawalakot Umrah ISB',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages Azad Kashmir (Mirpur, Muzaffarabad, Kotli) via Islamabad Airport',
    },
    products: [
      { id: 'ajk-7d-budget', name: '7-Day Budget Umrah Package Azad Kashmir (via ISB)', description: 'Direct Islamabad ISB flights, Umrah e-Visa & hotels for Mirpur, Muzaffarabad & Kotli.', price: 235000, url: '/umrah-packages-azad-kashmir', duration: '7 Days' },
      { id: 'ajk-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah Azad Kashmir', description: 'Direct ISB–JED Saudia flights: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-azad-kashmir', duration: '21 Days' },
      { id: 'ajk-land-only', name: '7-Day Land & Visa Only Umrah Azad Kashmir', description: 'For UK/overseas AJK families visiting Pakistan or holding own ISB ticket.', price: 85000, url: '/umrah-packages-azad-kashmir', duration: '7 Days' },
    ],
    faqs: [
      { question: 'How do families from Azad Kashmir (Mirpur, Muzaffarabad, Kotli) depart for Umrah?', answer: 'Pilgrims across Azad Kashmir depart via Islamabad International Airport (ISB) on direct Saudi Airlines and PIA flights, with digital passport filing at /visa-application requiring zero Islamabad office visits.' },
    ],
  },
  '/umrah-packages-sindh': {
    title: 'Umrah Package Sindh | 2026 Umrah Packages KHI & Hyd',
    description: 'Compare 2026 Umrah Packages Sindh (Hyderabad, Sukkur, Larkana, Karachi KHI). Budget PKR 235k, 21-Day Direct Saudia & Land-Only from 85k. Call 0315 425 6263.',
    keywords: 'Umrah Package Sindh, Umrah Packages Sindh, Hyderabad Sindh Umrah packages, Sukkur Larkana Mirpurkhas Nawabshah Umrah 2026, Sindh KHI direct Umrah flights',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages Sindh (Hyderabad, Sukkur, Larkana, Karachi KHI) — PKR Rates',
    },
    products: [
      { id: 'sindh-7d-budget', name: '7-Day Budget Umrah Package Sindh (via KHI)', description: 'Direct 4-hour KHI–JED flights with Umrah e-Visa & hotels for Hyderabad, Sukkur & Larkana.', price: 235000, url: '/umrah-packages-sindh', duration: '7 Days' },
      { id: 'sindh-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah from Sindh', description: 'Direct KHI Saudia departures: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-sindh', duration: '21 Days' },
      { id: 'sindh-7d-vip', name: '7-Day 5-Star VIP Umrah Package Sindh', description: 'Haram courtyard 5-star stays & private transport for Sindh families.', price: 345000, url: '/umrah-packages-sindh', duration: '7 Days' },
    ],
    faqs: [
      { question: 'How do interior Sindh families from Hyderabad, Sukkur, and Larkana book Umrah?', answer: 'Submit passports and CNIC scans online from anywhere in Sindh and depart via Jinnah International Airport Karachi (KHI) under 4 hours to Jeddah or via Sukkur (SKZ) feeder flights.' },
    ],
  },
  '/umrah-packages-peshawar': {
    title: 'Umrah Package Peshawar | 2026 Direct PEW Packages',
    description: 'Fly direct for Umrah Package Peshawar (PEW Airport) & Mardan in 2026: Budget PKR 235k, 21-Day Saudia 308k–392k & Ramzan Ashra with e-Visa. Call 0315 425 6263.',
    keywords: 'Umrah Package Peshawar, Umrah Packages Peshawar, PEW direct Umrah flights, Peshawar travel agency Umrah 2026, Mardan Nowshera Charsadda Swabi Umrah',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages Peshawar (PEW Direct Airport) & Mardan Corridor',
    },
    products: [
      { id: 'pew-7d-budget', name: '7-Day Budget Umrah Package from Peshawar (PEW)', description: 'Direct/1-stop PEW flights to Jeddah/Madinah with e-Visa & BRN hotels.', price: 235000, url: '/umrah-packages-peshawar', duration: '7 Days' },
      { id: 'pew-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah Peshawar', description: 'PEW/ISB Saudia departures: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-peshawar', duration: '21 Days' },
      { id: 'pew-7d-vip', name: '7-Day 5-Star VIP Umrah Package Peshawar', description: 'Haram courtyard 5-star hotels & private transport departing Peshawar (PEW).', price: 345000, url: '/umrah-packages-peshawar', duration: '7 Days' },
    ],
    faqs: [
      { question: 'Are direct Umrah flights available from Bacha Khan International Airport Peshawar (PEW)?', answer: 'Yes. Saudi Airlines, PIA, Emirates, Air Arabia, and SalamAir operate flights out of Peshawar (PEW) to Jeddah and Madinah, alongside fast M-1 express access to ISB direct flights.' },
    ],
  },
  '/umrah-packages-kpk': {
    title: 'Umrah Packages KPK & Swabi | Peshawar & ISB Deals',
    description: 'Book 2026 Umrah Packages KPK, Swabi, Mardan, Swat & Abbottabad via PEW & ISB direct flights. Transparent PKR 235k–610k & Land-Only 85k. Call 0315 425 6263.',
    keywords: 'Umrah Packages KPK, Umrah Package Swabi, Swabi Umrah packages 2026, Khyber Pakhtunkhwa Umrah, Mardan Swat Abbottabad Mansehra Haripur Kohat Umrah PEW ISB',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: '12 Regional Hubs',
      imageTitle: '2026 Umrah Packages KPK & Swabi — Khyber Pakhtunkhwa PEW & ISB Direct Departures',
    },
    products: [
      { id: 'kpk-7d-budget', name: '7-Day Budget Umrah Package KPK & Swabi (PEW/ISB)', description: 'Flights, e-Visa & hotels for Swabi, Mardan, Swat, Abbottabad & all KPK districts.', price: 235000, url: '/umrah-packages-kpk', duration: '7 Days' },
      { id: 'kpk-21d-saudia', name: '21-Day Direct Saudi Airlines Umrah KPK & Swabi', description: 'M-1 ISB or PEW departures: Sharing 308k, Quad 318k, Triple 342k, Double 392k.', price: 308000, url: '/umrah-packages-kpk', duration: '21 Days' },
      { id: 'kpk-land-only', name: '7-Day Land & Visa Only Umrah KPK & Swabi', description: 'BRN Makkah/Madinah hotels, e-Visa & AC transport without airfare from PKR 85,000.', price: 85000, url: '/umrah-packages-kpk', duration: '7 Days' },
    ],
    faqs: [
      { question: 'Which airports do Swabi, Mardan, Swat, and Hazara KPK pilgrims use for Umrah?', answer: 'Swabi sits along the M-1 Motorway midway between Peshawar (PEW) and Islamabad (ISB), letting Swabi, Topi, Mardan, Abbottabad, Swat, and Mansehra families choose the lowest PEW or ISB fare with wholesale PKR hotel packages.' },
    ],
  },
  '/ramzan-umrah-packages': {
    title: 'Ramzan Umrah Packages 2026 | Ashra PKR Rates',
    description: 'Compare 1st, 2nd & Last 10 Nights (3rd Ashra) Ramzan Umrah packages 2026 from Lahore, Islamabad, Karachi & across Pakistan with BRN hotels. 0315 425 6263.',
    keywords: 'Ramzan Umrah Package, Ramzan Umrah Packages 2026 Pakistan, Ramzan Umrah Peshawar Swabi KPK Azad Kashmir Sindh, Last 10 Nights Ashra PKR',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: 'Seasonal Clusters',
      imageTitle: 'Ramzan Umrah Packages 2026 — 1st, 2nd & Last 10 Nights Ashra Packages Pakistan',
    },
    products: [
      { id: 'ramzan-1st-ashra', name: '1st Ashra Ramzan Umrah Package (Days 1–10)', description: 'Flights, Saudi Umrah e-Visa, Sahoor/Iftar-ready Makkah & Madinah hotels & AC transport.', price: 295000, url: '/ramzan-umrah-packages', duration: '10–14 Days' },
      { id: 'ramzan-last-ashra', name: 'Last 10 Nights (3rd Ashra) Ramzan Umrah Package', description: 'Laylatul Qadr & Eid in Haramain stay with confirmed BRN hotel blocks across Pakistan.', price: 485000, url: '/ramzan-umrah-packages', duration: '10–14 Days' },
    ],
    faqs: [
      { question: 'When should Pakistani pilgrims book 3rd Ashra (Last 10 Nights) Ramzan Umrah packages?', answer: 'Rooms near Masjid al-Haram for the Last 10 Nights sell out 60–90 days ahead. Locking BRN hotel vouchers early protects against peak Ramzan airfare and Clock Tower rate spikes.' },
    ],
  },
  '/21-days-umrah-package': {
    title: '21 Days Umrah Package 2026 | Direct Saudia PKR',
    description: 'Book 21 Days Umrah Package 2026 on Direct Saudi Airlines from Pakistan: Sharing PKR 308k, Quad 318k, Triple 342k & Double 392k per person. Call 0315 425 6263.',
    keywords: '21 Days Umrah Package, 21 Days Umrah Packages Pakistan Peshawar KPK Swabi Azad Kashmir Sindh, 21 day Direct Saudi Airlines Umrah 2026',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: 'Seasonal Clusters',
      imageTitle: '21 Days Direct Saudi Airlines Umrah Package 2026 — Sharing, Quad, Triple & Double PKR Rates',
    },
    products: [
      { id: '21d-sharing', name: '21 Days Direct Saudi Airlines Umrah (Sharing Room)', description: 'Direct LHE/ISB/KHI Saudia flights, 21-night Makkah & Madinah hotels, visa & transport.', price: 308000, url: '/21-days-umrah-package', duration: '21 Days' },
      { id: '21d-quad', name: '21 Days Direct Saudi Airlines Umrah (Quad 4-Bed)', description: 'Ideal for families of four with Direct Saudi Airlines & Ziyarat.', price: 318000, url: '/21-days-umrah-package', duration: '21 Days' },
      { id: '21d-triple', name: '21 Days Direct Saudi Airlines Umrah (Triple 3-Bed)', description: '3-bed family room occupancy with direct Saudia flights and e-Visa.', price: 342000, url: '/21-days-umrah-package', duration: '21 Days' },
      { id: '21d-double', name: '21 Days Direct Saudi Airlines Umrah (Double 2-Bed)', description: 'Private 2-bed room occupancy for couples or senior parents.', price: 392000, url: '/21-days-umrah-package', duration: '21 Days' },
    ],
    faqs: [
      { question: 'What is included in the 21 Days Direct Saudi Airlines Umrah Package?', answer: 'It includes direct return Saudi Airlines flights from Lahore, Islamabad, Karachi, Peshawar, or feeder cities, Saudi Umrah e-Visa with insurance, 21 nights of Makkah and Madinah hotels, AC coach transfers, and guided Ziyarat.' },
    ],
  },
  '/budget-umrah-packages': {
    title: 'Budget Umrah Packages 2026 | Economy PKR Deals',
    description: 'Explore cheap & Budget Umrah Packages 2026 across Pakistan from PKR 235,000–265,000 All-Inclusive or Land & Visa Only from PKR 85,000. Call 0315 425 6263.',
    keywords: 'Budget Umrah Package, Cheap Umrah Packages Pakistan Azad Kashmir Sindh Peshawar Swabi KPK, Economy Umrah Package 7 day Budget PKR',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: 'Seasonal Clusters',
      imageTitle: 'Budget & Cheap Economy Umrah Packages 2026 Pakistan — PKR 235k All-Inclusive & 85k Land-Only',
    },
    products: [
      { id: 'budget-7d-all-in', name: '7-Day Budget / Economy All-Inclusive Umrah Package', description: 'Quad sharing or 3-star hotels with return flights, Umrah e-Visa, insurance & AC transport.', price: 235000, url: '/budget-umrah-packages', duration: '7 Days' },
      { id: 'budget-7d-land-only', name: '7-Day Economy Land & Visa Only Umrah (No Airfare)', description: 'Lowest entry cost when booking your own flynas or Airblue fare.', price: 85000, url: '/budget-umrah-packages', duration: '7 Days' },
    ],
    faqs: [
      { question: 'How can families get the lowest genuine Budget Umrah Package rate in 2026?', answer: 'Choose Quad sharing occupancy, travel outside peak Ramzan/school holiday weeks, or pair a PKR 85,000 Land & Visa Only package with off-peak low-cost carrier fares from LHE, ISB, KHI, PEW, SKT, LYP, or MUX.' },
    ],
  },
  '/hajj-packages-2026-2027': {
    title: 'Hajj Packages 2026 & 2027 Pakistan | Agility Travels',
    description: 'Compare Private & VIP Hajj Packages 2026–2027 from Lahore, Islamabad & Karachi with MORA-aligned guidance, Mina/Arafat camps & early pre-booking. 0315 425 6263.',
    keywords: 'Hajj Packages 2026, Hajj Packages 2027 Pakistan Azad Kashmir Sindh Peshawar Swabi KPK, Private Hajj Package VIP Maktab A B',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: 'Seasonal Clusters',
      imageTitle: 'Private & VIP Hajj Packages 2026 & 2027 Pakistan — MORA & Maktab A/B Consultation',
    },
    products: [
      { id: 'hajj-short-vip', name: 'Short Executive Private Hajj Package (14–18 Days)', description: '5-star Makkah & Madinah hotels, Maktab A/B Mina camps & guided scholar assistance.', price: 1450000, url: '/hajj-packages-2026-2027', duration: '14–18 Days' },
      { id: 'hajj-standard-private', name: 'Standard Private Hajj Package (20–25 Days)', description: 'Balanced Private Hajj 2026–2027 pre-registration from Lahore, Islamabad, Karachi & Peshawar.', price: 1150000, url: '/hajj-packages-2026-2027', duration: '20–25 Days' },
    ],
    faqs: [
      { question: 'How does Private Hajj 2026 & 2027 pre-registration work in Pakistan?', answer: 'We help families in Punjab, Sindh, KPK, Peshawar, Swabi, and Azad Kashmir shortlist Private/Short Hajj vs Maktab A/B tiers, verify passport validity & biometrics early, and lock priority seat allocations once MORA & Saudi Nusuk Hajj quotas open.' },
    ],
  },
  '/dubai-via-umrah-visa': {
    title: 'Dubai via Umrah Visa & Combo Packages 2026 | Agility',
    description: 'Combine Dubai & Umrah from Pakistan (Lahore, Islamabad, Karachi, Peshawar, KPK, Swabi, Sindh & Azad Kashmir). Dual-visa combos from PKR 325,000.',
    keywords: 'Dubai via Umrah visa Pakistan, Umrah package via Dubai Peshawar Swabi KPK Azad Kashmir Sindh Lahore Karachi Islamabad, UAE Umrah combo 2026',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.dubai,
    sitemap: {
      changefreq: 'daily',
      priority: '0.95',
      section: 'Pillar & Pricing',
      imageTitle: 'Dubai via Umrah Visa & 2026 Multi-Country Combo Packages from 12 Pakistan & AJK Hubs',
    },
    products: [
      { id: 'dubai-umrah-12d', name: '12-Day Dubai + Umrah Combo Package (Pakistan)', description: '3 nights Dubai + 9 nights Makkah & Madinah with UAE Visit Visa, Saudi Umrah e-Visa & flights.', price: 325000, url: '/dubai-via-umrah-visa', duration: '12 Days' },
      { id: 'dubai-umrah-14d-vip', name: '14-Day Family Dubai + 5-Star Umrah Combo', description: '4 nights Dubai + 10 nights 5-star Haram hotels with Emirates/flydubai routing & dual visas.', price: 445000, url: '/dubai-via-umrah-visa', duration: '14 Days' },
      { id: 'dubai-umrah-land-only', name: 'Dubai + Umrah Land & Dual-Visa Only (Without Airfare)', description: '30-Day UAE Visit Visa + Saudi Umrah e-Visa + Dubai & Makkah/Madinah hotels.', price: 145000, url: '/dubai-via-umrah-visa', duration: '12 Days' },
    ],
    faqs: [
      { question: 'Can Pakistani passport holders perform Umrah via Dubai in 2026?', answer: 'Yes. Pakistani travelers departing Lahore, Islamabad, Rawalpindi, Karachi, Sargodha, Sialkot, Faisalabad, or Multan can combine a 30/60-day UAE Visit Visa (from PKR 29,500) with a Saudi Umrah e-Visa or 1-Year Golden Visa through Agility Travels.' },
    ],
  },
  '/packages/all': {
    title: 'All Travel Packages & Visa Services | Agility Travels',
    description: 'Browse all Umrah packages, Haj 2026 deals, Saudi & Dubai visit visas, Corporate Expo tours, and Study Abroad programs. Book online or call 0315 425 6263.',
    keywords: 'travel packages Pakistan, all tours Lahore, visa services, Umrah packages, Agility Travels catalog',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.9',
      section: 'Directory & Info',
    },
  },
  '/packages/umrah': {
    title: 'Umrah Packages & Visa 2026 Lahore | Agility Travels',
    description: 'Book 5-star Umrah packages from Lahore with Haram courtyard hotels, private transfers, and fast Umrah visa processing. Call 0315 425 6263 to reserve.',
    keywords: 'Umrah Visa, Saudi Arab Visa, Umrah 2026, luxury Umrah packages Lahore, 5 star hotels Makkah Madinah',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'daily',
      priority: '0.9',
      section: 'Pillar & Pricing',
    },
    products: [
      { id: '7-day-budget-umrah', name: '7-Day Budget Umrah Package (Lahore)', description: '7-day Umrah package from Lahore including visa, return flights, hotel, and Saudi AC transport.', price: 235000, url: '/packages/umrah', duration: '7 Days' },
      { id: '15-day-luxury-umrah', name: '15-Day Luxury 5-Star Umrah Package (Lahore)', description: '15-day 5-star Clock Tower & Courtyard Umrah package with direct flights and private transport.', price: 610000, url: '/packages/umrah', duration: '15 Days' },
    ],
  },
  '/packages/visa': {
    title: 'Dubai, Saudi & UAE Visa Services | Agility Travels',
    description: 'Apply for Dubai Visit Visa (30/60 days), Saudi Tourist & Business E-Visa, and Schengen guidance fast from Lahore. Call 0315 425 6263 now.',
    keywords: 'Dubai visa Lahore, Saudi Arab Visa, UAE visit visa, Malaysia visa, fast visa processing Pakistan',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.dubai,
    sitemap: {
      changefreq: 'daily',
      priority: '0.9',
      section: 'Visa & Ritual Guides',
    },
    products: [
      { id: 'dubai-30-day-visa', name: 'Dubai Tourist Visa 30 Days (UAE)', description: '24-48 hour Dubai Visit Visa from Lahore with transparent PKR pricing.', price: 29500, url: '/packages/visa', duration: '30 Days' },
      { id: 'dubai-60-day-visa', name: 'Dubai Tourist Visa 60 Days (UAE)', description: 'Extended 60-day UAE visit and family tourist visa processed from Lahore.', price: 44000, url: '/packages/visa', duration: '60 Days' },
      { id: '1-year-saudi-evisa', name: '1-Year Multiple-Entry Saudi Tourist & Umrah Visa', description: '365-day multiple entry Saudi e-visa with 90-day max stay rules.', price: 45000, url: '/umrah-golden-visa', duration: '365 Days' },
    ],
  },
  '/visa-application': {
    title: 'Apply Online for Umrah & UAE Visit Visa | Agility Travels',
    description: 'Submit your Umrah Visa or Dubai / UAE Visit Visa online with required documents (Passport scan, 1 white-background picture, CNIC) or add a visa query instantly.',
    keywords: 'Umrah Visa online apply, UAE Visit Visa online, Dubai visa documents, white background passport photo, Agility Travels',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.dubai,
    sitemap: {
      changefreq: 'daily',
      priority: '0.9',
      section: 'Visa & Ritual Guides',
    },
  },
  '/umrah-golden-visa': {
    title: '1-Year Multiple Entry Umrah Visa Pakistan | Agility Travels',
    description: 'Check 365 day Umrah visa cost Lahore, 90 day stay rules, and Nusuk requirements for the 1-year multiple-entry Saudi Golden Visa. Call 0315 425 6263.',
    keywords: '1 year multiple entry Umrah visa Pakistan, 365 day Umrah visa cost Lahore, Umrah visa 90 day stay rules, Nusuk app requirements',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.9',
      section: 'Visa & Ritual Guides',
    },
    products: [
      { id: 'umrah-golden-visa-365', name: '1-Year Multiple-Entry Umrah Golden Visa (365 Days)', description: '365-day Saudi multiple-entry tourist & Umrah e-visa from Lahore allowing up to 90 days stay per year.', price: 45000, url: '/umrah-golden-visa', duration: '365 Days' },
    ],
  },
  '/umrah-without-ticket': {
    title: 'Umrah Package Without Ticket & Visa Only 2026 | Agility',
    description: 'Book Umrah package from Lahore without ticket or check Umrah visa only price 2026 (PKR 56,000) with Makkah/Madinah BRN hotels and transport.',
    keywords: 'Umrah package from Lahore without ticket, Umrah visa only price 2026, land only Umrah Lahore, Umrah visa BRN',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.9',
      section: 'Visa & Ritual Guides',
    },
    products: [
      { id: 'umrah-visa-only-2026', name: 'Umrah Visa Only Price 2026 (Without Ticket)', description: 'Official 2026 Saudi Umrah e-visa filing from Lahore with mandatory Saudi health insurance.', price: 56000, url: '/umrah-without-ticket', duration: '90 Days' },
      { id: 'umrah-land-only-14d', name: '14-Day Economy Land-Only Umrah Package (Without Ticket)', description: 'Visa, Makkah & Madinah hotels, and AC intercity transport without airfare.', price: 140000, url: '/umrah-without-ticket', duration: '14 Days' },
    ],
  },
  '/nusuk-umrah-2026': {
    title: 'Nusuk App Requirements for Umrah 2026 | Agility Travels',
    description: 'Step-by-step guide to Nusuk app requirements for Umrah 2026, Rawdah permit registration, QR checkpoints, and Saudi e-visa linking from Lahore.',
    keywords: 'Nusuk app requirements for Umrah 2026, Rawdah permit booking Pakistan, Nusuk Umrah 2026 guide',
    ogType: 'article',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.9',
      section: 'Visa & Ritual Guides',
    },
  },
  '/packages/haj': {
    title: 'Haj 2026 Packages & Pilgrim Guide | Agility Travels',
    description: 'Register early for VIP Haj 2026 packages with certified scholars, premium Mina tents, and direct flights from Pakistan. Call 0315 425 6263 today.',
    keywords: 'Haj 2026 registration, VIP Haj packages Pakistan, private Haj package, Haj guidance Lahore',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.85',
      section: 'Pillar & Pricing',
    },
  },
  '/umrah-suspension-2026': {
    title: 'Hajj Season Dhu al-Hijjah Umrah Suspensions 2026 | Agility',
    description: 'Latest 2026 Hajj season Dhu al-Hijjah Umrah visa cutoff dates, Nusuk rules, and post-Hajj Umrah pre-booking packages from Lahore.',
    keywords: 'Hajj Season Dhu al-Hijjah Umrah Suspensions 2026, Umrah last date 2026 Pakistan, post Hajj Umrah booking',
    ogType: 'article',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.8',
      section: 'Visa & Ritual Guides',
    },
  },
  '/packages/study-abroad': {
    title: 'Study in Finland & Student Visas | Agility Travels',
    description: 'Get expert admission placement and student visa support for Finland, UK, Germany, and Europe. Book a pathway consultation at 0315 425 6263.',
    keywords: 'Study in Finland, study abroad consultant Lahore, Finland student visa, European university admissions',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.finland,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.8',
      section: 'Directory & Info',
    },
  },
  '/packages/expo': {
    title: 'Global EXPO & Corporate Business Travel | Agility Travels',
    description: 'Book exhibitor stalls, trade show badges, business flights, and executive stays for GITEX and global expos. Contact Agility Travels at 0315 425 6263.',
    keywords: 'Corporate travel agency Lahore, GITEX travel package, international business tours, trade expo delegations',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.expo,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.8',
      section: 'Directory & Info',
    },
  },
  '/packages/domestic-group': {
    title: 'Northern Pakistan & Group Tours | Agility Travels',
    description: 'Explore Hunza, Skardu 7-Day Prado tours, Deosai Sheosar Lake, Shigar Fort, Shangrila boating, and Swat holidays with verified hotels. Call 0315 425 6263.',
    keywords: 'Northern Pakistan tours, Skardu 7-day Prado package, Deosai Sheosar Lake tour, Serena Shigar Fort, Shangrila Kachura boating, Manthoka Waterfall paragliding, Hunza tour packages',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.northernPakistan,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.85',
      section: 'Directory & Info',
    },
  },
  '/skardu-tour-packages': {
    title: 'Skardu (Gilgit-Baltistan): Boating, Paragliding & 7-Day Prado Packages',
    description: 'Complete 7-day Skardu itinerary covering Kharpocho Fort, Deosai Sheosar Lake, Shigar Fort, Sarfaranga & Katpana Cold Deserts, Kachura boating, Khaplu Palace, Manthoka paragliding & Prado TZ PKR packages.',
    keywords: 'Skardu tour packages 7 days, Skardu Prado TZ rental PKR 145000, Deosai National Park Sheosar Lake, Shangrila Kachura boating, Manthoka Waterfall paragliding, Serena Shigar Fort package, Satpara Lake Basho Meadow',
    ogType: 'product',
    ogImage: DEFAULT_SEO_IMAGES.northernPakistan,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.9',
      section: 'Pillar & Pricing',
      imageTitle: 'Turquoise alpine lake and mountain peaks in Skardu, Gilgit-Baltistan, Pakistan',
      imageCaption: 'Skardu 7-Day Prado TZ, Boating & Paragliding Tour Packages',
    },
    products: [
      { id: 'skardu-7-day-prado-tz-fuel', name: '7-Day Private Skardu Prado TZ Charter (With Fuel)', description: 'Private 4x4 Prado TZ with driver and fuel for Kharpocho, Deosai, Shigar, Kachura, Khaplu & Basho (29,000-36,000 PKR/person for 4-5 travelers).', price: 145000, url: '/skardu-tour-packages', duration: '7 Days' },
      { id: 'skardu-7-day-economy-group', name: '7-Day Economy Skardu Tour (Group of 4)', description: '7-day Economy Skardu expedition covering Deosai, Shigar, Kachura & Manthoka Waterfall.', price: 65000, url: '/skardu-tour-packages', duration: '7 Days' },
      { id: 'skardu-7-day-premium-resort', name: '7-Day Premium Skardu Resort Package (Group of 4)', description: '7-day Premium Skardu package featuring Serena Shigar Fort or Shangrila Resort stays.', price: 110000, url: '/skardu-tour-packages', duration: '7 Days' },
    ],
  },
  '/contact': {
    title: 'Contact Agility Travels Johar Town Lahore | 24/7 Desk',
    description: 'Visit Agility Travels at 2nd Floor 315 Block N, Johar Town, Lahore or call 0315 425 6263 on WhatsApp for instant Umrah, visa, and tour quotes.',
    keywords: 'Agility Travels contact number, travel agency Johar Town Lahore, WhatsApp travel help, Lahore office map',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'monthly',
      priority: '0.8',
      section: 'Directory & Info',
    },
  },
  '/rituals': {
    title: 'Step-by-Step Umrah & Haj Ritual Guide | Agility Travels',
    description: 'Follow our interactive Umrah and Haj ritual checklist with Ihram, Tawaf, Sa’i, and essential Duas. Prepare with confidence before departure.',
    keywords: 'Umrah ritual guide, step by step Umrah, Haj guide, Tawaf and Sai checklist, Ihram rules',
    ogType: 'article',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'monthly',
      priority: '0.7',
      section: 'Visa & Ritual Guides',
    },
  },
  '/about': {
    title: 'About Agility Travels Lahore | Trusted Since 2018',
    description: 'Learn how Agility Travels serves 10,000+ travelers from Johar Town, Lahore across Umrah, Haj, global visas, corporate expos, and study abroad.',
    keywords: 'About Agility Travels, Lahore travel agency since 2018, licensed travel consultant Pakistan',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'monthly',
      priority: '0.7',
      section: 'Directory & Info',
    },
  },
  '/faq': {
    title: 'Travel FAQs & Visa Requirements | Agility Travels',
    description: 'Find clear answers on Umrah passport validity, Saudi & Dubai visa documents, vaccinations, and payment policies. Call 0315 425 6263 for help.',
    keywords: 'Umrah requirements, Saudi Arab Visa documents, Dubai visa processing time, Agility Travels FAQ',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.7',
      section: 'Directory & Info',
    },
  },
  '/visa-status': {
    title: 'Live Visa Status Tracker | Agility Travels',
    description: 'Track your Saudi Umrah e-Visa and Dubai UAE visit visa milestones live with Agility Travels Lahore. Call 0315 425 6263 for urgent desk updates.',
    keywords: 'visa status tracker, Saudi visa tracking, Dubai visa status, Agility Travels tracking',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.dubai,
    sitemap: {
      changefreq: 'daily',
      priority: '0.7',
      section: 'Visa & Ritual Guides',
    },
  },
  '/assistant': {
    title: '24/7 Travel & Visa Concierge Desk | Agility Travels',
    description: 'Get instant answers on Umrah packages, visa document checklists, and custom itineraries with the Agility Travels smart concierge.',
    keywords: 'travel assistant, visa document help, Umrah inquiry desk, Agility Travels support',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'weekly',
      priority: '0.7',
      section: 'Directory & Info',
    },
  },
  '/news': {
    title: 'Travel Alerts & Visa Policy Updates | Agility Travels',
    description: 'Stay informed on Saudi Umrah regulations, UAE visa updates, flight schedules, and embassy announcements curated daily by Agility Travels.',
    keywords: 'Saudi visa news, UAE visa updates, Umrah policy alerts, travel advisories Pakistan',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.madinah,
    sitemap: {
      changefreq: 'daily',
      priority: '0.7',
      section: 'Directory & Info',
    },
  },
  '/blog': {
    title: 'Travel Guides, Tips & Insights | Agility Travels',
    description: 'Read practical Umrah preparation checklists, Study in Finland guides, Dubai visa tips, and travel insights curated by Agility Travels Lahore.',
    keywords: 'travel guides Pakistan, Umrah preparation tips, Dubai travel blog, study abroad guides',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
    sitemap: {
      changefreq: 'daily',
      priority: '0.7',
      section: 'Directory & Info',
    },
  },
  '/terms': {
    title: 'Terms of Service & Booking Policy | Agility Travels',
    description: 'Review Agility Travels booking terms, refund timelines, passport requirements, and travel service policies for packages and visas.',
    keywords: 'Agility Travels terms of service, booking cancellation policy, Umrah refund policy',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'yearly',
      priority: '0.3',
      section: 'Legal',
    },
  },
  '/privacy': {
    title: 'Privacy Policy & Data Protection | Agility Travels',
    description: 'Learn how Agility Travels protects your passport copies, personal travel records, and booking details with strict confidentiality.',
    keywords: 'Agility Travels privacy policy, travel document security, passport data protection',
    ogType: 'website',
    ogImage: DEFAULT_SEO_IMAGES.kaaba,
    sitemap: {
      changefreq: 'yearly',
      priority: '0.3',
      section: 'Legal',
    },
  },
  '/login': {
    title: 'Traveler Portal Sign-In | Agility Travels',
    description: 'Sign in securely to view bookings, track visa status, and manage travel documents with Agility Travels.',
    keywords: 'Agility Travels login, traveler portal',
    noindex: true,
  },
  '/profile': {
    title: 'My Profile & Bookings | Agility Travels',
    description: 'Manage your active bookings, upload travel documents, and track visa requests in your Agility Travels portal.',
    keywords: 'my travels dashboard, user booking record',
    noindex: true,
  },
  '/wallet': {
    title: 'Travel Document Wallet | Agility Travels',
    description: 'Access your securely stored passports, visas, and travel vouchers.',
    keywords: 'document wallet, digital visa vault',
    noindex: true,
  },
  '/trip': {
    title: 'My Trip Itinerary | Agility Travels',
    description: 'View and export your confirmed daily flights, hotels, and travel schedule.',
    keywords: 'trip itinerary, travel schedule',
    noindex: true,
  },
  '/admin': {
    title: 'Admin Operations Cockpit | Agility Travels',
    description: 'Internal agency operations and booking administration.',
    keywords: 'admin dashboard',
    noindex: true,
  },
};
