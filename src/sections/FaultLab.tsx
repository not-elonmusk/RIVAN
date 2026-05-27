import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { faults } from '@/data/faults';
import { components } from '@/data/components';
import {
  FAULT_PHASES,
  type Component,
  type ComponentId,
  type ComponentVisualState,
  type Fault,
  type FaultId,
  type FaultTimelineStep,
} from '@/lib/types';
import { colors, fonts, motion as motionTokens } from '@/styles/tokens';
import { DefaultGlyph } from './Interface/glyphs/DefaultGlyph';

// ────────────────────────────────────────────────────────────────
// Lookups
// ────────────────────────────────────────────────────────────────

const componentById: Map<ComponentId, Component> = new Map(
  components.map((c) => [c.id, c]),
);

const faultById: Map<FaultId, Fault> = new Map(
  faults.map((f) => [f.id, f]),
);

// ────────────────────────────────────────────────────────────────
// Mini-schematic geometry (viewBox 0 0 1480 320)
// ────────────────────────────────────────────────────────────────

interface MiniRow {
  id: ComponentId;
  emphasis?: 'primary' | 'secondary';
  indent?: number;
}

interface MiniContainer {
  id: ComponentId;
  name: string;
  badge?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rows: MiniRow[];
}

interface MiniArrow {
  x1: number;
  x2: number;
  y: number;
}

interface MiniBondingDrop {
  x: number;
  y1: number;
  y2: number;
}

const MINI_CONTAINERS: MiniContainer[] = [
  {
    id: 'pv-string',
    name: 'PV field',
    badge: '× 80',
    x: 45, y: 135, width: 200, height: 70,
    rows: [
      { id: 'pv-string',      emphasis: 'primary'   },
      { id: 'field-dc-cable', emphasis: 'secondary' },
    ],
  },
  {
    id: 'field-combiner-box',
    name: 'String connection box',
    badge: '× 8',
    x: 295, y: 115, width: 220, height: 110,
    rows: [
      { id: 'field-combiner-box',      emphasis: 'primary'   },
      { id: 'gpv-string-fuse',         emphasis: 'secondary' },
      { id: 'combiner-spd-type2',      emphasis: 'secondary' },
      { id: 'combiner-isolator',       emphasis: 'secondary' },
      { id: 'combiner-string-monitor', emphasis: 'secondary' },
    ],
  },
  {
    id: 'main-dc-switchgear',
    name: 'Main DC switchgear',
    x: 565, y: 100, width: 240, height: 140,
    rows: [
      { id: 'main-dc-switchgear',   emphasis: 'primary'   },
      { id: 'feeder-dc-mccb',       emphasis: 'secondary' },
      { id: 'main-dc-busbar',       emphasis: 'secondary' },
      { id: 'main-dc-disconnector', emphasis: 'secondary' },
      { id: 'main-spd-type1-2',     emphasis: 'secondary' },
      { id: 'pv-side-imd',          emphasis: 'secondary' },
      { id: 'pv-bus-vi-meter',      emphasis: 'secondary' },
    ],
  },
  {
    id: 'dcdc-skid',
    name: 'DC/DC converter skid',
    badge: '4 × 250 kW',
    x: 855, y: 70, width: 280, height: 205,
    rows: [
      { id: 'dcdc-skid',              emphasis: 'primary'                  },
      { id: 'dcdc-module',            emphasis: 'primary',   indent: 10    },
      { id: 'input-ar-fuse',          emphasis: 'secondary', indent: 20    },
      { id: 'input-disconnector',     emphasis: 'secondary', indent: 20    },
      { id: 'input-contactor',        emphasis: 'secondary', indent: 20    },
      { id: 'pre-charge-circuit',     emphasis: 'secondary', indent: 20    },
      { id: 'input-emc-filter',       emphasis: 'secondary', indent: 20    },
      { id: 'dc-link-caps',           emphasis: 'secondary', indent: 20    },
      { id: 'sic-power-stage',        emphasis: 'secondary', indent: 20    },
      { id: 'output-inductor-filter', emphasis: 'secondary', indent: 20    },
      { id: 'reverse-block-diode',    emphasis: 'secondary', indent: 20    },
      { id: 'cabinet-temp-sensors',   emphasis: 'secondary', indent: 20    },
    ],
  },
  {
    id: 'output-mccb-uvr',
    name: 'Output protection',
    x: 1185, y: 90, width: 200, height: 180,
    rows: [
      { id: 'output-ar-fuse',      emphasis: 'secondary' },
      { id: 'output-contactor',    emphasis: 'secondary' },
      { id: 'discharge-circuit',   emphasis: 'secondary' },
      { id: 'output-mccb-uvr',     emphasis: 'primary'   },
      { id: 'output-disconnector', emphasis: 'secondary' },
      { id: 'output-spd-type2',    emphasis: 'secondary' },
      { id: 'output-side-imd',     emphasis: 'secondary' },
      { id: 'output-bus-vi-meter', emphasis: 'secondary' },
      { id: 'output-cable',        emphasis: 'secondary' },
    ],
  },
];

