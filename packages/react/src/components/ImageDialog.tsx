import type { Editor } from '@tiptap/core';
import { useEffect, useState } from 'react';
import { isSafeImageSrc, normalizeUrl, type ImageUploadHandler } from '@openedit/core';
import { Dialog } from './Dialog';
import { keepSelection } from './ToolbarButton';
import type { EditorUiState } from './useEditorUi';

type ImageAlign = 'left' | 'center' | 'right';

type ImageDialogProps = {
  editor: Editor;
  open: boolean;
  ui: EditorUiState;
  imageUpload: ImageUploadHandler;
  onClose: () => void;
  onError: (message: string) => void;
};

const WIDTHS: { label: string; value: number | null }[] = [
  { label: 'Original', value: null },
  { label: 'Small', value: 240 },
  { label: 'Medium', value: 480 },
  { label: 'Large', value: 720 },
];

export function ImageDialog({ editor, open, ui, imageUpload, onClose, onError }: ImageDialogProps) {
  const editing = ui.image;
  const [src, setSrc] = useState('');
  const [alt, setAlt] = useState('');
  const [align, setAlign] = useState<ImageAlign>('center');
  const [width, setWidth] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setSrc(editing && !ui.imageSrc.startsWith('data:') ? ui.imageSrc : '');
    setAlt(editing ? ui.imageAlt : '');
    setAlign((editing ? ui.imageAlign : 'center') as ImageAlign);
    setWidth(editing ? ui.imageWidth : null);
    setError('');
  }, [open, editing, ui.imageAlt, ui.imageAlign, ui.imageSrc, ui.imageWidth]);

  const preview = editing && src === '' ? ui.imageSrc : src;

  const apply = (nextSrc: string) => {
    if (!isSafeImageSrc(nextSrc)) {
      setError('Use an https URL or choose a PNG, JPEG, GIF, or WebP file.');
      return;
    }
    const attrs = { src: nextSrc, alt, align, width };
    if (editing) editor.chain().focus().updateAttributes('image', attrs).run();
    else editor.chain().focus().insertContent({ type: 'image', attrs }).run();
    onClose();
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const uploaded = await imageUpload(file);
      setSrc(uploaded);
      setError('');
      if (!alt) setAlt(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Could not read that image.';
      setError(message);
      onError(message);
    }
  };

  const submit = () => {
    const direct = src.trim();
    if (direct.startsWith('data:')) {
      apply(direct);
      return;
    }
    if (!direct && editing) {
      apply(ui.imageSrc);
      return;
    }
    const normalized = normalizeUrl(direct);
    if (!normalized) {
      setError('Enter an image URL or choose a file.');
      return;
    }
    apply(normalized);
  };

  return (
    <Dialog open={open} title={editing ? 'Edit image' : 'Insert image'} onClose={onClose}>
      <form
        className="oe-form"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label className="oe-field">
          <span>Image URL</span>
          <input
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={src}
            placeholder="https://example.com/photo.jpg"
            onChange={(event) => {
              setSrc(event.target.value);
              setError('');
            }}
          />
        </label>
        <label className="oe-field">
          <span>Or choose a file</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            onChange={(event) => {
              void onFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
        {preview && isSafeImageSrc(preview) ? (
          <img className="oe-image-preview" src={preview} alt={alt || 'Selected image preview'} />
        ) : null}
        <label className="oe-field">
          <span>Alt text</span>
          <input
            type="text"
            value={alt}
            placeholder="Describe the image"
            onChange={(event) => setAlt(event.target.value)}
          />
        </label>
        <fieldset className="oe-choice-row">
          <legend>Alignment</legend>
          {(['left', 'center', 'right'] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="oe-image-align"
                checked={align === value}
                onChange={() => setAlign(value)}
              />
              {value}
            </label>
          ))}
        </fieldset>
        <label className="oe-field">
          <span>Size</span>
          <select
            value={width ?? ''}
            onChange={(event) => setWidth(event.target.value ? Number(event.target.value) : null)}
          >
            {WIDTHS.map((option) => (
              <option key={option.label} value={option.value ?? ''}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {error ? (
          <p className="oe-form-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="oe-form-hint">Local files stay in this browser as a temporary data URL. Nothing is uploaded.</p>
        )}
        <div className="oe-form-actions">
          {editing ? (
            <button
              type="button"
              className="oe-text-button oe-text-button-danger"
              onMouseDown={keepSelection}
              onClick={() => {
                editor.chain().focus().deleteSelection().run();
                onClose();
              }}
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="oe-form-actions-end">
            <button type="button" className="oe-text-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="oe-text-button oe-text-button-primary">
              {editing ? 'Update' : 'Insert'}
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}

export function ImageBar({ editor, ui, onEdit }: { editor: Editor; ui: EditorUiState; onEdit: () => void }) {
  if (!ui.image) return null;
  const align = (value: ImageAlign) => {
    editor.chain().focus().updateAttributes('image', { align: value }).run();
  };
  return (
    <div className="oe-context-bar" role="toolbar" aria-label="Image">
      <span className="oe-context-label">Image</span>
      {(['left', 'center', 'right'] as const).map((value) => (
        <button
          key={value}
          type="button"
          className="oe-button oe-button-text"
          aria-pressed={ui.imageAlign === value}
          onMouseDown={keepSelection}
          onClick={() => align(value)}
        >
          {value}
        </button>
      ))}
      <button type="button" className="oe-button oe-button-text" onMouseDown={keepSelection} onClick={onEdit}>
        Edit
      </button>
      <button
        type="button"
        className="oe-button oe-button-text"
        onMouseDown={keepSelection}
        onClick={() => editor.chain().focus().deleteSelection().run()}
      >
        Delete
      </button>
    </div>
  );
}
