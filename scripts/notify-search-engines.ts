import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { collection, getDocs, getFirestore, terminate, query as fsQuery, limit as fsLimit } from 'firebase/firestore';
import {
  SITE_DOMAIN,
  SITEMAP_URL,
  STATIC_SITEMAP_ENTRIES,
  SitemapEntry,
  buildSitemapXml,
  computeSitemapFingerprint,
  extractSitemapLocs,
  toIsoDateOnly,
} from '../src/lib/seoSitemapRoutes.ts';

dotenv.config();

interface SitemapState {
  fingerprint: string;
  urls: string[];
  updatedAt: string;
  lastNotifiedAt?: string;
}

interface GoogleServiceAccount {
  client_email: string;
  private_key: string;
}

const STATE_FILE_PATH = path.join(process.cwd(), '.seo-sitemap-state.json');
const DIST_SITEMAP_PATH = path.join(process.cwd(), 'dist', 'sitemap.xml');

function parseCliArgs(argv: string[]) {
  const flags = new Set(argv);
  const urlsArg = argv.find((arg) => arg.startsWith('--urls='));
  const explicitUrls = urlsArg
    ? urlsArg
        .slice('--urls='.length)
        .split(',')
        .map((raw) => raw.trim())
        .filter(Boolean)
        .map((u) => (u.startsWith('http') ? u : `${SITE_DOMAIN}${u.startsWith('/') ? u : `/${u}`}`))
    : [];

  return {
    force: flags.has('--force') || process.env.SEO_PING_FORCE === 'true',
    dryRun: flags.has('--dry-run'),
    strict: flags.has('--strict'),
    explicitUrls,
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function collectDynamicSitemapEntries(): Promise<SitemapEntry[]> {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) return [];

  const dynamicEntries: SitemapEntry[] = [];
  let app: ReturnType<typeof initializeApp> | null = null;
  let db: ReturnType<typeof getFirestore> | null = null;
  try {
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    db = firebaseConfig.firestoreDatabaseId
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
    const activeDb = db;

    const today = new Date().toISOString().split('T')[0];
    const fetchDynamicPromise = (async () => {
      const packageSnap = await getDocs(fsQuery(collection(activeDb, 'packages'), fsLimit(250)));
      packageSnap.forEach((docSnap) => {
        const d = docSnap.data() as any;
        dynamicEntries.push({
          path: `/package/${docSnap.id}`,
          changefreq: 'weekly',
          priority: '0.8',
          section: 'Dynamic Packages',
          lastmod: toIsoDateOnly(d?.updatedAt || d?.createdAt, today),
        });
      });

      const blogSnap = await getDocs(fsQuery(collection(activeDb, 'blogs'), fsLimit(250)));
      blogSnap.forEach((docSnap) => {
        const d = docSnap.data() as any;
        dynamicEntries.push({
          path: `/blog/${docSnap.id}`,
          changefreq: 'weekly',
          priority: '0.6',
          section: 'Dynamic Articles',
          lastmod: toIsoDateOnly(d?.updatedAt || d?.date || d?.createdAt, today),
        });
      });
    })();

    const timeoutPromise = new Promise<void>((_, reject) =>
      setTimeout(() => reject(new Error('Firestore sitemap query timed out')), 5000)
    );

    await Promise.race([fetchDynamicPromise, timeoutPromise]);
  } catch (err) {
    console.warn(
      `[seo-notify] Dynamic Firestore lookup skipped (${err instanceof Error ? err.message : String(err)}); using static routes.`
    );
  } finally {
    if (db) {
      await terminate(db).catch(() => undefined);
    }
    if (app) {
      await deleteApp(app).catch(() => undefined);
    }
  }
  return dynamicEntries;
}

function loadPreviousState(): SitemapState | null {
  if (!fs.existsSync(STATE_FILE_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE_PATH, 'utf-8')) as SitemapState;
  } catch {
    return null;
  }
}

async function fetchLiveSitemapUrls(): Promise<string[] | null> {
  try {
    const res = await fetchWithTimeout(SITEMAP_URL, { headers: { Accept: 'application/xml' } }, 5000);
    if (!res.ok) return null;
    const xml = await res.text();
    const urls = extractSitemapLocs(xml);
    return urls.length > 0 ? urls : null;
  } catch {
    return null;
  }
}