const MINI_ARROWS: MiniArrow[] = [
  { x1: 245,  x2: 295,  y: 170 },
  { x1: 515,  x2: 565,  y: 170 },
  { x1: 805,  x2: 855,  y: 170 },
  { x1: 1135, x2: 1185, y: 170 },
];

const MINI_BONDING_DROPS: MiniBondingDrop[] = [
  { x: 145,  y1: 205, y2: 280 },
  { x: 405,  y1: 225, y2: 280 },
  { x: 685,  y1: 240, y2: 280 },
  { x: 995,  y1: 275, y2: 280 },
  { x: 1285, y1: 270, y2: 280 },
];

interface MiniSatellite {
  id: ComponentId;
  x: number;
  y: number;
}

const MINI_SATELLITES: MiniSatellite[] = [
  { id: 'safety-plc',             x: 1160, y: 30 },
  { id: 'permissive-trip-wiring', x: 1160, y: 50 },
  { id: 'e-stop-loop',            x: 1160, y: 70 },
  { id: 'door-interlocks',        x: 1160, y: 90 },
];

const SAFETY_IDS: ComponentId[] = MINI_SATELLITES.map((s) => s.id);

// ────────────────────────────────────────────────────────────────
// Playback constants
// ────────────────────────────────────────────────────────────────

type Speed = '1x' | '0.5x' | '0.25x';

const SPEEDS: Speed[] = ['1x', '0.5x', '0.25x'];

const SPEED_DURATIONS: Record<Speed, number> = {
  '1x': 2400,
  '0.5x': 4800,
  '0.25x': 9600,
};

// Faults rendered in the UI. `second-earth-fault` (Phase 3 fault 5)
// and `output-short-to-ground` (Phase 3 fault 8) are hidden from
// this list — the data stays in faults.ts for future use. The
// numbered tags `<003.01>`-`<003.06>` reflect this visible order.
const VISIBLE_FAULT_IDS: FaultId[] = [
  'pv-string-short',
  'combiner-feeder-short',
  'lightning-surge',
  'first-earth-fault',
  'converter-semi-short',
  'electrolyser-process-trip',
];

// Sun symbol — six ticks at 60° intervals around a 14-px circle
// centred on (25, 170), starting 16 px from centre and extending
// 20 px out (4-px tick length).
const MINI_SUN_TICKS = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  return {
    x1: 25 + 16 * Math.cos(a),
    y1: 170 + 16 * Math.sin(a),
    x2: 25 + 20 * Math.cos(a),
    y2: 170 + 20 * Math.sin(a),
  };
});

