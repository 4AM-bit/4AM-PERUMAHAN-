import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import type { StorageBucketName } from '@/types';

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const BUCKET_ALLOWED_MIME_TYPES: Record<StorageBucketName, readonly string[]> = {
  'project-images': ['image/jpeg', 'image/png', 'image/webp'],
  'house-images': ['image/jpeg', 'image/png', 'image/webp'],
  'house-floorplans': ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  'gallery-images': ['image/jpeg', 'image/png', 'image/webp'],
  banners: ['image/jpeg', 'image/png', 'image/webp'],
  'payment-proofs': ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
};

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateStorageFile(
  file: File,
  bucket: StorageBucketName,
): FileValidationResult {
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran file melebihi batas maksimal 5 MB.',
    };
  }

  const allowedTypes = BUCKET_ALLOWED_MIME_TYPES[bucket];
  if (!allowedTypes.includes(file.type)) {
    const acceptsPdf = allowedTypes.includes('application/pdf');
    return {
      valid: false,
      error: acceptsPdf
        ? 'Format file harus berupa JPG, PNG, WEBP, atau PDF.'
        : 'Format gambar harus berupa JPG, PNG, atau WEBP.',
    };
  }

  return { valid: true };
}

function sanitizeFilename(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

/**
 * Upload a public marketing asset (project image, house image, floorplan, gallery, banner).
 */
export async function uploadPublicAsset(
  bucket: Exclude<StorageBucketName, 'payment-proofs'>,
  folder: string,
  file: File,
): Promise<{ url?: string; path?: string; error?: string }> {
  const validation = validateStorageFile(file, bucket);
  if (!validation.valid) {
    return { error: validation.error };
  }

  if (!isSupabaseConfigured || !supabase) {
    // Demo Mode fallback: object URL preview
    const previewUrl = URL.createObjectURL(file);
    return {
      url: previewUrl,
      path: `${folder}/demo-${Date.now()}-${sanitizeFilename(file.name)}`,
    };
  }

  const filePath = `${folder}/${Date.now()}-${sanitizeFilename(file.name)}`;
  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    return { error: error.message || 'Gagal mengunggah file ke storage.' };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(filePath);

  return { url: publicUrl, path: filePath };
}

/**
 * Upload a manual payment transfer proof into the PRIVATE `payment-proofs` bucket.
 * Enforces path convention: `<customerId>/<reservationId>/<timestamp>-<filename>` matching RLS.
 */
export async function uploadPaymentProof(
  customerId: string,
  reservationId: string,
  file: File,
): Promise<{ path?: string; previewUrl?: string; error?: string }> {
  const validation = validateStorageFile(file, 'payment-proofs');
  if (!validation.valid) {
    return { error: validation.error };
  }

  const filePath = `${customerId}/${reservationId}/${Date.now()}-${sanitizeFilename(file.name)}`;

  if (!isSupabaseConfigured || !supabase) {
    return {
      path: filePath,
      previewUrl: URL.createObjectURL(file),
    };
  }

  const { error } = await supabase.storage.from('payment-proofs').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    return { error: error.message || 'Gagal mengunggah bukti pembayaran.' };
  }

  return { path: filePath };
}

/**
 * Generates a short-lived Signed URL for authorized viewing of private payment proofs.
 */
export async function createPaymentProofSignedUrl(
  storagePath: string,
  expiresInSeconds = 300,
): Promise<{ signedUrl?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { signedUrl: storagePath };
  }

  const { data, error } = await supabase.storage
    .from('payment-proofs')
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return { error: error?.message || 'Gagal membuat tautan aman untuk bukti pembayaran.' };
  }

  return { signedUrl: data.signedUrl };
}
