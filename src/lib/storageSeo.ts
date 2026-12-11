export const AGILITY_STORAGE_BUCKET = 'gs://studio-5367437135-24ac6.firebasestorage.app';
export const AGILITY_STORAGE_ROOT = 'agility';
export const AGILITY_PRIMARY_ADMIN_EMAIL = 'almalikaewan@gmail.com';

export type StorageCategory = 'images' | 'website-uploads' | 'documents';

export type SeoPillar =
  | 'umrah-packages'
  | 'dubai-via-umrah-visa'
  | 'hotels-haram'
  | 'study-abroad'
  | 'expo-corporate'
  | 'general';

export type SeoCity =
  | 'lahore'
  | 'islamabad'
  | 'karachi'
  | 'peshawar'
  | 'kpk'
  | 'azad-kashmir'
  | 'sindh'
  | 'sargodha'
  | 'pakistan';

export type WebsiteUploadSection =
  | 'sliders'
  | 'packages'
  | 'blogs-news'
  | 'universities'
  | 'general';

export const SEO_PILLAR_OPTIONS: { value: SeoPillar; label: string; keyword: string }[] = [
  { value: 'umrah-packages', label: 'Umrah Packages (Core Pillar)', keyword: 'Umrah packages' },
  {
    value: 'dubai-via-umrah-visa',
    label: 'Dubai via Umrah Visa (Core Pillar)',
    keyword: 'Dubai via Umrah visa',
  },
  { value: 'hotels-haram', label: 'Makkah & Madinah Hotels', keyword: '5-star Haram hotels Umrah' },
  { value: 'study-abroad', label: 'Study Abroad & Finland', keyword: 'Study in Finland visa' },
  { value: 'expo-corporate', label: 'Expo & Corporate Travel', keyword: 'Corporate expo travel' },
  { value: 'general', label: 'General Travel & Visas', keyword: 'Pakistan travel & visa services' },
];

export const SEO_CITY_OPTIONS: { value: SeoCity; label: string; displayName: string }[] = [
  { value: 'lahore', label: 'Lahore (LHE · Johar Town HQ)', displayName: 'Lahore' },
  { value: 'islamabad', label: 'Islamabad & Rawalpindi (ISB)', displayName: 'Islamabad' },
  { value: 'karachi', label: 'Karachi (KHI)', displayName: 'Karachi' },
  { value: 'peshawar', label: 'Peshawar (PEW · Mardan)', displayName: 'Peshawar' },
  { value: 'kpk', label: 'KPK & Swabi (PEW / ISB)', displayName: 'KPK & Swabi' },
  { value: 'azad-kashmir', label: 'Azad Kashmir (Mirpur · ISB)', displayName: 'Azad Kashmir' },
  { value: 'sindh', label: 'Sindh (Hyderabad · Sukkur · KHI)', displayName: 'Sindh' },
  { value: 'sargodha', label: 'Sargodha (via LHE / ISB)', displayName: 'Sargodha' },
  { value: 'pakistan', label: 'All Pakistan & AJK (LHE · ISB · KHI · PEW)', displayName: 'Pakistan' },
];

export const WEBSITE_SECTION_OPTIONS: { value: WebsiteUploadSection; label: string }[] = [
  { value: 'packages', label: 'Package Galleries' },
  { value: 'sliders', label: 'Homepage Hero Sliders' },
  { value: 'blogs-news', label: 'Blogs & Visa News' },
  { value: 'universities', label: 'Universities & Study Covers' },
  { value: 'general', label: 'General Website Assets' },
];

export function slugifySeo(input: string, maxLength = 64): string {
  const cleaned = (input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

  return cleaned.slice(0, maxLength).replace(/-+$/g, '') || 'asset';
}

export function extractFileExtension(fileName: string, mimeType?: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx !== -1 && dotIdx < fileName.length - 1) {
    const ext = fileName
      .slice(dotIdx + 1)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    if (ext && ext.length <= 5) {
      return ext === 'jpeg' ? 'jpg' : ext;
    }
  }

  const mimeMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/svg+xml': 'svg',
    'application/pdf': 'pdf',
  };
  return (mimeType && mimeMap[mimeType.toLowerCase()]) || 'jpg';
}

function stripExtension(fileName: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  return dotIdx > 0 ? fileName.slice(0, dotIdx) : fileName;
}