// The plant is fully dead only at the safe step of the electrolyser
// process trip. Other faults either continue operating (string short,
// feeder short, lightning, first earth fault) or recover (converter
// semi short — modules 1/3/4 still running). Used by the sun and
// stack symbols below.
function plantFullyHaltedAtSafe(fault: Fault, step: FaultTimelineStep): boolean {
  return step.phase === 'safe' && fault.id === 'electrolyser-process-trip';
}

// ────────────────────────────────────────────────────────────────
// Section
// ────────────────────────────────────────────────────────────────

export function FaultLab() {
  const selectedFaultId = useAppStore((s) => s.selectedFault);
  const setSelectedFault = useAppStore((s) => s.setSelectedFault);
  const stepIndex = useAppStore((s) => s.faultStepIndex);
  const setStepIndex = useAppStore((s) => s.setFaultStepIndex);

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>('1x');
  // Ref instead of state so toggling doesn't re-fire the selectedFault effect.
  const userInteracted = useRef(false);

  const fault = selectedFaultId ? faultById.get(selectedFaultId) ?? null : null;

  // Auto-play on tile select (only before the user has taken manual control).
  useEffect(() => {
    if (selectedFaultId && !userInteracted.current) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [selectedFaultId]);

  // Auto-advance timer.
  useEffect(() => {
    if (!isPlaying || !fault) return;
    if (stepIndex >= FAULT_PHASES.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => {
      setStepIndex(stepIndex + 1);
    }, SPEED_DURATIONS[speed]);
    return () => clearTimeout(t);
  }, [isPlaying, fault, stepIndex, speed, setStepIndex]);

  // Keyboard shortcuts (global, but skipped while typing into inputs).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
          return;
        }
      }

      // 1-6: select the corresponding visible fault.
      if (e.key >= '1' && e.key <= '6') {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < VISIBLE_FAULT_IDS.length) {
          e.preventDefault();
          setSelectedFault(VISIBLE_FAULT_IDS[idx]);
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
        userInteracted.current = true;
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex(Math.max(0, stepIndex - 1));
        setIsPlaying(false);
        userInteracted.current = true;
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIndex(Math.min(FAULT_PHASES.length - 1, stepIndex + 1));
        setIsPlaying(false);
        userInteracted.current = true;
        return;
      }

      if (e.key === 'r' || e.key === 'R' || e.key === 'Escape') {
        // Don't preventDefault on Escape — the Inspector drawer also
        // closes on Escape and we want that to keep working.
        if (e.key !== 'Escape') e.preventDefault();
        setStepIndex(0);
        setIsPlaying(false);
        userInteracted.current = true;
        return;
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepIndex, setSelectedFault, setStepIndex]);

  const handleStepJump = (i: number) => {
    setStepIndex(i);
    setIsPlaying(false);
    userInteracted.current = true;
  };

  const handlePlayPause = () => {
    setIsPlaying((p) => !p);
    userInteracted.current = true;
  };

  const handleReset = () => {
    setStepIndex(0);
    setIsPlaying(false);
    userInteracted.current = true;
  };

  const handleSpeedChange = (s: Speed) => {
    setSpeed(s);
    userInteracted.current = true;
  };

  return (
    <section id="fault-lab" className="min-h-screen px-8 py-16">
      <div className="mx-auto max-w-[1600px] flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[12px] leading-none text-inkMuted">&lt;003&gt;</span>
          <span className="font-mono text-[12px] leading-none text-inkMuted">fault lab</span>
        </div>

        <FaultList
          selectedFaultId={selectedFaultId}
          onSelect={setSelectedFault}
        />
        <FaultPreview
          fault={fault}
          stepIndex={stepIndex}
          isPlaying={isPlaying}
          speed={speed}
          onStepJump={handleStepJump}
          onPlayPause={handlePlayPause}
          onReset={handleReset}
          onSpeedChange={handleSpeedChange}
        />
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────
// FaultList + FaultTile
// ────────────────────────────────────────────────────────────────

interface FaultListProps {
  selectedFaultId: FaultId | null;
  onSelect: (id: FaultId) => void;
}

function FaultList({ selectedFaultId, onSelect }: FaultListProps) {
  return (
    <div className="flex flex-row flex-wrap gap-3">
      {VISIBLE_FAULT_IDS.map((id, i) => {
        const f = faultById.get(id);
        if (!f) return null;
        return (
          <FaultTile
            key={id}
            fault={f}
            number={String(i + 1).padStart(2, '0')}
            selected={selectedFaultId === id}
            onClick={() => onSelect(id)}
          />
        );
      })}
    </div>
  );
}

interface FaultTileProps {
  fault: Fault;
  number: string;
  selected: boolean;
  onClick: () => void;
}

function FaultTile({ fault, number, selected, onClick }: FaultTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`text-left rounded-md px-3 py-2 border-[0.5px] border-border w-[200px] h-[56px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink transition-colors ${
        selected ? 'border-l-2 border-l-fault bg-surface' : 'hover:bg-border/30'
      }`}
      style={selected ? { backgroundColor: `${colors.fault}14` } : undefined}
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[10px] leading-none text-inkMuted">
          &lt;003.{number}&gt;
        </span>
        <span className="font-sans text-[13px] font-medium text-ink leading-tight line-clamp-2">
          {fault.name.engineer}
        </span>
      </div>
    </button>
  );
}

