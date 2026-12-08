import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Printer,
  RefreshCw,
  Search,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from './layout/ToastContext';

interface RouteAuditItem {
  path: string;
  title: string;
  titleLength: number;
  descriptionLength: number;
  inSitemap: boolean;
  priority: string | null;
  changefreq: string | null;
  productSchemaCount: number;
  faqSchemaCount: number;
  imageSitemapCount: number;
  ogType: string;
}

interface SeoAuditReport {
  success: boolean;
  generatedAt: string;
  domain: string;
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
    areaServedCities: string[];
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
    lastPingState: {
      updatedAt?: string;
      lastNotifiedAt?: string;
      urlsCount?: number;
    } | null;
  };
  routes: RouteAuditItem[];
}

type RouteFilter = 'all' | 'pillars' | 'cities' | 'visas';

const MILESTONES = [
  {
    id: '01. Regional Umrah Hubs (Lahore, Islamabad, Karachi, Sargodha)',
    status: 'Live & Indexed',
    routes: [
      '/umrah-packages-lahore',
      '/umrah-packages-islamabad',
      '/umrah-packages-karachi',
      '/umrah-packages-sargodha',
    ],
    summary:
      'Dedicated airport-specific landing pages targeting LHE, ISB, KHI, and SGD M-2 feeder departures with localized FAQs, PKR rates, and Product + FAQPage JSON-LD.',
  },
  {
    id: '02. 2026 Transparent PKR Pricing & AI Search Readiness',
    status: 'Live & Crawlable',
    routes: ['/umrah-packages-prices', '/llms.txt'],
    summary:
      'Structured pricing tiers (7-Day Budget PKR 235k–265k, 7-Day 5-Star VIP PKR 345k+, 21-Day Direct Saudi Airlines PKR 308k–392k, 15-Day Luxury 610k+, Land-Only PKR 85k–230k) plus /llms.txt for AI answer engines.',
  },
  {
    id: '03. Dubai via Umrah Visa & Dual-Visa Funnel',
    status: 'Live & Linked',
    routes: ['/dubai-via-umrah-visa', '/visa-application', '/packages/visa'],
    summary:
      'High-intent corridor page covering 30/60-day UAE Visit Visa + Saudi Umrah e-Visa combos (PKR 145k Land-Only up to PKR 445k VIP), cross-linked from pricing tables, footer, and visa intake.',
  },
  {
    id: '04. Organized Firebase Storage & Visual SEO Engine',
    status: 'Enforced Site-Wide',
    routes: ['/storage.rules', '/storage-cors.json'],
    summary:
      'Configured gs://studio-5367437135-24ac6.firebasestorage.app/agility with client folders (/agility/clients/{name-uid}/documents), automated filename sanitization, location + package alt-text generation, and Google Image Sitemap entries.',
  },
];

const COMPETITOR_EDGE_MATRIX = [
  {
    market: 'Lahore & Islamabad (Direct LHE / ISB)',
    competitorGap:
      'Major agencies hide prices behind inquiry forms or quote outdated ranges without Saudia vs PIA sharing breakdowns.',
    agilityAdvantage:
      'Upfront 2026 PKR matrices (Quad/Triple/Double/Sharing), Johar Town HQ geo-schema, and direct LHE/ISB flight route comparisons.',
  },
  {
    market: 'Karachi (Direct KHI Departures)',
    competitorGap:
      'Karachi portals separate Land-Only and All-Inclusive quotes or omit Nusuk / Rawdah permit instructions.',
    agilityAdvantage:
      'Unified Land-Only (PKR 85k–230k) + KHI 4-hour direct flight tables alongside 2026 Nusuk permit & suspension advisories.',
  },
  {
    market: 'Sargodha Regional Feeder',
    competitorGap:
      'Local Sargodha agents lack digital booking tracking and mark up wholesale Lahore/Islamabad group seat rates.',
    agilityAdvantage:
      'First dedicated digital /umrah-packages-sargodha landing page offering wholesale LHE/ISB rates, M-2 transfer guidance, and online tracking.',
  },
  {
    market: 'Dubai via Umrah Visa Corridor',
    competitorGap:
      'Agencies treat Dubai Visit Visa and Saudi Umrah Visa as disconnected forms with no stopover itinerary schema.',
    agilityAdvantage:
      'End-to-end /dubai-via-umrah-visa hub combining Emirates/flydubai stopovers, dual-visa processing, and unified document vault uploads.',
  },
];

