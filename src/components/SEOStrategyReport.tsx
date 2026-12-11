import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Printer,
  RefreshCw,
  Search,
  AlertCircle,
  AlertTriangle,
  Loader2,
  MapPin,
  Star,
  Globe,
  ShieldAlert,
  FolderTree as SitemapIcon,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from './layout/ToastContext';

interface RouteAuditItem {
  path: string;
  title: string;
  titleLength: number;
  descriptionLength: number;
  titleInRange?: boolean;
  descriptionInRange?: boolean;
  ogImageConfigured?: boolean;
  section?: string;
  inSitemap: boolean;
  priority: string | null;
  changefreq: string | null;
  productSchemaCount: number;
  faqSchemaCount: number;
  imageSitemapCount: number;
  ogType: string;
}

interface AuditCheck {
  id: string;
  category: 'Metadata' | 'Sitemap' | 'Schema & Pricing' | 'Indexing & Cloud';
  severity: 'pass' | 'warning' | 'critical';
  title: string;
  statusLabel: string;
  detail: string;
  affectedItems: string[];
  fixSuggestion: string;
}

interface AuditSummary {
  totalChecks: number;
  passedChecks: number;
  warningsCount: number;
  criticalCount: number;
  overallScore: number;
}

interface SitemapUrlEntry {
  path: string;
  priority: string;
  changefreq: string;
  imageCount: number;
  label?: string;
  lastmod?: string;
}

interface SitemapSectionGroup {
  section: string;
  priorityRange: string;
  changefreqSummary: string;
  count: number;
  urls: SitemapUrlEntry[];
}

interface SeoAuditReport {
  success: boolean;
  generatedAt: string;
  domain: string;
  canonicalProductionDomain?: string;
  auditSummary?: AuditSummary;
  auditChecks?: AuditCheck[];
  sitemapStructure?: SitemapSectionGroup[];
  summary: {
    indexedStaticRoutes: number;
    sitemapStaticUrls: number;
    dynamicPackagesIndexed: number;
    dynamicBlogsIndexed: number;
    totalSitemapUrls: number;
    sitemapImageEntries: number;
    productSchemasConfigured: number;
    faqSchemasConfigured: number;
    regionalHubsActive: number;
    seasonalClustersActive?: number;
    areaServedCities: string[];
    verifiedReviewsCount?: number;
    verifiedReviewsAverage?: number;
  };
  readiness: {
    geminiAiConfigured: boolean;
    gscServiceAccountConfigured: boolean;
    bingWebmasterConfigured: boolean;
    indexNowConfigured: boolean;
    storageRulesConfigured: boolean;
    storageCorsConfigured: boolean;
    llmsTxtEnabled: boolean;
    imageSitemapEnabled: boolean;
    universalSsrEnabled?: boolean;
    dualDomainActive?: boolean;
    lastPingState: {
      updatedAt?: string;
      lastNotifiedAt?: string;
      urlsCount?: number;
    } | null;
  };
  routes: RouteAuditItem[];
}

type RouteFilter = 'all' | 'pillars' | 'cities' | 'seasonal' | 'visas';
type AuditFilter = 'all' | 'action' | 'passed';

const CITY_ROUTES = [
  '/umrah-packages-lahore',
  '/umrah-packages-islamabad',
  '/umrah-packages-karachi',
  '/umrah-packages-peshawar',
  '/umrah-packages-kpk',
  '/umrah-packages-azad-kashmir',
  '/umrah-packages-sindh',
  '/umrah-packages-sargodha',
  '/umrah-packages-sialkot',
  '/umrah-packages-faisalabad',
  '/umrah-packages-rawalpindi',
  '/umrah-packages-multan',
];

const SEASONAL_ROUTES = [
  '/ramzan-umrah-packages',
  '/21-days-umrah-package',
  '/budget-umrah-packages',
  '/hajj-packages-2026-2027',
];

const MILESTONES = [
  {
    id: '01. 12 Regional Hubs Across Pakistan & Azad Kashmir (Exact Singular + Plural)',
    status: 'Live & SSR-Enabled',
    routes: CITY_ROUTES,
    summary:
      'Airport-specific hubs for Lahore (LHE), Islamabad (ISB), Karachi (KHI), Peshawar (PEW), KPK & Swabi (PEW/ISB), Azad Kashmir (ISB), Sindh (KHI/SKZ), Sargodha (M-2), Sialkot (SKT), Faisalabad (LYP), Rawalpindi (ISB), and Multan (MUX) with localized FAQs and Product schemas.',
  },
  {
    id: '02. 4 Competitor-Beating Seasonal & Package Clusters',
    status: 'Live & Cross-Linked',
    routes: SEASONAL_ROUTES,
    summary:
      'Dedicated silos countering top Maps competitors across Ramzan Ashra (1st/2nd/Last 10 Nights), 21-Day Direct Saudi Airlines (Sharing 308k–Double 392k), Budget Economy (PKR 235k / 85k Land-Only), and Hajj 2026–2027.',
  },
  {
    id: '03. Dual-Domain Universal SSR & Dynamic Origin Resolution',
    status: 'Active Dev + Prod',
    routes: ['/umrah-packages-prices', '/dubai-via-umrah-visa', '/llms.txt'],
    summary:
      'Universal SSR injects route-specific titles, descriptions, self-canonicals, per-route og:image, and JSON-LD in BOTH Vite preview (.run.app) and custom domain (agilitytravels.com), plus synced /sitemap.xml and /robots.txt.',
  },
  {
    id: '04. Organized Firebase Storage & Visual SEO Engine',
    status: 'Enforced Site-Wide',
    routes: ['/storage.rules', '/storage-cors.json'],
    summary:
      'Configured gs://studio-5367437135-24ac6.firebasestorage.app/agility with client vaults (/agility/clients/{name-uid}/documents), automated filename sanitization, location + package alt-text generation, and Google Image Sitemap entries.',
  },
];

