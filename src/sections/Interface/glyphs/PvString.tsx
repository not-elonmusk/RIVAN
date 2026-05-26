import { colors } from '@/styles/tokens';
import { glyphStateStyle, type GlyphState } from './_shared';

interface PvStringProps {
  x: number;
  y: number;
  state?: GlyphState;
}

// PV module glyph: thin rounded frame with three horizontal cell lines.
// ~24×24 footprint centred on (x, y).
export function PvString({ x, y, state = 'nominal' }: PvStringProps) {
  const s = glyphStateStyle[state];
  return (
    <g>
      <rect
        x={x - 12}
        y={y - 12}
        width={24}
        height={24}
        rx={2}
        ry={2}
        stroke={s.stroke}
        strokeWidth={s.strokeWidth}
        strokeOpacity={s.strokeOpacity}
        fill={colors.surface}
        fillOpacity={s.fillOpacity}
      />
      <line x1={x - 8} x2={x + 8} y1={y - 6} y2={y - 6} stroke={s.stroke} strokeWidth={s.strokeWidth} strokeOpacity={s.strokeOpacity} />
      <line x1={x - 8} x2={x + 8} y1={y}     y2={y}     stroke={s.stroke} strokeWidth={s.strokeWidth} strokeOpacity={s.strokeOpacity} />
      <line x1={x - 8} x2={x + 8} y1={y + 6} y2={y + 6} stroke={s.stroke} strokeWidth={s.strokeWidth} strokeOpacity={s.strokeOpacity} />
    </g>
  );
}
