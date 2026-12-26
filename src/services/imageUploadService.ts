import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage, isFirebaseConfigured } from '@/lib/firebase';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export function validateImageFile(file: File): string | null {
  if (!ALLOWED.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed.';
  if (file.size > MAX_BYTES) return 'Image must be 5 MB or smaller.';
  return null;
}

export interface UploadResult {
  ok: boolean;
  url?: string;
  message: string;
}

/**
 * Uploads a location cover image to
 * parkingLocations/{locationId}/cover/{uniqueFileName} and returns its
 * download URL. Progress is reported 0–100 through onProgress.
 */
export function uploadLocationImage(
  file: File,
  locationId: string,
  onProgress: (pct: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve) => {
    const invalid = validateImageFile(file);
    if (invalid) return resolve({ ok: false, message: invalid });
    if (!isFirebaseConfigured || !storage) {
      // Demo mode: succeed locally so the UI flow still works end to end.
      onProgress(100);
      return resolve({ ok: true, url: URL.createObjectURL(file), message: 'Demo mode: image kept locally (not persisted).' });
    }
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const path = `parkingLocations/${locationId}/cover/${unique}`;
    const task = uploadBytesResumable(ref(storage, path), file, { contentType: file.type });
    task.on(
      'state_changed',
      (snap) => onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      (err) => resolve({
        ok: false,
        message: err.code === 'storage/unauthorized'
          ? 'Upload denied — sign in as an administrator and check storage.rules is published.'
          : err.code === 'storage/unknown' || err.code === 'storage/checked-undefined'
            ? 'Firebase Storage bucket is missing or unreachable. In Firebase Console open Build → Storage, create the default bucket, copy its exact name into VITE_FIREBASE_STORAGE_BUCKET, publish storage.rules, and restart Vite.'
            : `Upload failed: ${err.code}`,
      }),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ ok: true, url, message: 'Image uploaded.' });
        } catch {
          resolve({ ok: false, message: 'Upload finished but the URL could not be read.' });
        }
      },
    );
  });
}

/** Replaces the cover image (uploads new file, deletes the old object if it is in our storage path). */
export async function replaceLocationImage(file: File, locationId: string, oldUrl: string | undefined, onProgress: (pct: number) => void): Promise<UploadResult> {
  const result = await uploadLocationImage(file, locationId, onProgress);
  if (result.ok && oldUrl) await deleteImageByUrl(oldUrl);
  return result;
}

/** Deletes a storage object if the URL points into our parkingLocations path. */
export async function deleteImageByUrl(url: string | undefined): Promise<void> {
  if (!url || !isFirebaseConfigured || !storage) return;
  try {
    const m = url.match(/parkingLocations\/[^/]+\/cover\/[^?]+/);
    if (!m) return; // external (Pexels) URL — nothing to delete
    await deleteObject(ref(storage, m[0]));
  } catch { /* non-fatal: file may already be gone */ }
}
