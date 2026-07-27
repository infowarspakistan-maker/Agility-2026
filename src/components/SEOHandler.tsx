import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_SEO_MAP: Record<string, { title: string; description: string; keywords: string }> = {
  '/': {
    title: 'Agility Travels | Premium Umrah, Saudi Arab & Dubai Visa Packages',
    description: 'Book customized Umrah packages, Saudi Arab Visa, Dubai Visit visa, and Study in Finland with Agility Travels. Call 03154256263 for premium travel guidance today!',
    keywords: 'Umrah Visa, Saudi Arab Visa, Dubai Visit visa, UAE visa, study in Finland, study abroad, Agility Travels, premium pilgrimage'
  },
  '/packages/umrah': {
    title: 'Umrah Visa & Premium Packages 2026 Lahore | Agility Travels',
    description: 'Book luxury Umrah packages with 5-star hotels. Get your Umrah Visa or Saudi Arab Visa processed quickly from Lahore. Call Agility Travels at 03154256263.',
    keywords: 'Umrah Visa, Saudi Arab Visa, Umrah 2026, premium Umrah packages, luxury Umrah, 5 star hotels Makkah Madinah, Umrah visa Pakistan'
  },
  '/packages/haj': {
    title: 'Haj 2026 Packages & Expert Pilgrim Guide | Agility Travels',
    description: 'Register for VIP Haj 2026 with certified guidance. Call Agility Travels at 03154256263 for premium Mina tents and flight bookings. Secure your spot now.',
    keywords: 'Haj 2026 registration, VIP Haj packages, Haj guides, government scheme Haj, private Haj package'
  },
  '/packages/domestic-group': {
    title: 'Domestic & International Tours Lahore | Agility Travels',
    description: 'Explore Dubai, Malaysia, and Northern Pakistan with custom group adventures. Call Agility Travels at 03154256263 to plan your dream holiday today!',
    keywords: 'Dubai Visit visa, international tours, family holiday packages, Northern Pakistan tours, corporate adventure travel'
  },
  '/packages/visa': {
    title: 'Dubai, Saudi Arab & UAE Visa Services Lahore | Agility Travels',
    description: 'Get your Dubai Visit visa, Saudi Arab Visa, or UAE visa fast from Lahore. Trusted processing and expert guidance. Call Agility Travels at 03154256263.',
    keywords: 'Dubai visa Lahore, Saudi Arab Visa, UAE visa, Dubai Visit visa, Malaysia visa, Umrah Visa, fast visa processing Pakistan'
  },
  '/packages/expo': {
    title: 'Global EXPO & Business Travel Packages | Agility Travels',
    description: 'Seamless business travel for global corporate expos and trade shows. Call Agility Travels at 03154256263 for hotel, flight, and trade pass bookings.',
    keywords: 'Corporate travel agency, international business tours, trade expo packages, Canton fair booking'
  },
  '/packages/study-abroad': {
    title: 'Study in Finland & International Student Visas | Agility Travels',
    description: 'Expert admission and student visa guidance for Study in Finland, UK, USA, and Canada. Call Agility Travels at 03154256263 to unlock your educational future.',
    keywords: 'Study in Finland, study abroad, student visa, study in Canada, university admissions counselor, Finland student visa'
  },
  '/faq': {
    title: 'FAQs & Travel Requirements Guide | Agility Travels',
    description: 'Find answers on Umrah requirements, Saudi Arab Visa, and Dubai visa documents. Call Agility Travels at 03154256263 for 24/7 travel support.',
    keywords: 'Umrah requirements, Saudi Arab Visa documents, Dubai visa validity, travel insurance, flight cancellation'
  },
  '/contact': {
    title: 'Contact Agility Travels Lahore | 24/7 Support Desk',
    description: 'Have a travel question? Contact Agility Travels Lahore at 03154256263 or visit us. Let our experts plan your Umrah, Visa, or Study Abroad trip today!',
    keywords: 'Agility Travels contact number, travel agent Lahore, WhatsApp travel help, booking address Lahore'
  },
  '/login': {
    title: 'Traveler Portal Sign-In | Manage Your Bookings | Agility Travels',
    description: 'Access your Agility Travels booking orders and visa status securely. Call 03154256263 if you need assistance with your traveler portal sign-in.',
    keywords: 'Agility Travels login, traveler portal, check booking status, upload passport'
  },
  '/profile': {
    title: 'My Profile & Bookings Dashboard | Agility Travels',
    description: 'Manage your active tour reservations and Saudi Arab Visa or Dubai visa status. Review your travel communication history securely with Agility Travels.',
    keywords: 'my travels dashboard, user booking record, update passport information'
  },
  '/packages/all': {
    title: 'All Travel Packages & Visa Services | Agility Travels',
    description: 'Explore our complete catalog of Umrah packages, international holiday tours, study abroad programs, and fast-track visa services.',
    keywords: 'travel packages, all tours, visa services, Agility Travels catalog'
  }
};

