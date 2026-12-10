import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteSEO {
  title: string;
  description: string;
  keywords: string;
  noindex?: boolean;
  ogType?: string;
}

const ROUTE_SEO_MAP: Record<string, RouteSEO> = {
  '/': {
    title: 'Agility Travels | Umrah, Visa & Global Tour Experts',
    description: 'Book Umrah packages, Saudi & Dubai visit visas, Study in Finland admissions, and Northern Pakistan tours with Agility Travels. Call 0315 425 6263 today.',
    keywords: 'Umrah Visa, Saudi Arab Visa, Dubai Visit visa, UAE visa, study in Finland, study abroad, Agility Travels, Lahore travel agency'
  },
  '/packages/all': {
    title: 'All Travel Packages & Visa Services | Agility Travels',
    description: 'Browse all Umrah packages, Haj 2026 deals, Saudi & Dubai visit visas, Corporate Expo tours, and Study Abroad programs. Book online or call 0315 425 6263.',
    keywords: 'travel packages Pakistan, all tours Lahore, visa services, Umrah packages, Agility Travels catalog'
  },
  '/packages/umrah': {
    title: 'Umrah Packages & Visa 2026 Lahore | Agility Travels',
    description: 'Book 5-star Umrah packages from Lahore with Haram courtyard hotels, private transfers, and fast Umrah visa processing. Call 0315 425 6263 to reserve.',
    keywords: 'Umrah Visa, Saudi Arab Visa, Umrah 2026, luxury Umrah packages Lahore, 5 star hotels Makkah Madinah'
  },
  '/packages/haj': {
    title: 'Haj 2026 Packages & Pilgrim Guide | Agility Travels',
    description: 'Register early for VIP Haj 2026 packages with certified scholars, premium Mina tents, and direct flights from Pakistan. Call 0315 425 6263 today.',
    keywords: 'Haj 2026 registration, VIP Haj packages Pakistan, private Haj package, Haj guidance Lahore'
  },
  '/packages/domestic-group': {
    title: 'Northern Pakistan & Group Tours | Agility Travels',
    description: 'Explore Hunza, Skardu, Swat, and international group holidays with experienced guides and verified hotels. Book your trip at 0315 425 6263.',
    keywords: 'Northern Pakistan tours, Hunza tour packages, Skardu group tours, family holiday packages Lahore'
  },
  '/packages/visa': {
    title: 'Dubai, Saudi & UAE Visa Services | Agility Travels',
    description: 'Apply for Dubai Visit Visa (30/60 days), Saudi Tourist & Business E-Visa, and Schengen guidance fast from Lahore. Call 0315 425 6263 now.',
    keywords: 'Dubai visa Lahore, Saudi Arab Visa, UAE visit visa, Malaysia visa, fast visa processing Pakistan'
  },
  '/packages/expo': {
    title: 'Global EXPO & Corporate Business Travel | Agility Travels',
    description: 'Book exhibitor stalls, trade show badges, business flights, and executive stays for GITEX and global expos. Contact Agility Travels at 0315 425 6263.',
    keywords: 'Corporate travel agency Lahore, GITEX travel package, international business tours, trade expo delegations'
  },
  '/packages/study-abroad': {
    title: 'Study in Finland & Student Visas | Agility Travels',
    description: 'Get expert admission placement and student visa support for Finland, UK, Germany, and Europe. Book a pathway consultation at 0315 425 6263.',
    keywords: 'Study in Finland, study abroad consultant Lahore, Finland student visa, European university admissions'
  },
  '/rituals': {
    title: 'Step-by-Step Umrah & Haj Ritual Guide | Agility Travels',
    description: 'Follow our interactive Umrah and Haj ritual checklist with Ihram, Tawaf, Sa’i, and essential Duas. Prepare with confidence before departure.',
    keywords: 'Umrah ritual guide, step by step Umrah, Haj guide, Tawaf and Sai checklist, Ihram rules'
  },
  '/blog': {
    title: 'Travel Guides, Tips & Insights | Agility Travels',
    description: 'Read practical Umrah preparation checklists, Study in Finland guides, Dubai visa tips, and travel insights curated by Agility Travels Lahore.',
    keywords: 'travel guides Pakistan, Umrah preparation tips, Dubai travel blog, study abroad guides'
  },
  '/news': {
    title: 'Travel Alerts & Visa Policy Updates | Agility Travels',
    description: 'Stay informed on Saudi Umrah regulations, UAE visa updates, flight schedules, and embassy announcements curated daily by Agility Travels.',
    keywords: 'Saudi visa news, UAE visa updates, Umrah policy alerts, travel advisories Pakistan'
  },
  '/faq': {
    title: 'Travel FAQs & Visa Requirements | Agility Travels',
    description: 'Find clear answers on Umrah passport validity, Saudi & Dubai visa documents, vaccinations, and payment policies. Call 0315 425 6263 for help.',
    keywords: 'Umrah requirements, Saudi Arab Visa documents, Dubai visa processing time, Agility Travels FAQ'
  },
  '/contact': {
    title: 'Contact Agility Travels Johar Town Lahore | 24/7 Desk',
    description: 'Visit Agility Travels at 2nd Floor 315 Block N, Johar Town, Lahore or call 0315 425 6263 on WhatsApp for instant Umrah, visa, and tour quotes.',
    keywords: 'Agility Travels contact number, travel agency Johar Town Lahore, WhatsApp travel help, Lahore office map'
  },
  '/assistant': {
    title: '24/7 Travel & Visa Concierge Desk | Agility Travels',
    description: 'Get instant answers on Umrah packages, visa document checklists, and custom itineraries with the Agility Travels smart concierge.',
    keywords: 'travel assistant, visa document help, Umrah inquiry desk, Agility Travels support'
  },
  '/about': {
    title: 'About Agility Travels Lahore | Trusted Since 2018',
    description: 'Learn how Agility Travels serves 10,000+ travelers from Johar Town, Lahore across Umrah, Haj, global visas, corporate expos, and study abroad.',
    keywords: 'About Agility Travels, Lahore travel agency since 2018, licensed travel consultant Pakistan'
  },
  '/terms': {
    title: 'Terms of Service & Booking Policy | Agility Travels',
    description: 'Review Agility Travels booking terms, refund timelines, passport requirements, and travel service policies for packages and visas.',
    keywords: 'Agility Travels terms of service, booking cancellation policy, Umrah refund policy'
  },
  '/privacy': {
    title: 'Privacy Policy & Data Protection | Agility Travels',
    description: 'Learn how Agility Travels protects your passport copies, personal travel records, and booking details with strict confidentiality.',
    keywords: 'Agility Travels privacy policy, travel document security, passport data protection'
  },
  '/login': {
    title: 'Traveler Portal Sign-In | Agility Travels',
    description: 'Sign in securely to view bookings, track visa status, and manage travel documents with Agility Travels.',
    keywords: 'Agility Travels login, traveler portal',
    noindex: true
  },
  '/profile': {
    title: 'My Profile & Bookings | Agility Travels',
    description: 'Manage your active bookings, upload travel documents, and track visa requests in your Agility Travels portal.',
    keywords: 'my travels dashboard, user booking record',
    noindex: true
  },
  '/wallet': {
    title: 'Travel Document Wallet | Agility Travels',
    description: 'Access your securely stored passports, visas, and travel vouchers.',
    keywords: 'document wallet, digital visa vault',
    noindex: true
  },
  '/trip': {
    title: 'My Trip Itinerary | Agility Travels',
    description: 'View and export your confirmed daily flights, hotels, and travel schedule.',
    keywords: 'trip itinerary, travel schedule',
    noindex: true
  },
  '/visa-application': {
    title: 'Apply Online for Umrah & UAE Visit Visa | Agility Travels',
    description: 'Submit your Umrah Visa or Dubai / UAE Visit Visa online with required documents (Passport scan, 1 white-background picture, CNIC) or add a visa query instantly.',
    keywords: 'Umrah Visa online apply, UAE Visit Visa online, Dubai visa documents, white background passport photo, Agility Travels'
  },
  '/visa-status': {
    title: 'Live Visa Status Tracker | Agility Travels',
    description: 'Check real-time embassy and e-visa application milestones with Agility Travels.',
    keywords: 'visa status tracker, Saudi visa tracking, Dubai visa status'
  },
  '/umrah-golden-visa': {
    title: '1-Year Multiple Entry Umrah Visa Pakistan | Agility Travels',
    description: 'Check 365 day Umrah visa cost Lahore, 90 day stay rules, and Nusuk requirements for the 1-year multiple-entry Saudi Golden Visa. Call 0315 425 6263.',
    keywords: '1 year multiple entry Umrah visa Pakistan, 365 day Umrah visa cost Lahore, Umrah visa 90 day stay rules, Nusuk app requirements'
  },
  '/umrah-without-ticket': {
    title: 'Umrah Package Without Ticket & Visa Only 2026 | Agility',
    description: 'Book Umrah package from Lahore without ticket or check Umrah visa only price 2026 (PKR 56,000) with Makkah/Madinah BRN hotels and transport.',
    keywords: 'Umrah package from Lahore without ticket, Umrah visa only price 2026, land only Umrah Lahore, Umrah visa BRN'
  },
  '/umrah-suspension-2026': {
    title: 'Hajj Season Dhu al-Hijjah Umrah Suspensions 2026 | Agility',
    description: 'Latest 2026 Hajj season Dhu al-Hijjah Umrah visa cutoff dates, Nusuk rules, and post-Hajj Umrah pre-booking packages from Lahore.',
    keywords: 'Hajj Season Dhu al-Hijjah Umrah Suspensions 2026, Umrah last date 2026 Pakistan, post Hajj Umrah booking'
  },
  '/nusuk-umrah-2026': {
    title: 'Nusuk App Requirements for Umrah 2026 | Agility Travels',
    description: 'Step-by-step guide to Nusuk app requirements for Umrah 2026, Rawdah permit registration, QR checkpoints, and Saudi e-visa linking from Lahore.',
    keywords: 'Nusuk app requirements for Umrah 2026, Rawdah permit booking Pakistan, Nusuk Umrah 2026 guide'
  },
  '/umrah-packages-prices': {
    title: '2026 Umrah Packages & PKR Price List | Agility Travels',
    description: 'Compare 7-day budget (PKR 235k-265k), 5-star VIP (PKR 345k+), 21-day Direct Saudi Airlines (PKR 308k-392k), 15-day luxury (up to 610k+), and land-only Umrah prices from PKR 85,000.',
    keywords: 'Umrah package price 2026 Pakistan, 7 day Umrah package price Lahore, 21 day Saudi Airlines Umrah package, 15 day luxury Umrah price, land and visa only Umrah package price',
    ogType: 'product'
  },
  '/umrah-packages-lahore': {
    title: 'Umrah Package Lahore | 2026 Umrah Packages Lahore',
    description: 'Book 2026 Umrah Package Lahore (LHE) & Umrah Packages Lahore with direct Saudi Airlines, Johar Town HQ visa filing & PKR rates from 235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Lahore, Umrah Packages Lahore, Umrah packages from Lahore 2026, 21 day Umrah package Lahore Saudi Airlines, Johar Town Umrah agency',
    ogType: 'product'
  },
  '/umrah-packages-islamabad': {
    title: 'Umrah Package Islamabad | 2026 Umrah Packages ISB',
    description: 'Compare 2026 Umrah Package Islamabad & Rawalpindi (ISB) with direct Saudia/PIA flights, Ramzan Ashra & 21-day packages from PKR 235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Islamabad, Umrah Packages Islamabad, Umrah packages from Islamabad 2026, direct ISB Umrah flights, Umrah agency Islamabad',
    ogType: 'product'
  },
  '/umrah-packages-karachi': {
    title: 'Umrah Package Karachi | 2026 Umrah Packages KHI',
    description: 'Explore 2026 Umrah Package Karachi (KHI) with 4-hour direct Jeddah flights, budget PKR 235k, 21-day Saudia & Land-Only deals from PKR 85k. Call 0315 425 6263.',
    keywords: 'Umrah Package Karachi, Umrah Packages Karachi, cheap Umrah packages from Karachi, KHI to Jeddah Umrah packages, Land only Umrah Karachi',
    ogType: 'product'
  },
  '/umrah-packages-sargodha': {
    title: 'Umrah Package Sargodha | 2026 Umrah Packages PKR',
    description: 'Book 2026 family Umrah Package Sargodha with M-2 transfers to Lahore & Islamabad, Ramzan Ashra & 21-day deals from PKR 235k & Land-Only PKR 85k. 0315 425 6263.',
    keywords: 'Umrah Package Sargodha, Umrah Packages Sargodha, Umrah travel agency Sargodha, family Umrah from Sargodha, Sargodha to Lahore airport Umrah',
    ogType: 'product'
  },
  '/umrah-packages-sialkot': {
    title: 'Umrah Package Sialkot | 2026 Umrah Packages SKT',
    description: 'Book 2026 Umrah Package Sialkot (SKT) & Gujranwala flights, BRN hotels, 21-day direct packages & Land-Only deals from PKR 85k–235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Sialkot, Umrah Packages Sialkot, Sialkot airport Umrah flights, Gujranwala Umrah packages 2026, Sialkot travel agency Umrah',
    ogType: 'product'
  },
  '/umrah-packages-faisalabad': {
    title: 'Umrah Package Faisalabad | 2026 Umrah Packages LYP',
    description: 'Compare 2026 Umrah Package Faisalabad (LYP) & M-4 Lahore/ISB departures, budget 7-day, 21-day Saudia & Ramzan Ashra tiers from PKR 235k. Call 0315 425 6263.',
    keywords: 'Umrah Package Faisalabad, Umrah Packages Faisalabad, Faisalabad LYP Umrah flights, budget Umrah Faisalabad 2026, family Umrah Faisalabad',
    ogType: 'product'
  },
  '/umrah-packages-rawalpindi': {
    title: 'Umrah Package Rawalpindi | 2026 Umrah Packages ISB',
    description: 'Reserve 2026 Umrah Package Rawalpindi (Saddar, Chaklala, Bahria) via ISB direct flights, 5-star Haram hotels & wholesale PKR rates from 235k. 0315 425 6263.',
    keywords: 'Umrah Package Rawalpindi, Umrah Packages Rawalpindi, Rawalpindi Umrah travel agency, Saddar Chaklala Umrah packages, ISB Umrah deals 2026',
    ogType: 'product'
  },
  '/umrah-packages-multan': {
    title: 'Umrah Package Multan | 2026 Umrah Packages MUX',
    description: 'Book 2026 Umrah Package Multan (MUX) direct flights for South Punjab families, budget PKR 235k, 21-day packages & Land-Only from PKR 85k. Call 0315 425 6263.',
    keywords: 'Umrah Package Multan, Umrah Packages Multan, Multan MUX direct Umrah flights, South Punjab Umrah packages 2026, Bahawalpur Umrah packages',
    ogType: 'product'
  },
  '/ramzan-umrah-packages': {
    title: 'Ramzan Umrah Packages 2026 | Ashra PKR Rates',
    description: 'Compare 1st, 2nd & Last 10 Nights (3rd Ashra) Ramzan Umrah packages 2026 from Lahore, Islamabad, Karachi & across Pakistan with BRN hotels. 0315 425 6263.',
    keywords: 'Ramzan Umrah Package, Ramzan Umrah Packages 2026 Pakistan, Last 10 Nights Ashra Umrah Lahore Islamabad, Shaban Ramzan Umrah PKR price',
    ogType: 'product'
  },
  '/21-days-umrah-package': {
    title: '21 Days Umrah Package 2026 | Direct Saudia PKR',
    description: 'Book 21 Days Umrah Package 2026 on Direct Saudi Airlines from Pakistan: Sharing PKR 308k, Quad 318k, Triple 342k & Double 392k per person. Call 0315 425 6263.',
    keywords: '21 Days Umrah Package, 21 Days Umrah Packages Pakistan, 21 day Direct Saudi Airlines Umrah price 2026, Sharing Quad Triple Double Umrah PKR',
    ogType: 'product'
  },
  '/budget-umrah-packages': {
    title: 'Budget Umrah Packages 2026 | Economy PKR Deals',
    description: 'Explore cheap & Budget Umrah Packages 2026 across Pakistan from PKR 235,000–265,000 All-Inclusive or Land & Visa Only from PKR 85,000. Call 0315 425 6263.',
    keywords: 'Budget Umrah Package, Cheap Umrah Packages Pakistan 2026, Economy Umrah Package Lahore Karachi Islamabad, 7 day Budget Umrah PKR',
    ogType: 'product'
  },
  '/hajj-packages-2026-2027': {
    title: 'Hajj Packages 2026 & 2027 Pakistan | Agility Travels',
    description: 'Compare Private & VIP Hajj Packages 2026–2027 from Lahore, Islamabad & Karachi with MORA-aligned guidance, Mina/Arafat camps & early pre-booking. 0315 425 6263.',
    keywords: 'Hajj Packages 2026, Hajj Packages 2027 Pakistan, Private Hajj Package Karachi Lahore Islamabad, VIP Hajj 2026 Maktab A B',
    ogType: 'product'
  },
  '/dubai-via-umrah-visa': {
    title: 'Dubai via Umrah Visa & Combo Packages 2026 | Agility Travels',
    description: 'Combine Dubai & Umrah from Pakistan (Lahore, Islamabad, Karachi, Sargodha, Sialkot, Faisalabad, Rawalpindi, Multan). Dual-visa combos from PKR 325,000.',
    keywords: 'Dubai via Umrah visa Pakistan, Umrah package via Dubai from Lahore Islamabad Karachi, UAE visit visa and Umrah combo 2026, 96 hour Dubai transit Umrah visa',
    ogType: 'product'
  },
  '/admin': {
    title: 'Admin Operations Cockpit | Agility Travels',
    description: 'Internal agency operations and booking administration.',
    keywords: 'admin dashboard',
    noindex: true
  }
};

