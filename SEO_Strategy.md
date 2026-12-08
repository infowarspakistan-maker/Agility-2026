# Agility Travels — 2026 SEO Strategy & Progress Roundup

This document summarizes the completed technical, regional, pricing, AI-crawler, and visual SEO implementation for **Agility Travels** (`https://agilitytravels.com`).

---

## 1. Core Pillar Keywords & Competitive Positioning

### Primary Pillars
1. **Umrah Packages across Key Pakistan Hubs**: `Umrah packages Lahore`, `Umrah packages Islamabad`, `Umrah packages Karachi`, `Umrah packages Sargodha`.
2. **Dubai via Umrah Visa & Multi-Country Combos**: `Dubai via Umrah visa Pakistan`, `UAE Visit Visa and Umrah combo 2026`, `96 hour Dubai transit Umrah visa`.

### Implemented Pillar & Regional Routes
- `/umrah-packages-prices` — 2026 Transparent PKR Price Matrix (All-Inclusive & Land-Only tiers) + Tier Iconography + `Product` & `FAQPage` JSON-LD.
- `/umrah-packages-lahore` — Direct Lahore (`LHE`) departures, Johar Town HQ local entity trust, wholesale PKR tables.
- `/umrah-packages-islamabad` — Islamabad & Rawalpindi (`ISB`) direct Saudia & PIA flights, family hotel tiers.
- `/umrah-packages-karachi` — Karachi (`KHI`) 4-hour direct Jeddah departures & Land-Only breakdowns.
- `/umrah-packages-sargodha` — Sargodha regional feeder page comparing M-2 transfers via Lahore (`LHE`) & Islamabad (`ISB`).
- `/dubai-via-umrah-visa` — Dual-visa & UAE stopover Umrah itineraries (`PKR 145,000` Land-Only dual-visa up to `PKR 445,000` 14-Day VIP Combo).
- Supporting High-Intent Silos: `/packages/umrah`, `/packages/visa`, `/visa-application`, `/umrah-golden-visa`, `/umrah-without-ticket`, `/nusuk-umrah-2026`, `/umrah-suspension-2026`, `/packages/study-abroad`, `/packages/expo`, `/packages/domestic-group`.

---

## 2. Transparent 2026 PKR Rate Architecture (SEO & AI Search)

Exposed via `/umrah-packages-prices`, Schema.org `Product` + `Offer` graphs, and `/llms.txt`:

- **All-Inclusive (Flights, Visa, Hotels, Transport)**:
  - 7-Day Budget / Group: ~PKR 235,000 to PKR 265,000 per person (quad sharing or 3-star hotels).
  - 7-Day 5-Star / VIP: ~PKR 345,000+ per person (near-Haram properties or upgraded flights/transport).
  - 21-Day Direct Saudi Airlines: ~PKR 308,000 (sharing), PKR 318,000 (quad), PKR 342,000 (triple), PKR 392,000 (double) per person.
  - 15-Day Luxury / Double Room: Up to PKR 610,000+ depending on hotel tier and airline.
- **Land & Visa Only (Without Airfare)**:
  - 7 Days: Starting around PKR 85,000 per person.
  - 14 Days: Starting around PKR 140,000 per person.
  - 21 Days: Starting around PKR 195,000 per person.
  - 25 Days: Starting around PKR 230,000 per person.

---

## 3. Technical SEO, SSR Schema & AI Answer Engines

- **Server-Side Meta & Canonical Injection (`/server.ts`)**: Production Express handler injects per-route `<title>`, `<meta name="description">`, `<meta name="keywords">`, OpenGraph, Twitter Cards, canonical URLs, hard HTTP 404 responses for unknown paths, and `<script id="ssr-structured-data" type="application/ld+json">`.
- **Schema.org `@graph`**: `TravelAgency` & `LocalBusiness` (`areaServed`: Lahore, Islamabad, Rawalpindi, Karachi, Sargodha, Pakistan), `OfferCatalog`, `Product`, `TouristTrip`, `FAQPage`, `ImageObject`, and `BreadcrumbList`.
- **Google Image Sitemap (`/sitemap.xml`)**: Generates dynamic + static XML entries with `xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`.
- **AI Crawler Rate Card (`/llms.txt`) & `robots.txt`**: Publishes structured rate data and priority silo URLs directly for AI search engines while blocking private dashboard routes (`/admin`, `/profile`, `/wallet`, `/trip`, `/login`, `/api/`).
- **Live Admin SEO Audit & AI Generator (`/admin` -> Intelligence & Sync -> SEO Report & AI)**: Backed by `GET /api/seo/report` and `POST /api/ai/seo-generate` (`gemini-4-hydrogen`).

---

## 4. Visual SEO & Organized Firebase Storage (`/agility`)

- **Bucket Root**: `gs://studio-5367437135-24ac6.firebasestorage.app/agility` (Admin access: `almalikaewan@gmail.com`).
- **Directory Structure**:
  - `agility/images/{pillar}/{city}/...` — Public CDN imagery categorized by keyword pillar and city.
  - `agility/website-uploads/{section}/...` — Package galleries, homepage sliders, blog/news graphics, university covers.
  - `agility/clients/{client-name-uid}/documents/...` — Private client visa & passport vaults with UID isolation enforced in `/storage.rules`.
- **Automated Upload Sanitization & SEO Alt-Text (`/src/lib/storageSeo.ts`, `/src/lib/documentUploadHelper.ts`)**:
  - `sanitizeDocumentFileName` & `generateDocumentSeoAltText` normalize camera filenames into lowercase SEO slugs and attach location + package-type alt-text metadata across client uploads and site media.
- **Full-Site Alt-Text Audit**: Applied descriptive regional and pillar alt text across `PackageCard`, `TierIconBadge`, `Home`, `Blog`, `BlogPost`, `News`, and mobile views.

---

## 5. External Operations Checklist

1. Verify property ownership for `https://agilitytravels.com/` in **Google Search Console** and ensure any configured `GSC_SERVICE_ACCOUNT_JSON` service account has Owner/Full User permissions before running `npm run seo:ping`.
2. Deploy `/storage.rules` and `/storage-cors.json` to bucket `gs://studio-5367437135-24ac6.firebasestorage.app` via Firebase CLI / Google Cloud Console.
3. Optionally configure `BING_WEBMASTER_API_KEY` and `INDEXNOW_KEY` environment secrets for automated Bing/Yandex index notifications.
