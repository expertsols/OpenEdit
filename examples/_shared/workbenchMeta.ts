export type OutputMode = 'html' | 'json' | 'text';

export type ApiControlId =
  | 'getHtml'
  | 'getJson'
  | 'getText'
  | 'setHtml'
  | 'setJson'
  | 'clear'
  | 'focus'
  | 'undo'
  | 'redo'
  | 'destroy'
  | 'recreate';

export type ApiControl = {
  id: ApiControlId;
  label: string;
  group: 'read' | 'write' | 'history' | 'lifecycle';
};

/** Shared button catalog for Standard HTML and React examples (and future Playground). */
export const API_CONTROLS: ApiControl[] = [
  { id: 'getHtml', label: 'Get HTML', group: 'read' },
  { id: 'getJson', label: 'Get JSON', group: 'read' },
  { id: 'getText', label: 'Get Text', group: 'read' },
  { id: 'setHtml', label: 'Set Example HTML', group: 'write' },
  { id: 'setJson', label: 'Set Example JSON', group: 'write' },
  { id: 'clear', label: 'Clear', group: 'write' },
  { id: 'focus', label: 'Focus', group: 'write' },
  { id: 'undo', label: 'Undo', group: 'history' },
  { id: 'redo', label: 'Redo', group: 'history' },
  { id: 'destroy', label: 'Destroy', group: 'lifecycle' },
  { id: 'recreate', label: 'Recreate', group: 'lifecycle' },
];

export const OUTPUT_MODES: { id: OutputMode; label: string }[] = [
  { id: 'html', label: 'HTML' },
  { id: 'json', label: 'JSON' },
  { id: 'text', label: 'Text' },
];

export const WORKBENCH_COPY = {
  productName: 'OpenEdit',
  standard: {
    title: 'Standard HTML',
    description: 'OpenEdit using standard HTML, CSS and JavaScript — no framework required.',
  },
  react: {
    title: 'React',
    description: 'OpenEdit using the React integration over the same framework-neutral core.',
  },
  apiHeading: 'Editor API',
  outputHeading: 'Output',
  eventsHeading: 'Events',
} as const;

export type WorkbenchEvent = {
  id: number;
  at: string;
  type: string;
  detail?: string;
};

export function createEventLog(limit = 40) {
  let nextId = 1;
  let events: WorkbenchEvent[] = [];

  return {
    push(type: string, detail?: string): WorkbenchEvent {
      const entry: WorkbenchEvent = {
        id: nextId++,
        at: new Date().toLocaleTimeString(),
        type,
        detail,
      };
      events = [entry, ...events].slice(0, limit);
      return entry;
    },
    list(): WorkbenchEvent[] {
      return events;
    },
    clear(): void {
      events = [];
    },
  };
}

export function summarizeChange(text: string, max = 72): string {
  const compact = text.replace(/\s+/g, ' ').trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max - 1)}…`;
}
