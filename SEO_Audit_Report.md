# Agility Travels — Website SEO Inconsistency Audit & Structured Sitemap Report

**Primary Production Domain:** `https://agilitytravels.com`  
**Active Preview Hosts:** `*.run.app` (Universal SSR + Dynamic Origin Canonicals Enabled)  
**Target Google Cloud Storage Bucket:** `gs://studio-5367437135-24ac6.firebasestorage.app/agility`  

---

## 1. Executive Audit Summary

A full technical crawl and code-level consistency audit across routing (`src/App.tsx`), SSR/CSR metadata handlers (`server.ts`, `src/components/SEOHandler.tsx`), XML sitemap generators (`src/lib/seoSitemapRoutes.ts`, `public/sitemap.xml`, `sitemap.md`), and Schema.org JSON-LD blocks uncovered **10 concrete inconsistencies** and **3 external indexing/authority actions**. All 10 codebase and sitemap inconsistencies are now resolved and enforced from a single unified registry (`src/lib/routeSeoConfig.ts`).

---

## 2. Codebase & Sitemap Inconsistencies Scanned & Fixed

| # | Area | Inconsistency Found | Resolution Applied |
| --- | --- | --- | --- |
| 1 | **Client vs. Server Metadata Drift** | `SEOHandler.tsx` and `server.ts` maintained two separate 500+ line `ROUTE_SEO_MAP` copies with diverging titles/keywords. | Consolidated into one isomorphic source of truth at `src/lib/routeSeoConfig.ts` imported by both CSR and Express SSR. |
| 2 | **Meta Description Length Violations** | `/visa-status` (`79` chars — too short) and `/umrah-packages-prices` (`180` chars — truncated in SERPs) violated the `120–160` character standard. | Rewrote `/visa-status` (`143` chars) and `/umrah-packages-prices` (`146` chars); all **41 public routes** now validate cleanly within `30–60ch` titles and `120–160ch` descriptions. |
| 3 | **Public Routes Excluded from Sitemap** | `/visa-status` and `/assistant` were indexable (`noindex: false`) yet omitted from `STATIC_SITEMAP_ENTRIES` (`inSitemap: false`). | Added `/visa-status` and `/assistant` to the sitemap under `Visa & Ritual Guides` (`priority: 0.7`, `changefreq: weekly`). |
| 4 | **Static vs. Dynamic Sitemap Drift** | `public/sitemap.xml` contained only 21 stale entries, while `/sitemap.xml` dynamically served all static routes; `public/robots.txt` omitted explicit `Allow:` directives. | Rebuilt `public/sitemap.xml` (all 41 structured URLs + ISO `lastmod` + Google Image tags) and `public/robots.txt` directly from `src/lib/seoSitemapRoutes.ts`. |
| 5 | **Wrong Domain in `sitemap.md`** | `sitemap.md` referenced `https://agilitytravels.pk` instead of `https://agilitytravels.com`. | Rewrote `sitemap.md` targeting `https://agilitytravels.com` and documenting the exact priority hierarchy. |
| 6 | **Unsorted Sitemap Priorities & Fake Dates** | `STATIC_SITEMAP_ENTRIES` placed `0.9` routes ahead of `0.95` routes, and dynamic Firestore entries defaulted to today's date rather than record `updatedAt`. | Sorted entries strictly by `priority` descending + section hierarchy; added `toIsoDateOnly` to preserve real Firestore timestamps. |
| 7 | **JSON-LD OfferCatalog Pricing Mismatch** | `index.html` and `SEOHandler.tsx` schemas listed legacy prices (`PKR 195,000` / `PKR 465,000`) that contradicted published 2026 rates (`PKR 235,000` / `PKR 610,000`). | Unified all schema offers using `AUTHORITATIVE_OFFER_CATALOG` (`235k` Budget, `308k` 21-Day Direct Saudia, `345k` VIP, `610k` Luxury, `85k` Land-Only, `45k` Golden Visa, `56k` Umrah Visa, `29.5k` Dubai 30d). |
| 8 | **Hardcoded Production Origins & Query Canonicals** | `VisaProductSchema.tsx`, `TourPackageSchema.tsx`, and `BlogPost.tsx` hardcoded `https://agilitytravels.com`; `PackageDetails.tsx` used `window.location.href` (allowing tracking query params in canonicals). | Switched schemas to dynamic `window.location.origin`, stripped query strings in `PackageDetails.tsx`, and eliminated Home (`'/'`) duplicate `BreadcrumbList` items. |
| 9 | **Missing Per-Route `og:image` / `twitter:image`** | Social preview cards fell back to a single homepage image on every route. | Configured per-route `ogImage` mappings injected dynamically in both Express SSR (`server.ts`) and React CSR (`SEOHandler.tsx`). |
| 10 | **Unbounded Firestore Sitemap Queries** | Dynamic `/sitemap.xml` and `/api/seo/report` queried full collections without `limit(...)` bounds. | Enforced `fsLimit(250)` across `packages`, `blogs`, and `reviews` in both `server.ts` and `scripts/notify-search-engines.ts`. |