const COMPETITOR_BLUEPRINT = [
  {
    competitor: 'Rehman Travels',
    cityAndProof: 'Islamabad · 4.7★ (2,400 reviews) · 25+ yrs · Blue Area',
    angle: 'Ramzan Umrah Package & High-Authority Content',
    gap: 'No interactive 1st/2nd/3rd Ashra live PKR rate comparison or automated digital passport vault intake.',
    counterRoute: '/ramzan-umrah-packages',
    counterAction: 'Live 3-Ashra Ramzan Umrah cluster + ISB direct flight landing page + BRN lock.',
  },
  {
    competitor: 'Best Umrah Packages (Mr. Shoaib / Twelvers)',
    cityAndProof: 'Islamabad · 4.6★ (26 reviews) · 30+ yrs · Blue Area',
    angle: 'Consultative Long-Tail Advisory Trust',
    gap: 'Relies on personal phone calls and thin website schema; lacks multi-city digital sitemaps.',
    counterRoute: '/umrah-packages-islamabad',
    counterAction: 'Expert Islamabad & Rawalpindi pages with interactive 21-day room calculator + online document intake.',
  },
  {
    competitor: 'Al-Murtaza Hajj & Perfect Umrah Pakistan',
    cityAndProof: 'Lahore / Punjab · 4.8★ (347 reviews) · MORA & IATA',
    angle: 'Broad Umbrella ("Umrah Packages, Umrah Visa, Hajj Packages")',
    gap: 'Missing dedicated Dubai via Umrah dual-visa funnel and granular city silos for Sialkot/Multan/Faisalabad.',
    counterRoute: '/dubai-via-umrah-visa',
    counterAction: 'Dedicated Dubai via Umrah stopover pillar + 8-city Punjab/Sindh footprint + /llms.txt AI rate card.',
  },
  {
    competitor: 'Arqem Hajj & Umrah Services',
    cityAndProof: 'Lahore Gulberg III · 4.6★ (303 reviews) · 20+ yrs',
    angle: 'Budget Umrah Package & Economy Seat Deals',
    gap: 'Hides exact Land-Only (PKR 85k–230k) splits and requires in-person office visits in Gulberg.',
    counterRoute: '/budget-umrah-packages',
    counterAction: 'Transparent PKR 235k–265k Budget + PKR 85k Land-Only tables + Johar Town / digital vault onboarding.',
  },
  {
    competitor: 'Tawaf Global Services (TGS)',
    cityAndProof: 'Lahore Johar Town · 4.7★ (187 reviews) · 15+ yrs · Abdul Haque Rd',
    angle: '21 Days Umrah Packages (Direct Geographic Neighbor)',
    gap: 'Sits minutes from Agility HQ without an interactive Sharing/Quad/Triple/Double rate selector or visual ImageObject schema.',
    counterRoute: '/21-days-umrah-package',
    counterAction: 'Dedicated /21-days-umrah-package + Johar Town HQ Product schema + interactive room tier selector.',
  },
  {
    competitor: 'Al-Khair Hajj & Umrah Travel Agency',
    cityAndProof: 'Karachi Clifton Center · 4.4★ (314 reviews) · 20+ yrs',
    angle: 'Hajj Packages 2027 & Early Karachi Pre-Booking',
    gap: 'Lower review score (4.4★) and no published 4-hour direct KHI–JED economy/VIP comparison matrix.',
    counterRoute: '/umrah-packages-karachi',
    counterAction: 'Dual Karachi KHI hub + /hajj-packages-2026-2027 pre-registration + fast online /visa-status tracking.',
  },
  {
    competitor: 'Hejaz-e-Moqaddus Travels Pakistan',
    cityAndProof: 'Karachi Clifton Center · 4.6★ (272 reviews) · 25+ yrs · HGO #1448',
    angle: 'Hajj Packages 2026 & Legacy VIP Reputation',
    gap: 'Static legacy brochure pages without automated digital client folders or dual-visa UAE+Umrah combos.',
    counterRoute: '/hajj-packages-2026-2027',
    counterAction: 'Maktab A/B comparison blueprint + digital passport portal (/agility/clients) + transparent PKR Umrah rate card.',
  },
];

