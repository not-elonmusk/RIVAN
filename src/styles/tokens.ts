// Single source of truth for raw token values used inside .tsx code.
// Tailwind classes are still preferred where possible; this file is
// for SVG strokes, Framer Motion animations, and anywhere the raw
// hex/px value is needed in TypeScript.

import type { ComponentStatus } from '@/lib/types';

export const colors = {
  bg:       '#F5F2EB',
  surface:  '#FFFFFF',
  ink:      '#111111',
  inkMuted: '#6B6862',
  line:     '#1A1A1A',
  border:   '#DCD7CB',
  pv:       '#E8A91C',
  bus:      '#C8531E',
  safe:     '#2F6F4E',
  fault:    '#B22C2C',
  earth:    '#4A4A47',
  link:     '#1F5FBF',  // discoverable blue for clickable text
} as const;

export type ColorToken = keyof typeof colors;

export const fonts = {
  sans: 'Inter, ui-sans-serif, system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

export const strokes = {
  diagram:  0.5,   // px — all schematic/diagram lines
  hairline: 1,     // px — card borders, dividers
  emphasis: 1.5,   // px — only for one-off emphasis, use sparingly
} as const;

export const motion = {
  // Standard transition for layer toggles, drawer open/close, etc.
  ease: [0.22, 1, 0.36, 1] as const,     // cubic-bezier, calm
  duration: {
    fast:   0.18,
    base:   0.28,
    slow:   0.45,
    pulse:  1.6,   // energy pulse loop
  },
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
} as const;

// Status chip colours for the inspector drawer.
// mandatory: someone could die / standards demand it       → fault red
// strongly-recommended: best practice, central spine       → bus coral
// conditional: it depends (OEM, voltage, site)             → pv amber
// optional: genuine upgrade, omittable                      → inkMuted
export const statusColor: Record<ComponentStatus, ColorToken> = {
  'mandatory':            'fault',
  'strongly-recommended': 'bus',
  'conditional':          'pv',
  'optional':             'inkMuted',
};
