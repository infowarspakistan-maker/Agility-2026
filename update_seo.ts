import fs from 'fs';

let content = fs.readFileSync('src/pages/PackageDetails.tsx', 'utf8');

const regex = /useEffect\(\(\) => \{\n    if \(pkg\) \{[\s\S]*?if \(oldJsonLd\) oldJsonLd\.remove\(\);\n    \};\n  \}, \[pkg\]\);/;

const newEffect = `useEffect(() => {
    if (pkg) {
      document.title = \`\${pkg.title} | Agility Travels\`;
      if (pkg.expoPasses && pkg.expoPasses.length > 0 && !selectedExpoPass) {
        setSelectedExpoPass(pkg.expoPasses[0]);
      }
      
      const description = \`Discover our premium \${pkg.title} package. Duration: \${pkg.duration}. Starting at \${pkg.price} \${pkg.currency}. View daily itineraries and book your spot today!\`;
      
      const setMeta = (name: string, content: string, isProperty = false) => {
        const attr = isProperty ? 'property' : 'name';
        let meta = document.querySelector(\`meta[\${attr}="\${name}"]\`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute(attr, name);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      setMeta('description', description);
      
      const keywords = \`\${pkg.category}, \${pkg.title}, \${pkg.type}, \${pkg.locations || ''}, agility travels\`.split(',').map(k => k.trim()).filter(Boolean).join(', ');
      setMeta('keywords', keywords);
      
      setMeta('og:title', \`\${pkg.title} | Agility Travels\`, true);
      setMeta('og:description', description, true);
      setMeta('og:type', 'product', true);
      
      const imageUrl = pkg.images && pkg.images.length > 0 ? pkg.images[0] : 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200';
      setMeta('og:image', imageUrl, true);
      
      setMeta('twitter:card', 'summary_large_image');
      setMeta('twitter:title', \`\${pkg.title} | Agility Travels\`);
      setMeta('twitter:description', description);
      setMeta('twitter:image', imageUrl);
      
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', window.location.href);

      // Inject Product / Offer Structured Data Schema for Google Rich Snippets
      const oldJsonLd = document.getElementById('seo-structured-data-package');
      if (oldJsonLd) oldJsonLd.remove();
      
      const script = document.createElement('script');
      script.id = 'seo-structured-data-package';
      script.type = 'application/ld+json';
      
      const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        'name': pkg.title,
        'image': pkg.images && pkg.images.length > 0 ? pkg.images : [imageUrl],
        'description': description,
        'category': pkg.category,
        'offers': {
          '@type': 'Offer',
          'url': window.location.href,
          'price': pkg.price,
          'priceCurrency': pkg.currency || 'PKR',
          'availability': 'https://schema.org/InStock',
          'seller': {
            '@type': 'TravelAgency',
            'name': 'Agility Travels',
            'url': window.location.origin
          }
        },
        'additionalProperty': [
          {
            '@type': 'PropertyValue',
            'name': 'Duration',
            'value': pkg.duration
          },
          {
            '@type': 'PropertyValue',
            'name': 'Category',
            'value': pkg.category
          }
        ]
      };
      
      script.text = JSON.stringify(productSchema);
      document.head.appendChild(script);
    }
    
    return () => {
      const oldJsonLd = document.getElementById('seo-structured-data-package');
      if (oldJsonLd) oldJsonLd.remove();
    };
  }, [pkg]);`;

content = content.replace(regex, newEffect);

fs.writeFileSync('src/pages/PackageDetails.tsx', content);
