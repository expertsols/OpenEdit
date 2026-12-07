import { describe, expect, it } from 'vitest';
import { isSafeImageSrc, isSafeUrl, normalizeUrl } from '@openedit/core';

describe('url validation', () => {
  it('accepts http, https, mailto, and relative urls', () => {
    expect(normalizeUrl('https://example.com/docs')).toBe('https://example.com/docs');
    expect(normalizeUrl('example.com')).toBe('https://example.com/');
    expect(normalizeUrl('hello@example.com')).toBe('mailto:hello@example.com');
    expect(normalizeUrl('/local')).toBe('/local');
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeUrl('//evil.example')).toBeNull();
    expect(normalizeUrl('data:text/html,hi')).toBeNull();
  });

  it('rejects vbscript and file schemes', () => {
    expect(isSafeUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeUrl('file:///etc/passwd')).toBe(false);
    expect(normalizeUrl('vbscript:msgbox(1)')).toBeNull();
  });

  it('allows http(s) and image data urls for images only', () => {
    expect(isSafeImageSrc('https://cdn.example.com/x.webp')).toBe(true);
    expect(isSafeImageSrc('data:image/png;base64,abc=')).toBe(true);
    expect(isSafeImageSrc('data:text/html,hi')).toBe(false);
    expect(isSafeImageSrc('javascript:alert(1)')).toBe(false);
    expect(isSafeImageSrc('mailto:a@b.c')).toBe(false);
  });
});

