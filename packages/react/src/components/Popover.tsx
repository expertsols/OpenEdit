import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ToolbarButton } from './ToolbarButton';
import { useMediaQuery } from './useMediaQuery';

type PopoverProps = {
  label: string;
  children: ReactNode;
  icon: ReactNode;
};

export function Popover({ label, children, icon }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const mobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const panel = open ? (
    <div
      ref={panelRef}
      id={panelId}
      className={mobile ? 'oe-popover-panel oe-popover-sheet' : 'oe-popover-panel'}
      role="dialog"
      aria-label={label}
    >
      <div
        className="oe-popover-body"
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.closest('input, select, textarea')) return;
          setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  ) : null;

  return (
    <div className="oe-popover" ref={rootRef}>
      <ToolbarButton label={label} pressed={open} onClick={() => setOpen((value) => !value)}>
        {icon}
      </ToolbarButton>
      {panel && mobile
        ? createPortal(
            <div className="oe-sheet-backdrop" onMouseDown={() => setOpen(false)}>
              <div className="oe-sheet-frame" onMouseDown={(event) => event.stopPropagation()}>
                {panel}
              </div>
            </div>,
            document.body,
          )
        : panel}
    </div>
  );
}
