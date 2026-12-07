const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

function hasControlChars(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

function isRelativeUrl(value: string): boolean {
  if (value.startsWith('//')) return false;
  return (
    value.startsWith('#') ||
    value.startsWith('/') ||
    value.startsWith('./') ||
    value.startsWith('../')
  );
}

/** True when a link href is safe to store and open. */
export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048 || hasControlChars(trimmed)) return false;
  if (isRelativeUrl(trimmed)) return !trimmed.includes('\\');

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return false;
  }

  try {
    const url = new URL(trimmed);
    return SAFE_PROTOCOLS.has(url.protocol);
  } catch {
    return false;
  }
}

/** Normalizes user input into a safe href, or returns null. */
export function normalizeUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || hasControlChars(trimmed)) return null;
  if (isSafeUrl(trimmed)) {
    if (isRelativeUrl(trimmed)) return trimmed;
    return new URL(trimmed).href;
  }

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return normalizeUrl(`mailto:${trimmed}`);
  }

  if (/^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#].*)?$/i.test(trimmed)) {
    return normalizeUrl(`https://${trimmed}`);
  }

  return null;
}

const SAFE_IMAGE_DATA =
  /^data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i;

/** True when an image src is a remote http(s) URL or a temporary image data URL. */
export function isSafeImageSrc(value: string): boolean {
  const trimmed = value.trim();
  if (SAFE_IMAGE_DATA.test(trimmed)) return true;
  if (!isSafeUrl(trimmed)) return false;
  try {
    return new URL(trimmed).protocol === 'http:' || new URL(trimmed).protocol === 'https:';
  } catch {
    return false;
  }
}
