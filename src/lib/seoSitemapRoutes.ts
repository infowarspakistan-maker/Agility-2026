import crypto from 'node:crypto';

export interface SitemapImage {
  loc: string;
  title: string;
  caption?: string;
}

export interface SitemapEntry {
  path: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
  images?: SitemapImage[];
}

export const SITE_DOMAIN = 'https://agilitytravels.com';
export const SITEMAP_URL = `${SITE_DOMAIN}/sitemap.xml`;

export const STATIC_SITEMAP_ENTRIES: SitemapEntry[] = [
  {
    path: '/',
    changefreq: 'daily',
    priority: '1.0',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
        title: 'Agility Travels — Umrah Packages & Dubai via Umrah Visa from Lahore, Islamabad, Karachi & Sargodha',
      },
    ],
  },
  { path: '/packages/all', changefreq: 'daily', priority: '0.9' },
  { path: '/packages/umrah', changefreq: 'daily', priority: '0.9' },
  {
    path: '/umrah-packages-prices',
    changefreq: 'daily',
    priority: '0.95',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
        title: '2026 Umrah Packages & PKR Price List — All-Inclusive & Land-Only from Pakistan',
      },
    ],
  },
  {
    path: '/umrah-packages-lahore',
    changefreq: 'daily',
    priority: '0.95',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
        title: '2026 Umrah Packages from Lahore (LHE) — Direct Saudi Airlines & 5-Star Haram Hotels',
      },
    ],
  },
  {
    path: '/umrah-packages-islamabad',
    changefreq: 'daily',
    priority: '0.95',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200&auto=format&fit=crop',
        title: '2026 Umrah Packages from Islamabad & Rawalpindi (ISB) — Direct Flights & PKR Rates',
      },
    ],
  },
  {
    path: '/umrah-packages-karachi',
    changefreq: 'daily',
    priority: '0.95',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=1200&auto=format&fit=crop',
        title: '2026 Umrah Packages from Karachi (KHI) — Direct Jeddah Flights & Land-Only Umrah',
      },
    ],
  },
  {
    path: '/umrah-packages-sargodha',
    changefreq: 'daily',
    priority: '0.95',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200&auto=format&fit=crop',
        title: '2026 Umrah Packages from Sargodha — LHE & ISB Airport Transfers & Family PKR Deals',
      },
    ],
  },
  {
    path: '/dubai-via-umrah-visa',
    changefreq: 'daily',
    priority: '0.95',
    images: [
      {
        loc: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop',
        title: 'Dubai via Umrah Visa & 2026 Multi-Country Combo Packages from Lahore, Islamabad, Karachi & Sargodha',
      },
    ],
  },
  { path: '/packages/haj', changefreq: 'weekly', priority: '0.8' },
  { path: '/packages/visa', changefreq: 'daily', priority: '0.9' },
  { path: '/visa-application', changefreq: 'daily', priority: '0.9' },
  { path: '/umrah-golden-visa', changefreq: 'weekly', priority: '0.9' },
  { path: '/umrah-without-ticket', changefreq: 'weekly', priority: '0.9' },
  { path: '/umrah-suspension-2026', changefreq: 'weekly', priority: '0.8' },
  { path: '/nusuk-umrah-2026', changefreq: 'weekly', priority: '0.9' },
  { path: '/packages/study-abroad', changefreq: 'weekly', priority: '0.8' },
  { path: '/packages/expo', changefreq: 'weekly', priority: '0.8' },
  { path: '/packages/domestic-group', changefreq: 'weekly', priority: '0.8' },
  { path: '/rituals', changefreq: 'monthly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/faq', changefreq: 'weekly', priority: '0.7' },
  { path: '/news', changefreq: 'daily', priority: '0.7' },
  { path: '/blog', changefreq: 'daily', priority: '0.7' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
];

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(
  entries: SitemapEntry[],
  lastmodDate = new Date().toISOString().split('T')[0],
  domain = SITE_DOMAIN
): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries
  .map((entry) => {
    const imageXml = (entry.images || [])
      .filter((img) => img.loc)
      .map(
        (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>${
          img.caption ? `\n      <image:caption>${escapeXml(img.caption)}</image:caption>` : ''
        }
    </image:image>`
      )
      .join('\n');

    return `  <url>
    <loc>${escapeXml(`${domain}${entry.path}`)}</loc>
    <lastmod>${lastmodDate}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageXml ? `\n${imageXml}` : ''}
  </url>`;
  })
  .join('\n')}
</urlset>`;
}

export function extractSitemapLocs(xml: string): string[] {
  const matches = xml.matchAll(/<loc>([^<]+)<\/loc>/gi);
  const urls = new Set<string>();
  for (const match of matches) {
    const loc = match[1]?.trim();
    if (loc) urls.add(loc);
  }
  return Array.from(urls).sort();
}

export function computeSitemapFingerprint(urls: string[]): string {
  const canonicalPayload = Array.from(new Set(urls.map((u) => u.trim()).filter(Boolean)))
    .sort()
    .join('\n');
  return crypto.createHash('sha256').update(canonicalPayload).digest('hex');
}
