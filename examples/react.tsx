import { useCallback, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { toPrettyJson, type OpenEditChange, type OpenEditJSON } from '@openedit/core';
import { OpenEdit, type OpenEditHandle } from '@openedit/react';
import '@openedit/core/styles/theme.css';
import { ExampleWorkbench, type ExampleLiveOutput } from './_shared/ExampleWorkbench';
import { EXAMPLE_HTML, EXAMPLE_JSON, formatExampleJson } from './_shared/sampleContent';
import { summarizeChange } from './_shared/workbenchMeta';

/**
 * Interactive React example — public OpenEdit React API over the shared core.
 * Open via `examples/react.html` during local development.
 */
export function ReactOpenEditExample() {
  const ref = useRef<OpenEditHandle>(null);
  const logRef = useRef<(type: string, detail?: string) => void>(() => undefined);
  const [mountId, setMountId] = useState(0);
  const [alive, setAlive] = useState(true);
  const [live, setLive] = useState<ExampleLiveOutput | null>(null);

  const onLogReady = useCallback((log: (type: string, detail?: string) => void) => {
    logRef.current = log;
  }, []);

  const onChange = useCallback((change: OpenEditChange) => {
    setLive({
      html: change.html,
      json: toPrettyJson(change.json),
      text: change.text,
    });
    logRef.current('change', summarizeChange(change.text));
  }, []);

  const api = useMemo(
    () => ({
      getHTML: () => {
        if (!ref.current) throw new Error('OpenEdit is not ready.');
        return ref.current.getHTML();
      },
      getJSON: () => {
        if (!ref.current) throw new Error('OpenEdit is not ready.');
        return ref.current.getJSON();
      },
      getText: () => {
        if (!ref.current) throw new Error('OpenEdit is not ready.');
        return ref.current.getText();
      },
      setHTML: (html: string) => ref.current?.setHTML(html),
      setJSON: (json: unknown) => ref.current?.setJSON(json as OpenEditJSON),
      clear: () => ref.current?.clear(),
      focus: () => ref.current?.focus('end'),
      undo: () => {
        ref.current?.undo();
      },
      redo: () => {
        ref.current?.redo();
      },
      destroy: () => {
        setAlive(false);
        setLive(null);
      },
      recreate: () => {
        setAlive(true);
        setMountId((value) => value + 1);
      },
      isReady: () => alive && ref.current != null,
    }),
    [alive],
  );

  return (
    <ExampleWorkbench
      integration="react"
      api={api}
      exampleHtml={EXAMPLE_HTML}
      exampleJson={EXAMPLE_JSON}
      formatJson={(value) => formatExampleJson(value as OpenEditJSON)}
      live={live}
      onLogReady={onLogReady}
      editor={
        alive ? (
          <OpenEdit
            key={mountId}
            ref={ref}
            content={EXAMPLE_JSON}
            theme="auto"
            placeholder="Start writing..."
            editable
            onChange={onChange}
          />
        ) : (
          <p className="ex-status">Editor destroyed. Click Recreate to mount again.</p>
        )
      }
    />
  );
}

const root = document.getElementById('root');
if (root) {
  document.body.classList.add('ex-page');
  createRoot(root).render(<ReactOpenEditExample />);
}

export default ReactOpenEditExample;
