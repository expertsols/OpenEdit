import type { Editor } from '@tiptap/core';
import {
  calloutsPlugin,
  characterCountPlugin,
  createOpenEdit,
  embedsPlugin,
  findReplacePlugin,
  mentionsPlugin,
  readFileAsDataUrl,
  slashCommandsPlugin,
  type OpenEditHandle,
  type OpenEditInstance,
  type OpenEditProps,
} from '@openedit/core';

const DEFAULT_REACT_PLUGINS = [
  characterCountPlugin,
  calloutsPlugin,
  embedsPlugin,
  mentionsPlugin,
  slashCommandsPlugin,
  findReplacePlugin,
];
import '../../../core/src/styles/theme.css';
import '../../../core/src/styles/editor.css';
import '../../../core/src/styles/toolbar.css';
import '../../../core/src/styles/mobile.css';
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { OpenEditBubbleMenu } from './BubbleMenu';
import { ImageBar, ImageDialog } from './ImageDialog';
import { LinkDialog } from './LinkDialog';
import { MobileBottomBar, MobileFormatBar, MobileHeader } from './MobileToolbar';
import { TableMenu } from './TableMenu';
import { Toolbar } from './Toolbar';
import { useEditorUi } from './useEditorUi';
import { useKeyboardInset, useMediaQuery } from './useMediaQuery';

export type { OpenEditHandle };

/**
 * React adapter over the framework-neutral `createOpenEdit` core.
 * The document engine is owned by the core instance, not by React.
 */
