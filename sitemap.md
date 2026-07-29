# Agility Travels Website Sitemap

Below is the complete hierarchical listing of all public pages, pilgrim tools, administrative portals, and content clusters hosted on **Agility Travels**.

---

## 🗺️ Hierarchical Site Map

```text
Agility Travels Root (https://agilitytravels.pk)
│
├── 🏠 Public Portal & Core Landing Pages
│   ├── / (Home - Main Travel & Pilgrimage Portal)
│   ├── /contact (Contact Us & Office Location Inquiry)
│   └── /faq (Frequently Asked Questions & Support Hub)
│
├── 🕋 Travel & Pilgrimage Packages Directory
│   ├── /packages/all (Complete Package Catalog)
│   ├── /packages/umrah (Economy & Executive Umrah Packages)
│   ├── /packages/expo (Corporate Expo & Trade Fair Packages)
│   ├── /packages/study-abroad (International Student Visa & University Packages)
│   ├── /packages/visa (Saudi, UAE, UK, Schengen Visa Processing)
│   └── /package/:id (Dynamic Individual Package Detail & Passenger Customizer)
│
├── 🕌 Pilgrim Interactive Suite
│   ├── /rituals (Interactive Umrah & Hajj Ritual Rites Guide)
│   ├── /wallet (Digital Document Vault for Passports & eVisas)
│   ├── /trip (Active Pilgrimage & Travel Itinerary Tracker)
│   └── /visa-status (Real-Time eVisa Application Tracking Engine)
│
├── 🤖 Conversational AI & Support
│   └── /assistant (24/7 AI Travel & Booking Assistant)
│
├── 📰 Content Hub & Industry News
│   ├── /blog (Pilgrimage Advice, Guides, and Travel Articles)
│   ├── /blog/:id (Individual Blog Post Page)
│   └── /news (Saudi Ministry Updates, Hajj Announcements, Expo News)
│
├── 👤 User Account & Authentication
│   ├── /login (User Sign In & Registration)
│   └── /profile (Pilgrim Profile, Active Bookings, Saved Documents)
│
└── 🛠️ Enterprise & Admin Control Desk (Restricted)
    └── /admin (Inventory Manager, Lead Tracker, Banner & SEO CMS)
```

---

## 🔗 Route Mapping Reference Table

| Path | Component File | Description | Access Level |
| :--- | :--- | :--- | :--- |
| `/` | `src/pages/Home.tsx` | Main platform landing page | Public |
| `/packages/:category` | `src/pages/Packages.tsx` | Filtered travel packages directory | Public |
| `/package/:id` | `src/pages/PackageDetails.tsx` | Package details & passenger builder | Public |
| `/rituals` | `src/pages/RitualGuide.tsx` | Umrah & Hajj ritual guide | Public |
| `/wallet` | `src/pages/DocumentWallet.tsx` | Encrypted document store | Authenticated |
| `/trip` | `src/pages/TripItinerary.tsx` | Active flight & hotel itinerary | Authenticated |
| `/visa-status` | `src/pages/VisaTracking.tsx` | Live visa tracking timeline | Public / Applicant |
| `/assistant` | `src/pages/Assistant.tsx` | AI travel assistant chat | Public |
| `/blog` | `src/pages/Blog.tsx` | Travel guides and articles | Public |
| `/news` | `src/pages/News.tsx` | Ministry news announcements | Public |
| `/profile` | `src/pages/Profile.tsx` | Pilgrim account portal | Authenticated |
| `/admin` | `src/pages/Admin.tsx` | Operational management desk | Super Admin |
