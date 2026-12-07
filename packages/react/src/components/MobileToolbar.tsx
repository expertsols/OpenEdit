import type { Editor } from '@tiptap/core';
import { BackIcon, BoldIcon, ImageIcon, ItalicIcon, LinkIcon, ListIcon, RedoIcon, UnderlineIcon, UndoIcon } from './icons';
import { InsertMenu } from './InsertMenu';
import { MoreMenu } from './MoreMenu';
import { modKey, ToolbarButton, ToolbarGroup } from './ToolbarButton';
import type { EditorUiState } from './useEditorUi';

type MobileBarProps = {
  editor: Editor;
  ui: EditorUiState;
  fullscreen: boolean;
  onBack: () => void;
  onLink: () => void;
  onImage: () => void;
  onToggleFullscreen: () => void;
};

export function MobileHeader({ fullscreen, onBack, onToggleFullscreen }: Pick<MobileBarProps, 'fullscreen' | 'onBack' | 'onToggleFullscreen'>) {
  return (
    <header className="oe-mobile-header">
      <button type="button" className="oe-button" aria-label={fullscreen ? 'Exit fullscreen' : 'Back'} onClick={onBack}>
        <BackIcon />
      </button>
      <p className="oe-mobile-title">OpenEdit</p>
      <button type="button" className="oe-button" aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} aria-pressed={fullscreen} onClick={onToggleFullscreen}>
        <span className="oe-mini" aria-hidden="true">
          {fullscreen ? '↘' : '↗'}
        </span>
      </button>
    </header>
  );
}

export function MobileFormatBar({ editor, ui, fullscreen, onLink, onImage, onToggleFullscreen }: MobileBarProps) {
  const mod = modKey();
  return (
    <div className="oe-toolbar oe-toolbar-scroll" role="toolbar" aria-label="Mobile formatting" aria-orientation="horizontal">
      <ToolbarGroup label="History">
        <ToolbarButton label="Undo" shortcut={`${mod}+Z`} disabled={!ui.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          <UndoIcon />
        </ToolbarButton>
        <ToolbarButton label="Redo" shortcut={`${mod}+Shift+Z`} disabled={!ui.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          <RedoIcon />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarButton label="Bold" shortcut={`${mod}+B`} pressed={ui.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon />
      </ToolbarButton>
      <ToolbarButton label="Italic" shortcut={`${mod}+I`} pressed={ui.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon />
      </ToolbarButton>
      <ToolbarButton label="Underline" shortcut={`${mod}+U`} pressed={ui.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon />
      </ToolbarButton>
      <ToolbarButton label="Link" pressed={ui.link} onClick={onLink}>
        <LinkIcon />
      </ToolbarButton>
      <ToolbarButton label="Bullet list" pressed={ui.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <ListIcon />
      </ToolbarButton>
      <ToolbarButton label="Image" pressed={ui.image} onClick={onImage}>
        <ImageIcon />
      </ToolbarButton>
      <InsertMenu editor={editor} onImage={onImage} />
      <MoreMenu editor={editor} ui={ui} mobile fullscreen={fullscreen} onToggleFullscreen={onToggleFullscreen} />
    </div>
  );
}

export function MobileBottomBar({ editor, ui, fullscreen, onLink, onImage, onToggleFullscreen }: Omit<MobileBarProps, 'onBack'>) {
  return (
    <div className="oe-mobile-bottom" role="toolbar" aria-label="Mobile actions" aria-orientation="horizontal">
      <ToolbarButton label="Bold" pressed={ui.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon />
      </ToolbarButton>
      <ToolbarButton label="Italic" pressed={ui.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon />
      </ToolbarButton>
      <ToolbarButton label="Link" pressed={ui.link} onClick={onLink}>
        <LinkIcon />
      </ToolbarButton>
      <InsertMenu editor={editor} onImage={onImage} />
      <MoreMenu editor={editor} ui={ui} mobile fullscreen={fullscreen} onToggleFullscreen={onToggleFullscreen} />
    </div>
  );
}
