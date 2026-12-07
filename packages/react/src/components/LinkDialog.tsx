import type { Editor } from '@tiptap/core';
import { useEffect, useState } from 'react';
import { normalizeUrl } from '@openedit/core';
import { Dialog } from './Dialog';

type LinkDialogProps = {
  editor: Editor;
  open: boolean;
  href: string;
  onClose: () => void;
};

export function LinkDialog({ editor, open, href, onClose }: LinkDialogProps) {
  const [value, setValue] = useState(href);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setValue(href);
    setError('');
  }, [open, href]);

  const apply = () => {
    const next = normalizeUrl(value);
    if (!next) {
      setError('Enter a valid http, https, mailto, or relative URL.');
      return;
    }
    const { from, to } = editor.state.selection;
    const chain = editor.chain().focus();
    if (from === to) {
      chain
        .insertContent({
          type: 'text',
          text: value.trim(),
          marks: [{ type: 'link', attrs: { href: next } }],
        })
        .run();
    } else {
      chain.extendMarkRange('link').setLink({ href: next }).run();
    }
    onClose();
  };

  const remove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    onClose();
  };

  const openLink = () => {
    const next = normalizeUrl(href || value);
    if (!next) return;
    if (!(next.startsWith('http:') || next.startsWith('https:') || next.startsWith('mailto:'))) return;
    window.open(next, '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog open={open} title={href ? 'Edit link' : 'Insert link'} onClose={onClose}>
      <form
        className="oe-form"
        onSubmit={(event) => {
          event.preventDefault();
          apply();
        }}
      >
        <label className="oe-field">
          <span>URL</span>
          <input
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'oe-link-error' : undefined}
            placeholder="https://example.com"
            onChange={(event) => {
              setValue(event.target.value);
              setError('');
            }}
          />
        </label>
        {error ? (
          <p id="oe-link-error" className="oe-form-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="oe-form-hint">Links open in a new tab. javascript: and data: URLs are rejected.</p>
        )}
        <div className="oe-form-actions">
          {href ? (
            <button type="button" className="oe-text-button" onClick={remove}>
              Remove
            </button>
          ) : (
            <span />
          )}
          <div className="oe-form-actions-end">
            {href ? (
              <button type="button" className="oe-text-button" onClick={openLink}>
                Open
              </button>
            ) : null}
            <button type="button" className="oe-text-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="oe-text-button oe-text-button-primary">
              Apply
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
