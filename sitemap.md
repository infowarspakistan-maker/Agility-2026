# Agility Travels Website Sitemap

Complete priority-tiered hierarchy of all indexable public landing pages, 12 Pakistan & Azad Kashmir regional hubs, 4 seasonal clusters, visa guides, pilgrim utilities, and restricted portals on **Agility Travels** (`https://agilitytravels.com`).

> Dynamic runtime endpoints served automatically by Express (`server.ts`):
> - `GET /sitemap.xml` — Live XML Image Sitemap combining all static routes + live Firestore `/package/:id` & `/blog/:id` entries with ISO `lastmod` and dynamic request origin support.
> - `GET /robots.txt` — Crawl directives + explicit city/cluster `Allow` rules + dynamic `Sitemap:` declaration.
> - `GET /llms.txt` — AI search & LLM pricing/routing index card.

---

## Hierarchical Sitemap Structure

```text
Agility Travels Root (https://agilitytravels.com)
│
├── [1.00] Core Portal
│   └── / (Home — Umrah, Visas, Study in Finland & Global Tours)
│
├── [0.95] Primary Pillar & Pricing Hubs
│   ├── /umrah-packages-prices (2026 Umrah Packages & Full PKR Price Matrix)
│   └── /dubai-via-umrah-visa (Dubai via Umrah Visa & Multi-Country Combos)
│
├── [0.95] 12 Pakistan & Azad Kashmir Regional Hubs
│   ├── /umrah-packages-lahore (Lahore · LHE)
│   ├── /umrah-packages-islamabad (Islamabad · ISB)
│   ├── /umrah-packages-karachi (Karachi · KHI)
│   ├── /umrah-packages-peshawar (Peshawar · PEW)
│   ├── /umrah-packages-kpk (KPK & Swabi · M-1 PEW/ISB)
│   ├── /umrah-packages-azad-kashmir (Azad Kashmir · Mirpur/Muzaffarabad · ISB)
│   ├── /umrah-packages-sindh (Sindh · Hyderabad/Sukkur/Larkana · KHI)
│   ├── /umrah-packages-rawalpindi (Rawalpindi · ISB)
│   ├── /umrah-packages-sargodha (Sargodha · M-2 LHE/ISB)
│   ├── /umrah-packages-sialkot (Sialkot · SKT)
│   ├── /umrah-packages-faisalabad (Faisalabad · LYP)
│   └── /umrah-packages-multan (Multan · MUX)
│
├── [0.95] 4 Seasonal & Competitor-Beating Clusters
│   ├── /ramzan-umrah-packages (Ramzan 1st, 2nd & Last 10 Nights Ashra)
│   ├── /21-days-umrah-package (21-Day Direct Saudi Airlines: Sharing/Quad/Triple/Double)
│   ├── /budget-umrah-packages (Budget Economy PKR 235k & Land-Only PKR 85k)
│   └── /hajj-packages-2026-2027 (Private & VIP Hajj 2026–2027 Pre-Registration)
│
├── [0.90] Core Catalogs & Visa Funnels
│   ├── /packages/all (Complete Package & Visa Catalog)
│   ├── /packages/umrah (Live Umrah Inventory)
│   ├── /packages/visa (Dubai, Saudi & Global Visit Visas)
│   ├── /visa-application (Online Umrah & UAE Visa Application Intake)
│   ├── /umrah-golden-visa (1-Year Multiple-Entry Umrah Golden Visa Guide)
│   ├── /umrah-without-ticket (Umrah Without Ticket & Visa-Only 2026)
│   └── /nusuk-umrah-2026 (Nusuk App & Rawdah Permit Requirements 2026)
│
├── [0.85–0.80] Specialized Divisions, Advisories & Dynamic Inventory
│   ├── /packages/haj (Haj 2026 Programs)
│   ├── /packages/study-abroad (Study in Finland & European Admissions)
│   ├── /packages/expo (Corporate Expo & GITEX Delegations)
│   ├── /packages/domestic-group (Northern Pakistan & Group Tours)
│   ├── /umrah-suspension-2026 (Hajj Season Dhu al-Hijjah Umrah Suspension Dates)
│   ├── /contact (Johar Town Lahore HQ & 24/7 WhatsApp Desk)
│   └── /package/:id (Dynamic Firestore Package Detail Pages · Priority 0.80)
│
├── [0.70–0.60] Guides, Utilities & Editorial Content
│   ├── /rituals (Interactive Step-by-Step Umrah & Haj Ritual Guide)
│   ├── /visa-status (Live Visa Status Tracker)
│   ├── /assistant (24/7 AI Travel & Visa Concierge)
│   ├── /faq (Travel FAQs & Visa Document Rules)
│   ├── /about (About Agility Travels · Est. 2018)
│   ├── /news (Daily Saudi/UAE Visa & Travel Alerts)
│   ├── /blog (Travel Guides & Insights Index)
│   └── /blog/:id (Dynamic Firestore Travel Guides & Articles · Priority 0.60)
│
├── [0.30] Legal & Policy Pages
│   ├── /terms (Terms of Service & Booking Policy)
│   └── /privacy (Privacy Policy & Document Security)
│
└── [noindex] Restricted User & Admin Portals (Excluded from Sitemap & Crawlers)
    ├── /login (Traveler Sign-In)
    ├── /profile (Client Bookings & Uploads)
    ├── /wallet (Digital Passport & Visa Vault)
    ├── /trip (Personalized Active Trip Itinerary)
    └── /admin (Agency Operations & SEO Cockpit)
```
