import crypto from 'node:crypto';
import { ROUTE_SEO_MAP, SITE_CANONICAL_DOMAIN, SitemapSection } from './routeSeoConfig';

export interface SitemapImage {
  loc: string;
  title: string;
  caption?: string;
}

export interface SitemapEntry {
  path: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
  section?: SitemapSection | 'Dynamic Packages' | 'Dynamic Articles';
  lastmod?: string;
  images?: SitemapImage[];
}

export const SITE_DOMAIN = SITE_CANONICAL_DOMAIN;
export const SITEMAP_URL = `${SITE_DOMAIN}/sitemap.xml`;

const SECTION_ORDER: Array<SitemapSection | 'Dynamic Packages' | 'Dynamic Articles'> = [
  'Core Hub',
  'Pillar & Pricing',
  '12 Regional Hubs',
  'Seasonal Clusters',
  'Visa & Ritual Guides',
  'Directory & Info',
  'Legal',
  'Dynamic Packages',
  'Dynamic Articles',
];

export const STATIC_SITEMAP_ENTRIES: SitemapEntry[] = Object.entries(ROUTE_SEO_MAP)
  .filter(([, cfg]) => !cfg.noindex && Boolean(cfg.sitemap))
  .map(([routePath, cfg]): SitemapEntry => {
    const sm = cfg.sitemap!;
    const images: SitemapImage[] | undefined =
      sm.imageTitle && cfg.ogImage
        ? [
            {
              loc: cfg.ogImage,
              title: sm.imageTitle,
              ...(sm.imageCaption ? { caption: sm.imageCaption } : {}),
            },
          ]
        : undefined;

    return {
      path: routePath,
      changefreq: sm.changefreq,
      priority: sm.priority,
      section: sm.section,
      ...(images ? { images } : {}),
    };
  })
  .sort((a, b) => {
    const prioDiff = parseFloat(b.priority) - parseFloat(a.priority);
    if (Math.abs(prioDiff) > 0.0001) return prioDiff;
    const secA = SECTION_ORDER.indexOf(a.section || 'Directory & Info');
    const secB = SECTION_ORDER.indexOf(b.section || 'Directory & Info');
    if (secA !== secB) return secA - secB;
    return a.path.localeCompare(b.path);
  });

export function toIsoDateOnly(rawValue: unknown, fallbackDate: string): string {
  if (typeof rawValue === 'string' && rawValue.trim()) {
    const parsed = new Date(rawValue);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
  } else if (rawValue && typeof (rawValue as any).toDate === 'function') {
    try {
      const d = (rawValue as any).toDate();
      if (d instanceof Date && !Number.isNaN(d.getTime())) {
        return d.toISOString().split('T')[0];
      }
    } catch {
      // Fall back below
    }
  }
  return fallbackDate;
}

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
  const normalizedDomain = domain.replace(/\/+$/, '');
  const sortedEntries = [...entries].sort((a, b) => {
    const prioDiff = parseFloat(b.priority) - parseFloat(a.priority);
    if (Math.abs(prioDiff) > 0.0001) return prioDiff;
    const secA = SECTION_ORDER.indexOf(a.section || 'Directory & Info');
    const secB = SECTION_ORDER.indexOf(b.section || 'Directory & Info');
    if (secA !== secB) return secA - secB;
    return a.path.localeCompare(b.path);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sortedEntries
  .map((entry) => {
    const entryLastmod = toIsoDateOnly(entry.lastmod, lastmodDate);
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
    <loc>${escapeXml(`${normalizedDomain}${entry.path}`)}</loc>
    <lastmod>${entryLastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageXml ? `\n${imageXml}` : ''}
  </url>`;
  })
  .join('\n')}
</urlset>`;
}

export function buildRobotsTxt(origin = SITE_DOMAIN): string {
  const normalizedOrigin = origin.replace(/\/+$/, '');
  const explicitAllows = STATIC_SITEMAP_ENTRIES.filter(
    (entry) => parseFloat(entry.priority) >= 0.95 && entry.path !== '/'
  ).map((entry) => `Allow: ${entry.path}`);

  return `User-agent: *
Allow: /
${explicitAllows.join('\n')}
Disallow: /admin
Disallow: /profile
Disallow: /wallet
Disallow: /trip
Disallow: /login
Disallow: /api/

Sitemap: ${normalizedOrigin}/sitemap.xml
`;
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
