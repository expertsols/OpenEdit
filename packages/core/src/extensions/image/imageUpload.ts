import { isSafeImageSrc } from '../link/url';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);

const TYPES_BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
};

export function imageMimeType(file: File): string | null {
  if (ALLOWED_TYPES.has(file.type)) return file.type;
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return TYPES_BY_EXTENSION[extension] ?? null;
}

export function assertImageFile(file: File, maxBytes = MAX_IMAGE_BYTES): string {
  const mimeType = imageMimeType(file);
  if (!mimeType) throw new Error('Use a PNG, JPEG, GIF, or WebP image.');
  if (file.size > maxBytes) throw new Error('Images must be 5 MB or smaller.');
  return mimeType;
}

/** Browser-only stand-in for an upload server. The result is a temporary data URL. */
export function readFileAsDataUrl(file: File, maxBytes = MAX_IMAGE_BYTES): Promise<string> {
  let mimeType: string;
  try {
    mimeType = assertImageFile(file, maxBytes);
  } catch (error) {
    return Promise.reject(error);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that image.'));
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const comma = raw.indexOf(',');
      const payload = comma >= 0 ? raw.slice(comma + 1) : '';
      const result = raw.startsWith(`data:${mimeType}`) ? raw : `data:${mimeType};base64,${payload}`;
      if (!isSafeImageSrc(result)) {
        reject(new Error('Could not use that image.'));
        return;
      }
      resolve(result);
    };
    reader.readAsDataURL(file);
  });
}
