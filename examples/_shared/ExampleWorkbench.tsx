import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  API_CONTROLS,
  OUTPUT_MODES,
  WORKBENCH_COPY,
  createEventLog,
  summarizeChange,
  type ApiControlId,
  type OutputMode,
  type WorkbenchEvent,
} from './workbenchMeta';
import './example.css';

export type ExampleWorkbenchApi = {
  getHTML: () => string;
  getJSON: () => unknown;
  getText: () => string;
  setHTML: (html: string) => void;
  setJSON: (json: unknown) => void;
  clear: () => void;
  focus: () => void;
  undo: () => void;
  redo: () => void;
  destroy: () => void;
  recreate: () => void;
  isReady: () => boolean;
};

export type ExampleLiveOutput = {
  html: string;
  json: string;
  text: string;
};

type ExampleWorkbenchProps = {
  integration: 'standard' | 'react';
  editor: ReactNode;
  api: ExampleWorkbenchApi;
  exampleHtml: string;
  exampleJson: unknown;
  formatJson: (value: unknown) => string;
  live?: ExampleLiveOutput | null;
  onLogReady?: (log: (type: string, detail?: string) => void) => void;
};

/**
 * Shared interactive chrome for Standard HTML / React examples.
 * Playground can later reuse the same controls, inspector, and event log patterns.
 */
export function ExampleWorkbench({
  integration,
  editor,
  api,
  exampleHtml,
  exampleJson,
  formatJson,
  live,
  onLogReady,
}: ExampleWorkbenchProps) {
  const copy = WORKBENCH_COPY[integration];
  const eventLog = useMemo(() => createEventLog(), []);
  const [events, setEvents] = useState<WorkbenchEvent[]>([]);
  const [outputMode, setOutputMode] = useState<OutputMode>('html');
  const [pinned, setPinned] = useState<ExampleLiveOutput | null>(null);
  const [status, setStatus] = useState('');
  const ready = api.isReady();

  useEffect(() => {
    onLogReady?.((type, detail) => {
      eventLog.push(type, detail);
      setEvents(eventLog.list());
    });
  }, [eventLog, onLogReady]);

  const push = (type: string, detail?: string) => {
    eventLog.push(type, detail);
    setEvents(eventLog.list());
  };

  const source = pinned ?? live;
  const output =
    outputMode === 'json' ? (source?.json ?? '') : outputMode === 'text' ? (source?.text ?? '') : (source?.html ?? '');

  const run = (id: ApiControlId) => {
    if (!api.isReady() && id !== 'recreate') {
      setStatus('Editor is not available. Use Recreate.');
      return;
    }

    try {
      switch (id) {
        case 'getHtml': {
          const html = api.getHTML();
          setPinned({
            html,
            json: formatJson(api.getJSON()),
            text: api.getText(),
          });
          setOutputMode('html');
          push('getHTML', summarizeChange(html));
          setStatus('HTML shown in Output');
          break;
        }
        case 'getJson': {
          const json = formatJson(api.getJSON());
          setPinned({
            html: api.getHTML(),
            json,
            text: api.getText(),
          });
          setOutputMode('json');
          push('getJSON');
          setStatus('JSON shown in Output');
          break;
        }
        case 'getText': {
          const text = api.getText();
          setPinned({
            html: api.getHTML(),
            json: formatJson(api.getJSON()),
            text,
          });
          setOutputMode('text');
          push('getText', summarizeChange(text));
          setStatus('Text shown in Output');
          break;
        }
        case 'setHtml':
          setPinned(null);
          api.setHTML(exampleHtml);
          push('setHTML');
          setStatus('Example HTML applied');
          break;
        case 'setJson':
          setPinned(null);
          api.setJSON(exampleJson);
          push('setJSON');
          setStatus('Example JSON applied');
          break;
        case 'clear':
          setPinned(null);
          api.clear();
          push('clear');
          setStatus('Document cleared');
          break;
        case 'focus':
          api.focus();
          push('focus');
          setStatus('Editor focused');
          break;
        case 'undo':
          setPinned(null);
          api.undo();
          push('undo');
          setStatus('Undo');
          break;
        case 'redo':
          setPinned(null);
          api.redo();
          push('redo');
          setStatus('Redo');
          break;
        case 'destroy':
          api.destroy();
          setPinned(null);
          push('destroy');
          setStatus('Editor destroyed');
          break;
        case 'recreate':
          api.recreate();
          push('recreate');
          setStatus('Editor recreated');
          break;
        default:
          break;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Action failed';
      push('error', message);
      setStatus(message);
    }
  };

  return (
    <div className="ex">
      <p className="ex-brand">{WORKBENCH_COPY.productName}</p>
      <p className="ex-kicker">{copy.title}</p>
      <p className="ex-lead">{copy.description}</p>

      <div className="ex-editor">{editor}</div>

      <section className="ex-section" aria-label={WORKBENCH_COPY.apiHeading}>
        <h2>{WORKBENCH_COPY.apiHeading}</h2>
        <div className="ex-actions">
          {API_CONTROLS.map((control) => (
            <button
              key={control.id}
              type="button"
              disabled={!ready && control.id !== 'recreate'}
              onClick={() => run(control.id)}
            >
              {control.label}
            </button>
          ))}
        </div>
        <p className="ex-status" role="status">
          {status}
        </p>
      </section>

      <section className="ex-section" aria-label={WORKBENCH_COPY.outputHeading}>
        <h2>{WORKBENCH_COPY.outputHeading}</h2>
        <div className="ex-tabs" role="tablist" aria-label="Output format">
          {OUTPUT_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={outputMode === mode.id}
              onClick={() => setOutputMode(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <div className="ex-panel">
          <pre>{output || ' '}</pre>
        </div>
      </section>

      <section className="ex-section" aria-label={WORKBENCH_COPY.eventsHeading}>
        <h2>{WORKBENCH_COPY.eventsHeading}</h2>
        <div className="ex-events">
          <ol>
            {events.length === 0 ? (
              <li>No events yet.</li>
            ) : (
              events.map((event) => (
                <li key={event.id}>
                  <strong>{event.type}</strong>
                  {event.detail ? ` — ${event.detail}` : ''}
                  <span>{` · ${event.at}`}</span>
                </li>
              ))
            )}
          </ol>
        </div>
      </section>
    </div>
  );
}
