import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { OpenEdit } from '@openedit/react';

function mockMatchMedia(matches: (query: string) => boolean) {
  window.matchMedia = (query: string) =>
    ({
      matches: matches(query),
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

describe('responsive UI', () => {
  beforeEach(() => {
    mockMatchMedia(() => false);
  });

  it('renders the desktop formatting toolbar', () => {
    render(<OpenEdit />);
    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' });
    expect(toolbar).toBeInTheDocument();
    expect(screen.queryByRole('toolbar', { name: 'Mobile actions' })).not.toBeInTheDocument();
    expect(within(toolbar).getByRole('button', { name: 'Bold' })).toBeInTheDocument();
    expect(within(toolbar).getByLabelText('Paragraph style')).toBeInTheDocument();
    expect(within(toolbar).getByRole('button', { name: 'Table' })).toBeInTheDocument();
  });

  it('keeps one More control in each intentional mobile toolbar', () => {
    mockMatchMedia((query) => query.includes('max-width'));
    render(<OpenEdit />);

    const formatBar = screen.getByRole('toolbar', { name: 'Mobile formatting' });
    const actions = screen.getByRole('toolbar', { name: 'Mobile actions' });
    expect(screen.queryByRole('toolbar', { name: 'Formatting' })).not.toBeInTheDocument();
    expect(within(formatBar).getAllByRole('button', { name: 'More formatting' })).toHaveLength(1);
    expect(within(actions).getAllByRole('button', { name: 'More formatting' })).toHaveLength(1);

    fireEvent.click(within(formatBar).getByRole('button', { name: 'More formatting' }));
    expect(screen.getByRole('button', { name: 'Numbered list' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Indent list' })).toBeInTheDocument();
  });
});
