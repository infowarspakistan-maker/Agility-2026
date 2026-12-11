import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Bus,
  Calendar,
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

export type UmrahCitySlug =
  | 'lahore'
  | 'islamabad'
  | 'karachi'
  | 'sargodha'
  | 'sialkot'
  | 'faisalabad'
  | 'rawalpindi'
  | 'multan'
  | 'azad-kashmir'
  | 'sindh'
  | 'peshawar'
  | 'kpk';

type SeasonalAngleTab = '21-days' | 'ramzan' | 'budget' | 'hajj';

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
      '2026 Umrah Package Lahore (LHE) — Masjid al-Haram & 5-Star Makkah Hotels by Agility Travels Johar Town',
    headline: 'Umrah Package Lahore — 2026 Umrah Packages Lahore',
    subheadline:
      'Compare transparent PKR rates for every Umrah Package Lahore departing Allama Iqbal International Airport (LHE) on Direct Saudi Airlines & PIA — backed by walk-in passport verification at 315 Block N, Johar Town.',
    departureSummary:
      'Daily direct and 1-stop departures from LHE to Jeddah (JED) and Madinah (MED), plus Ramzan Ashra, 21-Day Direct Saudia, and Dubai via Umrah combos.',
    airlines: ['Direct Saudi Airlines (SV)', 'PIA Direct LHE–JED/MED', 'AirSial & SereneAir', 'Emirates / flydubai (via Dubai)'],
    localAdvantageTitle: 'Why Lahore Families Outperform Traditional Johar Town & Gulberg Counters With Agility',
    localAdvantagePoints: [
      'Walk-in verification at 2nd Floor 315 Block N, Johar Town, Lahore plus encrypted online client folders (/agility/clients) with zero broker markups.',
      'Published PKR pricing for Budget Economy (235k–265k), 21-Day Direct Saudi Airlines (Sharing 308k to Double 392k), Ramzan Ashra, and Land-Only (PKR 85k+).',
      'Confirmed Makkah & Madinah hotel BRN vouchers issued prior to airfare ticketing, paired with Urdu/Punjabi KSA coordinators.',
    ],
    nearbyAreas: ['Johar Town', 'DHA Lahore', 'Model Town', 'Bahria Town', 'Gulberg', 'Wapda Town', 'Cantt', 'Sheikhupura & Kasur'],
    faqs: [
      {
        question: 'What is the 2026 Umrah package Lahore price with direct flights?',
        answer:
          'All-inclusive Umrah packages Lahore (LHE) start from PKR 235,000 to PKR 265,000 per person for a 7-Day Budget / Group package, PKR 345,000+ for a 7-Day 5-Star / VIP stay, PKR 308,000 to PKR 392,000 for a 21-Day Direct Saudi Airlines package (Sharing 308k, Quad 318k, Triple 342k, Double 392k), and up to PKR 610,000+ for 15-Day Luxury Double.',
      },
      {
        question: 'Can I book a Land & Visa Only Umrah package from Lahore without ticket?',
        answer:
          'Yes. Travelers holding their own LHE–JED or LHE–MED ticket can book Land & Visa Only Umrah packages starting around PKR 85,000 (7 days), PKR 140,000 (14 days), PKR 195,000 (21 days), and PKR 230,000 (25 days) with BRN hotels and Umrah e-Visa.',
      },
      {
        question: 'Do you offer Ramzan Umrah Packages & Private Hajj 2026–2027 from Lahore?',
        answer:
          'Yes. We allocate confirmed hotel blocks for 1st, 2nd, and Last 10 Nights (3rd Ashra) Ramzan Umrah from Lahore alongside early Maktab A/B pre-registration for Private Hajj 2026 and 2027.',
      },
      {
        question: 'Do you coordinate Dubai via Umrah packages departing from Lahore?',
        answer:
          'Yes. Lahore families can add a 2-to-4-night Dubai stopover on Emirates, flydubai, or Air Arabia by combining a 30/60-day UAE Visit Visa with their Saudi Umrah e-Visa.',
      },
    ],
  },
  islamabad: {
    slug: 'islamabad',
    route: '/umrah-packages-islamabad',
    cityName: 'Islamabad',
    regionLabel: 'ISB Direct Flights · Blue Area Digital Desk',
    airportCode: 'ISB',
    airportName: 'Islamabad International Airport',
    heroImage: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Islamabad (ISB) — Direct Saudi Airlines, Ramzan Ashra & 5-Star Haram Hotels by Agility Travels',
    headline: 'Umrah Package Islamabad — 2026 Umrah Packages Islamabad',
    subheadline:
      'Published PKR pricing for every Umrah Package Islamabad & Twin Cities departure from Islamabad International Airport (ISB) — beating traditional Fazal-e-Haq Road / Blue Area agencies with instant online filing, direct Saudia flights, and transparent BRN hotel tiers.',
    departureSummary:
      'Non-stop Saudi Airlines, PIA, and Airblue flights from ISB to JED/MED, plus Emirates/Etihad via Dubai & Abu Dhabi.',
    airlines: ['Direct Saudi Airlines (ISB–JED/MED)', 'PIA Direct Islamabad', 'Airblue & SereneAir', 'Emirates / Etihad (Dubai & Abu Dhabi Stopover)'],
    localAdvantageTitle: 'Built to Outperform Traditional Blue Area Travel Counters',
    localAdvantagePoints: [
      'Zero "call for quote" ambiguity — compare Budget (PKR 235k), Ramzan Ashra, 21-Day Direct Saudi Airlines (PKR 308k–392k), and Land-Only (PKR 85k+) directly in PKR.',
      'Encrypted online document vault replaces in-person trips to Fazal-e-Haq Road for Islamabad F-Sectors, DHA, Bahria Town, Wah Cantt, and Taxila families.',
      'Verified 5-star Haram courtyard room blocks (Swissotel, Fairmont, Pullman Zamzam, Hilton Suites) with authentic Nusuk / BRN numbers.',
    ],
    nearbyAreas: ['Blue Area & F-Sectors', 'DHA Islamabad', 'Bahria Town Phases 1–8', 'G-11 / G-13 / E-11', 'Wah Cantt & Taxila', 'Attock & Jhelum', 'Mirpur (AJK)'],
    faqs: [
      {
        question: 'How much does a 2026 Umrah package Islamabad (ISB) cost?',
        answer:
          '2026 All-Inclusive Umrah packages Islamabad start at PKR 235,000–265,000 for 7-Day Budget / Group stays, PKR 345,000+ for 7-Day 5-Star / VIP near Haram, PKR 308,000–392,000 for 21-Day Direct Saudi Airlines, and up to PKR 610,000+ for 15-Day Luxury Double Room packages.',
      },
      {
        question: 'Are 1st, 2nd & Last 10 Nights Ramzan Umrah packages available from Islamabad?',
        answer:
          'Yes. Islamabad and Rawalpindi pilgrims can reserve verified Ramzan Ashra hotel allocations departing direct from ISB, or explore our national Ramzan Umrah guide at /ramzan-umrah-packages.',
      },
      {
        question: 'How do Islamabad residents submit passports to Agility Travels?',
        answer:
          'Upload your passport scan, CNIC, and white-background photo securely online in 3 minutes via /visa-application. Our system stores documents inside your private client folder and issues digital BRN vouchers and e-Visas.',
      },
      {
        question: 'Can overseas families in Islamabad book Land & Visa Only Umrah?',
        answer:
          'Yes. Book Land & Visa Only Umrah starting from PKR 85,000 (7 days), PKR 140,000 (14 days), PKR 195,000 (21 days), and PKR 230,000 (25 days) without airfare.',
      },
    ],
  },
  karachi: {
    slug: 'karachi',
    route: '/umrah-packages-karachi',
    cityName: 'Karachi',
    regionLabel: 'KHI Jinnah International · Shortest 4-Hr Flight',
    airportCode: 'KHI',
    airportName: 'Jinnah International Airport, Karachi',
    heroImage: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Karachi (KHI) — Direct Jeddah Flights, Budget PKR Deals & Hajj 2026–2027 Consultation',
    headline: 'Umrah Package Karachi — 2026 Umrah Packages Karachi',
    subheadline:
      'Shortest direct flight corridor from Pakistan to Jeddah (under 4 hours) departing Jinnah International Airport (KHI) — with transparent 2026 PKR rates across Budget Economy, 21-Day Direct Saudia, Ramzan Ashra, Private Hajj 2026–2027, and Land-Only tiers.',
    departureSummary:
      'Multiple daily direct KHI–JED and KHI–MED departures on Saudia, PIA, and flynas, plus frequent Emirates/flydubai Dubai via Umrah stopovers.',
    airlines: ['Direct Saudi Airlines (KHI–JED/MED)', 'flynas & PIA Direct Karachi', 'AirSial & Airblue', 'Emirates / flydubai (KHI–DXB–JED)'],
    localAdvantageTitle: 'Transparent Karachi Umrah & Hajj Desk Beyond Clifton Center',
    localAdvantagePoints: [
      '4-hour direct KHI–JED flights paired with verified shuttle or walking-distance Makkah & Madinah hotels — designed for senior citizens.',
      'Complete 21-Day Direct Saudi Airlines breakdown (Sharing PKR 308k, Quad 318k, Triple 342k, Double 392k) plus Budget (PKR 235k–265k) and Land-Only (PKR 85k+).',
      'Instant digital document intake from Clifton, DHA, PECHS, Gulshan-e-Iqbal, North Nazimabad, and Hyderabad with live /visa-status tracking.',
    ],
    nearbyAreas: ['DHA & Clifton', 'PECHS & Shahrah-e-Faisal', 'Gulshan-e-Iqbal & Gulistan-e-Johar', 'North Nazimabad', 'Bahria Town Karachi', 'Malir Cantt', 'Hyderabad & Sukkur'],
    faqs: [
      {
        question: 'What are the cheapest 2026 Umrah packages from Karachi (KHI)?',
        answer:
          'All-inclusive 7-Day Budget / Group Umrah packages from Karachi start between PKR 235,000 and PKR 265,000 per person. Pilgrims booking their own low-cost flynas or Airblue ticket can pick our 7-Day Land & Visa Only tier starting around PKR 85,000.',
      },
      {
        question: 'Do you assist Karachi families with Private Hajj Packages 2026 & 2027?',
        answer:
          'Yes. Karachi families comparing Maktab A/B and Short VIP Hajj options can pre-register early through our Hajj Packages 2026 & 2027 consultation desk at /hajj-packages-2026-2027.',
      },
      {
        question: 'How long is the direct flight from Karachi to Jeddah?',
        answer:
          'Direct KHI–JED flights take roughly 3 hours 45 minutes to 4 hours 15 minutes — the quickest Umrah departure corridor in Pakistan.',
      },
      {
        question: 'Can Karachi travelers combine Dubai with their Umrah itinerary?',
        answer:
          'Yes. With frequent KHI–DXB/SHJ departures on Emirates, flydubai, and Air Arabia, you can combine a 30/60-day UAE Visit Visa with Saudi Umrah in one package.',
      },
    ],
  },
  sargodha: {
    slug: 'sargodha',
    route: '/umrah-packages-sargodha',
    cityName: 'Sargodha',
    regionLabel: 'M-2 Motorway Hub · Wholesale LHE & ISB Fares',
    airportCode: 'LHE / ISB',
    airportName: 'Lahore (LHE) & Islamabad (ISB) via M-2 Motorway',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Sargodha — Complete Family Umrah with LHE & ISB Transfers, BRN Hotels & Saudi Visa',
    headline: 'Umrah Package Sargodha — 2026 Umrah Packages Sargodha',
    subheadline:
      'Wholesale family & group Umrah Package Sargodha deals serving Satellite Town, Bhalwal, Sillanwali, Shahpur, and Khushab — pairing dual-airport comparisons across Lahore (LHE) and Islamabad (ISB) via the M-2 Motorway with 100% online document filing.',
    departureSummary:
      'Depart via Lahore (~2.5 hrs via M-2) or Islamabad (~2.5 hrs via M-2) direct Saudia/PIA flights with optional door-to-airport family coach pickup.',
    airlines: ['Direct Saudi Airlines (via LHE or ISB)', 'PIA Direct LHE/ISB–JED/MED', 'AirSial & SereneAir', 'Emirates / flydubai (Dubai via Umrah)'],
    localAdvantageTitle: 'Zero Middleman Markups for Sargodha & Central Punjab',
    localAdvantagePoints: [
      'Direct Lahore/Islamabad wholesale PKR rates — zero extra district sub-agent commissions added for Sargodha families.',
      'Upload passport scans, CNIC, and photos from home in Sargodha, or visit our Johar Town HQ directly before your LHE departure.',
      'Dual-airport fare optimization across LHE and ISB ensures your family gets the lowest date-matched airfare.',
    ],
    nearbyAreas: ['Satellite Town Sargodha', 'University Road & Civil Lines', 'Bhalwal & Kot Momin', 'Shahpur & Sillanwali', 'Khushab & Jauharabad', 'Mandi Bahauddin'],
    faqs: [
      {
        question: 'Which airport is cheaper for an Umrah package Sargodha family trip?',
        answer:
          'Sargodha is equidistant (~2.5 hours via M-2) from both Lahore (LHE) and Islamabad (ISB). We check live fares across both airports on your preferred dates to lock the lowest total PKR rate.',
      },
      {
        question: 'What are the 2026 Umrah package rates from Sargodha?',
        answer:
          'Sargodha families receive exact wholesale PKR rates: 7-Day Budget (PKR 235,000–265,000), 7-Day 5-Star VIP (PKR 345,000+), 21-Day Direct Saudi Airlines (Sharing 308k / Quad 318k / Triple 342k / Double 392k), 15-Day Luxury Double (up to PKR 610,000+), and Land-Only from PKR 85,000.',
      },
      {
        question: 'Do Sargodha applicants need to visit Lahore in person?',
        answer:
          'No. Upload all documents digitally at /visa-application and receive verified BRN hotel vouchers, Umrah e-Visa PDFs, and boarding assistance on WhatsApp.',
      },
      {
        question: 'Can Sargodha families add Dubai via Umrah on Emirates?',
        answer:
          'Yes. Multi-country Dubai + Umrah stopovers flying out of LHE or ISB include both UAE Visit Visa and Saudi Umrah Visa coordination.',
      },
    ],
  },
  sialkot: {
    slug: 'sialkot',
    route: '/umrah-packages-sialkot',
    cityName: 'Sialkot',
    regionLabel: 'SKT Airport Direct & M-11 LHE Corridor',
    airportCode: 'SKT',
    airportName: 'Sialkot International Airport (SKT) & M-11 LHE Link',
    heroImage: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Sialkot (SKT) — Sialkot, Gujranwala & Daska Umrah Flights with BRN Hotels & Saudi e-Visa',
    headline: 'Umrah Package Sialkot — 2026 Umrah Packages Sialkot',
    subheadline:
      'Designed for Sialkot business families, overseas expat relatives, and pilgrims across Daska, Sambrial, Wazirabad, Gujranwala, and Narowal — depart directly from Sialkot International Airport (SKT) or connect 2 hours down the M-11 Motorway to Lahore direct Saudia flights.',
    departureSummary:
      'Compare direct/1-stop SKT departures (AirSial, PIA, flydubai, Emirates) alongside direct Saudi Airlines LHE fares via the M-11 Motorway.',
    airlines: ['AirSial & PIA (SKT)', 'flydubai & Emirates (SKT–DXB–JED)', 'Direct Saudi Airlines (2 hrs via M-11 LHE)', 'Gulf Air & Air Arabia'],
    localAdvantageTitle: 'Why Sialkot & Gujranwala Pilgrims Choose Agility Over Local Brokers',
    localAdvantagePoints: [
      'Live comparison between Sialkot Airport (SKT) departures and M-11 Lahore direct Saudia flights so families never overpay for convenience.',
      'Dedicated Dubai via Umrah stopover options directly from Sialkot (SKT) on Emirates and flydubai with 30-day UAE Visit Visa bundling.',
      'Full digital document intake for Sialkot Cantt, Model Town, Defence Homes, Daska, and Gujranwala with verified Makkah/Madinah BRNs.',
    ],
    nearbyAreas: ['Sialkot Cantt & Model Town', 'Sambrial & Airport Road', 'Daska & Pasrur', 'Gujranwala & Kamoke', 'Wazirabad & Gujrat', 'Narowal & Shakargarh'],
    faqs: [
      {
        question: 'What is the 2026 Umrah package Sialkot price from SKT airport?',
        answer:
          '2026 All-Inclusive Umrah packages for Sialkot pilgrims start from PKR 235,000–265,000 (7-Day Budget), PKR 308,000–392,000 (21-Day Direct Saudi Airlines / M-11 option), PKR 345,000+ (7-Day 5-Star VIP), and Land-Only packages from PKR 85,000.',
      },
      {
        question: 'Is flying from Sialkot (SKT) or Lahore (LHE) better for Umrah?',
        answer:
          'SKT is ultra-convenient for flydubai, Emirates (ideal for Dubai via Umrah), and AirSial/PIA flights. If you specifically want non-stop Saudi Airlines 21-day packages, Lahore (LHE) is just 2 hours south via the M-11 Motorway.',
      },
      {
        question: 'Can overseas Sialkot families book Land & Visa Only Umrah?',
        answer:
          'Yes. Expats returning to Sialkot with their own airfare can reserve Land & Visa Only Umrah from PKR 85,000 (7 days) up to PKR 230,000 (25 days).',
      },
      {
        question: 'How fast is Sialkot Umrah visa processing?',
        answer:
          'Once you submit your passport scan and white-background photo online at /visa-application, Saudi Umrah e-Visas typically process within 3–4 working days.',
      },
    ],
  },
  faisalabad: {
    slug: 'faisalabad',
    route: '/umrah-packages-faisalabad',
    cityName: 'Faisalabad',
    regionLabel: 'LYP Airport & M-3/M-4 Lahore Express Corridor',
    airportCode: 'LYP',
    airportName: 'Faisalabad International Airport (LYP) & M-3/M-4 LHE Link',
    heroImage: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Faisalabad (LYP) — Budget Economy, 21-Day Direct & VIP Umrah Packages for Lyallpur Families',
    headline: 'Umrah Package Faisalabad — 2026 Umrah Packages Faisalabad',
    subheadline:
      'Transparent wholesale PKR pricing for every Umrah Package Faisalabad — flying from Faisalabad International Airport (LYP) or 90 minutes via M-3 Motorway to direct Saudi Airlines LHE flights. Serving Peoples Colony, Madina Town, Chiniot, Jhang, and Toba Tek Singh.',
    departureSummary:
      'Compare LYP Gulf/PIA/flydubai departures (including Dubai via Umrah) alongside 90-minute M-3 direct Lahore Saudia connections.',
    airlines: ['PIA & flydubai (LYP)', 'Air Arabia & Gulf Carriers (LYP)', 'Direct Saudi Airlines (90 mins via M-3 LHE)', 'Emirates (Dubai via Umrah)'],
    localAdvantageTitle: 'Wholesale Industrial-City Pricing With Zero Local Sub-Agent Markup',
    localAdvantagePoints: [
      'Direct access to the exact same PKR wholesale hotel inventory used in Lahore — saving Faisalabad families 15,000–35,000 PKR per traveler on group bookings.',
      '90-minute M-3 motorway flexibility lets you pair Faisalabad convenience with direct Saudi Airlines LHE departures whenever LYP fares surge.',
      'Special 21-Day Extended & Ramzan Ashra hotel allocations tailored for Lyallpur families traveling with parents.',
    ],
    nearbyAreas: ['Peoples Colony & D-Ground', 'Madina Town & Kohinoor', 'Samanabad & Canal Road', 'Chiniot & Jaranwala', 'Toba Tek Singh & Gojra', 'Jhang & Kamalia'],
    faqs: [
      {
        question: 'What is the 2026 Umrah package Faisalabad rate?',
        answer:
          'Faisalabad pilgrims pay our transparent published rates: PKR 235,000–265,000 (7-Day Budget / Group), PKR 308,000–392,000 (21-Day Direct Saudi Airlines), PKR 345,000+ (7-Day 5-Star VIP), up to PKR 610,000+ (15-Day Luxury Double), and Land-Only from PKR 85,000.',
      },
      {
        question: 'Do direct Saudi Airlines flights operate from Faisalabad (LYP)?',
        answer:
          'Most LYP Umrah itineraries operate via PIA, flydubai, Air Arabia, or Gulf hubs. For non-stop Saudi Airlines flights, we arrange a quick 90-minute M-3 transfer directly to Lahore Airport (LHE).',
      },
      {
        question: 'Can Faisalabad traders add a Dubai business/family stopover before Umrah?',
        answer:
          'Yes! flydubai and Air Arabia fly frequently out of LYP to UAE, making Dubai via Umrah one of the smoothest itineraries for Faisalabad travelers.',
      },
      {
        question: 'How do we verify Makkah and Madinah hotels before paying full flight fare?',
        answer:
          'We issue confirmed BRN hotel reservation details and verified KSA transport schedules alongside your quote before airfare issuance.',
      },
    ],
  },
  rawalpindi: {
    slug: 'rawalpindi',
    route: '/umrah-packages-rawalpindi',
    cityName: 'Rawalpindi',
    regionLabel: 'Saddar, Chaklala & Bahria · Direct ISB Flights',
    airportCode: 'ISB',
    airportName: 'Islamabad International Airport (25 Mins via Chaklala/M-2)',
    heroImage: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Rawalpindi (ISB) — Direct Saudi Airlines, Economy & 5-Star Umrah Packages for Twin Cities',
    headline: 'Umrah Package Rawalpindi — 2026 Umrah Packages Rawalpindi',
    subheadline:
      'Built specifically for Rawalpindi families across Saddar, Murree Road, Chaklala Scheme III, Satellite Town, Gulraiz, and Bahria Town Phases 1–8 — direct Saudi Airlines & PIA departures from nearby ISB Airport with transparent PKR rates and digital passport filing.',
    departureSummary:
      'Fast 25–35 minute airport access from Chaklala, Saddar, and Bahria Town to ISB direct flights to Jeddah and Madinah.',
    airlines: ['Direct Saudi Airlines (ISB)', 'PIA Direct ISB–JED/MED', 'Airblue & SereneAir', 'Emirates / Etihad / flydubai'],
    localAdvantageTitle: 'Skip Twin-City Traffic & Hidden Saddar Counter Surcharges',
    localAdvantagePoints: [
      'Upfront Sharing (308k), Quad (318k), Triple (342k), and Double (392k) 21-day pricing published online — no endless phone callbacks.',
      'Submit passport scans, CNIC, and white-background photos from Rawalpindi in 3 minutes and track e-Visa milestones live.',
      'Flexible Ramzan 1st/2nd/3rd Ashra packages and senior-friendly Haram courtyard VIP options.',
    ],
    nearbyAreas: ['Saddar & Peshawar Road', 'Chaklala Scheme I–III', 'Satellite Town & Murree Rd', 'Bahria Town Phases 1–8', 'DHA Rawalpindi', 'Gujar Khan & Kahuta', 'Murree & Abbottabad'],
    faqs: [
      {
        question: 'How much does an Umrah package Rawalpindi cost in 2026?',
        answer:
          '2026 All-Inclusive Umrah packages for Rawalpindi pilgrims start from PKR 235,000–265,000 (7-Day Budget), PKR 308,000–392,000 (21-Day Direct Saudi Airlines), PKR 345,000+ (7-Day 5-Star VIP), and PKR 85,000+ (Land & Visa Only without airfare).',
      },
      {
        question: 'Can Rawalpindi residents book without visiting an office in person?',
        answer:
          'Yes. 100% of your documents can be uploaded securely online through our Visa Application portal, with encrypted storage and digital BRN/e-Visa delivery.',
      },
      {
        question: 'Do you offer special packages for retired & senior families in Chaklala and Bahria?',
        answer:
          'Yes. Our 7-Day 5-Star VIP and 15-Day Luxury packages place families directly inside Haram courtyard properties (such as Swissotel and Hilton Suites) to minimize walking distance.',
      },
      {
        question: 'Are group discounts available for Rawalpindi families of 6 or more?',
        answer:
          'Yes. Family groups of 6+ qualify for discounted private GMC/Hiace airport & Makkah–Madinah transfers plus bundled room allocations.',
      },
    ],
  },
  multan: {
    slug: 'multan',
    route: '/umrah-packages-multan',
    cityName: 'Multan',
    regionLabel: 'MUX Airport Direct · South Punjab Pilgrimage Hub',
    airportCode: 'MUX',
    airportName: 'Multan International Airport (MUX)',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Multan (MUX) — Direct South Punjab Flights to Jeddah & Madinah with Transparent PKR Rates',
    headline: 'Umrah Package Multan — 2026 Umrah Packages Multan',
    subheadline:
      'Direct & 1-stop Umrah flights from Multan International Airport (MUX) without driving to Lahore — serving Multan, Bahawalpur, Dera Ghazi Khan, Vehari, Khanewal, Muzaffargarh, and Rahim Yar Khan with transparent PKR tiers and online e-Visa tracking.',
    departureSummary:
      'Direct and Gulf-connected MUX–JED/MED flights on Saudia, PIA, flydubai, and Airblue, saving South Punjab elders a 4-hour highway journey.',
    airlines: ['Saudi Airlines & PIA (MUX)', 'flydubai & Airblue (MUX–DXB–JED)', 'Air Arabia & SalamAir', 'Direct M-5 / M-3 LHE Option'],
    localAdvantageTitle: 'Dedicated Digital Umrah Support Across Southern Punjab',
    localAdvantagePoints: [
      'Fly straight out of Multan (MUX) with elderly parents — or pick Land & Visa Only (PKR 85k+) if you already hold a discounted MUX ticket.',
      'Same transparent wholesale PKR rates as our Lahore headquarters across Budget (235k–265k), 21-Day (308k–392k), Ramzan Ashra, and 5-Star VIP.',
      'Online client passport vault eliminates risky paper courier trips across Multan, Bahawalpur, Vehari, and DG Khan.',
    ],
    nearbyAreas: ['Cantt & Model Town Multan', 'Bosan Road & Gulgasht', 'DHA & Buch Executive Villas', 'Bahawalpur & Lodhran', 'Khanewal & Vehari', 'DG Khan & Muzaffargarh'],
    faqs: [
      {
        question: 'Are direct flights available for Umrah packages Multan (MUX)?',
        answer:
          'Yes. Saudi Airlines, PIA, and Airblue operate direct/seasonal MUX–JED and MUX–MED flights, alongside daily flydubai & Gulf flights ideal for Budget and Dubai via Umrah itineraries.',
      },
      {
        question: 'What is the 2026 Umrah package Multan price per person?',
        answer:
          'All-inclusive 7-Day Budget / Group packages start from PKR 235,000–265,000, 21-Day Direct Saudi Airlines ranges PKR 308,000–392,000, 7-Day 5-Star VIP starts at PKR 345,000+, and Land & Visa Only packages start at PKR 85,000.',
      },
      {
        question: 'How do pilgrims in Bahawalpur or DG Khan submit documents?',
        answer:
          'Simply scan your passport, CNIC, and white-background photo and upload online at /visa-application. Our Lahore visa desk verifies every file within hours.',
      },
      {
        question: 'Can Multan families combine Dubai with Umrah?',
        answer:
          'Yes. Daily MUX–DXB flights on flydubai and Emirates make Multan one of the easiest cities for 12-Day Dubai via Umrah combo packages starting around PKR 325,000.',
      },
    ],
  },
  'azad-kashmir': {
    slug: 'azad-kashmir',
    route: '/umrah-packages-azad-kashmir',
    cityName: 'Azad Kashmir',
    regionLabel: 'AJK Mirpur & Muzaffarabad Desk · Direct ISB Flights',
    airportCode: 'ISB',
    airportName: 'Islamabad International Airport (ISB — Serving All AJK)',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Azad Kashmir — Mirpur, Muzaffarabad, Kotli & Bhimber Umrah Packages via Islamabad Airport',
    headline: 'Umrah Package Azad Kashmir — 2026 Umrah Packages AJK',
    subheadline:
      'Transparent PKR rates for every Umrah Package Azad Kashmir serving Mirpur, Muzaffarabad, Kotli, Bhimber, Rawalakot, and Bagh families departing Islamabad International Airport (ISB) on direct Saudi Airlines & PIA — with 3-minute digital passport filing.',
    departureSummary:
      'Direct ISB–JED and ISB–MED departures tailored for Azad Kashmir & overseas British-Kashmiri families meeting relatives in Pakistan.',
    airlines: ['Direct Saudi Airlines (ISB–JED/MED)', 'PIA Direct Islamabad', 'Emirates / flydubai (ISB–DXB–JED)', 'Airblue & SereneAir'],
    localAdvantageTitle: 'Built for Azad Kashmir & Overseas Mirpur/Muzaffarabad Families',
    localAdvantagePoints: [
      'Zero long travel to agency offices: submit Mirpur, Muzaffarabad, Kotli, and Bhimber passports securely online (/agility/clients) with live WhatsApp verification.',
      'Transparent wholesale PKR pricing across 7-Day Economy (235k–265k), 21-Day Direct Saudia (308k–392k), Ramzan Ashra, and Land & Visa Only (PKR 85k+ for UK/Gulf ticket holders).',
      'Confirmed Makkah & Madinah BRN hotel vouchers and airport meet-and-assist transfers organized around Islamabad ISB arrivals.',
    ],
    nearbyAreas: ['Mirpur & Dadyal', 'Muzaffarabad', 'Kotli', 'Bhimber & Samahni', 'Rawalakot & Bagh', 'Chaksawari & Hattian'],
    faqs: [
      {
        question: 'Which airport is best for 2026 Umrah Packages Azad Kashmir?',
        answer:
          'All Azad Kashmir districts—including Mirpur, Muzaffarabad, Kotli, Bhimber, Rawalakot, and Bagh—fly out of Islamabad International Airport (ISB) on direct Saudi Airlines, PIA, or Emirates/flydubai Dubai stopover connections.',
      },
      {
        question: 'Can overseas Kashmiris from UK or UAE book Land & Visa Only Umrah for AJK parents?',
        answer:
          'Yes. Overseas families frequently book our PKR 85,000+ Land & Visa Only Umrah package (BRN hotels, Umrah e-Visa, AC coach transport) paired with their own ISB or Birmingham/London connecting flights.',
      },
      {
        question: 'What is the 2026 Umrah package Azad Kashmir price per person?',
        answer:
          '7-Day Budget Economy packages start from PKR 235,000–265,000, 21-Day Direct Saudi Airlines ranges PKR 308,000–392,000, 7-Day 5-Star VIP starts at PKR 345,000+, and Land-Only starts around PKR 85,000.',
      },
      {
        question: 'Do we need to visit Lahore or Islamabad to submit passports from Mirpur or Muzaffarabad?',
        answer:
          'No. Scan your passport, CNIC, and white-background photo online at /visa-application. Our desk processes biometric guidance, e-Visa filing, and Nusuk setup digitally.',
      },
    ],
  },
  sindh: {
    slug: 'sindh',
    route: '/umrah-packages-sindh',
    cityName: 'Sindh',
    regionLabel: 'Province-Wide Sindh Desk · Direct KHI & SKZ Feeders',
    airportCode: 'KHI',
    airportName: 'Jinnah International Airport Karachi (KHI) & Sukkur (SKZ)',
    heroImage: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Packages Sindh — Direct KHI Flights for Hyderabad, Sukkur, Larkana, Mirpurkhas & Karachi Families',
    headline: 'Umrah Package Sindh — 2026 Umrah Packages Sindh',
    subheadline:
      'Dedicated 2026 Umrah Packages Sindh serving Hyderabad, Sukkur, Larkana, Nawabshah, Mirpurkhas, Jamshoro, and Karachi — featuring under-4-hour KHI direct Saudi Airlines flights, Sukkur connections, and published wholesale PKR tiers with zero middleman markups.',
    departureSummary:
      'Frequent 4-hour direct KHI–JED/MED flights paired with Sukkur (SKZ) feeder guidance and motorway group support across interior Sindh.',
    airlines: ['Direct Saudi Airlines (KHI–JED/MED)', 'PIA Direct Karachi & Sukkur Links', 'Airblue & AirSial Direct KHI', 'Emirates / flydubai / Air Arabia (DXB/SHJ)'],
    localAdvantageTitle: 'Why Interior Sindh Families Choose Agility Travels Online Desk',
    localAdvantagePoints: [
      'Avoid unverified sub-agents in Hyderabad, Sukkur, or Larkana—verify every BRN hotel voucher directly while paying transparent PKR rates from PKR 235,000.',
      '21-Day Direct Saudi Airlines packages from KHI (Sharing 308k, Quad 318k, Triple 342k, Double 392k) plus 12-Day Dubai via Umrah stopovers.',
      'Encrypted online passport portal + WhatsApp Urdu/Sindhi-friendly travel coordination for senior citizens and large joint families.',
    ],
    nearbyAreas: ['Hyderabad & Qasimabad', 'Sukkur & Rohri', 'Larkana & Jacobabad', 'Mirpurkhas & Umerkot', 'Shaheed Benazirabad (Nawabshah)', 'Jamshoro, Thatta & Badin'],
    faqs: [
      {
        question: 'How do families from Hyderabad, Sukkur, or Larkana book 2026 Umrah Packages Sindh?',
        answer:
          'Upload passport scans and CNICs online from anywhere in Sindh in 3 minutes. Flights depart directly from Karachi (KHI) in under 4 hours to Jeddah, with domestic SKZ connections or road pickup options.',
      },
      {
        question: 'What are the 2026 Umrah package rates across Sindh?',
        answer:
          'All-inclusive 7-Day Budget Economy packages start from PKR 235,000–265,000, 21-Day Direct Saudi Airlines ranges PKR 308,000–392,000, VIP 5-Star packages start at PKR 345,000+, and Land & Visa Only starts around PKR 85,000.',
      },
      {
        question: 'Can Sindh groups arrange Ramzan Ashra and Private Hajj 2026–2027 bookings?',
        answer:
          'Yes. We lock Ramzan 1st/2nd/3rd Ashra room blocks and provide early Maktab A/B Private Hajj consultation for families across Hyderabad, Sukkur, and Karachi.',
      },
      {
        question: 'Do you offer Land-Only Umrah packages for Sindh travelers holding flynas or PIA tickets?',
        answer:
          'Yes. Our PKR 85,000+ Land & Visa Only packages cover Umrah e-Visa, Makkah & Madinah hotels, and KSA AC coach transport when you book your own flight out of KHI.',
      },
    ],
  },
  peshawar: {
    slug: 'peshawar',
    route: '/umrah-packages-peshawar',
    cityName: 'Peshawar',
    regionLabel: 'PEW Airport Direct · Peshawar & Mardan Valley Desk',
    airportCode: 'PEW',
    airportName: 'Bacha Khan International Airport, Peshawar (PEW)',
    heroImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Package Peshawar (PEW) — Direct Flights, Budget, 21-Day & 5-Star Haram Hotels by Agility Travels',
    headline: 'Umrah Package Peshawar — 2026 Umrah Packages Peshawar',
    subheadline:
      'Compare direct 2026 Umrah Package Peshawar rates departing Bacha Khan International Airport (PEW) or M-1 Islamabad (ISB) — serving Hayatabad, University Town, Saddar, Charsadda, Nowshera, Mardan, and Swabi families with transparent PKR rates.',
    departureSummary:
      'Direct and 1-stop flights out of Peshawar (PEW) to Jeddah and Madinah on Saudia, PIA, Emirates, and Air Arabia, plus M-1 ISB options.',
    airlines: ['Saudi Airlines (PEW & M-1 ISB)', 'PIA Direct PEW–JED/MED', 'Air Arabia & SalamAir (PEW)', 'Emirates & flydubai (Dubai Stopover)'],
    localAdvantageTitle: 'Transparent Wholesale PKR Rates for Peshawar & Central Khyber Corridor',
    localAdvantagePoints: [
      'Side-by-side fare check comparing direct Peshawar (PEW) departures vs M-1 Islamabad (ISB) Direct Saudia seats so families save PKR 25k–45k per ticket.',
      'Published rates for 7-Day Budget (235k–265k), 21-Day Direct Saudia (308k–392k), Ramzan Ashra, 5-Star Haram Courtyard VIP, and Land-Only (85k+).',
      '100% digital passport intake and WhatsApp BRN verification for families across Hayatabad, Peshawar Cantt, Nowshera, Charsadda, Mardan, and Swabi.',
    ],
    nearbyAreas: ['Hayatabad & Phase 1–7', 'University Town & Saddar', 'Nowshera & Risalpur', 'Mardan & Takht Bhai', 'Charsadda & Shabqadar', 'Swabi & Jehangira'],
    faqs: [
      {
        question: 'Can we book direct Umrah flights from Peshawar Airport (PEW) in 2026?',
        answer:
          'Yes. PIA, Saudi Airlines, Air Arabia, Emirates, and SalamAir serve Bacha Khan International Airport Peshawar (PEW) to Jeddah and Madinah, with fast M-1 comparison to Islamabad (ISB) departures.',
      },
      {
        question: 'What is the 2026 Umrah package Peshawar price per person?',
        answer:
          '7-Day Budget Economy Umrah starts from PKR 235,000–265,000, 21-Day Direct Saudi Airlines is PKR 308,000–392,000, 7-Day 5-Star VIP starts at PKR 345,000+, and Land & Visa Only starts around PKR 85,000.',
      },
      {
        question: 'Do Peshawar & Mardan pilgrims get Dubai via Umrah combo packages?',
        answer:
          'Yes. Frequent PEW–DXB and PEW–SHJ flights on Emirates and Air Arabia make Peshawar ideal for 12-Day Dubai via Umrah combo tours from PKR 325,000.',
      },
      {
        question: 'How fast is Umrah e-Visa filing from Peshawar?',
        answer:
          'After online upload at /visa-application, biometric verification and Saudi Umrah e-Visa issuance typically complete in 3–4 working days.',
      },
    ],
  },
  kpk: {
    slug: 'kpk',
    route: '/umrah-packages-kpk',
    cityName: 'KPK & Swabi',
    regionLabel: 'Swabi · Mardan · Swat · Abbottabad · Hazara & All KPK',
    airportCode: 'PEW / ISB',
    airportName: 'Dual Gateway: Peshawar (PEW) & Islamabad (ISB) via M-1 Motorway',
    heroImage: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
    heroImageAlt:
      '2026 Umrah Packages KPK & Swabi — Khyber Pakhtunkhwa Direct PEW & M-1 Islamabad Airport Umrah Deals',
    headline: 'Umrah Packages KPK & Swabi — 2026 KPK Umrah Desk',
    subheadline:
      'Complete province-wide Umrah Package Swabi & Khyber Pakhtunkhwa (KPK) desk — serving Swabi, Topi, Mardan, Swat, Abbottabad, Mansehra, Haripur, Kohat, Bannu, and DI Khan with dual PEW & M-1 Islamabad (ISB) flight optimization and fixed PKR pricing.',
    departureSummary:
      'Swabi & Mardan pilgrims access both PEW (45–60 min) and ISB (55–75 min) on the M-1 Motorway; Hazara/Abbottabad routes direct via ISB.',
    airlines: ['Direct Saudi Airlines (ISB & PEW)', 'PIA Direct PEW & ISB', 'Airblue & AirSial', 'Emirates / flydubai / Air Arabia'],
    localAdvantageTitle: 'Serving Swabi, Mardan, Malakand & Hazara Families Without Big-City Brokers',
    localAdvantagePoints: [
      'Swabi M-1 Dual-Airport Advantage: our team checks both Peshawar (PEW) and Islamabad (ISB) flight dates on the same screen to secure the lowest fare for Swabi, Topi, Zaida, and Chota Lahor families.',
      'Published 2026 PKR tariffs with zero hidden district charges: Budget Economy (235k–265k), 21-Day Direct Saudia (308k–392k), Ramzan Ashra, and Land-Only (85k+).',
      'Online client folder & Urdu/Pashto-friendly support built for overseas workers supporting parents in Swabi, Swat, Mardan, Abbottabad, and Mansehra.',
    ],
    nearbyAreas: ['Swabi, Topi & Zaida', 'Mardan & Rashakai', 'Nowshera & Charsadda', 'Abbottabad & Haripur', 'Mansehra & Battagram', 'Mingora (Swat), Kohat & Bannu'],
    faqs: [
      {
        question: 'Which airport should Swabi Umrah pilgrims choose — Peshawar (PEW) or Islamabad (ISB)?',
        answer:
          'Swabi sits directly along the M-1 Motorway between Peshawar and Islamabad. Depending on your travel date, we compare direct Saudi Airlines/PIA fares at ISB (under 65 minutes via Swabi Interchange) and PEW to lock the most economical schedule.',
      },
      {
        question: 'What is the 2026 Umrah package Swabi and KPK price per person?',
        answer:
          'All-inclusive 7-Day Budget Economy starts from PKR 235,000–265,000, 21-Day Direct Saudi Airlines ranges PKR 308,000–392,000 (Sharing/Quad/Triple/Double), 7-Day 5-Star VIP starts at PKR 345,000+, and Land & Visa Only starts around PKR 85,000.',
      },
      {
        question: 'Can overseas Pakistanis in UAE/UK book Umrah for families in Swabi, Swat, or Abbottabad?',
        answer:
          'Yes. Overseas sponsors can upload parent passports online, verify BRN Makkah/Madinah hotels beforehand, and settle PKR or bank transfer invoices seamlessly.',
      },
      {
        question: 'Are group and family discounts available for Mardan, Swabi, and Hazara divisions?',
        answer:
          'Yes. Families of 4+ booking Quad sharing rooms or 21-day extended stays receive direct group seat allocations and bundled Makkah–Madinah AC coach transport.',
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

const TWENTY_ONE_DAY_ROOM_OPTIONS = [
  { room: 'Sharing (5–6 Bed)', price: 308000, bestFor: 'Solo pilgrims & group departures' },
  { room: 'Quad (4-Bed)', price: 318000, bestFor: 'Families of four sharing one room' },
  { room: 'Triple (3-Bed)', price: 342000, bestFor: 'Parents + child or 3-person family' },
  { room: 'Double (2-Bed)', price: 392000, bestFor: 'Couples & senior citizens needing privacy' },
];

const LAND_ONLY_TIERS = [
  { duration: '7 Days', price: 85000, label: 'Starting around PKR 85,000' },
  { duration: '14 Days', price: 140000, label: 'Starting around PKR 140,000' },
  { duration: '21 Days', price: 195000, label: 'Starting around PKR 195,000' },
  { duration: '25 Days', price: 230000, label: 'Starting around PKR 230,000' },
];

export const CITY_LINKS: { slug: UmrahCitySlug; label: string; route: string; code: string }[] = [
  { slug: 'lahore', label: 'Lahore', route: '/umrah-packages-lahore', code: 'LHE' },
  { slug: 'islamabad', label: 'Islamabad', route: '/umrah-packages-islamabad', code: 'ISB' },
  { slug: 'karachi', label: 'Karachi', route: '/umrah-packages-karachi', code: 'KHI' },
  { slug: 'peshawar', label: 'Peshawar', route: '/umrah-packages-peshawar', code: 'PEW' },
  { slug: 'kpk', label: 'KPK & Swabi', route: '/umrah-packages-kpk', code: 'PEW/ISB' },
  { slug: 'azad-kashmir', label: 'Azad Kashmir', route: '/umrah-packages-azad-kashmir', code: 'ISB' },
  { slug: 'sindh', label: 'Sindh', route: '/umrah-packages-sindh', code: 'KHI/SKZ' },
  { slug: 'rawalpindi', label: 'Rawalpindi', route: '/umrah-packages-rawalpindi', code: 'ISB' },
  { slug: 'sargodha', label: 'Sargodha', route: '/umrah-packages-sargodha', code: 'LHE/ISB' },
  { slug: 'sialkot', label: 'Sialkot', route: '/umrah-packages-sialkot', code: 'SKT' },
  { slug: 'faisalabad', label: 'Faisalabad', route: '/umrah-packages-faisalabad', code: 'LYP' },
  { slug: 'multan', label: 'Multan', route: '/umrah-packages-multan', code: 'MUX' },
];

interface CityUmrahLandingProps {
  city: UmrahCitySlug;
}

export default function CityUmrahLanding({ city }: CityUmrahLandingProps) {
  const cfg = CITY_CONFIGS[city];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [seasonalTab, setSeasonalTab] = useState<SeasonalAngleTab>('21-days');
  const [selectedRoomIdx, setSelectedRoomIdx] = useState(1);

  useEffect(() => {
    setHeroImgFailed(false);
    setOpenFaq(0);
  }, [city]);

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
    `Assalam-o-Alaikum, I am inquiring about an Umrah Package ${cfg.cityName} (${cfg.airportCode}) for 2026. Please share available departure dates and room rates.`
  )}`;

  const active21Room = TWENTY_ONE_DAY_ROOM_OPTIONS[selectedRoomIdx] || TWENTY_ONE_DAY_ROOM_OPTIONS[0];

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
          category: `Umrah Package ${cfg.cityName}`,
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

              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-black text-[#111827] tracking-tight leading-[1.08] text-balance">
                Umrah Package {cfg.cityName} <span className="text-[#EA580C]">— 2026 Umrah Packages {cfg.cityName}</span>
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
                  {!heroImgFailed ? (
                    <img
                      src={optimizeImageUrl(cfg.heroImage, 900, 80)}
                      alt={cfg.heroImageAlt}
                      className="w-full h-full object-cover"
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#9A3412] flex items-center justify-center p-6 text-center">
                      <span className="text-sm font-bold text-slate-200">
                        Umrah Packages from {cfg.cityName} ({cfg.airportCode})
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        Departing {cfg.airportCode}
                      </div>
                      <div className="text-lg font-black leading-tight tabular-nums">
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

              {/* 12-Hub Switcher Strip */}
              <nav aria-label="Switch Pakistan Umrah Departure Region" className="neu-inset rounded-2xl p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2 px-1">
                  All 12 Pakistan &amp; Azad Kashmir Hubs
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {CITY_LINKS.map((item) => {
                    const active = item.slug === cfg.slug;
                    return (
                      <Link
                        key={item.slug}
                        to={item.route}
                        className={cn(
                          'px-2.5 py-2 rounded-xl text-center text-xs font-extrabold transition-all whitespace-nowrap truncate',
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
                2026 All-Inclusive Umrah Package {cfg.cityName} and PKR Prices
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
                        className="neu-orange-btn text-white text-[11px] font-extrabold px-4 py-2 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0"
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
                    Bring your own {cfg.airportCode} ticket — we issue your Saudi Umrah e-Visa, BRN Makkah/Madinah hotels, and KSA transport.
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

        {/* Interactive Seasonal & Package Comparison Section for This City */}
        <section className="neu-surface-lg rounded-[2rem] p-5 sm:p-8 md:p-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                02. Seasonal &amp; High-Demand Options from {cfg.cityName}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                21-Day Direct, Ramzan Ashra, Budget &amp; Hajj 2026–2027 ({cfg.airportCode})
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                Switch below to inspect {cfg.cityName} departure details for the exact packages families search most.
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1.5 neu-inset rounded-2xl w-fit">
              {(
                [
                  { id: '21-days', label: '21-Day Direct Saudia' },
                  { id: 'ramzan', label: 'Ramzan Ashra 2026' },
                  { id: 'budget', label: 'Budget Economy' },
                  { id: 'hajj', label: 'Hajj 2026–2027' },
                ] as { id: SeasonalAngleTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeasonalTab(tab.id)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer',
                    seasonalTab === tab.id
                      ? 'neu-orange-btn text-white'
                      : 'text-slate-600 hover:text-[#111827]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {seasonalTab === '21-days' && (
            <div className="neu-inset rounded-3xl p-5 sm:p-6 space-y-5 border border-slate-200/80">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-black text-[#111827]">
                    21-Day Direct Saudi Airlines From {cfg.cityName} ({cfg.airportCode})
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    Select room occupancy to lock your per-person 21-night flight + BRN hotel + Umrah visa quote:
                  </p>
                </div>
                <Link
                  to="/21-days-umrah-package"
                  className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Full 21-Days Umrah Package Guide</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {TWENTY_ONE_DAY_ROOM_OPTIONS.map((opt, idx) => {
                  const isSelected = selectedRoomIdx === idx;
                  return (
                    <button
                      key={opt.room}
                      type="button"
                      onClick={() => setSelectedRoomIdx(idx)}
                      className={cn(
                        'rounded-2xl p-4 text-left transition-all cursor-pointer border',
                        isSelected
                          ? 'bg-[#111827] text-white border-[#111827] shadow-md'
                          : 'bg-white/75 text-[#111827] border-slate-200/80 hover:bg-white'
                      )}
                    >
                      <div className={cn('text-xs font-bold', isSelected ? 'text-amber-300' : 'text-slate-500')}>
                        {opt.room}
                      </div>
                      <div className="text-lg font-black tabular-nums mt-1">
                        PKR {opt.price.toLocaleString()}
                      </div>
                      <div className={cn('text-[11px] mt-1 font-medium', isSelected ? 'text-slate-300' : 'text-slate-600')}>
                        {opt.bestFor}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <span className="text-xs font-bold text-slate-700">
                  Selected: {active21Room.room} at{' '}
                  <span className="text-[#111827] tabular-nums">PKR {active21Room.price.toLocaleString()}</span> / person from {cfg.cityName}
                </span>
                <a
                  href={`https://wa.me/923154256263?text=${encodeURIComponent(
                    `Hi, I want to book the 21-Day Direct Saudi Airlines Umrah (${active21Room.room} - PKR ${active21Room.price.toLocaleString()}) from ${cfg.cityName} (${cfg.airportCode}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-orange-btn text-white text-xs font-extrabold px-5 py-2.5 rounded-full inline-flex items-center gap-2 whitespace-nowrap shrink-0 w-fit"
                >
                  <span>Lock {active21Room.room} Rate</span>
                  <ArrowRight size={12} />
                </a>
              </div>
            </div>
          )}

          {seasonalTab === 'ramzan' && (
            <div className="neu-inset rounded-3xl p-5 sm:p-6 space-y-4 border border-slate-200/80">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-[#111827]">
                    Ramzan Umrah Packages 2026 From {cfg.cityName} (1st, 2nd &amp; 3rd Ashra)
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    Confirmed BRN Makkah &amp; Madinah hotels with Sahoor/Iftar scheduling and direct {cfg.airportCode} return seats.
                  </p>
                </div>
                <Link
                  to="/ramzan-umrah-packages"
                  className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Compare All 3 Ashras</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: '1st Ashra (Ramzan 1–10)', price: 'From PKR 295,000', desc: 'Calmest Haram crowd density + smooth Jeddah/Madinah arrivals.' },
                  { title: '2nd Ashra (Ramzan 11–20)', price: 'From PKR 335,000', desc: 'Balanced family rates with optional Shaban + Ramzan extension.' },
                  { title: 'Last 10 Nights (3rd Ashra)', price: 'From PKR 485,000', desc: 'Laylatul Qadr & Eid in Haramain — limited BRN courtyard blocks.' },
                ].map((ashra) => (
                  <div key={ashra.title} className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#EA580C]">
                      <Calendar size={13} />
                      <span>{ashra.title}</span>
                    </div>
                    <div className="text-lg font-black text-[#111827] tabular-nums">{ashra.price}</div>
                    <p className="text-[11px] text-slate-600 font-medium">{ashra.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {seasonalTab === 'budget' && (
            <div className="neu-inset rounded-3xl p-5 sm:p-6 space-y-4 border border-slate-200/80">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-[#111827]">
                    Budget &amp; Cheap Economy Umrah Packages From {cfg.cityName}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    Save 20–30% on family seats without risking unverified hotels — full Visa + BRN hotel transparency from {cfg.airportCode}.
                  </p>
                </div>
                <Link
                  to="/budget-umrah-packages"
                  className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Explore Budget Deals</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-500">All-Inclusive 7-Day Economy ({cfg.airportCode})</div>
                  <div className="text-lg font-black text-[#111827] tabular-nums">PKR 235,000 – 265,000</div>
                  <p className="text-slate-600">Return economy flights, 3-star / shuttle Makkah &amp; Madinah hotels, Umrah e-Visa, and AC coach transport.</p>
                </div>
                <div className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-500">7-Day Land &amp; Visa Only (Bring Your Ticket)</div>
                  <div className="text-lg font-black text-[#EA580C] tabular-nums">From PKR 85,000</div>
                  <p className="text-slate-600">Best option when pairing low-cost flynas / Airblue fares departing {cfg.airportCode} with confirmed BRN accommodations.</p>
                </div>
              </div>
            </div>
          )}

          {seasonalTab === 'hajj' && (
            <div className="neu-inset rounded-3xl p-5 sm:p-6 space-y-4 border border-slate-200/80">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-[#111827]">
                    Private &amp; VIP Hajj Packages 2026 &amp; 2027 ({cfg.cityName})
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    Early Maktab A/B consultation, Short Executive (14–18 days) vs Standard (20–25 days) itineraries, and biometric/MORA checklist support.
                  </p>
                </div>
                <Link
                  to="/hajj-packages-2026-2027"
                  className="text-xs font-extrabold text-[#C2410C] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>View Hajj 2026–2027 Blueprint</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-500">Standard Private Hajj (20–25 Days)</div>
                  <div className="text-lg font-black text-[#111827] tabular-nums">Pre-Registration Open</div>
                  <p className="text-slate-600">Direct {cfg.airportCode} departures, verified Aziziyah / Haram accommodations, Mina/Arafat camps &amp; scholarly guidance.</p>
                </div>
                <div className="bg-white/75 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-500">Short Executive VIP Hajj (14–18 Days)</div>
                  <div className="text-lg font-black text-[#111827] tabular-nums">Maktab A / Clock Tower</div>
                  <p className="text-slate-600">Designed for working professionals &amp; senior parents across {cfg.cityName} prioritizing zero-walk Haram access.</p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Local Advantage + Dubai via Umrah Cross-Sell */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 neu-surface-lg rounded-[2rem] p-6 sm:p-8 space-y-5">
            <div>
              <div className="text-xs font-bold text-[#EA580C] mb-1">
                03. Local Logistics &amp; Verification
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
                className="neu-orange-btn px-6 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Explore Dubai via Umrah Visa</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/umrah-golden-visa"
                className="neu-dark-card hover:bg-white/10 px-5 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0"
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
