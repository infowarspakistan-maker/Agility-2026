import { useEffect } from 'react';

export interface ProductOfferSpec {
  id: string;
  name: string;
  description: string;
  price: number;
  priceCurrency?: string;
  url: string;
  category?: string;
  duration?: string;
}

interface VisaProductSchemaProps {
  id?: string;
  products: ProductOfferSpec[];
}

export default function VisaProductSchema({
  id = 'visa-product-jsonld-schema',
  products,
}: VisaProductSchemaProps) {
  useEffect(() => {
    if (!products || products.length === 0) return;

    const baseUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://agilitytravels.com';

    const graph = products.map((item) => ({
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${baseUrl}${item.url}#${item.id}`,
      name: item.name,
      description: item.description,
      category: item.category || 'Travel & Visa Services',
      image: `${baseUrl}/icon-512.jpg`,
      brand: {
        '@type': ['TravelAgency', 'LocalBusiness'],
        name: 'Agility Travels',
        alternateName: 'Agility Travels - Umrah & Dubai Visas Johar Town',
        url: baseUrl,
      },
      offers: {
        '@type': 'Offer',
        url: `${baseUrl}${item.url}`,
        price: item.price,
        priceCurrency: item.priceCurrency || 'PKR',
        priceValidUntil: '2027-12-31',
        availability: 'https://schema.org/InStock',
        seller: {
          '@type': ['TravelAgency', 'LocalBusiness'],
          name: 'Agility Travels - Umrah & Dubai Visas Johar Town',
          telephone: '+92-315-4256263',
        },
      },
      ...(item.duration
        ? {
            additionalProperty: [
              {
                '@type': 'PropertyValue',
                name: 'Duration / Validity',
                value: item.duration,
              },
            ],
          }
        : {}),
    }));

    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(graph.length === 1 ? graph[0] : graph);

    return () => {
      document.getElementById(id)?.remove();
    };
  }, [products, id]);

  return null;
}
