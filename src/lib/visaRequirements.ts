export type VisaDocKey =
  | 'passportCopyUrl'
  | 'photoWhiteBgUrl'
  | 'idCardUrl'
  | 'vaccinationCertUrl'
  | 'bankStatementUrl'
  | 'employmentLetterUrl'
  | 'educationDegreeUrl';

export type VisaDocumentMap = Partial<Record<VisaDocKey, string>>;

export interface VisaDocumentSpec {
  key: VisaDocKey;
  label: string;
  shortLabel: string;
  description: string;
  actionHint: string;
  accept: string;
  isPhotoSpec?: boolean;
}

export interface VisaApplicationConfig {
  id: string;
  label: string;
  shortTitle: string;
  priority: 'high' | 'standard';
  badge: string;
  processingTime: string;
  successRate: string;
  summary: string;
  durationOptions: string[];
  requiredDocs: VisaDocKey[];
  optionalDocs: VisaDocKey[];
}

export const VISA_DOCUMENT_SPECS: Record<VisaDocKey, VisaDocumentSpec> = {
  passportCopyUrl: {
    key: 'passportCopyUrl',
    label: 'Passport Scanned Copy',
    shortLabel: 'Passport Scan',
    description: 'Clear color scan of passport front & second page (min 6 months validity).',
    actionHint: 'Upload Passport Copy (PDF or clear photo)',
    accept: 'image/*,.pdf'
  },
  photoWhiteBgUrl: {
    key: 'photoWhiteBgUrl',
    label: '1 Passport-Size Picture (White Background)',
    shortLabel: '1 White-BG Photo',
    description: '1 recent color passport-size photograph with pure white background, front-facing, no glasses.',
    actionHint: 'Upload 1 Picture with White Background',
    accept: 'image/*',
    isPhotoSpec: true
  },
  idCardUrl: {
    key: 'idCardUrl',
    label: 'CNIC / National ID Card',
    shortLabel: 'CNIC Copy',
    description: 'Clear scan or photo of valid CNIC / National ID card (front & back).',
    actionHint: 'Upload CNIC Front & Back',
    accept: 'image/*,.pdf'
  },
  vaccinationCertUrl: {
    key: 'vaccinationCertUrl',
    label: 'Meningitis / Polio Vaccination Certificate',
    shortLabel: 'Vaccination Cert',
    description: 'Mandatory or recommended health & immunization record for pilgrimage travel.',
    actionHint: 'Upload Vaccination Certificate',
    accept: 'image/*,.pdf'
  },
  bankStatementUrl: {
    key: 'bankStatementUrl',
    label: '6-Month Bank Statement & Account Letter',
    shortLabel: 'Bank Statement',
    description: 'Signed and stamped 6-month bank statement showing sufficient balance.',
    actionHint: 'Upload 6-Month Bank Statement',
    accept: 'image/*,.pdf'
  },
  employmentLetterUrl: {
    key: 'employmentLetterUrl',
    label: 'Employment / Business Proof',
    shortLabel: 'Employment / NTN',
    description: 'Company NOC / employment letter, salary slips, or business NTN & letterhead.',
    actionHint: 'Upload Employment or Business Letter',
    accept: 'image/*,.pdf'
  },
  educationDegreeUrl: {
    key: 'educationDegreeUrl',
    label: 'Educational Degrees & Transcripts',
    shortLabel: 'Degrees / Transcripts',
    description: 'Attested academic degrees, mark sheets, and English proficiency/admission letter.',
    actionHint: 'Upload Educational Degrees',
    accept: 'image/*,.pdf'
  }
};

