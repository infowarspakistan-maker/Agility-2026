import { useEffect } from 'react';

export interface FAQSchemaItem {
  question: string;
  answer: string;
}

interface FAQSchemaProps {
  items: FAQSchemaItem[];
  id?: string;
}

export default function FAQSchema({ items, id = 'faq-jsonld-schema' }: FAQSchemaProps) {
  useEffect(() => {
    if (!items || items.length === 0) return;

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };

    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);

    return () => {
      document.getElementById(id)?.remove();
    };
  }, [items, id]);

  return null;
}
