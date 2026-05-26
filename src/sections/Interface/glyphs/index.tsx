import type { ComponentId } from '@/lib/types';
import { PvString } from './PvString';
import { DefaultGlyph } from './DefaultGlyph';
import type { GlyphState } from './_shared';

export interface GlyphProps {
  id: ComponentId;
  x: number;
  y: number;
  state?: GlyphState;
}

// Dispatcher. Every ComponentId is listed explicitly so a future
// addition to the union must add a case here — the `satisfies never`
// in the default block is the compile-time exhaustiveness check.
export function Glyph({ id, x, y, state = 'nominal' }: GlyphProps) {
  switch (id) {
    case 'pv-string':              return <PvString     x={x} y={y} state={state} />;
    case 'field-combiner-box':     return <DefaultGlyph x={x} y={y} state={state} />;
    case 'gpv-string-fuse':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'combiner-spd-type2':     return <DefaultGlyph x={x} y={y} state={state} />;
    case 'combiner-isolator':      return <DefaultGlyph x={x} y={y} state={state} />;
    case 'field-dc-cable':         return <DefaultGlyph x={x} y={y} state={state} />;
    case 'combiner-string-monitor':return <DefaultGlyph x={x} y={y} state={state} />;
    case 'main-dc-switchgear':     return <DefaultGlyph x={x} y={y} state={state} />;
    case 'feeder-dc-mccb':         return <DefaultGlyph x={x} y={y} state={state} />;
    case 'main-dc-busbar':         return <DefaultGlyph x={x} y={y} state={state} />;
    case 'main-dc-disconnector':   return <DefaultGlyph x={x} y={y} state={state} />;
    case 'main-spd-type1-2':       return <DefaultGlyph x={x} y={y} state={state} />;
    case 'dcdc-skid':              return <DefaultGlyph x={x} y={y} state={state} />;
    case 'dcdc-module':            return <DefaultGlyph x={x} y={y} state={state} />;
    case 'input-ar-fuse':          return <DefaultGlyph x={x} y={y} state={state} />;
    case 'input-disconnector':     return <DefaultGlyph x={x} y={y} state={state} />;
    case 'pre-charge-circuit':     return <DefaultGlyph x={x} y={y} state={state} />;
    case 'input-contactor':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'input-emc-filter':       return <DefaultGlyph x={x} y={y} state={state} />;
    case 'dc-link-caps':           return <DefaultGlyph x={x} y={y} state={state} />;
    case 'sic-power-stage':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-inductor-filter': return <DefaultGlyph x={x} y={y} state={state} />;
    case 'reverse-block-diode':    return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-ar-fuse':         return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-contactor':       return <DefaultGlyph x={x} y={y} state={state} />;
    case 'discharge-circuit':      return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-mccb-uvr':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-disconnector':    return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-spd-type2':       return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-cable':           return <DefaultGlyph x={x} y={y} state={state} />;
    case 'equipotential-bonding':  return <DefaultGlyph x={x} y={y} state={state} />;
    case 'pv-side-imd':            return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-side-imd':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'earth-electrode':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'safety-plc':             return <DefaultGlyph x={x} y={y} state={state} />;
    case 'e-stop-loop':            return <DefaultGlyph x={x} y={y} state={state} />;
    case 'permissive-trip-wiring': return <DefaultGlyph x={x} y={y} state={state} />;
    case 'door-interlocks':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'pv-bus-vi-meter':        return <DefaultGlyph x={x} y={y} state={state} />;
    case 'output-bus-vi-meter':    return <DefaultGlyph x={x} y={y} state={state} />;
    case 'cabinet-temp-sensors':   return <DefaultGlyph x={x} y={y} state={state} />;
    default:
      // Compile-time exhaustiveness — adding a new ComponentId without
      // a case here will fail this assertion.
      id satisfies never;
      return <DefaultGlyph x={x} y={y} state={state} />;
  }
}
