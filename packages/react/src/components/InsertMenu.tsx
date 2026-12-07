import type { Editor } from '@tiptap/core';
import { insertDivider, insertTable, toggleCodeBlock, toggleQuote } from './commands';
import { CodeIcon, DividerIcon, ImageIcon, PlusIcon, QuoteIcon, TableIcon } from './icons';
import { Popover } from './Popover';

type InsertMenuProps = {
  editor: Editor;
  onImage: () => void;
};

export function InsertMenu({ editor, onImage }: InsertMenuProps) {
  return (
    <Popover label="Insert" icon={<PlusIcon />}>
      <button type="button" className="oe-menu-item" onMouseDown={(event) => event.preventDefault()} onClick={onImage}>
        <ImageIcon /> Image
      </button>
      <button
        type="button"
        className="oe-menu-item"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => insertTable(editor)}
      >
        <TableIcon /> Table
      </button>
      <button
        type="button"
        className="oe-menu-item"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => insertDivider(editor)}
      >
        <DividerIcon /> Divider
      </button>
      <button
        type="button"
        className="oe-menu-item"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => toggleQuote(editor)}
      >
        <QuoteIcon /> Quote
      </button>
      <button
        type="button"
        className="oe-menu-item"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => toggleCodeBlock(editor)}
      >
        <CodeIcon /> Code block
      </button>
    </Popover>
  );
}
