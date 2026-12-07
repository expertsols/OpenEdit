import type { Editor } from '@tiptap/core';
import { keepSelection } from './ToolbarButton';

type TableMenuProps = {
  editor: Editor;
  active: boolean;
};

export function TableMenu({ editor, active }: TableMenuProps) {
  if (!active) return null;

  const run = (command: () => boolean) => {
    command();
  };

  const items: { label: string; run: () => boolean }[] = [
    { label: 'Add row', run: () => editor.chain().focus().addRowAfter().run() },
    { label: 'Delete row', run: () => editor.chain().focus().deleteRow().run() },
    { label: 'Add column', run: () => editor.chain().focus().addColumnAfter().run() },
    { label: 'Delete column', run: () => editor.chain().focus().deleteColumn().run() },
    { label: 'Header row', run: () => editor.chain().focus().toggleHeaderRow().run() },
    { label: 'Delete table', run: () => editor.chain().focus().deleteTable().run() },
  ];

  return (
    <div className="oe-context-bar" role="toolbar" aria-label="Table">
      <span className="oe-context-label">Table</span>
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          className="oe-button oe-button-text"
          onMouseDown={keepSelection}
          onClick={() => run(item.run)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