const GBP_CITY_TEMPLATES: Record<string, { title: string; body: string }> = {
  Lahore: {
    title: 'Umrah Package Lahore (Direct LHE) — 2026 Verified Rates',
    body: 'Book your 2026 Umrah Package Lahore directly at Agility Travels (2nd Floor 315 Block N, Johar Town). 7-Day Budget from PKR 235,000, 21-Day Direct Saudi Airlines from PKR 308,000 (Sharing) / 318,000 (Quad), and Land & Visa Only from PKR 85,000. Confirmed BRN hotels & 3-4 day e-Visa filing. Call/WhatsApp 0315 425 6263.',
  },
  Islamabad: {
    title: 'Umrah Package Islamabad (Direct ISB) — No Hidden Fees',
    body: 'Depart direct from Islamabad International Airport (ISB) to Jeddah & Madinah on Saudi Airlines or PIA. Compare Budget, 5-Star Haram Courtyard VIP, Ramzan Ashra & 21-Day Umrah Packages Islamabad in transparent PKR rates—upload your passport online in 3 minutes. WhatsApp 0315 425 6263.',
  },
  Karachi: {
    title: 'Umrah Package Karachi (4-Hr Direct KHI) + Hajj 2026–2027',
    body: 'Fly direct from Jinnah International Airport Karachi (KHI) to Jeddah in under 4 hours! Transparent 2026 Umrah Packages Karachi starting at PKR 235,000 All-Inclusive or PKR 85,000 Land & Visa Only, plus early Private Hajj 2026–2027 consultation. Message 0315 425 6263.',
  },
  Sargodha: {
    title: 'Umrah Package Sargodha — Wholesale LHE & ISB Rates',
    body: 'Sargodha families get direct Lahore & Islamabad wholesale Umrah rates with optional M-2 airport transfers & online document verification. 7-Day Economy, 21-Day Direct Saudia & Ramzan Ashra allocations ready. WhatsApp 0315 425 6263.',
  },
  Sialkot: {
    title: 'Umrah Package Sialkot (SKT) & Gujranwala Direct Connections',
    body: 'Book your 2026 Umrah Package Sialkot from SKT Airport (flydubai, Emirates, AirSial, PIA) or M-11 direct Lahore Saudi Airlines departures. Transparent PKR pricing + Dubai via Umrah stopovers available. Call 0315 425 6263.',
  },
  Faisalabad: {
    title: 'Umrah Package Faisalabad (LYP & M-3 Lahore Express)',
    body: 'Special 2026 family & business Umrah Package Faisalabad rates! Compare LYP flights or M-3 direct Lahore Saudia departures with confirmed BRN Makkah & Madinah hotels from PKR 235,000. WhatsApp 0315 425 6263.',
  },
  Rawalpindi: {
    title: 'Umrah Package Rawalpindi (Saddar, Chaklala & Bahria Town)',
    body: 'Book 2026 Umrah Package Rawalpindi via ISB direct flights without Blue Area traffic! Submit passport & CNIC online, lock Sharing/Quad/Triple/Double 21-day rates, and track your e-Visa live. WhatsApp 0315 425 6263.',
  },
  Multan: {
    title: 'Umrah Package Multan (MUX Direct) — South Punjab Desk',
    body: 'Travel comfortably from Multan International Airport (MUX) with elderly parents—7-Day Economy, 21-Day Direct Saudia, Ramzan Ashra & Dubai via Umrah stopovers at published wholesale PKR rates. WhatsApp 0315 425 6263.',
  },
  Peshawar: {
    title: 'Umrah Package Peshawar (Direct PEW) — Khyber & Mardan Desk',
    body: 'Book 2026 Umrah Package Peshawar departing Bacha Khan International Airport (PEW) or M-1 Islamabad (ISB). 7-Day Budget from PKR 235,000, 21-Day Direct Saudia PKR 308k–392k & Land-Only from PKR 85,000. Call/WhatsApp 0315 425 6263.',
  },
  'KPK & Swabi': {
    title: 'Umrah Packages KPK & Swabi (M-1 Dual PEW / ISB Rates)',
    body: 'Dedicated 2026 Umrah Packages for Swabi, Topi, Mardan, Swat, Abbottabad & Mansehra! Compare Peshawar (PEW) and Islamabad (ISB) direct flights on one screen with confirmed BRN hotels & 3-minute online filing. WhatsApp 0315 425 6263.',
  },
  'Azad Kashmir': {
    title: 'Umrah Package Azad Kashmir (Mirpur, Muzaffarabad & Kotli via ISB)',
    body: 'Families in Mirpur, Muzaffarabad, Kotli & Bhimber book 2026 Umrah via Islamabad ISB direct flights with zero office trips! Budget PKR 235k, 21-Day Direct Saudia 308k–392k & Land-Only PKR 85k for UK/overseas families. WhatsApp 0315 425 6263.',
  },
  Sindh: {
    title: 'Umrah Packages Sindh (Hyderabad, Sukkur & Larkana via KHI)',
    body: 'Book 2026 Umrah Packages Sindh with 4-hour direct Karachi (KHI) flights to Jeddah! Transparent PKR 235k Budget, 5-Star Haram VIP, Ramzan Ashra & Land-Only from PKR 85,000 with live passport portal. Message 0315 425 6263.',
  },
};

const WHATSAPP_REVIEW_TEMPLATE = `Assalam-o-Alaikum [Client Name] Sahib/Sahiba, Umrah Mubarak from the Agility Travels team! We pray your pilgrimage and stay in Makkah & Madinah were deeply blessed. If our Lahore/online visa desk helped make your journey smooth, could you spare 30 seconds to share your honest rating & city (e.g. Lahore/Islamabad/Karachi) on our Google Business Profile? It helps fellow families find trustworthy guidance: https://maps.app.goo.gl/24hdbwgyJhLuvWg97 JazakAllah Khair!`;

