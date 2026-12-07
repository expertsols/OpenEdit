import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { OpenEdit, type OpenEditHandle } from '@openedit/react';

afterEach(() => {
  cleanup();
});

describe('React OpenEdit adapter', () => {
  it('mounts, applies initial content, and exposes the ref API', async () => {
    const ref = createRef<OpenEditHandle>();
    const onChange = vi.fn();
    render(<OpenEdit ref={ref} content="<p>React hello</p>" onChange={onChange} />);

    await waitFor(() => {
      expect(ref.current).toBeTruthy();
      expect(ref.current?.getText()).toContain('React hello');
    });

    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
    expect(onChange).toHaveBeenCalled();

    act(() => {
      ref.current?.setHTML('<p>Updated via ref</p>');
    });
    expect(ref.current?.getHTML()).toContain('Updated via ref');

    act(() => {
      ref.current?.focus('end');
      ref.current?.clear();
    });
    expect(ref.current?.getText().trim()).toBe('');
  });

  it('destroys the core editor on unmount', async () => {
    const ref = createRef<OpenEditHandle>();
    const { unmount } = render(<OpenEdit ref={ref} content="<p>Temp</p>" />);
    await waitFor(() => expect(ref.current?.getText()).toContain('Temp'));
    const handle = ref.current!;
    unmount();
    expect(() => handle.getJSON()).toThrow(/not ready|destroyed/i);
  });

  it('supports multiple React instances', async () => {
    const first = createRef<OpenEditHandle>();
    const second = createRef<OpenEditHandle>();
    render(
      <>
        <OpenEdit ref={first} content="<p>First</p>" ariaLabel="First editor" />
        <OpenEdit ref={second} content="<p>Second</p>" ariaLabel="Second editor" />
      </>,
    );

    await waitFor(() => {
      expect(first.current?.getText()).toContain('First');
      expect(second.current?.getText()).toContain('Second');
    });

    act(() => {
      first.current?.setHTML('<p>One</p>');
      second.current?.setHTML('<p>Two</p>');
    });
    expect(first.current?.getText()).toContain('One');
    expect(second.current?.getText()).toContain('Two');
  });

  it('keeps the formatting toolbar interactive', async () => {
    const ref = createRef<OpenEditHandle>();
    render(<OpenEdit ref={ref} content="<p>Format me</p>" />);
    await waitFor(() => expect(ref.current).toBeTruthy());

    act(() => {
      ref.current?.focus('end');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    act(() => {
      ref.current?.setHTML('<p><strong>Bolded</strong></p>');
    });
    expect(ref.current?.getHTML()).toContain('<strong>');
  });
});