export const VISA_PRIORITY_CONFIGS: VisaApplicationConfig[] = [
  {
    id: 'umrah',
    label: 'Umrah Visa',
    shortTitle: 'Umrah Visa (Priority)',
    priority: 'high',
    badge: 'Priority • 3–4 Days',
    processingTime: '3–4 Days',
    successRate: '99%',
    summary: 'Priority Umrah e-Visa processing from Lahore with Makkah/Madinah hotel & transport coordination.',
    durationOptions: ['14 Days Umrah', '21 Days Umrah', '28 Days Umrah', 'Ramadan Umrah'],
    requiredDocs: ['passportCopyUrl', 'photoWhiteBgUrl', 'idCardUrl'],
    optionalDocs: ['vaccinationCertUrl']
  },
  {
    id: 'uae',
    label: 'UAE / Dubai Visit Visa',
    shortTitle: 'UAE / Dubai Visit (Priority)',
    priority: 'high',
    badge: 'Priority • 24–48h',
    processingTime: '24–48 Hours',
    successRate: '100%',
    summary: 'Fast-track 30-day & 60-day Dubai / UAE tourist and family visit visas with transparent PKR pricing.',
    durationOptions: ['30 Days Single Entry', '60 Days Single Entry', '30 Days Multiple Entry', '60 Days Family Visa'],
    requiredDocs: ['passportCopyUrl', 'photoWhiteBgUrl', 'idCardUrl'],
    optionalDocs: ['bankStatementUrl']
  },
  {
    id: 'saudi-evisa',
    label: 'Saudi Arab E-Visa',
    shortTitle: 'Saudi Tourist / Business',
    priority: 'high',
    badge: 'Fast-Track • 3–4 Days',
    processingTime: '3–4 Days',
    successRate: '99%',
    summary: '1-year multiple-entry Saudi Tourist & Business e-Visa processing with direct advisory.',
    durationOptions: ['Tourist Multiple Entry (1 Year)', 'Business Visit Visa', 'Transit / Stopover Visa'],
    requiredDocs: ['passportCopyUrl', 'photoWhiteBgUrl', 'idCardUrl'],
    optionalDocs: ['employmentLetterUrl']
  },
  {
    id: 'haj',
    label: 'Haj Visa',
    shortTitle: 'Haj 2026 Registry',
    priority: 'standard',
    badge: 'Seasonal Registry',
    processingTime: '7–14 Days',
    successRate: '98%',
    summary: 'Official Haj documentation preparation, biometric guidance, and vaccination compliance.',
    durationOptions: ['Short Haj (14–18 Days)', 'Standard Haj (35–40 Days)'],
    requiredDocs: ['passportCopyUrl', 'photoWhiteBgUrl', 'idCardUrl', 'vaccinationCertUrl'],
    optionalDocs: []
  },
  {
    id: 'student',
    label: 'Study in Finland / Student Visa',
    shortTitle: 'Study in Finland & Europe',
    priority: 'standard',
    badge: 'Admissions Desk',
    processingTime: '14 Days',
    successRate: '98%',
    summary: 'University admission assessment, blocked account mapping, and residence permit documentation.',
    durationOptions: ['Finland Intake 2026/2027', 'UK / Europe Student Visa'],
    requiredDocs: ['passportCopyUrl', 'photoWhiteBgUrl', 'idCardUrl', 'educationDegreeUrl', 'bankStatementUrl'],
    optionalDocs: []
  },
  {
    id: 'visit',
    label: 'Schengen / UK / USA Visit Visa',
    shortTitle: 'Schengen / UK / USA',
    priority: 'standard',
    badge: 'Embassy File',
    processingTime: '14–21 Days',
    successRate: '95%',
    summary: 'Complete embassy appointment scheduling, cover letter drafting, and financial file review.',
    durationOptions: ['Schengen Tourist', 'UK Standard Visitor', 'USA B1/B2', 'Malaysia / Turkey E-Visa'],
    requiredDocs: ['passportCopyUrl', 'photoWhiteBgUrl', 'idCardUrl', 'bankStatementUrl', 'employmentLetterUrl'],
    optionalDocs: []
  }
];

export function getVisaConfig(visaTypeOrId?: string | null): VisaApplicationConfig {
  const normalized = (visaTypeOrId || '').trim().toLowerCase();
  if (!normalized) return VISA_PRIORITY_CONFIGS[0];

  const byId = VISA_PRIORITY_CONFIGS.find((cfg) => cfg.id === normalized);
  if (byId) return byId;

  if (normalized.includes('umrah')) return VISA_PRIORITY_CONFIGS[0];
  if (normalized.includes('uae') || normalized.includes('dubai')) return VISA_PRIORITY_CONFIGS[1];
  if (normalized.includes('saudi') || normalized === 'sa') return VISA_PRIORITY_CONFIGS[2];
  if (normalized.includes('haj')) return VISA_PRIORITY_CONFIGS[3];
  if (normalized.includes('finland') || normalized.includes('study') || normalized.includes('student')) {
    return VISA_PRIORITY_CONFIGS[4];
  }
  if (
    normalized.includes('schengen') ||
    normalized.includes('uk') ||
    normalized.includes('usa') ||
    normalized.includes('sch') ||
    normalized.includes('tourist') ||
    normalized.includes('business') ||
    normalized.includes('visit')
  ) {
    return VISA_PRIORITY_CONFIGS[5];
  }

  return VISA_PRIORITY_CONFIGS[0];
}

