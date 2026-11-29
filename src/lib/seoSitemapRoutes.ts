import crypto from 'node:crypto';

export interface SitemapEntry {
  path: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
}

export const SITE_DOMAIN = 'https://agilitytravels.com';
export const SITEMAP_URL = `${SITE_DOMAIN}/sitemap.xml`;

export const STATIC_SITEMAP_ENTRIES: SitemapEntry[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/packages/all', changefreq: 'daily', priority: '0.9' },
  { path: '/packages/umrah', changefreq: 'daily', priority: '0.9' },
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
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(`${domain}${entry.path}`)}</loc>
    <lastmod>${lastmodDate}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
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