export default function SEOHandler() {
  const { pathname } = useLocation();

  useEffect(() => {
    let seo: RouteSEO | undefined = ROUTE_SEO_MAP[pathname];

    if (!seo && pathname.startsWith('/package/')) {
      seo = {
        title: 'Custom Tour & Visa Package Details | Agility Travels',
        description: 'View full itinerary, hotel inclusions, pricing, and instant booking options with Agility Travels Lahore. Call 0315 425 6263 to reserve.',
        keywords: 'Dubai Visit visa, Umrah Visa, Study in Finland, tour package details, Agility Travels',
        ogType: 'product'
      };
    }

    if (!seo && pathname.startsWith('/blog/')) {
      seo = {
        title: 'Travel Guide & Article | Agility Travels',
        description: 'Read expert travel guides, visa requirements, and pilgrimage advice from Agility Travels Lahore.',
        keywords: 'travel guide, Umrah tips, visa article, Agility Travels',
        ogType: 'article'
      };
    }

    if (!seo && pathname.startsWith('/placeholder/')) {
      seo = ROUTE_SEO_MAP['/about'];
    }

    if (!seo) {
      seo = {
        title: 'Page Not Found (404) | Agility Travels',
        description: 'The requested page could not be found. Browse Umrah packages, Saudi & Dubai visit visas, or call Agility Travels Lahore at 0315 425 6263.',
        keywords: 'Agility Travels',
        noindex: true
      };
    }

    const currentDomain =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://agilitytravels.com';
    const normalizedPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    const canonicalUrl = `${currentDomain}${normalizedPath}`;

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    document.title = seo.title;
    setMeta('name', 'description', seo.description);
    setMeta('name', 'keywords', seo.keywords);
    setMeta('name', 'robots', seo.noindex ? 'noindex, nofollow' : 'index, follow');

    setMeta('property', 'og:type', seo.ogType || 'website');
    setMeta('property', 'og:site_name', 'Agility Travels');
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:title', seo.title);
    setMeta('property', 'og:description', seo.description);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:url', canonicalUrl);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const oldSsrJsonLd = document.getElementById('ssr-structured-data');
    if (oldSsrJsonLd) {
      oldSsrJsonLd.remove();
    }
    const oldJsonLd = document.getElementById('seo-structured-data');
    if (oldJsonLd) {
      oldJsonLd.remove();
    }

    const script = document.createElement('script');
    script.id = 'seo-structured-data';
    script.type = 'application/ld+json';

    const travelAgencySchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['TravelAgency', 'LocalBusiness'],
          'name': 'Agility Travels',
          'alternateName': 'Agility Travels - Umrah & Dubai Visas Johar Town',
          'image': 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200',
          'url': currentDomain,
          'email': 'contact@agilitytravels.com',
          'telephone': '+92-315-4256263',
          'priceRange': 'PKR 29,500 - PKR 1,500,000',
          'hasMap': 'https://maps.app.goo.gl/24hdbwgyJhLuvWg97',
          'geo': {
            '@type': 'GeoCoordinates',
            'latitude': 31.4697,
            'longitude': 74.2728
          },
          'openingHoursSpecification': {
            '@type': 'OpeningHoursSpecification',
            'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            'opens': '09:00',
            'closes': '18:00'
          },
          'address': {
            '@type': 'PostalAddress',
            'streetAddress': '2nd Floor 315 Block N, Johar Town',
            'addressLocality': 'Lahore',
            'addressRegion': 'Punjab',
            'postalCode': '54782',
            'addressCountry': 'PK'
          },
          'areaServed': [
            { '@type': 'City', 'name': 'Lahore' },
            { '@type': 'City', 'name': 'Islamabad' },
            { '@type': 'City', 'name': 'Rawalpindi' },
            { '@type': 'City', 'name': 'Karachi' },
            { '@type': 'City', 'name': 'Sargodha' },
            { '@type': 'City', 'name': 'Sialkot' },
            { '@type': 'City', 'name': 'Faisalabad' },
            { '@type': 'City', 'name': 'Multan' },
            { '@type': 'Country', 'name': 'Pakistan' }
          ],
          'contactPoint': {
            '@type': 'ContactPoint',
            'telephone': '+92-315-4256263',
            'contactType': 'customer service',
            'areaServed': 'PK',
            'availableLanguage': ['English', 'Arabic', 'Urdu']
          },
          'hasOfferCatalog': {
            '@type': 'OfferCatalog',
            'name': '2026 Umrah Packages & UAE/Saudi Visa Services',
            'itemListElement': [
              {
                '@type': 'Offer',
                'name': '7-Day Budget Umrah Package',
                'price': 195000,
                'priceCurrency': 'PKR',
                'url': `${currentDomain}/packages/umrah`
              },
              {
                '@type': 'Offer',
                'name': '15-Day Luxury 5-Star Umrah Package',
                'price': 465000,
                'priceCurrency': 'PKR',
                'url': `${currentDomain}/packages/umrah`
              },
              {
                '@type': 'Offer',
                'name': '1-Year Multiple-Entry Umrah Golden Visa',
                'price': 45000,
                'priceCurrency': 'PKR',
                'url': `${currentDomain}/umrah-golden-visa`
              },
              {
                '@type': 'Offer',
                'name': 'Umrah Visa Only Price 2026 (Without Ticket)',
                'price': 56000,
                'priceCurrency': 'PKR',
                'url': `${currentDomain}/umrah-without-ticket`
              },
              {
                '@type': 'Offer',
                'name': 'Dubai Visit Visa (UAE) 30 Days',
                'price': 29500,
                'priceCurrency': 'PKR',
                'url': `${currentDomain}/packages/visa`
              },
              {
                '@type': 'Offer',
                'name': 'Dubai Visit Visa (UAE) 60 Days',
                'price': 44000,
                'priceCurrency': 'PKR',
                'url': `${currentDomain}/packages/visa`
              }
            ]
          },
          'description': seo.description
        },
        {
          '@type': 'BreadcrumbList',
          'itemListElement': [
            {
              '@type': 'ListItem',
              'position': 1,
              'name': 'Home',
              'item': currentDomain
            },
            {
              '@type': 'ListItem',
              'position': 2,
              'name': seo.title.split('|')[0].trim(),
              'item': canonicalUrl
            }
          ]
        }
      ]
    };

    script.text = JSON.stringify(travelAgencySchema);
    document.head.appendChild(script);
  }, [pathname]);

  return null;
}
