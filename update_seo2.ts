import fs from 'fs';

let content = fs.readFileSync('src/pages/PackageDetails.tsx', 'utf8');

const oldEffect = `      const productSchema = {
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
      
      script.text = JSON.stringify(productSchema);`;

const newEffect = `      // Generate Product Schema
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

      // Generate Breadcrumb Schema
      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': window.location.origin
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Packages',
            'item': \`\${window.location.origin}/packages/all\`
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': pkg.title,
            'item': window.location.href
          }
        ]
      };
      
      // Combine schemas in an array for Google
      script.text = JSON.stringify([productSchema, breadcrumbSchema]);`;

content = content.replace(oldEffect, newEffect);

fs.writeFileSync('src/pages/PackageDetails.tsx', content);
