# Security for integrators

OpenEdit is a client-side editor. Treat pasted HTML, imported HTML, link URLs, image sources, and embed URLs as untrusted until the editor’s allowlists accept them.

## Sanitize model

Two boundaries protect the host page:

1. **`sanitizeHtml`** — runs on paste (`transformPastedHTML`) and on `setHTML` / HTML-source round-trip. It removes active content (`script`, `iframe`, event handlers, `javascript:` URLs, etc.) and keeps ordinary formatting the schema understands.
2. **ProseMirror schema** — only known nodes/marks survive in the document. Export (`getHTML`) reflects that schema, not raw pasted markup.

Do **not** skip sanitization by writing unsanitized HTML into the contenteditable DOM. Prefer `setHTML`, paste, or TipTap commands.

Custom slash/mention `icon` strings are treated as **plain text** (HTML-escaped). Do not pass raw HTML icons from untrusted sources.

Public helpers (also exported from `@openedit/core`):

| Helper | Role |
| --- | --- |
| `sanitizeHtml(html)` | Strip unsafe markup before parse |
| `isSafeUrl` / `normalizeUrl` | Link allowlist (`http`, `https`, `mailto`, relative) |
| `isSafeImageSrc` | Image `src` allowlist (`http`/`https` + temporary `data:image/*`) |
| `parseEmbedUrl` / `isSafeEmbedSrc` | Embed URL allowlist (YouTube / Vimeo / https card) |

## Allowlists (Phase 1)

| Surface | Allowed | Rejected |
| --- | --- | --- |
| Links | `http:`, `https:`, `mailto:`, relative (`/`, `./`, `#…`) | `javascript:`, `data:`, `vbscript:`, `file:`, protocol-relative `//` |
| Images | `http(s)` URLs; `data:image/png\|jpeg\|gif\|webp;base64,…` | Other protocols / MIME types |
| Image files (upload) | PNG, JPEG, GIF, WebP ≤ 5 MB | Other types / oversized files |
| Embeds | YouTube / Vimeo video URLs → sandboxed iframe; other `https` → link card | `javascript:`, empty / non-video YouTube hosts |
| Paste HTML | Formatting tags the schema keeps | Scripts, frames, forms, handlers, unsafe URLs |

YouTube/Vimeo iframes use `sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"`, `referrerpolicy="strict-origin-when-cross-origin"`, and nocookie / player hosts only.

## Content Security Policy (CSP)

Start from a strict policy and open only what your host needs. Example for an app that loads OpenEdit from your origin and allows remote images + YouTube/Vimeo embeds:

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  media-src 'none';
  frame-src https://www.youtube-nocookie.com https://player.vimeo.com;
  connect-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self'
```

Notes:

- **`script-src`**: keep OpenEdit’s JS on `'self'` or your CDN origin. Avoid `'unsafe-eval'` unless a bundler/runtime forces it.
- **`img-src`**: include `data:` if you use the default data-URL image upload; add your CDN host when using a custom `imageUpload`.
- **`frame-src`**: required for embeds. Omit embeds (or disable the plugin) to keep `frame-src 'none'`.
- **`style-src 'unsafe-inline'`**: needed for inline color/highlight styles the editor stores on content. Prefer a stricter host chrome CSP and scope editor content separately if you can.

CDN installs should list the CDN origin in `script-src` (and `connect-src` only if you fetch packages at runtime).

## Hosting

- **Self-host** `openedit.js` / npm packages from your origin when you need a locked CSP.
- **CDN** (jsDelivr / unpkg) is fine for demos and many apps; pin a version (`@0.1.0`) in production.
- OpenEdit does not phone home. Any network traffic after load is from **your** `imageUpload`, embeds the user inserts, or remote image URLs in content.

## Reporting issues

See [SECURITY.md](../SECURITY.md). Include OpenEdit version, browser, and a minimal HTML/paste payload.

## Related

- [Image upload](./image-upload.md)
- [API](./api.md)
- [Browsers](./browsers.md)
