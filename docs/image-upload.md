# Image upload

OpenEdit never talks to an upload server by itself. Pass an `imageUpload` handler that returns a URL the editor can store in the document.

## Contract

```ts
type ImageUploadHandler = (file: File) => Promise<string>;
```

Requirements for the resolved string:

- Must pass `isSafeImageSrc` — `https://…` / `http://…`, or a temporary `data:image/png|jpeg|gif|webp;base64,…` URL.
- Reject unsafe results; the editor will refuse them and call `onError`.

Default (when omitted): `readFileAsDataUrl` — validates type/size (PNG/JPEG/GIF/WebP, ≤ 5 MB) and returns a data URL. Fine for demos; prefer remote URLs in production.

Used by:

- Toolbar / Insert → Image (Standard HTML shell)
- Paste and drag-drop of image files
- Framework packages that forward `imageUpload`

## Example: presigned PUT (S3-style)

```js
import { OpenEdit } from '@openedit/html';

async function imageUpload(file) {
  const meta = await fetch('/api/uploads/presign', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      size: file.size,
    }),
  }).then((r) => {
    if (!r.ok) throw new Error('Could not start upload.');
    return r.json();
  });

  const put = await fetch(meta.uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': file.type },
    body: file,
  });
  if (!put.ok) throw new Error('Upload failed.');

  // Public HTTPS URL stored in the document
  return meta.publicUrl;
}

OpenEdit.create({
  element: '#editor',
  imageUpload,
  onError(error) {
    console.error(error.message);
  },
});
```

## Example: multipart to your API

```js
async function imageUpload(file) {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/media', { method: 'POST', body });
  if (!res.ok) throw new Error('Upload failed.');
  const { url } = await res.json();
  return url; // https://cdn.example.com/…
}
```

## React

```tsx
<OpenEdit
  imageUpload={async (file) => {
    const url = await uploadToYourBackend(file);
    return url;
  }}
  onError={(error) => console.error(error)}
/>
```

## Checklist

- [ ] Handler returns only `http(s)` URLs you control (or intentional data URLs)
- [ ] Server validates MIME type and size independently of the client
- [ ] CSP `img-src` includes your CDN (and `data:` only if you keep the default)
- [ ] Failures surface via `onError` / status bar — do not swallow silently

See also [Security for integrators](./security.md).
