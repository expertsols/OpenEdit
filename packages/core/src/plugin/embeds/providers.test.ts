import { describe, expect, it } from 'vitest';
import { cleanEmbedInput, parseEmbedUrl, parseEmbedUrlResult } from './providers';

describe('parseEmbedUrl', () => {
  it('parses YouTube watch URLs to nocookie embeds', () => {
    const parsed = parseEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(parsed?.provider).toBe('youtube');
    expect(parsed?.embedUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  });

  it('parses youtu.be short links', () => {
    const parsed = parseEmbedUrl('https://youtu.be/dQw4w9WgXcQ');
    expect(parsed?.provider).toBe('youtube');
    expect(parsed?.src).toContain('dQw4w9WgXcQ');
  });

  it('parses YouTube shorts and live URLs', () => {
    expect(parseEmbedUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ')?.provider).toBe(
      'youtube',
    );
    expect(parseEmbedUrl('https://www.youtube.com/live/dQw4w9WgXcQ')?.provider).toBe('youtube');
  });

  it('parses Vimeo URLs', () => {
    const parsed = parseEmbedUrl('https://vimeo.com/123456789');
    expect(parsed?.provider).toBe('vimeo');
    expect(parsed?.embedUrl).toBe('https://player.vimeo.com/video/123456789');
  });

  it('falls back to a safe URL card for https links', () => {
    const parsed = parseEmbedUrl('https://example.com/article');
    expect(parsed?.provider).toBe('url');
    expect(parsed?.embedUrl).toBeNull();
  });

  it('accepts pasted URLs wrapped in quotes or brackets', () => {
    expect(parseEmbedUrl('"https://example.com/a"')?.provider).toBe('url');
    expect(parseEmbedUrl('<https://youtu.be/dQw4w9WgXcQ>')?.provider).toBe('youtube');
  });

  it('rejects empty / scheme-only input with empty reason', () => {
    expect(parseEmbedUrlResult('').reason).toBe('empty');
    expect(parseEmbedUrlResult('https://').reason).toBe('empty');
    expect(parseEmbedUrlResult('  https://  ').reason).toBe('empty');
  });

  it('rejects javascript URLs', () => {
    expect(parseEmbedUrl('javascript:alert(1)')).toBeNull();
    // normalizeUrl rejects these before protocol checks → invalid
    expect(parseEmbedUrlResult('javascript:alert(1)').ok).toBe(false);
  });

  it('rejects data and file schemes', () => {
    expect(parseEmbedUrlResult('data:text/html,hi').ok).toBe(false);
    expect(parseEmbedUrlResult('file:///tmp/x').ok).toBe(false);
  });

  it('rejects YouTube host without a video id', () => {
    expect(parseEmbedUrlResult('https://www.youtube.com/').reason).toBe('invalid');
  });
});

describe('cleanEmbedInput', () => {
  it('strips quotes and brackets', () => {
    expect(cleanEmbedInput('  <https://x.com>  ')).toBe('https://x.com');
    expect(cleanEmbedInput("'https://x.com'")).toBe('https://x.com');
  });
});