function loadGoogleServiceAccount(): GoogleServiceAccount | null {
  const rawJson = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = rawJson.startsWith('{')
        ? JSON.parse(rawJson)
        : JSON.parse(fs.readFileSync(path.resolve(rawJson), 'utf-8'));
      if (parsed?.client_email && parsed?.private_key) {
        return {
          client_email: String(parsed.client_email),
          private_key: String(parsed.private_key).replace(/\\n/g, '\n'),
        };
      }
    } catch (err) {
      console.error(
        `[seo-notify] Invalid GSC_SERVICE_ACCOUNT_JSON: ${err instanceof Error ? err.message : String(err)}`
      );
      return null;
    }
  }

  const credentialsFile = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (credentialsFile && fs.existsSync(credentialsFile)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(credentialsFile, 'utf-8'));
      if (parsed?.client_email && parsed?.private_key) {
        return {
          client_email: String(parsed.client_email),
          private_key: String(parsed.private_key).replace(/\\n/g, '\n'),
        };
      }
    } catch (err) {
      console.error(
        `[seo-notify] Invalid GOOGLE_APPLICATION_CREDENTIALS file: ${err instanceof Error ? err.message : String(err)}`
      );
      return null;
    }
  }

  const clientEmail = process.env.GSC_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GSC_PRIVATE_KEY?.trim();
  if (clientEmail && privateKey) {
    return {
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleAccessToken(
  account: GoogleServiceAccount,
  scope: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: account.client_email,
      scope,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const unsignedJwt = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedJwt);
  const signature = base64UrlEncode(signer.sign(account.private_key));
  const assertion = `${unsignedJwt}.${signature}`;

  const tokenRes = await fetchWithTimeout('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });

  if (!tokenRes.ok) {
    const body = await tokenRes.text();
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status}): ${body}`);
  }

  const data = (await tokenRes.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error('Google OAuth response missing access_token');
  }
  return data.access_token;
}

function normalizeGscSiteUrl(rawSiteUrl: string): string {
  const trimmed = rawSiteUrl.trim();
  if (!trimmed) return `${SITE_DOMAIN}/`;
  if (trimmed.startsWith('sc-domain:')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (!parsed.pathname || parsed.pathname === '/') {
      return `${parsed.origin}/`;
    }
    return parsed.pathname.endsWith('/') ? parsed.toString() : `${parsed.toString()}/`;
  } catch {
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
  }
}

function formatGoogleApiError(status: number, rawBody: string): string {
  try {
    const parsed = JSON.parse(rawBody) as {
      error?: {
        message?: string;
        status?: string;
        errors?: Array<{ reason?: string; message?: string; domain?: string }>;
      };
    };
    const topMessage = parsed?.error?.message || parsed?.error?.errors?.[0]?.message;
    const reason = parsed?.error?.errors?.[0]?.reason || parsed?.error?.status;
    if (topMessage) {
      return `HTTP ${status}${reason ? ` (${reason})` : ''}: ${topMessage}`;
    }
  } catch {
    // Non-JSON response body
  }
  return `HTTP ${status}: ${rawBody.replace(/\s+/g, ' ').trim().slice(0, 300)}`;
}

function resolveSitemapUrlForProperty(siteUrl: string, defaultSitemapUrl: string): string {
  if (siteUrl.startsWith('http://') || siteUrl.startsWith('https://')) {
    try {
      const siteOrigin = new URL(siteUrl).origin;
      const sitemapPath = new URL(defaultSitemapUrl).pathname || '/sitemap.xml';
      return `${siteOrigin}${sitemapPath}`;
    } catch {
      return defaultSitemapUrl;
    }
  }
  return defaultSitemapUrl;
}

async function listVerifiedGscSites(
  accessToken: string
): Promise<{
  ok: boolean;
  sites: Array<{ siteUrl: string; permissionLevel?: string }>;
  errorDetail?: string;
}> {
  try {
    const res = await fetchWithTimeout('https://searchconsole.googleapis.com/webmasters/v3/sites', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) {
      return {
        ok: false,
        sites: [],
        errorDetail: formatGoogleApiError(res.status, await res.text()),
      };
    }
    const data = (await res.json()) as {
      siteEntry?: Array<{ siteUrl?: string; permissionLevel?: string }>;
    };
    const sites = (data.siteEntry || []).filter(
      (entry): entry is { siteUrl: string; permissionLevel?: string } =>
        Boolean(entry.siteUrl) && entry.permissionLevel !== 'siteUnverifiedUser'
    );
    return { ok: true, sites };
  } catch (err) {
    return {
      ok: false,
      sites: [],
      errorDetail: err instanceof Error ? err.message : String(err),
    };
  }
}

async function submitSitemapToGoogleSearchConsole(
  account: GoogleServiceAccount,
  siteUrl: string,
  sitemapUrl: string
): Promise<{ ok: boolean; detail: string }> {
  const accessToken = await getGoogleAccessToken(
    account,
    'https://www.googleapis.com/auth/webmasters'
  );

  const normalizedRequested = normalizeGscSiteUrl(siteUrl);
  const targetHost = new URL(SITE_DOMAIN).hostname.replace(/^www\./i, '').toLowerCase();
  const sitesLookup = await listVerifiedGscSites(accessToken);

  if (!sitesLookup.ok && sitesLookup.errorDetail) {
    return {
      ok: false,
      detail: `Unable to list Google Search Console properties (${sitesLookup.errorDetail}). Verify Search Console API is enabled in Google Cloud.`,
    };
  }

  const verifiedSites = sitesLookup.sites;
  const matchingVerified = verifiedSites.filter((entry) => {
    const lower = entry.siteUrl.toLowerCase();
    return lower === `sc-domain:${targetHost}` || lower.includes(targetHost);
  });

  if (sitesLookup.ok && matchingVerified.length === 0) {
    const foundSuffix =
      verifiedSites.length > 0
        ? ` (found: ${verifiedSites.map((s) => s.siteUrl).join(', ')})`
        : '';
    return {
      ok: false,
      detail: `Service account ${account.client_email} has no verified Search Console property for ${targetHost}${foundSuffix}. Add it as Full User / Owner in Google Search Console.`,
    };
  }

  const candidateSiteUrls: string[] = [];
  const exactMatch = matchingVerified.find(
    (s) => s.siteUrl.toLowerCase() === normalizedRequested.toLowerCase()
  );
  if (exactMatch) {
    candidateSiteUrls.push(exactMatch.siteUrl);
  }
  for (const preferred of [
    `${SITE_DOMAIN}/`,
    `sc-domain:${targetHost}`,
    `https://www.${targetHost}/`,
  ]) {
    const found = matchingVerified.find((s) => s.siteUrl.toLowerCase() === preferred.toLowerCase());
    if (found && !candidateSiteUrls.includes(found.siteUrl)) {
      candidateSiteUrls.push(found.siteUrl);
    }
  }
  for (const extra of matchingVerified) {
    if (!candidateSiteUrls.includes(extra.siteUrl)) {
      candidateSiteUrls.push(extra.siteUrl);
    }
  }
  if (candidateSiteUrls.length === 0) {
    candidateSiteUrls.push(normalizedRequested, `sc-domain:${targetHost}`);
  }

  let lastErrorDetail = '';
  for (const candidateSiteUrl of candidateSiteUrls) {
    const effectiveSitemapUrl = resolveSitemapUrlForProperty(candidateSiteUrl, sitemapUrl);
    const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
      candidateSiteUrl
    )}/sitemaps/${encodeURIComponent(effectiveSitemapUrl)}`;

    const res = await fetchWithTimeout(endpoint, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Length': '0',
      },
    });

    if (res.ok || res.status === 204) {
      return {
        ok: true,
        detail: `Submitted ${effectiveSitemapUrl} for property ${candidateSiteUrl}`,
      };
    }

    const errorText = await res.text();
    lastErrorDetail = `Property ${candidateSiteUrl} (${effectiveSitemapUrl}) -> ${formatGoogleApiError(
      res.status,
      errorText
    )}`;
  }

  return {
    ok: false,
    detail: `GSC Sitemaps API failed. ${lastErrorDetail}`,
  };
}

async function publishUrlsToGoogleIndexingApi(
  account: GoogleServiceAccount,
  urls: string[]
): Promise<{ okCount: number; failCount: number; sampleError?: string }> {
  if (urls.length === 0) return { okCount: 0, failCount: 0 };
  const accessToken = await getGoogleAccessToken(
    account,
    'https://www.googleapis.com/auth/indexing'
  );

  let okCount = 0;
  let failCount = 0;
  let sampleError: string | undefined;

  for (const url of urls.slice(0, 50)) {
    const res = await fetchWithTimeout(
      'https://indexing.googleapis.com/v3/urlNotifications:publish',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, type: 'URL_UPDATED' }),
      }
    );
    if (res.ok) {
      okCount += 1;
    } else {
      failCount += 1;
      if (!sampleError) sampleError = formatGoogleApiError(res.status, await res.text());
    }
  }
  return { okCount, failCount, sampleError };
}

async function submitToBingWebmasterTools(
  apiKey: string,
  siteUrl: string,
  sitemapUrl: string,
  changedUrls: string[]
): Promise<{ ok: boolean; detail: string }> {
  const feedEndpoint = `https://ssl.bing.com/webmaster/api.svc/json/SubmitFeed?apikey=${encodeURIComponent(
    apiKey
  )}`;
  const feedRes = await fetchWithTimeout(feedEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ siteUrl, feedUrl: sitemapUrl }),
  });

  if (!feedRes.ok) {
    const text = await feedRes.text();
    return { ok: false, detail: `Bing SubmitFeed failed (${feedRes.status}): ${text}` };
  }

  let batchSummary = '';
  if (changedUrls.length > 0) {
    const batchEndpoint = `https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlBatch?apikey=${encodeURIComponent(
      apiKey
    )}`;
    const batchRes = await fetchWithTimeout(batchEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        siteUrl,
        urlList: changedUrls.slice(0, 100),
      }),
    });
    batchSummary = batchRes.ok
      ? ` + submitted ${Math.min(changedUrls.length, 100)} URL(s) via SubmitUrlBatch`
      : ` (SubmitUrlBatch returned ${batchRes.status})`;
  }

  return { ok: true, detail: `Submitted feed ${sitemapUrl}${batchSummary}` };
}

async function submitToIndexNow(
  indexNowKey: string,
  urls: string[]
): Promise<{ ok: boolean; detail: string }> {
  const host = new URL(SITE_DOMAIN).hostname;
  const payload = {
    host,
    key: indexNowKey,
    keyLocation: `${SITE_DOMAIN}/${indexNowKey}.txt`,
    urlList: urls.slice(0, 500),
  };

  const res = await fetchWithTimeout('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (res.ok || res.status === 200 || res.status === 202) {
    return {
      ok: true,
      detail: `Submitted ${Math.min(urls.length, 500)} URL(s) to IndexNow (Bing/Yandex)`,
    };
  }
  const text = await res.text();
  return { ok: false, detail: `IndexNow returned ${res.status}: ${text}` };
}

async function main() {
  const { force, dryRun, strict, explicitUrls } = parseCliArgs(process.argv.slice(2));
  const today = new Date().toISOString().split('T')[0];

  const dynamicEntries = await collectDynamicSitemapEntries();
  const seenPaths = new Set<string>();
  const allEntries: SitemapEntry[] = [];

  for (const entry of [...STATIC_SITEMAP_ENTRIES, ...dynamicEntries]) {
    if (!seenPaths.has(entry.path)) {
      seenPaths.add(entry.path);
      allEntries.push(entry);
    }
  }

  const sitemapXml = buildSitemapXml(allEntries, today, SITE_DOMAIN);
  const currentUrls = extractSitemapLocs(sitemapXml);
  const currentFingerprint = computeSitemapFingerprint(currentUrls);

  const distDir = path.dirname(DIST_SITEMAP_PATH);
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(DIST_SITEMAP_PATH, sitemapXml, 'utf-8');
    console.log(`[seo-notify] Wrote production sitemap artifact: dist/sitemap.xml (${currentUrls.length} URLs)`);
  }

  const prevState = loadPreviousState();
  let previousUrls = prevState?.urls ?? null;
  let previousFingerprint = prevState?.fingerprint ?? null;

  if (!previousFingerprint) {
    const liveUrls = await fetchLiveSitemapUrls();
    if (liveUrls) {
      previousUrls = liveUrls;
      previousFingerprint = computeSitemapFingerprint(liveUrls);
    }
  }

  const addedUrls = previousUrls
    ? currentUrls.filter((u) => !previousUrls!.includes(u))
    : currentUrls;
  const sitemapChanged = !previousFingerprint || previousFingerprint !== currentFingerprint;

  if (!sitemapChanged && !force && explicitUrls.length === 0) {
    if (!prevState) {
      fs.writeFileSync(
        STATE_FILE_PATH,
        JSON.stringify(
          {
            fingerprint: currentFingerprint,
            urls: currentUrls,
            updatedAt: new Date().toISOString(),
          } satisfies SitemapState,
          null,
          2
        ),
        'utf-8'
      );
    }
    console.log(
      `[seo-notify] No sitemap URL changes detected (${currentUrls.length} URLs, fingerprint ${currentFingerprint.slice(
        0,
        12
      )}). Skipping search engine ping.`
    );
    return 0;
  }

  const prioritySeoUrls = [
    `${SITE_DOMAIN}/umrah-golden-visa`,
    `${SITE_DOMAIN}/nusuk-umrah-2026`,
    `${SITE_DOMAIN}/umrah-without-ticket`,
    `${SITE_DOMAIN}/packages/umrah`,
    `${SITE_DOMAIN}/packages/visa`,
  ];

  const urlsToNotify =
    explicitUrls.length > 0
      ? explicitUrls
      : addedUrls.length > 0
      ? Array.from(new Set([...addedUrls, ...prioritySeoUrls]))
      : prioritySeoUrls;

  console.log(
    `[seo-notify] Sitemap change detected (${
      addedUrls.length > 0 ? `${addedUrls.length} new URL(s)` : force ? 'forced run' : 'updated URL set'
    }). Target URLs: ${urlsToNotify.join(', ')}`
  );

  if (dryRun) {
    console.log('[seo-notify] Dry-run mode enabled; skipping external HTTP requests.');
    return 0;
  }

  let hasHardFailure = false;
  const gscAccount = loadGoogleServiceAccount();
  const gscSiteUrl = process.env.GSC_SITE_URL?.trim() || `${SITE_DOMAIN}/`;
  const bingApiKey = process.env.BING_WEBMASTER_API_KEY?.trim();
  const indexNowKey = process.env.INDEXNOW_KEY?.trim();

  // 1. Google Search Console Sitemaps API (Official Replacement for deprecated /ping)
  if (gscAccount) {
    try {
      const gscResult = await submitSitemapToGoogleSearchConsole(
        gscAccount,
        gscSiteUrl,
        SITEMAP_URL
      );
      if (gscResult.ok) {
        console.log(`[seo-notify] [Google Search Console] OK: ${gscResult.detail}`);
      } else {
        hasHardFailure = true;
        console.error(`[seo-notify] [Google Search Console] ERROR: ${gscResult.detail}`);
      }

      if (process.env.GSC_INDEXING_API_ENABLED === 'true') {
        const idxResult = await publishUrlsToGoogleIndexingApi(gscAccount, urlsToNotify);
        console.log(
          `[seo-notify] [Google Indexing API] Published ${idxResult.okCount} URL(s), failed ${idxResult.failCount}${
            idxResult.sampleError ? ` (${idxResult.sampleError})` : ''
          }`
        );
      }
    } catch (err) {
      hasHardFailure = true;
      console.error(
        `[seo-notify] [Google Search Console] ERROR: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  } else {
    console.log(
      '[seo-notify] [Google Search Console] Skipped: set GSC_SERVICE_ACCOUNT_JSON (or GOOGLE_APPLICATION_CREDENTIALS) to auto-submit sitemap.xml via Webmasters v3 API.'
    );
  }

  // 2. Bing Webmaster Tools API
  if (bingApiKey) {
    try {
      const bingResult = await submitToBingWebmasterTools(
        bingApiKey,
        SITE_DOMAIN,
        SITEMAP_URL,
        urlsToNotify
      );
      if (bingResult.ok) {
        console.log(`[seo-notify] [Bing Webmaster Tools] OK: ${bingResult.detail}`);
      } else {
        hasHardFailure = true;
        console.error(`[seo-notify] [Bing Webmaster Tools] ERROR: ${bingResult.detail}`);
      }
    } catch (err) {
      hasHardFailure = true;
      console.error(
        `[seo-notify] [Bing Webmaster Tools] ERROR: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  } else {
    console.log(
      '[seo-notify] [Bing Webmaster Tools] Skipped: set BING_WEBMASTER_API_KEY to submit feed and URL batches automatically.'
    );
  }

  // 3. IndexNow (Bing, Yandex, Naver, Seznam)
  if (indexNowKey) {
    try {
      const indexNowResult = await submitToIndexNow(indexNowKey, urlsToNotify);
      if (indexNowResult.ok) {
        console.log(`[seo-notify] [IndexNow] OK: ${indexNowResult.detail}`);
      } else {
        hasHardFailure = true;
        console.error(`[seo-notify] [IndexNow] ERROR: ${indexNowResult.detail}`);
      }
    } catch (err) {
      hasHardFailure = true;
      console.error(
        `[seo-notify] [IndexNow] ERROR: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  } else {
    console.log(
      '[seo-notify] [IndexNow] Skipped: set INDEXNOW_KEY to push instant URL updates to Bing & Yandex.'
    );
  }

  const nextState: SitemapState = {
    fingerprint: currentFingerprint,
    urls: currentUrls,
    updatedAt: new Date().toISOString(),
    lastNotifiedAt: new Date().toISOString(),
  };
  fs.writeFileSync(STATE_FILE_PATH, JSON.stringify(nextState, null, 2), 'utf-8');

  return strict && hasHardFailure ? 1 : 0;
}

main()
  .then((exitCode) => {
    process.exit(exitCode);
  })
  .catch((err) => {
    console.error('[seo-notify] Fatal error:', err);
    process.exit(process.argv.includes('--strict') ? 1 : 0);
  });