function isGenericCameraName(baseName: string): boolean {
  const lower = baseName.trim().toLowerCase();
  return (
    !lower ||
    /^(img|dsc|pxl|vid|screenshot|whatsapp|photo|image|scan|file|doc)[-_ ]?\d*/i.test(lower) ||
    /^\d{6,}$/.test(lower)
  );
}

export function buildClientFolderSegment(
  clientName?: string | null,
  uid?: string | null,
  email?: string | null
): string {
  const fallbackName = email ? email.split('@')[0] : 'traveler';
  const nameSlug = slugifySeo(clientName?.trim() || fallbackName, 36);
  const safeUid = (uid || 'guest').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28) || 'guest';
  return `${nameSlug}-${safeUid}`;
}

export interface StoragePathResult {
  storagePath: string;
  folder: string;
  seoFileName: string;
  altText: string;
  seoTitle: string;
  clientFolder?: string;
}

export interface DocumentUploadSeoInput {
  fileName: string;
  mimeType?: string;
  docType?: string;
  clientName?: string | null;
  uid?: string | null;
  email?: string | null;
  clientLocation?: string | null;
  packageType?: string | null;
  packageTitle?: string | null;
  timestamp?: number;
}

export interface PreparedDocumentUpload extends StoragePathResult {
  sanitizedFileName: string;
  resolvedCity: SeoCity;
  resolvedLocationLabel: string;
  resolvedPillar: SeoPillar;
  resolvedPackageLabel: string;
  firebaseMetadata: {
    contentType: string;
    customMetadata: Record<string, string>;
  };
}