export interface DocumentEvaluation {
  config: VisaApplicationConfig;
  requiredSpecs: (VisaDocumentSpec & { uploaded: boolean; url?: string })[];
  optionalSpecs: (VisaDocumentSpec & { uploaded: boolean; url?: string })[];
  missingRequired: VisaDocumentSpec[];
  uploadedRequiredCount: number;
  totalRequiredCount: number;
  completionPercent: number;
  isComplete: boolean;
}

export function evaluateVisaDocuments(
  visaTypeOrId: string,
  docs: VisaDocumentMap
): DocumentEvaluation {
  const config = getVisaConfig(visaTypeOrId);

  const requiredSpecs = config.requiredDocs.map((key) => {
    const spec = VISA_DOCUMENT_SPECS[key];
    const url = docs[key];
    return {
      ...spec,
      uploaded: Boolean(url && url.trim().length > 0),
      url
    };
  });

  const optionalSpecs = config.optionalDocs.map((key) => {
    const spec = VISA_DOCUMENT_SPECS[key];
    const url = docs[key];
    return {
      ...spec,
      uploaded: Boolean(url && url.trim().length > 0),
      url
    };
  });

  const missingRequired = requiredSpecs.filter((item) => !item.uploaded);
  const uploadedRequiredCount = requiredSpecs.length - missingRequired.length;
  const totalRequiredCount = requiredSpecs.length;
  const completionPercent =
    totalRequiredCount > 0 ? Math.round((uploadedRequiredCount / totalRequiredCount) * 100) : 100;

  return {
    config,
    requiredSpecs,
    optionalSpecs,
    missingRequired,
    uploadedRequiredCount,
    totalRequiredCount,
    completionPercent,
    isComplete: missingRequired.length === 0
  };
}

export function buildVisaQueryText(params: {
  visaType: string;
  visaDuration?: string;
  applicantName?: string;
  applicantPhone?: string;
  passportNumber?: string;
  preferredTravelDate?: string;
  docs: VisaDocumentMap;
  notes?: string;
  requestId?: string;
}): string {
  const evaluation = evaluateVisaDocuments(params.visaType, params.docs);
  const uploadedLabels = [
    ...evaluation.requiredSpecs.filter((d) => d.uploaded).map((d) => d.shortLabel),
    ...evaluation.optionalSpecs.filter((d) => d.uploaded).map((d) => d.shortLabel)
  ];
  const missingLabels = evaluation.missingRequired.map((d) => d.label);

  const lines = [
    `VISA APPLICATION QUERY — ${params.visaType.toUpperCase()}`,
    params.requestId ? `Ref ID: #${params.requestId.slice(0, 8).toUpperCase()}` : null,
    params.visaDuration ? `Option / Duration: ${params.visaDuration}` : null,
    params.applicantName ? `Applicant: ${params.applicantName}` : null,
    params.applicantPhone ? `Phone / WhatsApp: ${params.applicantPhone}` : null,
    params.passportNumber ? `Passport No: ${params.passportNumber}` : null,
    params.preferredTravelDate ? `Preferred Travel Date: ${params.preferredTravelDate}` : null,
    `Documents Attached (${uploadedLabels.length}): ${uploadedLabels.length > 0 ? uploadedLabels.join(', ') : 'None yet'}`,
    missingLabels.length > 0
      ? `Pending Required Documents: ${missingLabels.join(', ')}`
      : `Document Checklist Status: All required documents uploaded`,
    params.notes ? `Notes: ${params.notes}` : null
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildVisaWhatsAppUrl(queryText: string): string {
  return `https://wa.me/923154256263?text=${encodeURIComponent(queryText)}`;
}