export default function SEOHandler() {
  const { pathname } = useLocation();

  useEffect(() => {
    // 1. Fetch metadata based on matching path or default fallback
    let seo = ROUTE_SEO_MAP[pathname];

    // If it's a dynamic package route like /package/:id, it will be handled by PackageDetails.tsx
    // directly, but we can set a generic fallback here first
    if (!seo && pathname.startsWith('/package/')) {
      seo = {
        title: 'Premium Custom Tour Package Details | Agility Travels',
        description: 'Explore our tailored flight options, premium 5-Star accommodations, day-by-day itineraries, and inclusions. Get your Dubai Visit Visa, Umrah Visa, malaysia visa, or study abroad consultation today.',
        keywords: 'Dubai Visit visa, Umrah Visa, malaysia visa, study abroad, tour package details, luxury itinerary, hotel inclusions'
      };
    }

    if (!seo) {
      seo = ROUTE_SEO_MAP['/'];
    }

    // 2. Update Document Head properties
    document.title = seo.title;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', seo.description);
    }

    const keywordsMeta = document.querySelector('meta[name="keywords"]');
    if (keywordsMeta) {
      keywordsMeta.setAttribute('content', seo.keywords);
    }

    // Update Open Graph tags for rich previews
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seo.description);

    const twitterTitle = document.querySelector('meta[property="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', seo.title);

    const twitterDesc = document.querySelector('meta[property="twitter:description"]');
    if (twitterDesc) twitterDesc.setAttribute('content', seo.description);

    // Update Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const currentDomain = window.location.origin || 'https://agilitytravels.pk';
    canonical.setAttribute('href', `${currentDomain}${pathname}`);

    // 3. Inject Structured Data JSON-LD for Search Engines
    // Remove any previously injected structured data tag
    const oldJsonLd = document.getElementById('seo-structured-data');
    if (oldJsonLd) {
      oldJsonLd.remove();
    }

    // Create fresh Schema
    const script = document.createElement('script');
    script.id = 'seo-structured-data';
    script.type = 'application/ld+json';

    const travelAgencySchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TravelAgency',
          'name': 'Agility Travels',
          'alternateName': 'Agility Tour & Travels',
          'image': 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800',
          'url': currentDomain,
          'telephone': '+92-315-4256263',
          'priceRange': '$$$',
          'address': {
            '@type': 'PostalAddress',
            'streetAddress': 'Agility Travels Headquarters, Main Boulevard, Gulberg III',
            'addressLocality': 'Lahore',
            'addressRegion': 'Punjab',
            'postalCode': '54000',
            'addressCountry': 'PK'
          },
          'contactPoint': {
            '@type': 'ContactPoint',
            'telephone': '+92-315-4256263',
            'contactType': 'customer service',
            'areaServed': 'PK',
            'availableLanguage': ['English', 'Arabic', 'Urdu']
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
              'item': `${currentDomain}${pathname}`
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
