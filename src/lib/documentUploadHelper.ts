import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '@/src/lib/firebase';
import {
  DocumentUploadSeoInput,
  PreparedDocumentUpload,
  prepareDocumentUploadForStorage,
} from '@/src/lib/storageSeo';
import { compressImage } from '@/src/lib/utils';

export interface UploadClientDocumentParams
  extends Omit<DocumentUploadSeoInput, 'fileName' | 'mimeType'> {
  file: File;
  compressImagesOnFallback?: boolean;
  allowBackendFallback?: boolean;
}

export interface UploadClientDocumentResult {
  downloadURL: string;
  prepared: PreparedDocumentUpload;
  usedFallback: boolean;
}

async function readFileAsBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(((reader.result as string) || '').split(',')[1] || '');
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

async function uploadToOrganizedBackendFallback(
  file: File,
  prepared: PreparedDocumentUpload,
  compressImagesOnFallback: boolean
): Promise<string> {
  let payloadBase64 = '';
  let payloadMime = file.type || 'application/octet-stream';
  let payloadName = prepared.sanitizedFileName;

  if (compressImagesOnFallback && file.type.startsWith('image/')) {
    const compressed = await compressImage(file, 1500, 0.85);
    payloadBase64 = compressed.base64;
    payloadMime = compressed.mimeType;
    payloadName = prepared.sanitizedFileName.replace(/\.[^.]+$/, '.jpg');
  } else {
    payloadBase64 = await readFileAsBase64(file);
  }

  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: payloadName,
      folderPath: prepared.folder,
      fileType: payloadMime,
      altText: prepared.altText,
      base64: payloadBase64,
    }),
  });

  if (!response.ok) {
    throw new Error(`Upload fallback failed (${response.status})`);
  }
  const json = await response.json();
  if (!json.success || !json.url) {
    throw new Error(json.error || 'Server upload failed');
  }
  return json.url as string;
}

/**
 * Unified document upload helper that automatically:
 * 1. Sanitizes the uploaded filename using client location, package type, and document type.
 * 2. Generates an SEO-friendly alt-text description tailored to client location and package type.
 * 3. Saves to Firebase Storage (gs://studio-5367437135-24ac6.firebasestorage.app/agility/clients/{name-uid}/documents/...)
 *    with rich customMetadata, falling back safely to the organized /api/upload directory if cross-project
 *    Storage rules are not yet published.
 */
export async function uploadClientDocumentToStorage(
  params: UploadClientDocumentParams
): Promise<UploadClientDocumentResult> {
  const {
    file,
    compressImagesOnFallback = true,
    allowBackendFallback = true,
    ...seoInput
  } = params;

  const prepared = prepareDocumentUploadForStorage({
    ...seoInput,
    fileName: file.name,
    mimeType: file.type,
  });

  try {
    const storageRef = ref(storage, prepared.storagePath);
    const snapshot = await uploadBytes(storageRef, file, prepared.firebaseMetadata);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return { downloadURL, prepared, usedFallback: false };
  } catch (storageError) {
    if (!allowBackendFallback) {
      throw storageError;
    }
    console.warn('Firebase Storage document upload fell back to organized server storage:', storageError);
    const downloadURL = await uploadToOrganizedBackendFallback(
      file,
      prepared,
      compressImagesOnFallback
    );
    return { downloadURL, prepared, usedFallback: true };
  }
}
