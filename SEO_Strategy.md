# Agility Travels — 2026 SEO Strategy, Competitor Reverse-Engineering & Progress Roundup

This document summarizes the completed 8-city regional architecture, 4 seasonal clusters, competitor reverse-engineering blueprint, dual-domain Universal SSR system, and organized Firebase Storage visual SEO for **Agility Travels** (`https://agilitytravels.com` & preview `.run.app` origins).

---

## 1. Core Pillar Keywords & 8-City Pakistan Architecture

### Primary Pillars
1. **Umrah Package & Packages across 8 Pakistan Cities**:
   - `/umrah-packages-lahore` (`Umrah Package Lahore` / `Umrah Packages Lahore`, LHE Direct)
   - `/umrah-packages-islamabad` (`Umrah Package Islamabad` / `Umrah Packages Islamabad`, ISB Direct)
   - `/umrah-packages-karachi` (`Umrah Package Karachi` / `Umrah Packages Karachi`, KHI 4-Hr Direct)
   - `/umrah-packages-sargodha` (`Umrah Package Sargodha` / `Umrah Packages Sargodha`, M-2 LHE/ISB Feeder)
   - `/umrah-packages-sialkot` (`Umrah Package Sialkot` / `Umrah Packages Sialkot`, SKT & M-11 LHE Link)
   - `/umrah-packages-faisalabad` (`Umrah Package Faisalabad` / `Umrah Packages Faisalabad`, LYP & M-3 Express)
   - `/umrah-packages-rawalpindi` (`Umrah Package Rawalpindi` / `Umrah Packages Rawalpindi`, Saddar/Chaklala/Bahria ISB)
   - `/umrah-packages-multan` (`Umrah Package Multan` / `Umrah Packages Multan`, MUX Direct South Punjab)
2. **4 Competitor-Beating Seasonal & Package Clusters**:
   - `/ramzan-umrah-packages` — 1st, 2nd & Last 10 Nights (3rd Ashra) Ramzan Umrah Packages 2026
   - `/21-days-umrah-package` — 21 Days Direct Saudi Airlines (Sharing 308k, Quad 318k, Triple 342k, Double 392k)
   - `/budget-umrah-packages` — Economy PKR 235k–265k All-Inclusive & PKR 85k+ Land-Only
   - `/hajj-packages-2026-2027` — Private Maktab A/B & Short Executive VIP Hajj Registration
3. **Dubai via Umrah Visa & Dual-Visa Combos**:
   - `/dubai-via-umrah-visa` — 30/60-day UAE Visit Visa + Saudi Umrah e-Visa combos (`PKR 145k` Land-Only up to `PKR 445k` VIP).

---

## 2. 7-Competitor Reverse-Engineering Matrix

1. **Rehman Travels (Islamabad, 4.7★, 2.4K reviews)** -> Countered on `/ramzan-umrah-packages` & `/umrah-packages-islamabad` with live 3-Ashra PKR pricing & digital BRN lock.
2. **Best Umrah Packages / Mr. Shoaib (Islamabad, 4.6★)** -> Countered on `/umrah-packages-islamabad` & `/umrah-packages-rawalpindi` with transparent online calculators & portal intake.
3. **Al-Murtaza Hajj & Perfect Umrah Pakistan (Lahore, 4.8★)** -> Countered via 8-city silos, `/dubai-via-umrah-visa`, and `/llms.txt` structured rate card.
4. **Arqem Hajj & Umrah Services (Lahore, 4.6★)** -> Countered on `/budget-umrah-packages` & `/umrah-packages-prices` with open PKR 235k Budget + PKR 85k Land-Only breakdowns.
5. **Tawaf Global Services (Johar Town, 4.7★)** -> Countered on `/21-days-umrah-package` & `/umrah-packages-lahore` with interactive Sharing/Quad/Triple/Double pricing.
6. **Al-Khair Hajj & Umrah (Karachi, 4.4★)** -> Countered on `/umrah-packages-karachi` & `/hajj-packages-2026-2027` with 4-hr KHI–JED tables & live `/visa-status`.
7. **Hejaz-e-Moqaddus Travels (Karachi, 4.6★)** -> Countered on `/hajj-packages-2026-2027` with Maktab A/B camp comparison & encrypted document vault.

---

## 3. Dual-Domain Universal SSR & Local Pack Execution

- **Universal SSR (`/server.ts`)**: `resolveRequestOrigin(req)` and `resolveAndInjectRouteSeo(...)` run in BOTH Vite dev/preview (`.run.app`) and production Express (`agilitytravels.com`), returning route-specific `<title>`, `<meta description>`, self-canonicals, `Product` + `FAQPage` + `TravelAgency` JSON-LD, and matching `/sitemap.xml`, `/llms.txt`, and `/robots.txt`.
- **Verified Reviews Schema**: Dynamically computes real Firestore `reviews` averages when > 0 verified reviews exist (never fabricated).
- **Local Pack & Review Velocity Kit (`/admin` -> Intelligence & Sync -> SEO Report & AI)**: Verified NAP citation, WhatsApp Google review invite prompt, and 8-city Google Business Profile post generator.
- **Firebase Storage (`/agility`)**: Organized under `gs://studio-5367437135-24ac6.firebasestorage.app/agility` (`almalikaewan@gmail.com`) with automated SEO filenames and location/package alt-text metadata.