function formatReadableDocLabel(docType?: string): string {
  if (!docType) return 'Travel Document';
  const cleaned = docType
    .replace(/Url$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((word) =>
      ['cnic', 'id', 'bg', 'uae', 'ksa', 'brn'].includes(word.toLowerCase())
        ? word.toUpperCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(' ');
}

export function resolveClientLocation(clientLocation?: string | null): {
  city: SeoCity;
  slug: string;
  label: string;
} {
  const raw = (clientLocation || '').trim();
  if (!raw) {
    return {
      city: 'pakistan',
      slug: 'pakistan',
      label: 'Lahore, Islamabad, Karachi, Peshawar, Swabi KPK, Sindh & Azad Kashmir',
    };
  }

  const lower = raw.toLowerCase();
  if (lower.includes('peshawar')) {
    return { city: 'peshawar', slug: 'peshawar', label: 'Peshawar, KPK, Pakistan' };
  }
  if (
    lower.includes('swabi') ||
    lower.includes('sawabi') ||
    lower.includes('kpk') ||
    lower.includes('khyber') ||
    lower.includes('mardan') ||
    lower.includes('swat') ||
    lower.includes('abbottabad') ||
    lower.includes('mansehra')
  ) {
    return { city: 'kpk', slug: 'kpk-swabi', label: 'Swabi & Khyber Pakhtunkhwa (KPK), Pakistan' };
  }
  if (
    lower.includes('azad kashmir') ||
    lower.includes('kashmir') ||
    lower.includes('ajk') ||
    lower.includes('mirpur') ||
    lower.includes('muzaffarabad') ||
    lower.includes('kotli')
  ) {
    return { city: 'azad-kashmir', slug: 'azad-kashmir', label: 'Azad Kashmir (AJK), Pakistan' };
  }
  if (
    lower.includes('sindh') ||
    lower.includes('hyderabad') ||
    lower.includes('sukkur') ||
    lower.includes('larkana')
  ) {
    return { city: 'sindh', slug: 'sindh', label: 'Sindh, Pakistan' };
  }
  if (lower.includes('islamabad') || lower.includes('rawalpindi')) {
    return { city: 'islamabad', slug: 'islamabad', label: 'Islamabad & Rawalpindi, Pakistan' };
  }
  if (lower.includes('karachi')) {
    return { city: 'karachi', slug: 'karachi', label: 'Karachi, Pakistan' };
  }
  if (lower.includes('sargodha')) {
    return { city: 'sargodha', slug: 'sargodha', label: 'Sargodha, Pakistan' };
  }
  if (lower.includes('lahore')) {
    return { city: 'lahore', slug: 'lahore', label: 'Lahore, Pakistan' };
  }

  // Extract a clean city/location label from freeform address text
  const firstSegment = raw.split(',')[0]?.trim() || raw;
  const cleanLabel = firstSegment.replace(/[^\p{L}\p{N}\s-]/gu, '').trim().slice(0, 36);
  const slug = slugifySeo(cleanLabel || 'pakistan', 24);
  return {
    city: 'pakistan',
    slug,
    label: cleanLabel ? `${cleanLabel}, Pakistan` : 'Pakistan',
  };
}

export function resolvePackageSeoContext(
  packageType?: string | null,
  packageTitle?: string | null
): {
  pillar: SeoPillar;
  slug: string;
  label: string;
} {
  const combined = `${packageType || ''} ${packageTitle || ''}`.trim();
  const lower = combined.toLowerCase();

  if (lower.includes('dubai') || lower.includes('uae')) {
    return {
      pillar: 'dubai-via-umrah-visa',
      slug: 'dubai-via-umrah-visa',
      label: 'Dubai via Umrah Visa & UAE Visit Visa',
    };
  }
  if (lower.includes('haj')) {
    return {
      pillar: 'umrah-packages',
      slug: 'haj-2026-package',
      label: 'Haj 2026 Pilgrimage Package',
    };
  }
  if (lower.includes('umrah') || lower.includes('makkah') || lower.includes('madinah') || lower.includes('saudi')) {
    return {
      pillar: 'umrah-packages',
      slug: 'umrah-packages',
      label: '2026 Umrah Packages & Saudi Visa',
    };
  }
  if (lower.includes('visa')) {
    return {
      pillar: 'dubai-via-umrah-visa',
      slug: 'dubai-saudi-visa',
      label: 'Saudi Umrah & Dubai Visit Visa',
    };
  }
  if (lower.includes('study') || lower.includes('finland') || lower.includes('student')) {
    return {
      pillar: 'study-abroad',
      slug: 'study-abroad-visa',
      label: 'Study in Finland & Abroad Visa',
    };
  }
  if (lower.includes('expo') || lower.includes('corporate')) {
    return {
      pillar: 'expo-corporate',
      slug: 'corporate-expo-travel',
      label: 'Corporate & Global Expo Travel',
    };
  }
  if (lower.includes('domestic') || lower.includes('hunza') || lower.includes('skardu')) {
    return {
      pillar: 'general',
      slug: 'northern-pakistan-tour',
      label: 'Northern Pakistan Guided Tour',
    };
  }
  return {
    pillar: 'umrah-packages',
    slug: 'umrah-packages',
    label: 'Umrah Packages & Dubai via Umrah Visa',
  };
}

/**
 * Automatically sanitizes an uploaded document filename into a safe, lowercase,
 * hyphenated SEO-friendly filename enriched with document type, package type, and client location.
 */
export function sanitizeDocumentFileName(params: {
  fileName: string;
  mimeType?: string;
  docType?: string;
  clientName?: string | null;
  clientLocation?: string | null;
  packageType?: string | null;
  packageTitle?: string | null;
  timestamp?: number;
}): string {
  // Strip any path segments to prevent directory traversal
  const leafName = (params.fileName || 'document').replace(/\\/g, '/').split('/').pop() || 'document';
  const ext = extractFileExtension(leafName, params.mimeType);
  const rawBase = stripExtension(leafName);

  const pkgCtx = resolvePackageSeoContext(params.packageType, params.packageTitle);
  const locCtx = resolveClientLocation(params.clientLocation);
  const docSlug = params.docType
    ? slugifySeo(
        params.docType.replace(/Url$/i, '').replace(/([a-z])([A-Z])/g, '$1-$2'),
        24
      )
    : '';
  const clientSlug = params.clientName?.trim() ? slugifySeo(params.clientName, 20) : '';
  const meaningfulFileSlug = !isGenericCameraName(rawBase) ? slugifySeo(rawBase, 24) : '';

  const parts = [
    pkgCtx.slug,
    locCtx.slug,
    docSlug || meaningfulFileSlug || 'document',
    clientSlug,
  ].filter(Boolean);

  // Deduplicate adjacent identical segments
  const deduped = parts.filter((part, idx) => idx === 0 || part !== parts[idx - 1]);
  const stamp = params.timestamp ?? Date.now();
  const baseSlug = slugifySeo(deduped.join('-'), 72);
  return `${baseSlug}-${stamp}.${ext}`;
}

/**
 * Generates an SEO-friendly alt-text description for an uploaded document based on
 * client location, package type, and document type.
 */
export function generateDocumentSeoAltText(params: {
  docType?: string;
  clientName?: string | null;
  clientLocation?: string | null;
  packageType?: string | null;
  packageTitle?: string | null;
}): string {
  const docLabel = formatReadableDocLabel(params.docType);
  const pkgCtx = resolvePackageSeoContext(params.packageType, params.packageTitle);
  const locCtx = resolveClientLocation(params.clientLocation);
  const titleDetail =
    params.packageTitle &&
    !pkgCtx.label.toLowerCase().includes(params.packageTitle.trim().toLowerCase())
      ? ` (${params.packageTitle.trim().slice(0, 60)})`
      : '';

  const alt = `${docLabel} for ${pkgCtx.label}${titleDetail} from ${locCtx.label} — Agility Travels`;
  return alt.slice(0, 390);
}

/**
 * Complete preparation helper for the document upload system:
 * sanitizes the filename, resolves client folder & Storage path under /agility/clients/,
 * generates location + package-type SEO alt text, and constructs Firebase Storage metadata.
 */
export function prepareDocumentUploadForStorage(
  params: DocumentUploadSeoInput
): PreparedDocumentUpload {
  const clientFolder = buildClientFolderSegment(params.clientName, params.uid, params.email);
  const folder = `${AGILITY_STORAGE_ROOT}/clients/${clientFolder}/documents`;
  const locCtx = resolveClientLocation(params.clientLocation);
  const pkgCtx = resolvePackageSeoContext(params.packageType, params.packageTitle);

  const sanitizedFileName = sanitizeDocumentFileName({
    fileName: params.fileName,
    mimeType: params.mimeType,
    docType: params.docType,
    clientName: params.clientName,
    clientLocation: params.clientLocation,
    packageType: params.packageType,
    packageTitle: params.packageTitle,
    timestamp: params.timestamp,
  });

  const storagePath = `${folder}/${sanitizedFileName}`;
  const altText = generateDocumentSeoAltText({
    docType: params.docType,
    clientName: params.clientName,
    clientLocation: params.clientLocation,
    packageType: params.packageType,
    packageTitle: params.packageTitle,
  });

  const readableDoc = formatReadableDocLabel(params.docType);
  const displayClient = params.clientName?.trim() || 'Traveler';

  return {
    storagePath,
    folder,
    seoFileName: sanitizedFileName,
    sanitizedFileName,
    clientFolder,
    seoTitle: `${readableDoc} — ${displayClient} (${locCtx.city.toUpperCase()})`,
    altText,
    resolvedCity: locCtx.city,
    resolvedLocationLabel: locCtx.label,
    resolvedPillar: pkgCtx.pillar,
    resolvedPackageLabel: pkgCtx.label,
    firebaseMetadata: {
      contentType: params.mimeType || 'application/octet-stream',
      customMetadata: {
        altText,
        seoFileName: sanitizedFileName,
        clientFolder,
        clientLocation: locCtx.label,
        cityTag: locCtx.city,
        packageType: pkgCtx.slug,
        pillarTag: pkgCtx.pillar,
        docType: params.docType || 'document',
      },
    },
  };
}

export function buildClientDocumentPath(params: {
  clientName?: string | null;
  uid?: string | null;
  email?: string | null;
  docType: string;
  fileName: string;
  mimeType?: string;
  clientLocation?: string | null;
  packageType?: string | null;
  packageTitle?: string | null;
}): StoragePathResult {
  const prepared = prepareDocumentUploadForStorage(params);
  return {
    storagePath: prepared.storagePath,
    folder: prepared.folder,
    seoFileName: prepared.seoFileName,
    clientFolder: prepared.clientFolder,
    seoTitle: prepared.seoTitle,
    altText: prepared.altText,
  };
}

export function buildSeoImagePath(params: {
  pillar: SeoPillar;
  city: SeoCity;
  subject?: string;
  fileName: string;
  mimeType?: string;
}): StoragePathResult {
  const folder = `${AGILITY_STORAGE_ROOT}/images/${params.pillar}/${params.city}`;
  const ext = extractFileExtension(params.fileName, params.mimeType);
  const baseRaw = stripExtension(params.fileName);
  const cleanSubject = params.subject?.trim()
    ? slugifySeo(params.subject, 44)
    : isGenericCameraName(baseRaw)
    ? params.pillar === 'dubai-via-umrah-visa'
      ? 'stopover-package-2026'
      : 'all-inclusive-2026'
    : slugifySeo(baseRaw, 44);

  const stamp = Date.now().toString().slice(-6);
  const seoFileName = `${params.pillar}-${params.city}-${cleanSubject}-${stamp}.${ext}`;
  const storagePath = `${folder}/${seoFileName}`;

  const cityMeta = SEO_CITY_OPTIONS.find((c) => c.value === params.city) || SEO_CITY_OPTIONS[0];
  const pillarMeta = SEO_PILLAR_OPTIONS.find((p) => p.value === params.pillar) || SEO_PILLAR_OPTIONS[0];
  const readableSubject = (params.subject?.trim() || (isGenericCameraName(baseRaw) ? '2026 Verified Package' : baseRaw))
    .replace(/[-_]+/g, ' ')
    .trim();

  const altText =
    params.pillar === 'dubai-via-umrah-visa'
      ? `${readableSubject} — Dubai via Umrah Visa & Multi-Country Umrah Packages from ${cityMeta.displayName} by Agility Travels`
      : params.pillar === 'umrah-packages'
      ? `${readableSubject} — 2026 All-Inclusive Umrah Packages from ${cityMeta.displayName} (Lahore, Islamabad, Karachi & Sargodha) by Agility Travels`
      : `${readableSubject} — ${pillarMeta.keyword} from ${cityMeta.displayName} by Agility Travels Pakistan`;

  return {
    storagePath,
    folder,
    seoFileName,
    seoTitle: `${readableSubject} (${cityMeta.displayName})`,
    altText,
  };
}

export function buildWebsiteUploadPath(params: {
  section: WebsiteUploadSection;
  pillar?: SeoPillar;
  city?: SeoCity;
  subject?: string;
  fileName: string;
  mimeType?: string;
}): StoragePathResult {
  const pillar = params.pillar || 'umrah-packages';
  const city = params.city || 'lahore';
  const folder = `${AGILITY_STORAGE_ROOT}/website-uploads/${params.section}`;
  const ext = extractFileExtension(params.fileName, params.mimeType);
  const baseRaw = stripExtension(params.fileName);
  const subjectSlug = params.subject?.trim()
    ? slugifySeo(params.subject, 48)
    : isGenericCameraName(baseRaw)
    ? `${pillar}-${city}`
    : slugifySeo(baseRaw, 48);

  const stamp = Date.now().toString().slice(-6);
  const prefix = subjectSlug.includes(city) ? subjectSlug : `${subjectSlug}-${city}`;
  const seoFileName = `${prefix}-${stamp}.${ext}`;
  const storagePath = `${folder}/${seoFileName}`;

  const cityMeta = SEO_CITY_OPTIONS.find((c) => c.value === city) || SEO_CITY_OPTIONS[0];
  const readableSubject = (params.subject?.trim() || (isGenericCameraName(baseRaw) ? 'Umrah & Dubai Visa' : baseRaw))
    .replace(/[-_]+/g, ' ')
    .trim();

  const altText = `${readableSubject} — Umrah Packages & Dubai via Umrah Visa Services from ${cityMeta.displayName}, Pakistan | Agility Travels`;

  return {
    storagePath,
    folder,
    seoFileName,
    seoTitle: `${readableSubject} (${params.section})`,
    altText,
  };
}

export function inferPillarFromPackageType(type?: string, title?: string): SeoPillar {
  const lowerTitle = (title || '').toLowerCase();
  if (lowerTitle.includes('dubai') || lowerTitle.includes('uae') || type === 'visa') {
    return 'dubai-via-umrah-visa';
  }
  if (type === 'umrah' || type === 'haj' || lowerTitle.includes('umrah') || lowerTitle.includes('makkah')) {
    return 'umrah-packages';
  }
  if (type === 'study-abroad') return 'study-abroad';
  if (type === 'expo' || type === 'corporate') return 'expo-corporate';
  return 'general';
}

export function inferCityFromText(text?: string): SeoCity {
  const lower = (text || '').toLowerCase();
  if (lower.includes('peshawar')) return 'peshawar';
  if (lower.includes('swabi') || lower.includes('sawabi') || lower.includes('kpk') || lower.includes('khyber')) {
    return 'kpk';
  }
  if (lower.includes('azad kashmir') || lower.includes('ajk') || lower.includes('mirpur') || lower.includes('muzaffarabad')) {
    return 'azad-kashmir';
  }
  if (lower.includes('sindh') || lower.includes('hyderabad') || lower.includes('sukkur')) {
    return 'sindh';
  }
  if (lower.includes('islamabad') || lower.includes('rawalpindi')) return 'islamabad';
  if (lower.includes('karachi')) return 'karachi';
  if (lower.includes('sargodha')) return 'sargodha';
  if (lower.includes('lahore')) return 'lahore';
  return 'pakistan';
}

export function buildPackageImageAlt(
  title: string,
  type?: string,
  locations?: string,
  viewIndex?: number
): string {
  const cleanTitle = (title || 'Umrah Package 2026').trim();
  const suffix = typeof viewIndex === 'number' && viewIndex > 0 ? ` — Gallery View ${viewIndex + 1}` : '';
  const lower = `${cleanTitle} ${type || ''} ${locations || ''}`.toLowerCase();

  if (lower.includes('dubai') || lower.includes('uae')) {
    return `${cleanTitle}${suffix} — Dubai via Umrah Visa & UAE Visit Visa from Lahore, Islamabad, Karachi, Peshawar, Swabi KPK, Sindh & Azad Kashmir | Agility Travels`;
  }
  if (type === 'umrah' || type === 'haj' || lower.includes('umrah') || lower.includes('makkah')) {
    return `${cleanTitle}${suffix} — 2026 All-Inclusive Umrah Packages from Lahore, Islamabad, Karachi, Peshawar, Swabi KPK, Sindh & Azad Kashmir | Agility Travels`;
  }
  return `${cleanTitle}${suffix} — ${locations || 'Pakistan'} Travel & Visa Package by Agility Travels Lahore`;
}

export function buildArticleImageAlt(title?: string, category?: string): string {
  const cleanTitle = (title || '2026 Umrah & Dubai Visa Travel Update').trim();
  const cat = (category || 'Travel Guide').trim();
  return `${cleanTitle} — ${cat} for Umrah Packages in Lahore, Islamabad, Karachi, Peshawar, Swabi KPK, Sindh & Azad Kashmir | Agility Travels`;
}

export function buildSlideImageAlt(title?: string, tagline?: string): string {
  const cleanTitle = (title || 'Umrah Packages & Dubai via Umrah Visa 2026').trim();
  const tag = tagline ? ` (${tagline.trim()})` : '';
  return `${cleanTitle}${tag} — Agility Travels Umrah Packages for Lahore, Islamabad, Karachi, Peshawar, Swabi KPK, Sindh & Azad Kashmir`;
}

export const STORAGE_RULES_TEMPLATE = `rules_version = '2';
service firebase.storage {
  match /b/studio-5367437135-24ac6.firebasestorage.app/o {
    function isSignedIn() {
      return request.auth != null;
    }

    function isAgilityAdmin() {
      return isSignedIn() &&
        request.auth.token.email_verified == true && (
          request.auth.token.email == 'almalikaewan@gmail.com' ||
          request.auth.token.email == 'agilitytravels29@gmail.com'
        );
    }

    function isValidPublicImage() {
      return request.resource.size < 10 * 1024 * 1024 &&
        request.resource.contentType.matches('image/.*|application/pdf');
    }

    function isValidClientDocument() {
      return request.resource.size < 8 * 1024 * 1024 &&
        request.resource.contentType.matches('image/.*|application/pdf');
    }

    // Default deny outside /agility
    match /{allPaths=**} {
      allow read, write: if false;
    }

    // Public SEO Images & Website Uploads (CDN readable, Admin writable)
    match /agility/images/{allPaths=**} {
      allow read: if true;
      allow write: if isAgilityAdmin() && isValidPublicImage();
      allow delete: if isAgilityAdmin();
    }

    match /agility/website-uploads/{allPaths=**} {
      allow read: if true;
      allow write: if isAgilityAdmin() && isValidPublicImage();
      allow delete: if isAgilityAdmin();
    }

    // Private Client Document Vaults: agility/clients/{client-name-uid}/documents/{file}
    match /agility/clients/{clientFolder}/documents/{fileName} {
      allow read: if isAgilityAdmin() ||
        (isSignedIn() && clientFolder.matches('.*-' + request.auth.uid + '$'));
      allow write: if isValidClientDocument() && (
        isAgilityAdmin() ||
        (isSignedIn() && clientFolder.matches('.*-' + request.auth.uid + '$'))
      );
      allow delete: if isAgilityAdmin();
    }
  }
}`;

export const STORAGE_CORS_JSON_TEMPLATE = `[
  {
    "origin": [
      "https://agilitytravels.com",
      "https://www.agilitytravels.com",
      "http://localhost:3000"
    ],
    "method": ["GET", "HEAD", "POST", "PUT", "DELETE"],
    "responseHeader": ["Content-Type", "Authorization", "x-goog-resumable"],
    "maxAgeSeconds": 3600
  }
]`;
