import type { Editor } from '@tiptap/core';
import { clearFormatting, insertDivider, setAlign, setBlock, toggleCodeBlock, toggleQuote } from './commands';
import { ColorMenu } from './ColorMenu';
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  ClearIcon,
  CodeIcon,
  DividerIcon,
  FullscreenIcon,
  ListIcon,
  MoreIcon,
  OrderedListIcon,
  QuoteIcon,
  StrikeIcon,
} from './icons';
import { Popover } from './Popover';
import { keepSelection, ToolbarButton } from './ToolbarButton';
import type { EditorUiState } from './useEditorUi';

type MoreMenuProps = {
  editor: Editor;
  ui: EditorUiState;
  mobile?: boolean;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
};

export function MoreMenu({ editor, ui, mobile = false, fullscreen = false, onToggleFullscreen }: MoreMenuProps) {
  return (
    <Popover label="More formatting" icon={<MoreIcon />}>
      <div className="oe-more-grid" onMouseDown={keepSelection}>
        <p className="oe-menu-label">Style</p>
        <div className="oe-choice-row" role="group" aria-label="Block style">
          <button type="button" className="oe-button oe-button-text" aria-pressed={ui.paragraph} onClick={() => setBlock(editor, 'paragraph')}>
            Paragraph
          </button>
          <button type="button" className="oe-button oe-button-text" aria-pressed={ui.h1} onClick={() => setBlock(editor, 1)}>
            H1
          </button>
          <button type="button" className="oe-button oe-button-text" aria-pressed={ui.h2} onClick={() => setBlock(editor, 2)}>
            H2
          </button>
          <button type="button" className="oe-button oe-button-text" aria-pressed={ui.h3} onClick={() => setBlock(editor, 3)}>
            H3
          </button>
        </div>
        <p className="oe-menu-label">Align</p>
        <div className="oe-choice-row" role="group" aria-label="Alignment">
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
        </div>
        <ColorMenu editor={editor} />
        {mobile ? (
          <>
            <p className="oe-menu-label">Lists</p>
            <div className="oe-choice-row" role="group" aria-label="Lists">
              <ToolbarButton
                label="Bullet list"
                pressed={ui.bullet}
                onClick={() => editor.chain().focus().toggleBulletList().run()}
              >
                <ListIcon />
              </ToolbarButton>
              <ToolbarButton
                label="Numbered list"
                pressed={ui.ordered}
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
              >
                <OrderedListIcon />
              </ToolbarButton>
              <ToolbarButton
                label="Indent list"
                disabled={!ui.canSink}
                onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
              >
                <span className="oe-mini" aria-hidden="true">
                  →
                </span>
              </ToolbarButton>
              <ToolbarButton
                label="Outdent list"
                disabled={!ui.canLift}
                onClick={() => editor.chain().focus().liftListItem('listItem').run()}
              >
                <span className="oe-mini" aria-hidden="true">
                  ←
                </span>
              </ToolbarButton>
            </div>
          </>
        ) : null}
        <div className="oe-menu-stack">
          <button type="button" className="oe-menu-item" aria-pressed={ui.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
            <StrikeIcon /> Strikethrough
          </button>
          <button type="button" className="oe-menu-item" aria-pressed={ui.code} onClick={() => editor.chain().focus().toggleCode().run()}>
            <CodeIcon /> Inline code
          </button>
          <button type="button" className="oe-menu-item" aria-pressed={ui.quote} onClick={() => toggleQuote(editor)}>
            <QuoteIcon /> Quote
          </button>
          <button type="button" className="oe-menu-item" aria-pressed={ui.codeBlock} onClick={() => toggleCodeBlock(editor)}>
            <CodeIcon /> Code block
          </button>
          <button type="button" className="oe-menu-item" onClick={() => insertDivider(editor)}>
            <DividerIcon /> Divider
          </button>
          <button type="button" className="oe-menu-item" onClick={() => clearFormatting(editor)}>
            <ClearIcon /> Clear formatting
          </button>
          {mobile && onToggleFullscreen ? (
            <button type="button" className="oe-menu-item" onClick={onToggleFullscreen}>
              <FullscreenIcon /> {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            </button>
          ) : null}
        </div>
      </div>
    </Popover>
  );
}
