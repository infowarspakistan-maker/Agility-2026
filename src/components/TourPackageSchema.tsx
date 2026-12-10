import { useEffect } from 'react';
import { TravelPackage } from '@/src/types';

interface TourPackageSchemaProps {
  pkg: TravelPackage;
}

export default function TourPackageSchema({ pkg }: TourPackageSchemaProps) {
  useEffect(() => {
    if (!pkg) return;

    const baseUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://agilitytravels.com';
    const packageUrl = `${baseUrl}/package/${pkg.id}`;
    const images =
      pkg.images && pkg.images.length > 0
        ? pkg.images
        : ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200'];

    const inclusions =
      pkg.includedServices && pkg.includedServices.length > 0
        ? pkg.includedServices.join(', ')
        : 'Visa Guidance, Accommodations, Local Transport & 24/7 Support';

    const packageSchema = {
      '@context': 'https://schema.org',
      '@type': ['Product', 'TouristTrip'],
      '@id': `${packageUrl}#package`,
      name: pkg.title,
      description:
        pkg.description ||
        `${pkg.title} (${pkg.duration}) starting from ${pkg.currency || 'PKR'} ${pkg.price?.toLocaleString()}. Includes: ${inclusions}.`,
      category: pkg.category,
      image: images,
      sku: pkg.id,
      brand: {
        '@type': ['TravelAgency', 'LocalBusiness'],
        name: 'Agility Travels',
        alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
        url: baseUrl,
      },
      provider: {
        '@type': ['TravelAgency', 'LocalBusiness'],
        name: 'Agility Travels',
        alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
        url: baseUrl,
        logo: `${baseUrl}/icon-512.jpg`,
        email: 'contact@agilitytravels.com',
        telephone: '+92-315-4256263',
        hasMap: 'https://maps.app.goo.gl/24hdbwgyJhLuvWg97',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '2nd Floor 315 Block N, Johar Town',
          addressLocality: 'Lahore',
          addressRegion: 'Punjab',
          postalCode: '54782',
          addressCountry: 'PK',
        },
      },
      touristType:
        pkg.type === 'umrah' || pkg.type === 'haj'
          ? 'Pilgrims'
          : pkg.type === 'study-abroad'
          ? 'Students'
          : pkg.type === 'expo'
          ? 'Business Delegates'
          : 'Tourists',
      offers: {
        '@type': 'Offer',
        url: packageUrl,
        priceCurrency: pkg.currency || 'PKR',
        price: pkg.price,
        priceValidUntil: '2027-12-31',
        itemCondition: 'https://schema.org/NewCondition',
        availability:
          pkg.inventoryCount > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'TravelAgency',
          name: 'Agility Travels',
          url: baseUrl,
        },
      },
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'Duration',
          value: pkg.duration,
        },
        {
          '@type': 'PropertyValue',
          name: 'Price Currency',
          value: pkg.currency || 'PKR',
        },
        {
          '@type': 'PropertyValue',
          name: 'Included Amenities',
          value: inclusions,
        },
        ...(pkg.locations
          ? [
              {
                '@type': 'PropertyValue',
                name: 'Locations',
                value: pkg.locations,
              },
            ]
          : []),
      ],
      itinerary:
        pkg.itineraryDetails && pkg.itineraryDetails.length > 0
          ? pkg.itineraryDetails.map((item, idx) => ({
              '@type': 'TouristAttraction',
              name: `Day ${idx + 1}: ${item.title}`,
              description: item.description,
            }))
          : Array.isArray(pkg.itinerary)
          ? pkg.itinerary.map((dayText, idx) => ({
              '@type': 'TouristAttraction',
              name: `Day ${idx + 1}`,
              description: dayText,
            }))
          : undefined,
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: baseUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: pkg.type === 'visa' ? 'Visa Services' : 'Packages',
          item: `${baseUrl}/packages/${pkg.type || 'all'}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: pkg.title,
          item: packageUrl,
        },
      ],
    };

    const scriptId = 'seo-structured-data-package';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify([packageSchema, breadcrumbSchema]);

    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [pkg]);

  return null;
}
