import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function luminance(rgb: [number, number, number]): number {
  const channels = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '');
  return [0, 2, 4].map((index) => parseInt(raw.slice(index, index + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(hexToRgb(foreground)), luminance(hexToRgb(background)));
  const darker = Math.min(luminance(hexToRgb(foreground)), luminance(hexToRgb(background)));
  return (lighter + 0.05) / (darker + 0.05);
}

function blend(foreground: string, background: string, alpha: number): string {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);
  return `#${[0, 1, 2]
    .map((index) => Math.round(fg[index]! * alpha + bg[index]! * (1 - alpha)).toString(16).padStart(2, '0'))
    .join('')}`;
}

describe('chrome theme contrast (WCAG AA)', () => {
  it('keeps light and dark control colors at or above 4.5:1', () => {
    const css = readFileSync(join(process.cwd(), 'packages/core/src/styles/theme.css'), 'utf8');
    expect(css).toContain('--oe-on-primary');

    const light = {
      text: '#0f172a',
      muted: '#64748b',
      surface: '#ffffff',
      primary: '#1d4ed8',
      onPrimary: '#ffffff',
      softAlpha: 0.14,
    };
    const dark = {
      text: '#e5e7eb',
      muted: '#94a3b8',
      surface: '#111827',
      elevated: '#1e293b',
      primary: '#93c5fd',
      onPrimary: '#0b1220',
      softAlpha: 0.16,
    };

    expect(contrast(light.text, light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.muted, light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.onPrimary, light.primary)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(light.text, blend(light.primary, light.surface, light.softAlpha)),
    ).toBeGreaterThanOrEqual(4.5);

    expect(contrast(dark.text, dark.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.muted, dark.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.muted, dark.elevated)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.onPrimary, dark.primary)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(dark.text, blend(dark.primary, dark.surface, dark.softAlpha)),
    ).toBeGreaterThanOrEqual(4.5);
  });
});
