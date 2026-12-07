/**
 * Example production imageUpload adapter (presign → PUT → public URL).
 * Wire into OpenEdit.create({ imageUpload }) or <OpenEdit imageUpload={…} />.
 *
 * Replace `/api/uploads/presign` with your backend. See docs/image-upload.md.
 */

/**
 * @param {File} file
 * @returns {Promise<string>} https URL stored in the document
 */
export async function imageUpload(file) {
  const metaRes = await fetch('/api/uploads/presign', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type || 'application/octet-stream',
      size: file.size,
    }),
  });
  if (!metaRes.ok) throw new Error('Could not start upload.');
  const meta = await metaRes.json();

  const put = await fetch(meta.uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': file.type || 'application/octet-stream' },
    body: file,
  });
  if (!put.ok) throw new Error('Upload failed.');

  if (typeof meta.publicUrl !== 'string' || !/^https?:\/\//i.test(meta.publicUrl)) {
    throw new Error('Upload server did not return an http(s) URL.');
  }
  return meta.publicUrl;
}
