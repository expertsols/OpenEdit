import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReactOpenEditExample } from '../examples/react';
import { EXAMPLE_HTML, EXAMPLE_JSON, formatExampleJson } from '../examples/_shared/sampleContent';
import { API_CONTROLS, WORKBENCH_COPY, createEventLog, summarizeChange } from '../examples/_shared/workbenchMeta';

describe('example workbench utilities', () => {
  it('exposes shared sample content and API controls', () => {
    expect(EXAMPLE_JSON.type).toBe('doc');
    expect(EXAMPLE_HTML).toContain('setHTML');
    expect(formatExampleJson(EXAMPLE_JSON)).toContain('"type": "doc"');
    expect(API_CONTROLS.map((item) => item.id)).toEqual(
      expect.arrayContaining(['getHtml', 'setHtml', 'destroy', 'recreate']),
    );
    expect(WORKBENCH_COPY.standard.title).toBe('Standard HTML');
    expect(WORKBENCH_COPY.react.title).toBe('React');
  });

  it('logs events newest-first with a fixed limit', () => {
    const log = createEventLog(2);
    log.push('change', summarizeChange('hello world'));
    log.push('focus');
    log.push('clear');
    expect(log.list()).toHaveLength(2);
    expect(log.list()[0]?.type).toBe('clear');
    expect(log.list()[1]?.type).toBe('focus');
  });
});

describe('React interactive example', () => {
  it(
    'renders the React workbench and OpenEdit surface',
    async () => {
      render(<ReactOpenEditExample />);
      expect(screen.getByText('React')).toBeInTheDocument();
      expect(screen.getByText(/React integration/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Get HTML' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Destroy' })).toBeInTheDocument();
      await waitFor(
        () => {
          expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
        },
        { timeout: 10_000 },
      );
    },
    15_000,
  );
});

