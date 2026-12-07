import type { ReactNode } from 'react';

type IconProps = {
  size?: number;
};

function Svg({ size = 20, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function BoldIcon() {
  return (
    <Svg>
      <path d="M7 5h7a3.5 3.5 0 0 1 0 7H7z" />
      <path d="M7 12h8a3.5 3.5 0 0 1 0 7H7z" />
    </Svg>
  );
}

export function ItalicIcon() {
  return (
    <Svg>
      <path d="M19 4h-9" />
      <path d="M14 20H5" />
      <path d="M15 4 9 20" />
    </Svg>
  );
}

export function UnderlineIcon() {
  return (
    <Svg>
      <path d="M6 4v6a6 6 0 0 0 12 0V4" />
      <path d="M4 20h16" />
    </Svg>
  );
}

export function StrikeIcon() {
  return (
    <Svg>
      <path d="M16 5H8.5a3.5 3.5 0 0 0 0 7H18" />
      <path d="M4 12h16" />
      <path d="M8 19h7.5a3.5 3.5 0 0 0 0-7" />
    </Svg>
  );
}

export function CodeIcon() {
  return (
    <Svg>
      <path d="m8 8-4 4 4 4" />
      <path d="m16 8 4 4-4 4" />
    </Svg>
  );
}

export function LinkIcon() {
  return (
    <Svg>
      <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1" />
    </Svg>
  );
}

export function ImageIcon() {
  return (
    <Svg>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="m21 16-5-5-9 8" />
    </Svg>
  );
}

export function TableIcon() {
  return (
    <Svg>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M3 15h18" />
      <path d="M9 4v16" />
      <path d="M15 4v16" />
    </Svg>
  );
}

export function UndoIcon() {
  return (
    <Svg>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H12" />
    </Svg>
  );
}

export function RedoIcon() {
  return (
    <Svg>
      <path d="m15 14 5-5-5-5" />
      <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H12" />
    </Svg>
  );
}

export function PlusIcon() {
  return (
    <Svg>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </Svg>
  );
}

export function MoreIcon() {
  return (
    <Svg>
      <circle cx="6" cy="12" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="18" cy="12" r="1" fill="currentColor" />
    </Svg>
  );
}

export function QuoteIcon() {
  return (
    <Svg>
      <path d="M8 8H5.5A2.5 2.5 0 0 0 3 10.5V13h5V8z" />
      <path d="M16 8h-2.5A2.5 2.5 0 0 0 11 10.5V13h5V8z" />
      <path d="M8 13c0 3-1 5-4 6" />
      <path d="M16 13c0 3-1 5-4 6" />
    </Svg>
  );
}

export function DividerIcon() {
  return (
    <Svg>
      <path d="M4 12h16" />
    </Svg>
  );
}

export function ListIcon() {
  return (
    <Svg>
      <path d="M9 7h11" />
      <path d="M9 12h11" />
      <path d="M9 17h11" />
      <path d="M4 7h.01" />
      <path d="M4 12h.01" />
      <path d="M4 17h.01" />
    </Svg>
  );
}

export function OrderedListIcon() {
  return (
    <Svg>
      <path d="M10 7h10" />
      <path d="M10 12h10" />
      <path d="M10 17h10" />
      <path d="M4 7h2" />
      <path d="M4 12h2l-2 2h2" />
      <path d="M5 17H4v.5a1 1 0 0 0 1 1h1" />
    </Svg>
  );
}

export function AlignLeftIcon() {
  return (
    <Svg>
      <path d="M4 6h16" />
      <path d="M4 12h10" />
      <path d="M4 18h14" />
    </Svg>
  );
}

export function AlignCenterIcon() {
  return (
    <Svg>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M5 18h14" />
    </Svg>
  );
}

export function AlignRightIcon() {
  return (
    <Svg>
      <path d="M4 6h16" />
      <path d="M10 12h10" />
      <path d="M6 18h14" />
    </Svg>
  );
}

export function AlignJustifyIcon() {
  return (
    <Svg>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </Svg>
  );
}

export function ClearIcon() {
  return (
    <Svg>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="m7 7 1 13h8l1-13" />
    </Svg>
  );
}

export function BackIcon() {
  return (
    <Svg>
      <path d="M15 18 9 12l6-6" />
    </Svg>
  );
}

export function FullscreenIcon() {
  return (
    <Svg>
      <path d="M8 3H4v4" />
      <path d="M4 3l6 6" />
      <path d="M16 21h4v-4" />
      <path d="m20 21-6-6" />
    </Svg>
  );
}