---

## 3. Structured XML Sitemap Hierarchy (`/sitemap.xml`)

| Tier | Priority | Changefreq | Included Routes |
| --- | --- | --- | --- |
| **Core Hub** | `1.0` | `daily` | `/` |
| **Pillar & Pricing** | `0.95` | `daily` – `weekly` | `/umrah-packages-prices`, `/dubai-via-umrah-visa`, `/packages/umrah`, `/umrah-without-ticket`, `/umrah-golden-visa` |
| **12 Regional Hubs** | `0.95` | `daily` | `/umrah-packages-lahore`, `/umrah-packages-islamabad`, `/umrah-packages-karachi`, `/umrah-packages-peshawar`, `/umrah-packages-kpk` (Swabi), `/umrah-packages-azad-kashmir`, `/umrah-packages-sindh`, `/umrah-packages-rawalpindi`, `/umrah-packages-sargodha`, `/umrah-packages-sialkot`, `/umrah-packages-faisalabad`, `/umrah-packages-multan` |
| **Seasonal & Package Clusters** | `0.9` | `weekly` | `/ramzan-umrah-packages`, `/21-days-umrah-package`, `/budget-umrah-packages`, `/hajj-packages-2026-2027` |
| **Service Categories** | `0.85` | `weekly` | `/packages/hajj`, `/packages/study`, `/packages/expo` |
| **Dynamic Packages** | `0.8` | `weekly` | `/package/:id` (from Firestore `packages`, with `<image:image>` gallery tags) |
| **Visa & Ritual Guides** | `0.7` – `0.8` | `daily` – `weekly` | `/umrah-visa-suspension`, `/how-to-apply-umrah-visa-from-pakistan`, `/umrah-package-cost-from-pakistan`, `/how-to-perform-umrah-step-by-step`, `/nusuk-app-umrah-registration-guide`, `/saudi-visa-for-pakistani-citizens`, `/visa-application`, `/study-visa`, `/expo-packages`, `/visa-status`, `/assistant` |
| **Directory & Info** | `0.7` | `weekly` – `monthly` | `/about`, `/contact`, `/faq`, `/gallery`, `/blog` |
| **Dynamic Articles** | `0.6` | `weekly` | `/blog/:id` (from Firestore `blogs`) |
| **Legal** | `0.3` | `yearly` | `/privacy-policy`, `/terms` |
| **Excluded (`noindex`)** | — | — | `/login`, `/dashboard`, `/admin`, `/booking-success`, `/packages` (disallowed in `robots.txt` for private portals & omitted from `sitemap.xml`) |

---

## 4. Remaining External Actions & Fix Recommendations

1. **Submit Live Sitemaps in Search Consoles**
   - Submit `https://agilitytravels.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
   - Add `GSC_SERVICE_ACCOUNT_JSON`, `BING_WEBMASTER_API_KEY`, and `INDEXNOW_KEY` to Cloud Run environment secrets so `npm run seo:ping` can notify search engines automatically whenever new packages launch.
2. **Apply Firebase Storage Rules & CORS to Bucket `studio-5367437135-24ac6.firebasestorage.app`**
   - Ensure `storage.rules` and `storage-cors.json` are deployed on the bucket so client `/agility/clients/{name-uid}` uploads and `/agility/media` images render without CORS or permission errors.
3. **Accelerate Verified Review Velocity for Local Pack**
   - Send the Post-Umrah WhatsApp review prompt in the SEO Cockpit (`Admin -> SEO Report`) after every completed Umrah/Dubai booking so genuine first-party Firestore reviews populate dynamic `AggregateRating` schema and Google Maps rankings grow across Lahore, Islamabad, and Karachi.
