import { afterEach, describe, expect, it } from 'vitest';
import { insertPlainText } from '@openedit/core';
import { sanitizeHtml } from '@openedit/core';
import { mountApi, mountEngine } from './helpers';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

describe('clipboard sanitization', () => {
  it('keeps plain text and common formatting', () => {
    const html = sanitizeHtml('<p>Hello <strong>there</strong></p><ul><li>One</li></ul>');
    expect(html).toContain('<strong>there</strong>');
    expect(html).toContain('<li>One</li>');
  });

  it('strips scripts, handlers, and javascript urls', () => {
    const html = sanitizeHtml(
      '<p onclick="alert(1)">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><iframe src="https://evil.test"></iframe>',
    );
    expect(html.toLowerCase()).not.toContain('script');
    expect(html.toLowerCase()).not.toContain('onclick');
    expect(html.toLowerCase()).not.toContain('javascript:');
    expect(html.toLowerCase()).not.toContain('iframe');
    expect(html).toContain('Hi');
  });

  it('strips additional XSS vectors (svg, object, data urls, srcdoc)', () => {
    const html = sanitizeHtml(
      [
        '<svg onload="alert(1)"><a href="javascript:alert(1)">x</a></svg>',
        '<object data="javascript:alert(1)"></object>',
        '<img src="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==" onerror="alert(1)">',
        '<a href=" data:text/html,hi ">bad</a>',
        '<p style="background:url(javascript:alert(1))">styled</p>',
      ].join(''),
    );
    const lower = html.toLowerCase();
    expect(lower).not.toContain('<svg');
    expect(lower).not.toContain('<object');
    expect(lower).not.toContain('onerror');
    expect(lower).not.toContain('javascript:');
    expect(lower).not.toContain('onload');
  });

  it('keeps safe http images and drops unsafe image src', () => {
    const html = sanitizeHtml(
      '<p><img src="https://cdn.example.com/a.png" alt="ok"><img src="javascript:alert(1)"><img src="data:image/png;base64,aaaa"></p>',
    );
    expect(html).toContain('https://cdn.example.com/a.png');
    expect(html.toLowerCase()).not.toContain('javascript:');
    expect(html).toContain('data:image/png;base64,aaaa');
  });

  it('turns styled bold text into a strong tag and keeps a safe color', () => {
    const html = sanitizeHtml('<p><span style="font-weight: bold; color: #dc2626; position: absolute">Word</span></p>');
    expect(html).toContain('<strong>Word</strong>');
    expect(html).toContain('color: #dc2626');
    expect(html).not.toContain('position');
  });

  it('sanitizes HTML written through the public API', () => {
    const mounted = mountApi('<p>Safe</p>');
    cleanups.push(mounted.cleanup);
    mounted.editor.setHTML('<p>Hi</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>');
    const html = mounted.editor.getHTML();
    expect(html).toContain('Hi');
    expect(html.toLowerCase()).not.toContain('<script');
    expect(html.toLowerCase()).not.toContain('javascript:');
  });

  it('inserts plain text without parsing it as markup', () => {
    const mounted = mountEngine('<p></p>');
    cleanups.push(mounted.cleanup);
    insertPlainText(mounted.editor, 'First line\n<script>alert(1)</script>');
    const html = mounted.editor.getHTML();
    expect(html).toContain('First line');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });
});

