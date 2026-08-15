const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const metaTags = `
    <!-- Primary Meta Tags -->
    <meta name="title" content="Agility Travels - Premium Umrah, Haj & Northern Pakistan Tours">
    <meta name="description" content="Agility Travels offers customized, premium Umrah, Haj, Corporate Expo, and Northern Pakistan Adventure tour packages with fully integrated booking, reliable accommodations, and exceptional guidance.">
    <meta name="keywords" content="Umrah packages Lahore, Haj travel agency Pakistan, Northern Pakistan tours, Hunza Skardu packages, Corporate Expo management">
    <meta name="author" content="Agility Travels (Pvt) Ltd.">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://agilitytravels.pk/">
    <meta property="og:title" content="Agility Travels - Premium Travel Experiences">
    <meta property="og:description" content="Agility Travels offers customized, premium Umrah, Haj, Corporate Expo, and Northern Pakistan Adventure tour packages.">
    <meta property="og:image" content="https://agilitytravels.pk/og-image.jpg">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="https://agilitytravels.pk/">
    <meta property="twitter:title" content="Agility Travels - Premium Travel Experiences">
    <meta property="twitter:description" content="Agility Travels offers customized, premium Umrah, Haj, Corporate Expo, and Northern Pakistan Adventure tour packages.">
    <meta property="twitter:image" content="https://agilitytravels.pk/og-image.jpg">

    <!-- JSON-LD Structured Data -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      "name": "Agility Travels (Pvt) Ltd.",
      "alternateName": "Agility Travels",
      "url": "https://agilitytravels.pk",
      "logo": "https://agilitytravels.pk/logo.png",
      "image": "https://agilitytravels.pk/og-image.jpg",
      "description": "Premium travel with fully integrated booking and exceptional guidance. Specialists in Umrah Packages, Haj Travel, Corporate Expo Management, and Northern Pakistan Adventure Tours.",
      "telephone": "+923154256263",
      "email": "contact@agilitytravels.pk",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Johar Town",
        "addressLocality": "Lahore",
        "addressRegion": "Punjab",
        "postalCode": "54000",
        "addressCountry": "PK"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": "31.4697",
        "longitude": "74.2728"
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ],
        "opens": "09:00",
        "closes": "18:00"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+923154256263",
        "contactType": "customer service",
        "areaServed": ["PK", "SA"],
        "availableLanguage": ["en", "ur"],
        "url": "https://wa.me/923154256263"
      },
      "sameAs": [
        "https://facebook.com/agilitytravels29",
        "https://instagram.com/agilitytravels29",
        "https://tiktok.com/@agilitytravels"
      ],
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "PKR",
        "lowPrice": "150000",
        "highPrice": "2500000",
        "offerCount": "20"
      }
    }
    </script>
`;

if (!content.includes('application/ld+json')) {
  content = content.replace('</head>', metaTags + '\n  </head>');
  fs.writeFileSync('index.html', content);
  console.log('Injected meta tags and schema');
}