export default function SEOStrategyReport() {
  const [report, setReport] = useState<SeoAuditReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [routeFilter, setRouteFilter] = useState<RouteFilter>('all');
  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'Core Hub': true,
    'Pillar & Pricing': true,
    '12 Regional Hubs': true,
  });
  const [selectedGbpCity, setSelectedGbpCity] = useState<string>('Lahore');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const toast = useToast();

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/seo/report');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Server returned HTTP ${res.status}`);
      }
      setReport(data as SeoAuditReport);
    } catch (err: any) {
      const msg = err?.message || 'Unable to load SEO audit report.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const filteredAuditChecks = useMemo(() => {
    const checks = report?.auditChecks || [];
    if (auditFilter === 'action') {
      return checks.filter((c) => c.severity !== 'pass');
    }
    if (auditFilter === 'passed') {
      return checks.filter((c) => c.severity === 'pass');
    }
    return checks;
  }, [report, auditFilter]);

  const filteredRoutes = useMemo(() => {
    if (!report) return [];
    const q = searchQuery.trim().toLowerCase();
    return report.routes.filter((item) => {
      if (routeFilter === 'cities') {
        if (!CITY_ROUTES.includes(item.path)) return false;
      } else if (routeFilter === 'seasonal') {
        if (!SEASONAL_ROUTES.includes(item.path)) return false;
      } else if (routeFilter === 'pillars') {
        if (
          ![
            '/',
            '/umrah-packages-prices',
            '/dubai-via-umrah-visa',
            '/packages/umrah',
            '/umrah-golden-visa',
            '/umrah-without-ticket',
          ].includes(item.path)
        ) {
          return false;
        }
      } else if (routeFilter === 'visas') {
        if (!item.path.includes('visa') && !item.path.includes('nusuk') && !item.path.includes('suspension')) {
          return false;
        }
      }

      if (!q) return true;
      return (
        item.path.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (item.section || '').toLowerCase().includes(q)
      );
    });
  }, [report, routeFilter, searchQuery]);

  const toggleSection = (sectionName: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  };

  const copyText = (text: string, id: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success(`${label} copied to clipboard.`);
    setTimeout(() => setCopiedId(null), 2400);
  };

  const buildFixChecklistText = () => {
    if (!report?.auditChecks) return '';
    const lines = report.auditChecks.map((check) => {
      const tag =
        check.severity === 'pass' ? '[PASS]' : check.severity === 'critical' ? '[CRITICAL]' : '[ACTION]';
      const items = check.affectedItems.length > 0 ? `\n  Items: ${check.affectedItems.join(' | ')}` : '';
      return `${tag} ${check.title} (${check.category})\n  Finding: ${check.detail}${items}\n  Fix: ${check.fixSuggestion}`;
    });
    return `Agility Travels SEO Audit Checklist (${new Date(report.generatedAt).toLocaleString()})\nScore: ${report.auditSummary?.overallScore ?? 0}%\n\n${lines.join('\n\n')}`;
  };

  const buildMarkdownSummary = () => {
    if (!report) return '';
    const s = report.summary;
    const r = report.readiness;
    const a = report.auditSummary;
    const auditLines = (report.auditChecks || [])
      .map(
        (c) =>
          `- **${c.severity.toUpperCase()} · ${c.title}** (${c.statusLabel}): ${c.detail} _Fix:_ ${c.fixSuggestion}`
      )
      .join('\n');

    const sitemapLines = (report.sitemapStructure || [])
      .map(
        (grp) =>
          `| ${grp.section} | ${grp.priorityRange} | ${grp.changefreqSummary} | ${grp.count} |`
      )
      .join('\n');

    const routeLines = report.routes
      .map(
        (rt) =>
          `| \`${rt.path}\` | ${rt.section || '-'} | ${rt.titleLength}ch | ${rt.descriptionLength}ch | ${rt.productSchemaCount} | ${rt.faqSchemaCount} | ${rt.priority ?? '-'} |`
      )
      .join('\n');

    return `# Agility Travels — SEO Audit, Structured Sitemap & Strategy Report
Generated: ${new Date(report.generatedAt).toLocaleString()}
Active Host: ${report.domain}
Canonical Production Domain: ${report.canonicalProductionDomain || 'https://agilitytravels.com'}

## 1. Automated SEO Inconsistency Audit
- Health Score: ${a?.overallScore ?? 100}% (${a?.passedChecks ?? 0} Passed · ${a?.warningsCount ?? 0} Action Required · ${a?.criticalCount ?? 0} Critical)
- Indexed Public Routes: ${s.indexedStaticRoutes}
- Regional City Hubs Active: ${s.regionalHubsActive} (${s.areaServedCities.join(', ')})
- Seasonal/Package Clusters Active: ${s.seasonalClustersActive ?? 4}
- Total Sitemap URLs: ${s.totalSitemapUrls} (${s.sitemapStaticUrls} static + ${s.dynamicPackagesIndexed} packages + ${s.dynamicBlogsIndexed} articles)
- Google Image Sitemap Entries: ${s.sitemapImageEntries}
- Product Rich Schemas Configured: ${s.productSchemasConfigured}
- FAQ Rich Schemas Configured: ${s.faqSchemasConfigured}
- Universal SSR (Vite Preview + Production): ${r.universalSsrEnabled ? 'Enabled' : 'Production Only'}

### Diagnostic Checks & Fix Suggestions
${auditLines}

## 2. Structured XML Sitemap Hierarchy
| Section Tier | Priority | Changefreq | URLs |
| --- | --- | --- | --- |
${sitemapLines}

## 3. Competitor Reverse-Engineering Matrix
${COMPETITOR_BLUEPRINT.map((c) => `- **${c.competitor}** (${c.cityAndProof}) — Angle: ${c.angle} -> Counter: \`${c.counterRoute}\` (${c.counterAction})`).join('\n')}

