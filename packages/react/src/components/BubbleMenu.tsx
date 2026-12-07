import type { Editor } from '@tiptap/core';
import { BubbleMenu as TiptapBubbleMenu } from '@tiptap/react/menus';
import { BoldIcon, ItalicIcon, LinkIcon, StrikeIcon, UnderlineIcon } from './icons';
import { MoreMenu } from './MoreMenu';
import { modKey, ToolbarButton, ToolbarSeparator } from './ToolbarButton';
import type { EditorUiState } from './useEditorUi';

type OpenEditBubbleMenuProps = {
  editor: Editor;
  ui: EditorUiState;
  mobile: boolean;
  hidden: boolean;
  fullscreen: boolean;
  onLink: () => void;
  onToggleFullscreen: () => void;
};

export function OpenEditBubbleMenu({
  editor,
  ui,
  mobile,
  hidden,
  fullscreen,
  onLink,
  onToggleFullscreen,
}: OpenEditBubbleMenuProps) {
  const mod = modKey();
  return (
    <TiptapBubbleMenu
      editor={editor}
      pluginKey="openeditBubbleMenu"
      className="oe-bubble"
      options={{ placement: 'top', offset: 8, strategy: 'fixed' }}
      appendTo={() => document.body}
      shouldShow={({ editor: current, from, to }) => {
        if (hidden || !current.isEditable) return false;
        if (from === to) return false;
        if (current.isActive('image')) return false;
        return true;
      }}
    >
      <div className="oe-bubble-bar" role="toolbar" aria-label="Selection formatting">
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
        <ToolbarSeparator />
        <ToolbarButton label="Link" pressed={ui.link} onClick={onLink}>
          <LinkIcon />
        </ToolbarButton>
        <MoreMenu editor={editor} ui={ui} mobile={mobile} fullscreen={fullscreen} onToggleFullscreen={onToggleFullscreen} />
      </div>
    </TiptapBubbleMenu>
  );
}