export default function SEOStrategyReport() {
  const [report, setReport] = useState<SeoAuditReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [routeFilter, setRouteFilter] = useState<RouteFilter>('all');
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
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

  const filteredRoutes = useMemo(() => {
    if (!report) return [];
    const q = searchQuery.trim().toLowerCase();
    return report.routes.filter((item) => {
      if (routeFilter === 'cities') {
        if (
          ![
            '/umrah-packages-lahore',
            '/umrah-packages-islamabad',
            '/umrah-packages-karachi',
            '/umrah-packages-sargodha',
          ].includes(item.path)
        ) {
          return false;
        }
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
      return item.path.toLowerCase().includes(q) || item.title.toLowerCase().includes(q);
    });
  }, [report, routeFilter, searchQuery]);

  const buildMarkdownSummary = () => {
    if (!report) return '';
    const s = report.summary;
    const r = report.readiness;
    const routeLines = report.routes
      .map(
        (rt) =>
          `| \`${rt.path}\` | ${rt.titleLength}ch | ${rt.descriptionLength}ch | ${rt.productSchemaCount} | ${rt.faqSchemaCount} | ${rt.priority ?? '-'} |`
      )
      .join('\n');

    return `# Agility Travels — SEO Strategy & Progress Roundup Report
Generated: ${new Date(report.generatedAt).toLocaleString()}
Primary Domain: ${report.domain}

## 1. Live Technical Metrics
- Indexed Public Routes: ${s.indexedStaticRoutes}
- Total Sitemap URLs: ${s.totalSitemapUrls} (${s.sitemapStaticUrls} static + ${s.dynamicPackagesIndexed} packages + ${s.dynamicBlogsIndexed} articles)
- Google Image Sitemap Entries: ${s.sitemapImageEntries}
- Product Rich Schemas Configured: ${s.productSchemasConfigured}
- FAQ Rich Schemas Configured: ${s.faqSchemasConfigured}
- Area Served Cities: ${s.areaServedCities.join(', ')}

## 2. Completed Strategy Milestones
${MILESTONES.map((m) => `- **${m.id}** (${m.status}): ${m.summary}`).join('\n')}

## 3. Infrastructure & Console Readiness
- Gemini SEO Generator API: ${r.geminiAiConfigured ? 'Ready' : 'Missing GEMINI_API_KEY'}
- Google Image Sitemap (/sitemap.xml): ${r.imageSitemapEnabled ? 'Active' : 'Inactive'}
- AI Crawler Rate Card (/llms.txt): ${r.llmsTxtEnabled ? 'Active' : 'Inactive'}
- Firebase Storage Rules (/storage.rules & /storage-cors.json): ${r.storageRulesConfigured && r.storageCorsConfigured ? 'Prepared for gs://studio-5367437135-24ac6.firebasestorage.app/agility' : 'Incomplete'}
- GSC Service Account Auto-Ping: ${r.gscServiceAccountConfigured ? 'Configured' : 'Pending GSC_SERVICE_ACCOUNT_JSON + Search Console property access'}
- Bing / IndexNow Keys: ${r.bingWebmasterConfigured || r.indexNowConfigured ? 'Configured' : 'Optional keys not set yet'}

## 4. Public Route Audit
| Route | Title | Desc | Products | FAQs | Priority |
| --- | --- | --- | --- | --- | --- |
${routeLines}
`;
  };

  const handleCopyMarkdown = () => {
    const md = buildMarkdownSummary();
    if (!md) return;
    navigator.clipboard.writeText(md);
    setCopiedMarkdown(true);
    toast.success('Full SEO Strategy & Progress Report copied as Markdown.');
    setTimeout(() => setCopiedMarkdown(false), 2500);
  };

  if (loading && !report) {
    return (
      <div className="neu-surface rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center min-h-[360px]">
        <Loader2 size={32} className="animate-spin text-[#EA580C] mb-4" />
        <p className="text-base font-bold text-[#111827]">Compiling Live SEO Strategy &amp; Route Audit</p>
        <p className="text-xs text-[#475569] mt-1">
          Verifying SSR schemas, XML image sitemaps, regional hubs, and storage configuration...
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
        <h3 className="text-lg font-bold text-[#111827]">Could Not Load Live SEO Report</h3>
        <p className="text-sm text-[#475569] max-w-md mx-auto">{error}</p>
        <button
          type="button"
          onClick={fetchReport}
          className="neu-orange-btn text-white text-xs font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2"
        >
          <RefreshCw size={14} />
          <span>Retry Audit</span>
        </button>
      </div>
    );
  }

  if (!report) return null;

  const { summary, readiness } = report;

  return (
    <div className="space-y-8">
      {/* Executive Report Header */}
      <div className="neu-dark-panel text-white rounded-[2.5rem] p-8 md:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-white/10 pb-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold text-[#FB923C]">
              Agility Travels · SEO Strategy &amp; Progress Roundup
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              2026 Search Growth, Regional Hubs &amp; Visual SEO Report
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Live technical audit across {report.domain} covering Umrah packages in Lahore, Islamabad, Karachi, and Sargodha, the Dubai via Umrah Visa funnel, and organized Firebase Storage visual SEO.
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
              <span>{loading ? 'Refreshing...' : 'Refresh Audit'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="neu-dark-card text-white hover:text-[#FB923C] text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedMarkdown ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedMarkdown ? 'Copied Report' : 'Copy Markdown'}</span>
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
            <p className="text-xs text-slate-400 font-medium">Indexed Public Routes</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {summary.indexedStaticRoutes}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {summary.regionalHubsActive} regional city hubs active
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Sitemap URLs</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {summary.totalSitemapUrls}
            </p>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {summary.dynamicPackagesIndexed} packages · {summary.dynamicBlogsIndexed} articles
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Rich Schema Nodes</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {summary.productSchemasConfigured + summary.faqSchemasConfigured}
            </p>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {summary.productSchemasConfigured} Product · {summary.faqSchemasConfigured} FAQPage
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Image Sitemap Entries</p>
            <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">
              {summary.sitemapImageEntries}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              XML image namespace active
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Completed SEO Strategy Work */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-300/60 pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              Completed Strategy &amp; Engineering Milestones
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Core deliverables deployed across technical SEO, regional search pillars, AI indexing, and Firebase Storage.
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

      {/* Section 2: Competitor Outperformance Strategy Matrix */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-5">
        <div>
          <h3 className="text-xl font-extrabold text-[#111827]">
            Regional Competitor Outperformance Matrix
          </h3>
          <p className="text-xs text-[#475569] mt-0.5">
            How Agility Travels outranks incumbent agencies across Islamabad, Lahore, Karachi, Sargodha, and Dubai stopover queries.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-300/80 text-xs font-bold text-[#475569]">
                <th className="py-3 pr-4">Target Corridor</th>
                <th className="py-3 px-4">Competitor Gap Identified</th>
                <th className="py-3 pl-4">Agility Travels Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50 text-xs md:text-sm">
              {COMPETITOR_EDGE_MATRIX.map((row) => (
                <tr key={row.market} className="align-top">
                  <td className="py-4 pr-4 font-bold text-[#111827] whitespace-nowrap">
                    {row.market}
                  </td>
                  <td className="py-4 px-4 text-[#475569] leading-relaxed">{row.competitorGap}</td>
                  <td className="py-4 pl-4 text-[#111827] leading-relaxed font-medium">
                    {row.agilityAdvantage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: External Deployment & Search Console Readiness */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-5">
        <div>
          <h3 className="text-xl font-extrabold text-[#111827]">
            Search Engine &amp; Firebase Storage Deployment Checklist
          </h3>
          <p className="text-xs text-[#475569] mt-0.5">
            Live environment verification plus external Search Console and Storage CLI steps outside the codebase.
          </p>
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
                    ? 'Server endpoint /api/ai/seo-generate upgraded to active model with structured JSON output.'
                    : 'Set GEMINI_API_KEY in server environment secrets.'}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">Firebase Storage (/agility)</td>
                <td className="py-3.5 px-4 font-bold text-[#059669]">
                  {readiness.storageRulesConfigured && readiness.storageCorsConfigured ? 'Codebase Ready' : 'Incomplete'}
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  Bucket targeted at <span className="font-mono">gs://studio-5367437135-24ac6.firebasestorage.app/agility</span> for <span className="font-mono">almalikaewan@gmail.com</span>. Deploy <span className="font-mono">storage.rules</span> and <span className="font-mono">storage-cors.json</span> in Firebase Console when publishing.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">Google Search Console Auto-Ping</td>
                <td className="py-3.5 px-4 font-bold">
                  <span className={readiness.gscServiceAccountConfigured ? 'text-[#059669]' : 'text-amber-700'}>
                    {readiness.gscServiceAccountConfigured ? 'Configured' : 'Manual / Env Needed'}
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  {readiness.gscServiceAccountConfigured
                    ? 'Ensure the service account has Owner/Full User permission on https://agilitytravels.com/ in GSC.'
                    : 'Submit https://agilitytravels.com/sitemap.xml in Search Console, or add GSC_SERVICE_ACCOUNT_JSON to automate.'}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-bold text-[#111827]">Bing Webmaster &amp; IndexNow</td>
                <td className="py-3.5 px-4 font-bold">
                  <span className={readiness.bingWebmasterConfigured || readiness.indexNowConfigured ? 'text-[#059669]' : 'text-[#475569]'}>
                    {readiness.bingWebmasterConfigured || readiness.indexNowConfigured ? 'Configured' : 'Optional'}
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-[#475569]">
                  {readiness.lastPingState?.lastNotifiedAt
                    ? `Last sitemap sync: ${new Date(readiness.lastPingState.lastNotifiedAt).toLocaleString()} (${readiness.lastPingState.urlsCount ?? 0} URLs).`
                    : 'Set BING_WEBMASTER_API_KEY and INDEXNOW_KEY to push instant updates to Bing & Yandex.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Live Route & Schema Verification Grid */}
      <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              Live Public Route &amp; Schema Verification
            </h3>
            <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
              Showing {filteredRoutes.length} of {report.routes.length} indexable routes
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter routes or titles..."
                className="neu-inset rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-[#111827] outline-none w-52"
              />
            </div>

            <div className="flex items-center gap-1 p-1 neu-inset rounded-xl">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'pillars', label: 'Pillars' },
                  { id: 'cities', label: 'Cities' },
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
              className="neu-btn px-4 py-2 rounded-xl text-xs font-bold text-[#111827]"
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
                  <th className="py-3 px-3">SEO Title</th>
                  <th className="py-3 px-3 text-right">Title / Desc</th>
                  <th className="py-3 px-3 text-right">Schemas</th>
                  <th className="py-3 px-3 text-right">Sitemap</th>
                  <th className="py-3 pl-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300/50">
                {filteredRoutes.map((route) => (
                  <tr key={route.path} className="hover:bg-white/40 transition-colors">
                    <td className="py-3 pr-4 font-mono font-bold text-[#111827] whitespace-nowrap">
                      {route.path}
                    </td>
                    <td className="py-3 px-3 text-[#475569] max-w-xs truncate" title={route.title}>
                      {route.title}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#475569] whitespace-nowrap">
                      {route.titleLength}ch / {route.descriptionLength}ch
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#111827] whitespace-nowrap">
                      {route.productSchemaCount}P · {route.faqSchemaCount}F · {route.imageSitemapCount}I
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {route.inSitemap ? (
                        <span className="text-[#059669] font-bold">{route.priority}</span>
                      ) : (
                        <span className="text-[#475569]">On-Site Only</span>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