## 4. Public Route Verification
| Route | Section | Title | Desc | Products | FAQs | Priority |
| --- | --- | --- | --- | --- | --- | --- |
${routeLines}
`;
  };

  if (loading && !report) {
    return (
      <div className="neu-surface rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center min-h-[360px]">
        <Loader2 size={32} className="animate-spin text-[#EA580C] mb-4" />
        <p className="text-base font-bold text-[#111827]">Scanning Website Inconsistencies &amp; Sitemap Structure</p>
        <p className="text-xs text-[#475569] mt-1">
          Auditing metadata lengths, static/dynamic sitemap parity, JSON-LD pricing, and 8 Pakistan regional hubs...
        </p>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="neu-surface rounded-[2.5rem] p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle size={24} />
        </div>
        <h3 className="text-lg font-bold text-[#111827]">Could Not Load Live SEO Audit Report</h3>
        <p className="text-sm text-[#475569] max-w-md mx-auto">{error}</p>
        <button
          type="button"
          onClick={fetchReport}
          className="neu-orange-btn text-white text-xs font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw size={14} />
          <span>Retry Scan</span>
        </button>
      </div>
    );
  }

  if (!report) return null;

  const { summary, readiness, auditSummary, sitemapStructure = [] } = report;
  const currentGbpPost = GBP_CITY_TEMPLATES[selectedGbpCity] || GBP_CITY_TEMPLATES.Lahore;

  return (
    <div className="space-y-8">
      {/* Executive Report Header */}
      <div className="neu-dark-panel text-white rounded-[2.5rem] p-8 md:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-white/10 pb-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold text-[#FB923C]">
              Agility Travels · SEO Consistency Audit, Sitemap Architecture &amp; Competitor Blueprint
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              2026 Search Growth, Sitemap Hierarchy &amp; Technical Audit Cockpit
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Live scan across <span className="font-mono text-white">{report.domain}</span> &amp;{' '}
              <span className="font-mono text-white">{report.canonicalProductionDomain || 'https://agilitytravels.com'}</span>{' '}
              checking metadata bounds, static/dynamic sitemap parity, JSON-LD prices, and all 12 regional hubs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={fetchReport}
              disabled={loading}
              className="neu-dark-card text-white hover:text-[#FB923C] text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>{loading ? 'Scanning...' : 'Re-Run Scan'}</span>
            </button>
            <button
              type="button"
              onClick={() => copyText(buildMarkdownSummary(), 'markdown', 'SEO Audit & Strategy Markdown')}
              className="neu-dark-card text-white hover:text-[#FB923C] text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === 'markdown' ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedId === 'markdown' ? 'Copied Report' : 'Copy Markdown'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="neu-orange-btn text-white text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Verified Quantitative KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
          <div>
            <p className="text-xs text-slate-400 font-medium">Technical SEO Score</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {auditSummary ? `${auditSummary.overallScore}%` : '100%'}
            </p>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {auditSummary
                ? `${auditSummary.passedChecks} passed · ${auditSummary.warningsCount} external/action · ${auditSummary.criticalCount} critical`
                : 'Live scanner active'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Sitemap URLs</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {summary.totalSitemapUrls}
            </p>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {summary.indexedStaticRoutes} static · {summary.dynamicPackagesIndexed} pkgs · {summary.dynamicBlogsIndexed} blogs
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">City Hubs + Seasonal</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {summary.regionalHubsActive} + {summary.seasonalClustersActive ?? 4}
            </p>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {summary.productSchemasConfigured} Product · {summary.faqSchemasConfigured} FAQPage
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Universal SSR &amp; Reviews</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {readiness.universalSsrEnabled ? 'Dev + Prod' : 'Prod Only'}
            </p>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {summary.verifiedReviewsCount
                ? `${summary.verifiedReviewsAverage}★ (${summary.verifiedReviewsCount} verified)`
                : `${summary.sitemapImageEntries} XML images`}
            </p>
          </div>
        </div>
      </div>

      {/* Section 0: Automated SEO Inconsistency Scan & Fix Suggestions */}
      {report.auditChecks && report.auditChecks.length > 0 && (
        <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-300/60 pb-5">
            <div>
              <h3 className="text-xl font-extrabold text-[#111827]">
                Automated SEO Inconsistency Scan &amp; Actionable Fixes
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                Live server diagnostics across route metadata, static/runtime sitemap parity, OfferCatalog PKR prices, and search engine indexing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 neu-inset rounded-xl">
                {(
                  [
                    { id: 'all', label: `All (${report.auditChecks.length})` },
                    {
                      id: 'action',
                      label: `Action Needed (${(auditSummary?.warningsCount || 0) + (auditSummary?.criticalCount || 0)})`,
                    },
                    { id: 'passed', label: `Passed (${auditSummary?.passedChecks || 0})` },
                  ] as { id: AuditFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAuditFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      auditFilter === tab.id
                        ? 'bg-[#111827] text-white'
                        : 'text-[#475569] hover:text-[#111827]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => copyText(buildFixChecklistText(), 'fix-checklist', 'SEO Fix Checklist')}
                className="neu-btn px-3.5 py-2 rounded-xl text-xs font-bold text-[#111827] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === 'fix-checklist' ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                <span>Copy Fix Checklist</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-300/60">
            {filteredAuditChecks.map((check) => {
              const isPass = check.severity === 'pass';
              const isCrit = check.severity === 'critical';
              return (
                <div key={check.id} className="py-5 first:pt-1 last:pb-1 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {isPass ? (
                        <CheckCircle2 size={17} className="text-[#059669] shrink-0" />
                      ) : isCrit ? (
                        <ShieldAlert size={17} className="text-rose-600 shrink-0" />
                      ) : (
                        <AlertTriangle size={17} className="text-amber-600 shrink-0" />
                      )}
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                          {check.category}
                        </span>
                        <h4 className="text-sm font-extrabold text-[#111827]">{check.title}</h4>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold whitespace-nowrap ${
                        isPass ? 'text-[#059669]' : isCrit ? 'text-rose-600' : 'text-amber-700'
                      }`}
                    >
                      {check.statusLabel}
                    </span>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed pl-7">{check.detail}</p>

                  {check.affectedItems.length > 0 && (
                    <div className="pl-7 flex flex-wrap gap-2">
                      {check.affectedItems.map((item) => (
                        <span
                          key={item}
                          className="text-[11px] font-mono bg-amber-50/90 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pl-7 flex items-start gap-2 text-xs text-[#111827]">
                    <Wrench size={13} className="text-[#EA580C] mt-0.5 shrink-0" />
                    <span>
                      <strong className="font-bold">Suggested Action:</strong> {check.fixSuggestion}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 1: Structured XML Sitemap Hierarchy Inspector */}
      {sitemapStructure.length > 0 && (
        <div className="neu-surface rounded-[2.5rem] p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-300/60 pb-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                <SitemapIcon size={19} className="text-[#EA580C]" />
                <span>Structured XML Sitemap Hierarchy</span>
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                Sorted strictly by priority tier (1.0 &rarr; 0.3), excluding restricted portals, with ISO lastmod timestamps &amp; Google Image entries.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="neu-btn px-3.5 py-2 rounded-xl text-xs font-mono font-bold text-[#EA580C] inline-flex items-center gap-1.5"
              >
                <span>/sitemap.xml</span>
                <ExternalLink size={12} />
              </a>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noreferrer"
                className="neu-btn px-3.5 py-2 rounded-xl text-xs font-mono font-bold text-[#111827] inline-flex items-center gap-1.5"
              >
                <span>/robots.txt</span>
                <ExternalLink size={12} />
              </a>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="neu-btn px-3.5 py-2 rounded-xl text-xs font-mono font-bold text-[#111827] inline-flex items-center gap-1.5"
              >
                <span>/llms.txt</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="space-y-3">
            {sitemapStructure.map((group) => {
              const isOpen = Boolean(expandedSections[group.section]);
              return (
                <div
                  key={group.section}
                  className="neu-inset rounded-2xl border border-slate-200/80 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(group.section)}
                    className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-white/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      {isOpen ? (
                        <ChevronDown size={15} className="text-[#EA580C] shrink-0" />
                      ) : (
                        <ChevronRight size={15} className="text-[#475569] shrink-0" />
                      )}
                      <span className="text-sm font-extrabold text-[#111827]">{group.section}</span>
                      <span className="text-xs font-mono text-[#475569] tabular-nums">
                        ({group.count} {group.count === 1 ? 'URL' : 'URLs'})
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                      <span className="text-[#475569]">freq: {group.changefreqSummary}</span>
                      <span className="font-bold text-[#059669]">priority {group.priorityRange}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 border-t border-slate-200/70 bg-white/50">
                      {group.urls.length === 0 ? (
                        <p className="text-xs text-[#475569] py-2">
                          Dynamic Firestore entries appear automatically as packages or blog articles are published.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 pt-2">
                          {group.urls.map((u) => (
                            <div
                              key={u.path}
                              className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-200/50 last:border-b-0"
                            >
                              <Link
                                to={u.path}
                                className="font-mono font-bold text-[#111827] hover:text-[#EA580C] truncate"
                                title={u.label || u.path}
                              >
                                {u.path}
                              </Link>
                              <span className="font-mono text-[11px] text-[#475569] tabular-nums whitespace-nowrap">
                                p:{u.priority} · {u.changefreq}
                                {u.imageCount > 0 ? ` · ${u.imageCount}img` : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 2: 7-Competitor Reverse-Engineering Blueprint */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-5">
        <div>
          <h3 className="text-xl font-extrabold text-[#111827]">
            7-Competitor Reverse-Engineering Matrix (Islamabad, Lahore &amp; Karachi)
          </h3>
          <p className="text-xs text-[#475569] mt-0.5">
            Direct keyword angles, exposed weaknesses, and live Agility Travels counter-landing pages built to outrank them.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-300/80 text-xs font-bold text-[#475569]">
                <th className="py-3 pr-4">Competitor &amp; Maps Footprint</th>
                <th className="py-3 px-4">Ranking Angle</th>
                <th className="py-3 px-4">Exposed SEO / UX Gap</th>
                <th className="py-3 pl-4">Agility Counter-Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50 text-xs">
              {COMPETITOR_BLUEPRINT.map((row) => (
                <tr key={row.competitor} className="align-top hover:bg-white/40 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="font-extrabold text-[#111827]">{row.competitor}</div>
                    <div className="text-[11px] font-medium text-[#475569] mt-0.5 tabular-nums">
                      {row.cityAndProof}
                    </div>
                  </td>
                  <td className="py-4 px-4 font-bold text-[#111827]">{row.angle}</td>
                  <td className="py-4 px-4 text-[#475569] leading-relaxed max-w-xs">{row.gap}</td>
                  <td className="py-4 pl-4 space-y-1.5">
                    <Link
                      to={row.counterRoute}
                      className="font-mono font-bold text-[#EA580C] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{row.counterRoute}</span>
                      <ExternalLink size={11} />
                    </Link>
                    <p className="text-[11px] text-[#111827] font-medium leading-relaxed">
                      {row.counterAction}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Google Local Pack & Review Velocity Blueprint */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-300/60 pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              Google Local Pack &amp; Review Velocity Kit
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Verified agency NAP citation, live Firestore review count, WhatsApp review prompt, and city GBP post generator.
            </p>
          </div>
          <div className="text-xs font-bold text-[#111827] flex items-center gap-2">
            <Star size={14} className="text-[#EA580C]" />
            <span className="tabular-nums">
              On-Site Verified Reviews: {summary.verifiedReviewsCount ?? 0}
              {summary.verifiedReviewsCount
                ? ` (${summary.verifiedReviewsAverage}★ schema active)`
                : ' (collecting first batch)'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Verified NAP + WhatsApp Review Request */}
          <div className="lg:col-span-5 space-y-4">
            <div className="neu-inset rounded-2xl p-5 space-y-2 border border-slate-200/80">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#111827] flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#EA580C]" />
                  <span>Canonical NAP Citation</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'Agility Travels | 2nd Floor 315 Block N, Johar Town, Lahore, Pakistan 54782 | +92 315 425 6263 | +92 42 3233 4872 | https://agilitytravels.com',
                      'nap',
                      'NAP Citation'
                    )
                  }
                  className="neu-btn px-3 py-1.5 rounded-lg text-[11px] font-bold text-[#111827] inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'nap' ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                  <span>Copy NAP</span>
                </button>
              </div>
              <p className="text-xs text-[#475569] font-medium leading-relaxed">
                Agility Travels · 2nd Floor 315 Block N, Johar Town, Lahore 54782 · +92 315 425 6263 · +92 42 3233 4872
              </p>
            </div>

            <div className="neu-inset rounded-2xl p-5 space-y-3 border border-slate-200/80">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#111827]">
                  Post-Umrah WhatsApp Review Invite
                </span>
                <button
                  type="button"
                  onClick={() => copyText(WHATSAPP_REVIEW_TEMPLATE, 'review-tpl', 'WhatsApp Review Prompt')}
                  className="neu-orange-btn text-white px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'review-tpl' ? <Check size={12} /> : <Copy size={12} />}
                  <span>Copy Prompt</span>
                </button>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{WHATSAPP_REVIEW_TEMPLATE}</p>
            </div>
          </div>

          {/* 8-City Google Business Profile Weekly Post Generator */}
          <div className="lg:col-span-7 neu-inset rounded-2xl p-5 space-y-4 border border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-extrabold text-[#111827]">
                  12-Hub &amp; Swabi Google Business Profile Post Generator
                </h4>
                <p className="text-[11px] text-[#475569]">
                  Select a city to generate keyword-rich Google Maps update copy for weekly posting.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText(`${currentGbpPost.title}\n\n${currentGbpPost.body}`, 'gbp-post', `${selectedGbpCity} GBP Post`)
                }
                className="neu-orange-btn text-white px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer w-fit"
              >
                {copiedId === 'gbp-post' ? <Check size={13} /> : <Copy size={13} />}
                <span>Copy {selectedGbpCity} GBP Post</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.keys(GBP_CITY_TEMPLATES).map((cityKey) => (
                <button
                  key={cityKey}
                  type="button"
                  onClick={() => setSelectedGbpCity(cityKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedGbpCity === cityKey
                      ? 'bg-[#111827] text-white'
                      : 'bg-white/70 text-[#475569] hover:text-[#111827]'
                  }`}
                >
                  {cityKey}
                </button>
              ))}
            </div>

            <div className="bg-white/80 rounded-xl p-4 border border-slate-200 space-y-1.5">
              <div className="text-xs font-extrabold text-[#111827]">{currentGbpPost.title}</div>
              <p className="text-xs text-[#475569] leading-relaxed">{currentGbpPost.body}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Completed Strategy & Engineering Milestones */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-300/60 pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              Completed Architecture &amp; Dual-Domain Milestones
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Full 8-city silos, 4 seasonal clusters, Universal SSR HTML injection, and /agility Storage SEO.
            </p>
          </div>
          <span className="text-xs text-[#475569] font-mono tabular-nums">
            Updated {new Date(report.generatedAt).toLocaleDateString()}
          </span>
        </div>

        <div className="divide-y divide-slate-300/60">
          {MILESTONES.map((item) => (
            <div key={item.id} className="py-5 first:pt-1 last:pb-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h4 className="text-sm font-bold text-[#111827]">{item.id}</h4>
                <div className="flex items-center gap-2 text-xs text-[#059669] font-bold">
                  <Check size={14} />
                  <span>{item.status}</span>
                </div>
              </div>
              <p className="text-xs md:text-sm text-[#475569] leading-relaxed">{item.summary}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#EA580C]">
                {item.routes.map((routePath, idx) => (
                  <span key={routePath} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-slate-400" aria-hidden="true">·</span>}
                    {routePath.startsWith('/storage') ? (
                      <span className="text-[#475569]">{routePath}</span>
                    ) : routePath === '/llms.txt' ? (
                      <a
                        href={routePath}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline inline-flex items-center gap-1"
                      >
                        {routePath}
                        <ExternalLink size={11} />
                      </a>
                    ) : (
                      <Link to={routePath} className="hover:underline inline-flex items-center gap-1">
                        {routePath}
                        <ExternalLink size={11} />
                      </Link>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Dual-Domain & Search Console Readiness */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              Dual-Domain Search Console &amp; Storage Checklist
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Supports both custom domain (agilitytravels.com) and hosted preview URLs (.run.app) dynamically.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-[#111827]">
            <Globe size={14} className="text-[#EA580C]" />
            <span>{report.domain}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-300/80 text-xs font-bold text-[#475569]">
                <th className="py-3 pr-4">System Component</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 pl-4">Action / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50">
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">Universal SSR &amp; Dynamic Canonicals</td>
                <td className="py-3.5 px-4 font-bold text-[#059669]">
                  {readiness.universalSsrEnabled ? 'Dev + Prod Active' : 'Prod Only'}
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  Every route injects route-specific titles, descriptions, per-route og:image, self-canonicals, and JSON-LD on{' '}
                  <span className="font-mono">{report.domain}</span> &amp;{' '}
                  <span className="font-mono">{report.canonicalProductionDomain || 'https://agilitytravels.com'}</span>.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">XML Image Sitemap &amp; AI Feed</td>
                <td className="py-3.5 px-4 font-bold text-[#059669]">Ready</td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  Serving{' '}
                  <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-[#EA580C] font-mono hover:underline">
                    /sitemap.xml
                  </a>
                  {' · '}
                  <a href="/llms.txt" target="_blank" rel="noreferrer" className="text-[#EA580C] font-mono hover:underline">
                    /llms.txt
                  </a>
                  {' · '}
                  <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-[#EA580C] font-mono hover:underline">
                    /robots.txt
                  </a>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">AI SEO Content Generator</td>
                <td className="py-3.5 px-4 font-bold">
                  <span className={readiness.geminiAiConfigured ? 'text-[#059669]' : 'text-rose-600'}>
                    {readiness.geminiAiConfigured ? 'Ready' : 'Key Missing'}
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  {readiness.geminiAiConfigured
                    ? 'Server endpoint /api/ai/seo-generate active with structured JSON output.'
                    : 'Set GEMINI_API_KEY in server environment secrets.'}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">Firebase Storage (/agility)</td>
                <td className="py-3.5 px-4 font-bold text-[#059669]">
                  {readiness.storageRulesConfigured && readiness.storageCorsConfigured ? 'Codebase Ready' : 'Incomplete'}
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  Targeted at <span className="font-mono">gs://studio-5367437135-24ac6.firebasestorage.app/agility</span> for <span className="font-mono">almalikaewan@gmail.com</span>.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">Google Search Console Auto-Ping</td>
                <td className="py-3.5 px-4 font-bold">
                  <span className={readiness.gscServiceAccountConfigured ? 'text-[#059669]' : 'text-amber-700'}>
                    {readiness.gscServiceAccountConfigured ? 'Configured' : 'Submit Sitemap'}
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  Submit <span className="font-mono">{report.domain}/sitemap.xml</span> in Google Search Console for immediate crawl discovery.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 6: Live Route & Schema Verification Grid */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              Live Public Route &amp; Metadata Compliance
            </h3>
            <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
              Showing {filteredRoutes.length} of {report.routes.length} indexable routes (all checked for 30–60ch titles, 120–160ch descriptions, OG images, and sitemap tier)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter routes, titles, sections..."
                className="neu-inset rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-[#111827] outline-none w-56"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 neu-inset rounded-xl">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'cities', label: '12 Hubs' },
                  { id: 'seasonal', label: 'Seasonal' },
                  { id: 'pillars', label: 'Pillars' },
                  { id: 'visas', label: 'Visas' },
                ] as { id: RouteFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRouteFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    routeFilter === tab.id
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#475569] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredRoutes.length === 0 ? (
          <div className="neu-inset rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm font-bold text-[#111827]">No matching routes found</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRouteFilter('all');
              }}
              className="neu-btn px-4 py-2 rounded-xl text-xs font-bold text-[#111827] cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-300/80 font-bold text-[#475569]">
                  <th className="py-3 pr-4">Route Path</th>
                  <th className="py-3 px-3">Section</th>
                  <th className="py-3 px-3">SEO Title</th>
                  <th className="py-3 px-3 text-right">Title / Desc</th>
                  <th className="py-3 px-3 text-right">Schemas</th>
                  <th className="py-3 px-3 text-right">Sitemap</th>
                  <th className="py-3 pl-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300/50">
                {filteredRoutes.map((route) => {
                  const titleOk = route.titleInRange ?? (route.titleLength >= 30 && route.titleLength <= 60);
                  const descOk =
                    route.descriptionInRange ??
                    (route.descriptionLength >= 120 && route.descriptionLength <= 160);
                  return (
                    <tr key={route.path} className="hover:bg-white/40 transition-colors">
                      <td className="py-3 pr-4 font-mono font-bold text-[#111827] whitespace-nowrap">
                        {route.path}
                      </td>
                      <td className="py-3 px-3 text-[#475569] whitespace-nowrap">
                        {route.section || 'Directory'}
                      </td>
                      <td className="py-3 px-3 text-[#475569] max-w-xs truncate" title={route.title}>
                        {route.title}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className={titleOk ? 'text-[#059669] font-bold' : 'text-amber-700 font-bold'}>
                          {route.titleLength}ch
                        </span>
                        <span className="text-[#475569]"> / </span>
                        <span className={descOk ? 'text-[#059669] font-bold' : 'text-amber-700 font-bold'}>
                          {route.descriptionLength}ch
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#111827] whitespace-nowrap">
                        {route.productSchemaCount}P · {route.faqSchemaCount}F · {route.imageSitemapCount}I
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {route.inSitemap ? (
                          <span className="text-[#059669] font-bold">{route.priority}</span>
                        ) : (
                          <span className="text-amber-700 font-bold">Missing</span>
                        )}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <Link
                          to={route.path}
                          className="inline-flex items-center gap-1 font-bold text-[#EA580C] hover:underline"
                        >
                          <span>View</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
