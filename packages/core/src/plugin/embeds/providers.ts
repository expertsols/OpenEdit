import { isSafeUrl, normalizeUrl } from '../../extensions/link/url';

export type EmbedProvider = 'youtube' | 'vimeo' | 'url';

export type ParsedEmbed = {
  provider: EmbedProvider;
  /** Canonical source URL stored in the document. */
  src: string;
  /** Safe iframe src when the provider supports embeds. */
  embedUrl: string | null;
  title: string;
};

export type ParseEmbedResult =
  | { ok: true; embed: ParsedEmbed }
  | { ok: false; reason: 'empty' | 'invalid' | 'unsafe' };

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

/** Strip common paste noise: quotes, angle brackets, whitespace. */
export function cleanEmbedInput(input: string): string {
  return input
    .trim()
    .replace(/^<+|>+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function youtubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = url.pathname.replace(/^\//, '').split('/')[0] ?? '';
    return isYouTubeId(id) ? id : null;
  }

  const path = url.pathname;
  const prefixes = ['/embed/', '/shorts/', '/live/', '/v/', '/youtu.be/'];
  for (const prefix of prefixes) {
    if (path.startsWith(prefix)) {
      const id = path.slice(prefix.length).split('/')[0] ?? '';
      if (isYouTubeId(id)) return id;
    }
  }

  // /watch/VIDEO_ID (rare) or /watch?v=
  const watchPath = path.match(/^\/watch\/([\w-]{6,})/);
  if (watchPath?.[1] && isYouTubeId(watchPath[1])) return watchPath[1];

  const fromQuery = url.searchParams.get('v') ?? '';
  if (isYouTubeId(fromQuery)) return fromQuery;

  // Some share links put the id in the fragment: #v=ID? or ?feature after
  const frag = url.hash.match(/[?&]?v=([\w-]{6,})/);
  if (frag?.[1] && isYouTubeId(frag[1])) return frag[1];

  return null;
}

function isYouTubeId(value: string): boolean {
  return /^[\w-]{6,32}$/.test(value);
}

function vimeoId(url: URL): string | null {
  if (url.hostname.toLowerCase() === 'player.vimeo.com') {
    const id = url.pathname.replace(/^\/video\//, '').split('/')[0] ?? '';
    return /^\d{6,12}$/.test(id) ? id : null;
  }
  const match = url.pathname.match(
    /\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/)?(\d{6,12})(?:\/|$)/,
  );
  return match?.[1] ?? null;
}

/**
 * Parse a user URL into a sanitized embed descriptor.
 * Prefer `parseEmbedUrlResult` when you need a typed failure reason.
 */
export function parseEmbedUrl(input: string): ParsedEmbed | null {
  const result = parseEmbedUrlResult(input);
  return result.ok ? result.embed : null;
}

/** Parse with an explicit failure reason for UI messaging. */
export function parseEmbedUrlResult(input: string): ParseEmbedResult {
  const cleaned = cleanEmbedInput(input);
  if (!cleaned || cleaned === 'https://' || cleaned === 'http://') {
    return { ok: false, reason: 'empty' };
  }

  const normalized = normalizeUrl(cleaned);
  if (!normalized) return { ok: false, reason: 'invalid' };
  if (!isSafeUrl(normalized)) return { ok: false, reason: 'unsafe' };

  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    return { ok: false, reason: 'invalid' };
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, reason: 'unsafe' };
  }

  if (!url.hostname) {
    return { ok: false, reason: 'empty' };
  }

  const host = url.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const id = youtubeId(url);
    if (!id) {
      // Channel/home pages aren't embeddable as a video — treat as invalid embed target.
      return { ok: false, reason: 'invalid' };
    }
    return {
      ok: true,
      embed: {
        provider: 'youtube',
        src: `https://www.youtube.com/watch?v=${id}`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
        title: 'YouTube video',
      },
    };
  }

  if (VIMEO_HOSTS.has(host)) {
    const id = vimeoId(url);
    if (!id) return { ok: false, reason: 'invalid' };
    return {
      ok: true,
      embed: {
        provider: 'vimeo',
        src: `https://vimeo.com/${id}`,
        embedUrl: `https://player.vimeo.com/video/${id}`,
        title: 'Vimeo video',
      },
    };
  }

  return {
    ok: true,
    embed: {
      provider: 'url',
      src: url.href,
      embedUrl: null,
      title: url.hostname.replace(/^www\./, '') || 'Link',
    },
  };
}

export function isSafeEmbedSrc(value: string): boolean {
  return parseEmbedUrl(value) !== null;
}

export function embedErrorMessage(reason: 'empty' | 'invalid' | 'unsafe'): string {
  switch (reason) {
    case 'empty':
      return 'Paste a full URL (YouTube, Vimeo, or https link).';
    case 'unsafe':
      return 'That URL is not allowed.';
    case 'invalid':
    default:
      return 'Could not embed that URL. Use a YouTube/Vimeo video link or any https URL.';
  }
}
