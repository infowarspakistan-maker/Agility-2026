import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AUTHORITATIVE_OFFER_CATALOG,
  DEFAULT_SEO_IMAGES,
  ROUTE_SEO_MAP,
  RouteSEOConfig,
  SITE_CANONICAL_DOMAIN,
} from '@/src/lib/routeSeoConfig';

export default function SEOHandler() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    let seo: RouteSEOConfig | undefined = ROUTE_SEO_MAP[normalizedPath];

    if (!seo && normalizedPath.startsWith('/package/')) {
      seo = {
        title: 'Custom Tour & Visa Package Details | Agility Travels',
        description:
          'View full itinerary, hotel inclusions, pricing, and instant booking options with Agility Travels Lahore. Call 0315 425 6263 to reserve.',
        keywords: 'Dubai Visit visa, Umrah Visa, Study in Finland, tour package details, Agility Travels',
        ogType: 'product',
        ogImage: DEFAULT_SEO_IMAGES.kaaba,
      };
    }

    if (!seo && normalizedPath.startsWith('/blog/')) {
      seo = {
        title: 'Travel Guide & Article | Agility Travels',
        description:
          'Read expert travel guides, visa requirements, and pilgrimage advice from Agility Travels Lahore. Call 0315 425 6263 for custom travel planning.',
        keywords: 'travel guide, Umrah tips, visa article, Agility Travels',
        ogType: 'article',
        ogImage: DEFAULT_SEO_IMAGES.haramCourtyard,
      };
    }

    if (!seo && normalizedPath.startsWith('/placeholder/')) {
      seo = ROUTE_SEO_MAP['/about'];
    }

    if (!seo) {
      seo = {
        title: 'Page Not Found (404) | Agility Travels',
        description:
          'The requested page could not be found. Browse Umrah packages, Saudi & Dubai visit visas, or call Agility Travels Lahore at 0315 425 6263.',
        keywords: 'Agility Travels',
        noindex: true,
        ogImage: DEFAULT_SEO_IMAGES.kaaba,
      };
    }

    const currentDomain =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : SITE_CANONICAL_DOMAIN;
    const canonicalUrl = `${currentDomain}${normalizedPath === '/' ? '/' : normalizedPath}`;
    const ogImage = seo.ogImage || DEFAULT_SEO_IMAGES.kaaba;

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
    setMeta('property', 'og:image', ogImage);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:url', canonicalUrl);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);
    setMeta('name', 'twitter:image', ogImage);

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

    const breadcrumbElements = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${currentDomain}/`,
      },
      ...(normalizedPath !== '/'
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: seo.title.split('|')[0].trim(),
              item: canonicalUrl,
            },
          ]
        : []),
    ];

    const travelAgencySchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['TravelAgency', 'LocalBusiness'],
          '@id': `${currentDomain}/#organization`,
          name: 'Agility Travels',
          alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
          image: ogImage,
          url: currentDomain,
          email: 'contact@agilitytravels.com',
          telephone: '+92-315-4256263',
          priceRange: 'PKR 29,500 - PKR 1,500,000',
          hasMap: 'https://maps.app.goo.gl/24hdbwgyJhLuvWg97',
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 31.4697,
            longitude: 74.2728,
          },
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            opens: '09:00',
            closes: '18:00',
          },
          address: {
            '@type': 'PostalAddress',
            streetAddress: '2nd Floor 315 Block N, Johar Town',
            addressLocality: 'Lahore',
            addressRegion: 'Punjab',
            postalCode: '54782',
            addressCountry: 'PK',
          },
          areaServed: [
            { '@type': 'City', name: 'Lahore' },
            { '@type': 'City', name: 'Islamabad' },
            { '@type': 'City', name: 'Rawalpindi' },
            { '@type': 'City', name: 'Karachi' },
            { '@type': 'City', name: 'Peshawar' },
            { '@type': 'City', name: 'Swabi' },
            { '@type': 'City', name: 'Hyderabad' },
            { '@type': 'City', name: 'Sukkur' },
            { '@type': 'City', name: 'Mirpur' },
            { '@type': 'City', name: 'Muzaffarabad' },
            { '@type': 'City', name: 'Sargodha' },
            { '@type': 'City', name: 'Sialkot' },
            { '@type': 'City', name: 'Faisalabad' },
            { '@type': 'City', name: 'Multan' },
            { '@type': 'AdministrativeArea', name: 'Azad Kashmir' },
            { '@type': 'AdministrativeArea', name: 'Sindh' },
            { '@type': 'AdministrativeArea', name: 'Khyber Pakhtunkhwa' },
            { '@type': 'Country', name: 'Pakistan' },
          ],
          contactPoint: {
            '@type': 'ContactPoint',
            telephone: '+92-315-4256263',
            contactType: 'customer service',
            areaServed: 'PK',
            availableLanguage: ['English', 'Arabic', 'Urdu'],
          },
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: '2026 Umrah Packages & UAE/Saudi Visa Services',
            itemListElement: AUTHORITATIVE_OFFER_CATALOG.map((offer) => ({
              '@type': 'Offer',
              name: offer.name,
              price: offer.price,
              priceCurrency: 'PKR',
              url: `${currentDomain}${offer.url}`,
            })),
          },
          description: seo.description,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbElements,
        },
      ],
    };

    script.text = JSON.stringify(travelAgencySchema);
    document.head.appendChild(script);
  }, [pathname]);

  return null;
}
