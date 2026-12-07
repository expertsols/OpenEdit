import type { Editor } from '@tiptap/core';
import { useRef } from 'react';
import { clearFormatting, insertTable, setAlign, setBlock } from './commands';
import { ColorMenu } from './ColorMenu';
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ClearIcon,
  CodeIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  OrderedListIcon,
  RedoIcon,
  StrikeIcon,
  TableIcon,
  UnderlineIcon,
  UndoIcon,
} from './icons';
import { InsertMenu } from './InsertMenu';
import { Popover } from './Popover';
import { modKey, ToolbarButton, ToolbarGroup, ToolbarSeparator } from './ToolbarButton';
import type { EditorUiState } from './useEditorUi';

type ToolbarProps = {
  editor: Editor;
  ui: EditorUiState;
  onLink: () => void;
  onImage: () => void;
};

export function Toolbar({ editor, ui, onLink, onImage }: ToolbarProps) {
  const mod = modKey();
  const selection = useRef({ from: 1, to: 1 });
  const blockValue = ui.h1 ? '1' : ui.h2 ? '2' : ui.h3 ? '3' : 'paragraph';

  return (
    <div className="oe-toolbar" role="toolbar" aria-label="Formatting" aria-orientation="horizontal">
      <ToolbarGroup label="History">
        <ToolbarButton label="Undo" shortcut={`${mod}+Z`} disabled={!ui.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          <UndoIcon />
        </ToolbarButton>
        <ToolbarButton label="Redo" shortcut={`${mod}+Shift+Z`} disabled={!ui.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          <RedoIcon />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Style">
        <label className="oe-style-select">
          <span className="oe-sr">Paragraph style</span>
          <select
            aria-label="Paragraph style"
            value={blockValue}
            onMouseDown={() => {
              const { from, to } = editor.state.selection;
              selection.current = { from, to };
            }}
            onChange={(event) => {
              const value = event.target.value;
              editor.chain().focus().setTextSelection(selection.current).run();
              setBlock(editor, value === 'paragraph' ? 'paragraph' : (Number(value) as 1 | 2 | 3));
            }}
          >
            <option value="paragraph">Paragraph</option>
            <option value="1">Heading 1</option>
            <option value="2">Heading 2</option>
            <option value="3">Heading 3</option>
          </select>
        </label>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Marks">
        <ToolbarButton label="Bold" shortcut={`${mod}+B`} pressed={ui.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
          <BoldIcon />
        </ToolbarButton>
        <ToolbarButton label="Italic" shortcut={`${mod}+I`} pressed={ui.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <ItalicIcon />
        </ToolbarButton>
        <ToolbarButton label="Underline" shortcut={`${mod}+U`} pressed={ui.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <UnderlineIcon />
        </ToolbarButton>
        <ToolbarButton label="Strikethrough" shortcut={`${mod}+Shift+S`} pressed={ui.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <StrikeIcon />
        </ToolbarButton>
        <ToolbarButton label="Inline code" pressed={ui.code} onClick={() => editor.chain().focus().toggleCode().run()}>
          <CodeIcon />
        </ToolbarButton>
        <ToolbarButton label="Clear formatting" onClick={() => clearFormatting(editor)}>
          <ClearIcon />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Color">
        <Popover label="Text color" icon={<span className="oe-color-dot" aria-hidden="true" />}>
          <ColorMenu editor={editor} sections={['color']} />
        </Popover>
        <Popover label="Highlight" icon={<span className="oe-highlight-dot" aria-hidden="true" />}>
          <ColorMenu editor={editor} sections={['highlight']} />
        </Popover>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Alignment">
        <ToolbarButton label="Align left" pressed={ui.align === 'left'} onClick={() => setAlign(editor, 'left')}>
          <AlignLeftIcon />
        </ToolbarButton>
        <ToolbarButton label="Align center" pressed={ui.align === 'center'} onClick={() => setAlign(editor, 'center')}>
          <AlignCenterIcon />
        </ToolbarButton>
        <ToolbarButton label="Align right" pressed={ui.align === 'right'} onClick={() => setAlign(editor, 'right')}>
          <AlignRightIcon />
        </ToolbarButton>
        <ToolbarButton label="Justify" pressed={ui.align === 'justify'} onClick={() => setAlign(editor, 'justify')}>
          <AlignJustifyIcon />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Lists">
        <ToolbarButton label="Bullet list" pressed={ui.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <ListIcon />
        </ToolbarButton>
        <ToolbarButton label="Numbered list" pressed={ui.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <OrderedListIcon />
        </ToolbarButton>
        <ToolbarButton label="Indent list" disabled={!ui.canSink} onClick={() => editor.chain().focus().sinkListItem('listItem').run()}>
          <span className="oe-mini" aria-hidden="true">→</span>
        </ToolbarButton>
        <ToolbarButton label="Outdent list" disabled={!ui.canLift} onClick={() => editor.chain().focus().liftListItem('listItem').run()}>
          <span className="oe-mini" aria-hidden="true">←</span>
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Insert">
        <ToolbarButton label="Link" pressed={ui.link} onClick={onLink}>
          <LinkIcon />
        </ToolbarButton>
        <ToolbarButton label="Image" pressed={ui.image} onClick={onImage}>
          <ImageIcon />
        </ToolbarButton>
        <ToolbarButton label="Table" pressed={ui.inTable} onClick={() => insertTable(editor)}>
          <TableIcon />
        </ToolbarButton>
        <InsertMenu editor={editor} onImage={onImage} />
      </ToolbarGroup>
    </div>
  );
}