// ────────────────────────────────────────────────────────────────
// FaultPreview
// ────────────────────────────────────────────────────────────────

interface FaultPreviewProps {
  fault: Fault | null;
  stepIndex: number;
  isPlaying: boolean;
  speed: Speed;
  onStepJump: (i: number) => void;
  onPlayPause: () => void;
  onReset: () => void;
  onSpeedChange: (s: Speed) => void;
}

function FaultPreview({
  fault, stepIndex, isPlaying, speed,
  onStepJump, onPlayPause, onReset, onSpeedChange,
}: FaultPreviewProps) {
  if (!fault) return <EmptyPreview />;

  const step = fault.timeline[Math.min(stepIndex, fault.timeline.length - 1)];

  return (
    <div className="border-[0.5px] border-border rounded-md p-8 min-h-[480px] flex flex-col gap-6">
      <h3 className="font-sans text-[24px] font-medium text-ink leading-tight">
        {fault.name.engineer}
      </h3>

      <Block header="Scenario">
        <p className="font-sans text-[16px] text-ink leading-snug">
          {fault.summary.engineer}
        </p>
      </Block>

      <Block header="Primary components">
        <ChipList ids={fault.primaryComponents} />
      </Block>

      <Block header="Defended by">
        <ChipList ids={fault.defendedBy} />
      </Block>

      <MiniSchematic fault={fault} step={step} />

      <TimelineScrubber
        stepIndex={stepIndex}
        onJump={onStepJump}
      />

      <PlaybackControls
        isPlaying={isPlaying}
        onPlayPause={onPlayPause}
        onReset={onReset}
        speed={speed}
        onSpeedChange={onSpeedChange}
      />

      <div className="font-mono text-[10px] text-inkMuted">
        shortcuts: 1-6 fault · space play/pause · ←/→ step · R reset
      </div>

      <CaptionPanels fault={fault} step={step} stepIndex={stepIndex} />
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="border-[0.5px] border-border rounded-md p-8 min-h-[480px] flex flex-col items-center justify-center text-center gap-4">
      <span className="font-mono text-[11px] leading-none text-inkMuted">
        &lt;003 fault lab&gt;
      </span>
      <h3 className="font-sans text-[24px] font-medium text-ink max-w-[480px] leading-tight">
        Select a fault to see how the interface defends itself.
      </h3>
      <p className="font-mono text-[12px] text-inkMuted max-w-[480px] leading-snug">
        Eight scenarios drawn from the engineering answer. Each
        plays through six phases: steady, inception, detection,
        action, isolation, safe. Watch the schematic respond.
      </p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// MiniSchematic
// ────────────────────────────────────────────────────────────────

interface MiniSchematicProps {
  fault: Fault;
  step: FaultTimelineStep;
}

function MiniSchematic({ fault, step }: MiniSchematicProps) {
  const states = step.componentStates;
  const showSatellites = faultReferencesSafetyChain(fault);
  const arrowOpacities = computeArrowOpacities(states);
  const dimSourceAndSink = plantFullyHaltedAtSafe(fault, step);
  const sunFill = dimSourceAndSink ? colors.inkMuted : colors.pv;
  const stackFill = dimSourceAndSink ? colors.inkMuted : colors.surface;
  const stackOpacity = dimSourceAndSink ? 0.5 : 1;

  return (
    <svg
      role="img"
      viewBox="0 0 1480 320"
      className="w-full block"
    >
      <title>Fault Lab schematic: live container states for the current timeline step.</title>

      <defs>
        <marker
          id="fault-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path
            d="M2 1L8 5L2 9"
            fill="none"
            stroke="context-stroke"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>

      {/* Bonding bar */}
      <rect
        x={20} y={280} width={1390} height={14} rx={3}
        stroke={colors.earth} strokeWidth={0.5} fill={colors.surface}
      />
      <text
        x={715} y={291}
        textAnchor="middle"
        fontSize={10}
        fill={colors.inkMuted}
        fontFamily={fonts.mono}
      >
        Equipotential bonding network
      </text>

      {/* Bonding drops */}
      {MINI_BONDING_DROPS.map((d) => (
        <line
          key={d.x}
          x1={d.x} x2={d.x} y1={d.y1} y2={d.y2}
          stroke={colors.earth} strokeWidth={0.4}
          strokeDasharray="2 3"
        />
      ))}

      {/* Earth electrode */}
      <line x1={1240} x2={1240} y1={294} y2={304} stroke={colors.earth} strokeWidth={0.5} />
      <line x1={1228} x2={1252} y1={304} y2={304} stroke={colors.earth} strokeWidth={1} />
      <line x1={1232} x2={1248} y1={308} y2={308} stroke={colors.earth} strokeWidth={0.8} />
      <line x1={1236} x2={1244} y1={312} y2={312} stroke={colors.earth} strokeWidth={0.6} />
      <text
        x={1258} y={310}
        textAnchor="start"
        fontSize={9}
        fill={colors.inkMuted}
        fontFamily={fonts.mono}
      >
        Earth
      </text>

      {/* Containers */}
      {MINI_CONTAINERS.map((c) => (
        <MiniContainerBox
          key={c.id}
          container={c}
          states={states}
        />
      ))}

      {/* Chain arrows */}
      {MINI_ARROWS.map((a, i) => (
        <line
          key={i}
          x1={a.x1} x2={a.x2}
          y1={a.y} y2={a.y}
          stroke={colors.line}
          strokeWidth={0.8}
          opacity={arrowOpacities[i]}
          fill="none"
          markerEnd="url(#fault-arrow)"
        />
      ))}

      {/* Satellites — safety chain (conditional) */}
      {showSatellites && <MiniSatellites states={states} />}

      {/* Sun symbol — source. Dims to inkMuted when the plant is
          fully halted (electrolyser process trip, safe phase). */}
      <g>
        <circle cx={25} cy={170} r={14} fill={sunFill} />
        {MINI_SUN_TICKS.map((t, i) => (
          <line
            key={i}
            x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={sunFill} strokeWidth={1.5}
          />
        ))}
      </g>

      {/* Tier-1 outsourcing annotation around Container 4. Same
          intent as the Interface annotation, compact label. */}
      <rect
        x={859} y={74} width={272} height={197} rx={6}
        fill="none"
        stroke={colors.pv} strokeWidth={0.5}
        strokeDasharray="6 4"
        pointerEvents="none"
      />
      <text
        x={995} y={58} textAnchor="middle"
        fontSize={8}
        fill={colors.pv} fontFamily={fonts.mono}
        pointerEvents="none"
      >
        RIVAN to control
      </text>

      {/* Electrolyser stack symbol — sink. Sits to the right of
          Container 5; dims when disconnected at end of fault 6. */}
      <g style={{ opacity: stackOpacity }}>
        <rect x={1405} y={160} width={36} height={6}
          stroke={colors.ink} strokeWidth={0.5} fill={stackFill} />
        <rect x={1405} y={170} width={36} height={6}
          stroke={colors.ink} strokeWidth={0.5} fill={stackFill} />
        <rect x={1405} y={180} width={36} height={6}
          stroke={colors.ink} strokeWidth={0.5} fill={stackFill} />
      </g>
    </svg>
  );
}

// ────────────────────────────────────────────────────────────────
// MiniContainerBox
// ────────────────────────────────────────────────────────────────

interface MiniContainerBoxProps {
  container: MiniContainer;
  states: Partial<Record<ComponentId, ComponentVisualState>>;
}

function MiniContainerBox({ container, states }: MiniContainerBoxProps) {
  const { x, y, width, height, name, badge, rows } = container;
  const outline = aggregateContainerOutline(rows, states);

  return (
    <g>
      <rect
        x={x} y={y} width={width} height={height} rx={4}
        stroke={outline.stroke} strokeWidth={outline.strokeWidth}
        fill={colors.surface}
      />

      {/* Header label */}
      <text
        x={x + 8} y={y + 14}
        fontSize={11} fontWeight={500}
        fill={colors.ink}
        fontFamily={fonts.sans}
      >
        {name}
      </text>
      {badge && (
        <text
          x={x + width - 8} y={y + 14}
          textAnchor="end"
          fontSize={9}
          fill={colors.inkMuted}
          fontFamily={fonts.mono}
        >
          {badge}
        </text>
      )}

      {/* Header divider */}
      <line
        x1={x} x2={x + width} y1={y + 22} y2={y + 22}
        stroke={colors.border} strokeWidth={0.3}
      />

      {/* Rows */}
      {rows.map((row, i) => (
        <MiniRowText
          key={row.id}
          row={row}
          rowIndex={i}
          containerX={x}
          state={states[row.id] ?? 'nominal'}
        />
      ))}
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// MiniRowText
// ────────────────────────────────────────────────────────────────

interface MiniRowTextProps {
  row: MiniRow;
  rowIndex: number;
  containerX: number;
  state: ComponentVisualState;
}

function MiniRowText({ row, rowIndex, containerX, state }: MiniRowTextProps) {
  const c = componentById.get(row.id);
  if (!c) return null;

  const rowY = 22 + 12 + rowIndex * 14; // relative to container y
  const baseX = containerX + 8 + (row.indent ?? 0);
  const isPrimary = row.emphasis === 'primary';

  let fill: string = isPrimary ? colors.ink : colors.inkMuted;
  let opacity = 1;
  let pulse = false;
  let showUnderline = false;

  switch (state) {
    case 'active':   fill = colors.pv;    break;
    case 'faulted':  fill = colors.fault; pulse = true; break;
    case 'isolated': opacity = 0.3;       break;
    case 'alarmed':  fill = colors.pv;    showUnderline = true; break;
    case 'tripped':  fill = colors.safe;  break;
    case 'safe':     fill = colors.safe;  break;
    case 'nominal':
    default:         break;
  }

  const label = c.name.engineer;
  const underlineWidth = label.length * 5.5;

  const containerYTop = MINI_CONTAINERS.find((cc) => cc.rows.includes(row))?.y ?? 0;
  const absY = containerYTop + rowY;

  const textNode = pulse ? (
    <motion.text
      x={baseX} y={absY}
      fontSize={11}
      fill={fill}
      fontFamily={fonts.mono}
      animate={{ opacity: [0.8, 1, 0.8] }}
      transition={{ duration: 0.8, repeat: Infinity }}
    >
      {label}
    </motion.text>
  ) : (
    <text
      x={baseX} y={absY}
      fontSize={11}
      fill={fill}
      fontFamily={fonts.mono}
      opacity={opacity}
    >
      {label}
    </text>
  );

  return (
    <g>
      {textNode}
      {showUnderline && (
        <line
          x1={baseX} x2={baseX + underlineWidth}
          y1={absY + 2} y2={absY + 2}
          stroke={colors.pv}
          strokeWidth={0.5}
          strokeDasharray="2 2"
        />
      )}
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// MiniSatellites — safety chain group
// ────────────────────────────────────────────────────────────────

interface MiniSatellitesProps {
  states: Partial<Record<ComponentId, ComponentVisualState>>;
}

function MiniSatellites({ states }: MiniSatellitesProps) {
  return (
    <g>
      <text
        x={1140} y={18}
        textAnchor="start"
        fontSize={10}
        fill={colors.inkMuted}
        fontFamily={fonts.mono}
      >
        safety chain
      </text>
      {MINI_SATELLITES.map((sat) => {
        const c = componentById.get(sat.id);
        if (!c) return null;
        const state = states[sat.id] ?? 'nominal';
        const labelFill = satelliteFill(state);
        return (
          <g key={sat.id}>
            <DefaultGlyph
              x={sat.x}
              y={sat.y}
              state={state === 'nominal' ? 'nominal' : 'highlight'}
            />
            <text
              x={sat.x + 20} y={sat.y + 3}
              textAnchor="start"
              fontSize={9}
              fill={labelFill}
              fontFamily={fonts.mono}
            >
              {c.name.engineer}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function satelliteFill(state: ComponentVisualState): string {
  switch (state) {
    case 'active':
    case 'alarmed':  return colors.pv;
    case 'tripped':
    case 'safe':     return colors.safe;
    case 'faulted':  return colors.fault;
    case 'isolated': return colors.inkMuted;
    case 'nominal':
    default:         return colors.inkMuted;
  }
}

// ────────────────────────────────────────────────────────────────
// TimelineScrubber
// ────────────────────────────────────────────────────────────────

interface TimelineScrubberProps {
  stepIndex: number;
  onJump: (i: number) => void;
}

function TimelineScrubber({ stepIndex, onJump }: TimelineScrubberProps) {
  return (
    <div className="flex items-center gap-1">
      {FAULT_PHASES.map((phase, i) => {
        const isActive = i === stepIndex;
        const isPast = i < stepIndex;
        const baseClass = 'rounded-md font-mono text-[11px] flex items-center justify-center bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-ink';
        let stateClass = '';
        if (isActive) {
          stateClass = 'text-ink border-[1.5px] border-fault';
        } else if (isPast) {
          stateClass = 'text-inkMuted border-[0.5px] border-border';
        } else {
          stateClass = 'text-inkMuted border-[0.5px] border-border opacity-50';
        }
        return (
          <button
            key={phase}
            type="button"
            onClick={() => onJump(i)}
            aria-pressed={isActive}
            className={`${baseClass} ${stateClass}`}
            style={{ width: 84, height: 32 }}
          >
            {phase}
          </button>
        );
      })}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// PlaybackControls
// ────────────────────────────────────────────────────────────────

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  speed: Speed;
  onSpeedChange: (s: Speed) => void;
}

function PlaybackControls({ isPlaying, onPlayPause, onReset, speed, onSpeedChange }: PlaybackControlsProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onReset}
        aria-label="Reset to step 0"
        title="Reset to step 0"
        className="w-8 h-8 flex items-center justify-center rounded-md border-[0.5px] border-border text-ink hover:bg-border/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <RotateCcw size={14} />
      </button>

      <button
        type="button"
        onClick={onPlayPause}
        aria-label={isPlaying ? 'Pause timeline' : 'Play timeline'}
        className="w-8 h-8 flex items-center justify-center rounded-md border-[0.5px] border-border text-ink hover:bg-border/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        {isPlaying ? <Pause size={14} /> : <Play size={14} />}
      </button>

      <div className="flex items-center gap-1">
        {SPEEDS.map((s) => {
          const active = s === speed;
          return (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              aria-pressed={active}
              className={`font-mono text-[11px] px-2 py-1 rounded-md border-[0.5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                active ? 'border-ink text-ink' : 'border-border text-inkMuted'
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// CaptionPanels — single engineer-language caption per step
// ────────────────────────────────────────────────────────────────

interface CaptionPanelsProps {
  fault: Fault;
  step: FaultTimelineStep;
  stepIndex: number;
}

function CaptionPanels({ fault, step, stepIndex }: CaptionPanelsProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${fault.id}-${stepIndex}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15, ease: motionTokens.ease }}
      >
        <CaptionPanel header="caption" body={step.caption.engineer} />
      </motion.div>
    </AnimatePresence>
  );
}

function CaptionPanel({ header, body }: { header: string; body: string }) {
  return (
    <div className="border-[0.5px] border-border rounded-md p-4 flex flex-col gap-2">
      <span className="font-mono text-[11px] leading-none text-inkMuted">{header}</span>
      <p className="font-sans text-[14px] text-ink leading-snug">{body}</p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// State aggregation helpers
// ────────────────────────────────────────────────────────────────

function aggregateContainerOutline(
  rows: MiniRow[],
  states: Partial<Record<ComponentId, ComponentVisualState>>,
): { stroke: string; strokeWidth: number } {
  const rowStates = rows.map((r) => states[r.id]);
  if (rowStates.includes('faulted')) {
    return { stroke: colors.fault, strokeWidth: 1.5 };
  }
  if (rowStates.includes('tripped')) {
    return { stroke: colors.safe, strokeWidth: 1.5 };
  }
  return { stroke: colors.line, strokeWidth: 0.5 };
}

// Walk left to right; once any container shows tripped/isolated,
// arrows after that container dim. The break trigger is per spec —
// 'faulted' alone does NOT break the chain (the fault has not yet
// been cleared).
function computeArrowOpacities(
  states: Partial<Record<ComponentId, ComponentVisualState>>,
): number[] {
  const opacities: number[] = [];
  let downstreamOfBreak = false;
  for (let i = 0; i < MINI_CONTAINERS.length; i++) {
    if (i < MINI_CONTAINERS.length - 1) {
      opacities.push(downstreamOfBreak ? 0.2 : 1);
    }
    const breakHere = MINI_CONTAINERS[i].rows.some((r) => {
      const s = states[r.id];
      return s === 'tripped' || s === 'isolated';
    });
    if (breakHere) downstreamOfBreak = true;
  }
  return opacities;
}

function faultReferencesSafetyChain(fault: Fault): boolean {
  return fault.timeline.some((step) =>
    SAFETY_IDS.some((id) => id in step.componentStates),
  );
}

// ────────────────────────────────────────────────────────────────
// Shared helpers (carried over from Stage A)
// ────────────────────────────────────────────────────────────────

interface BlockProps {
  header: string;
  children: ReactNode;
}

function Block({ header, children }: BlockProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[12px] leading-none text-inkMuted">{header}</span>
      {children}
    </div>
  );
}

interface ChipListProps {
  ids: ComponentId[];
}

function ChipList({ ids }: ChipListProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => {
        const c = componentById.get(id);
        if (!c) return null;
        return (
          <span
            key={id}
            className="font-mono text-[11px] text-ink bg-surface border-[0.5px] border-border rounded-md px-2 py-1"
          >
            {c.name.engineer}
          </span>
        );
      })}
    </div>
  );
}
