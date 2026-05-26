import { colors } from '@/styles/tokens';
import { glyphStateStyle, type GlyphState } from './_shared';

interface DefaultGlyphProps {
  x: number;
  y: number;
  state?: GlyphState;
}

// Neutral placeholder: 32×16 rounded rectangle centred on (x, y).
// Every component without its own bespoke glyph renders as this.
export function DefaultGlyph({ x, y, state = 'nominal' }: DefaultGlyphProps) {
  const s = glyphStateStyle[state];
  return (
    <rect
      x={x - 16}
      y={y - 8}
      width={32}
      height={16}
      rx={4}
      ry={4}
      stroke={s.stroke}
      strokeWidth={s.strokeWidth}
      strokeOpacity={s.strokeOpacity}
      fill={colors.surface}
      fillOpacity={s.fillOpacity}
    />
  );
}
