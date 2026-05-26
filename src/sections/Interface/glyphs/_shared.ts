import { colors } from '@/styles/tokens';

export type GlyphState = 'nominal' | 'highlight' | 'dim';

export const glyphStateStyle = {
  nominal:   { stroke: colors.line,   strokeWidth: 0.5, fillOpacity: 1,   strokeOpacity: 1 },
  highlight: { stroke: colors.pv,     strokeWidth: 1.5, fillOpacity: 1,   strokeOpacity: 1 },
  dim:       { stroke: colors.border, strokeWidth: 0.5, fillOpacity: 0.6, strokeOpacity: 0.4 },
} as const;