export const OpenEdit = forwardRef<OpenEditHandle, OpenEditProps>(function OpenEdit(
  {
    content,
    theme = 'auto',
    placeholder = 'Start writing...',
    editable = true,
    autofocus = false,
    ariaLabel = 'Rich text editor',
    className,
    imageUpload,
    plugins,
    mentions,
    slashCommands,
    onChange,
    onError,
  },
  ref,
) {
  const onChangeRef = useRef(onChange);
  const onErrorRef = useRef(onError);
  const uploadRef = useRef(imageUpload);
  const pluginsRef = useRef(plugins);
  const mentionsRef = useRef(mentions);
  const slashCommandsRef = useRef(slashCommands);
  onChangeRef.current = onChange;
  onErrorRef.current = onError;
  uploadRef.current = imageUpload;
  pluginsRef.current = plugins;
  mentionsRef.current = mentions;
  slashCommandsRef.current = slashCommands;

  const canvasRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<OpenEditInstance | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [panel, setPanel] = useState<'link' | 'image' | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [status, setStatus] = useState('');
  const mobile = useMediaQuery('(max-width: 768px)');
  useKeyboardInset(mobile);

  useLayoutEffect(() => {
    const host = canvasRef.current;
    if (!host) return;

    const api = createOpenEdit({
      element: host,
      content,
      editable,
      autofocus,
      placeholder,
      ariaLabel,
      defaultPlugins: DEFAULT_REACT_PLUGINS,
      plugins: pluginsRef.current,
      mentions: mentionsRef.current,
      slashCommands: slashCommandsRef.current,
      imageUpload: (file) => (uploadRef.current ?? readFileAsDataUrl)(file),
      onChange: (change) => onChangeRef.current?.(change),
      onError: (error) => {
        onErrorRef.current?.(error);
        setStatus(error.message);
      },
    });

    apiRef.current = api;
    setEditor(api.getEditor());

    return () => {
      api.destroy();
      apiRef.current = null;
      setEditor(null);
    };
    // content / placeholder / autofocus are initial-only (documented behavior).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once per editor instance
  }, []);

  useEffect(() => {
    apiRef.current?.setEditable(editable);
  }, [editable]);

  useImperativeHandle(
    ref,
    () => ({
      getJSON: () => {
        const api = apiRef.current;
        if (!api) throw new Error('OpenEdit is not ready.');
        return api.getJSON();
      },
      setJSON: (json) => {
        apiRef.current?.setJSON(json);
      },
      getHTML: () => apiRef.current?.getHTML() ?? '',
      setHTML: (html) => {
        apiRef.current?.setHTML(html);
      },
      getText: () => apiRef.current?.getText() ?? '',
      setText: (text) => {
        apiRef.current?.setText(text);
      },
      focus: (position) => {
        apiRef.current?.focus(position);
      },
      clear: () => {
        apiRef.current?.clear();
      },
      undo: () => apiRef.current?.undo() ?? false,
      redo: () => apiRef.current?.redo() ?? false,
    }),
    [/* editor readiness tracked via apiRef */],
  );

  const ui = useEditorUi(editor);
  const closePanel = () => {
    setPanel(null);
    apiRef.current?.focus();
  };

  const onBack = () => {
    if (fullscreen) {
      setFullscreen(false);
      return;
    }
    editor?.view.dom.blur();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={['oe-shell', mobile ? 'oe-mobile' : 'oe-desktop', className].filter(Boolean).join(' ')}
      data-theme={theme}
      data-fullscreen={fullscreen ? 'true' : 'false'}
    >
      {editor ? (
        mobile ? (
          <>
            <MobileHeader fullscreen={fullscreen} onBack={onBack} onToggleFullscreen={() => setFullscreen((value) => !value)} />
            <MobileFormatBar
              editor={editor}
              ui={ui}
              fullscreen={fullscreen}
              onBack={onBack}
              onLink={() => setPanel('link')}
              onImage={() => setPanel('image')}
              onToggleFullscreen={() => setFullscreen((value) => !value)}
            />
          </>
        ) : (
          <Toolbar editor={editor} ui={ui} onLink={() => setPanel('link')} onImage={() => setPanel('image')} />
        )
      ) : null}
      {editor ? <TableMenu editor={editor} active={ui.inTable} /> : null}
      {editor ? <ImageBar editor={editor} ui={ui} onEdit={() => setPanel('image')} /> : null}
      <div className="oe-canvas">
        <div ref={canvasRef} className="oe-engine-host" />
      </div>
      <div className="oe-statusbar" data-oe-statusbar role="region" aria-label="Editor status">
        <div
          className="oe-statusbar__text"
          role="status"
          aria-live={status ? 'assertive' : 'polite'}
          aria-atomic="true"
          data-tone={status ? 'error' : undefined}
        >
          {status}
        </div>
        <div
          className="oe-statusbar__count"
          data-oe-wordcount
          aria-live="polite"
          aria-atomic="true"
          aria-label="Word and character count"
        />
        <span className="oe-statusbar__branding" aria-label="OpenEdit" title="OpenEdit">
          <svg
            className="oe-brand-mark"
            height="14"
            viewBox="0 0 86 14"
            width="86"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false"
          >
            <rect className="oe-brand-mark__badge" x="0" y="0.5" width="13" height="13" rx="3" />
            <text
              className="oe-brand-mark__badge-text"
              x="6.5"
              y="10"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="750"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              OE
            </text>
            <text
              className="oe-brand-mark__word"
              x="17"
              y="11"
              fontSize="11"
              fontWeight="650"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              letterSpacing="-0.02em"
            >
              OpenEdit
            </text>
          </svg>
        </span>
      </div>
      {editor && mobile ? (
        <MobileBottomBar
          editor={editor}
          ui={ui}
          fullscreen={fullscreen}
          onLink={() => setPanel('link')}
          onImage={() => setPanel('image')}
          onToggleFullscreen={() => setFullscreen((value) => !value)}
        />
      ) : null}
      {editor ? (
        <OpenEditBubbleMenu
          editor={editor}
          ui={ui}
          mobile={mobile}
          hidden={panel !== null}
          fullscreen={fullscreen}
          onLink={() => setPanel('link')}
          onToggleFullscreen={() => setFullscreen((value) => !value)}
        />
      ) : null}
      {editor ? <LinkDialog editor={editor} open={panel === 'link'} href={ui.linkHref} onClose={closePanel} /> : null}
      {editor ? (
        <ImageDialog
          editor={editor}
          open={panel === 'image'}
          ui={ui}
          imageUpload={(file) => (uploadRef.current ?? readFileAsDataUrl)(file)}
          onClose={closePanel}
          onError={setStatus}
        />
      ) : null}
    </div>
  );
});
