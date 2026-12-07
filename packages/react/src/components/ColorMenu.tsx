import type { Editor } from '@tiptap/core';
import { HIGHLIGHTS, TEXT_COLORS } from './commands';

type ColorMenuProps = {
  editor: Editor;
  /** Which sections to show. Defaults to both for the More menu. */
  sections?: Array<'color' | 'highlight'>;
};

export function ColorMenu({ editor, sections = ['color', 'highlight'] }: ColorMenuProps) {
  const showColor = sections.includes('color');
  const showHighlight = sections.includes('highlight');

  return (
    <div className="oe-color-menu">
      {showColor ? (
        <>
          <p className="oe-menu-label">Text color</p>
          <div className="oe-swatches" role="listbox" aria-label="Text color">
            {TEXT_COLORS.map((color) => (
              <button
                key={color.label}
                type="button"
                role="option"
                className="oe-swatch"
                aria-label={color.label}
                style={{ background: color.value ?? 'var(--oe-text)' }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (color.value) editor.chain().focus().setColor(color.value).run();
                  else editor.chain().focus().unsetColor().run();
                }}
              />
            ))}
          </div>
          <label className="oe-field oe-field-inline">
            <span>Custom</span>
            <input
              type="color"
              aria-label="Custom text color"
              defaultValue="#1d4ed8"
              onChange={(event) => editor.chain().focus().setColor(event.target.value).run()}
            />
          </label>
        </>
      ) : null}
      {showHighlight ? (
        <>
          <p className="oe-menu-label">Highlight</p>
          <div className="oe-swatches" role="listbox" aria-label="Highlight">
            {HIGHLIGHTS.map((color) => (
              <button
                key={color.label}
                type="button"
                role="option"
                className="oe-swatch"
                aria-label={color.label === 'None' ? 'Remove highlight' : `${color.label} highlight`}
                style={{ background: color.value ?? 'var(--oe-surface)', border: '1px solid var(--oe-border)' }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (color.value) editor.chain().focus().setHighlight({ color: color.value }).run();
                  else editor.chain().focus().unsetHighlight().run();
                }}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
