import { useState } from 'react';
import { useAppStore, type InterfaceView } from '@/lib/store';
import { components } from '@/data/components';
import { standardCode } from '@/data/standards';
import type {
  Component,
  ComponentId,
  DiagramLayer,
} from '@/lib/types';
import { colors, fonts } from '@/styles/tokens';
import { Inspector } from './Inspector';

// ────────────────────────────────────────────────────────────────
// Data definitions — declared up front so the JSX below is a pure
// function of these constants.
// ────────────────────────────────────────────────────────────────

interface RowDef {
  id: ComponentId | null;
  label: string;
  emphasis?: 'primary' | 'secondary';
  indent?: number;
  annotation?: string;
}

interface ContainerDef {
  id: ComponentId;
  name: string;
  badge?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rows: RowDef[];
  anchorRight: { x: number; y: number };
}

interface SafetyLabelDef {
  id: ComponentId;
  x: number;
  label: string;
}

interface SafetyStripDef {
  x: number;
  y: number;
  width: number;
  height: number;
  header: string;
  labelY: number;
  labels: SafetyLabelDef[];
}

interface BondingBarDef {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  labelAt: { x: number; y: number };
}

interface ChainConn {
  x1: number;
  x2: number;
  y: number;
}

interface BondingDrop {
  x: number;
  y1: number;
  y2: number;
}

interface ControlConn {
  from: ComponentId;
  points: { x: number; y: number }[];
}

const CONTAINERS: ContainerDef[] = [
  {
    id: 'pv-string',
    name: 'PV field',
    badge: '× 80 strings',
    x: 20, y: 240, width: 200, height: 140,
    rows: [
      { id: 'pv-string',      label: 'PV string',         emphasis: 'primary'   },
      { id: 'field-dc-cable', label: 'DC cable, field',   emphasis: 'secondary' },
    ],
    anchorRight: { x: 220, y: 310 },
  },
  {
    id: 'field-combiner-box',
    name: 'Field combiner box',
    badge: '× 8 in field',
    x: 270, y: 200, width: 220, height: 220,
    rows: [
      { id: 'field-combiner-box',      label: 'Field combiner box',     emphasis: 'primary'   },
      { id: 'gpv-string-fuse',         label: 'gPV string fuse',        emphasis: 'secondary' },
      { id: 'combiner-spd-type2',      label: 'Type 2 DC SPD',          emphasis: 'secondary' },
      { id: 'combiner-isolator',       label: 'DC load-break isolator', emphasis: 'secondary' },
      { id: 'combiner-string-monitor', label: 'String current monitor', emphasis: 'secondary' },
    ],
    anchorRight: { x: 490, y: 310 },
  },
  {
    id: 'main-dc-switchgear',
    name: 'Main DC switchgear',
    x: 540, y: 180, width: 240, height: 260,
    rows: [
      { id: 'main-dc-switchgear',   label: 'Main DC switchgear',   emphasis: 'primary'   },
      { id: 'feeder-dc-mccb',       label: 'Feeder DC MCCB',       emphasis: 'secondary' },
      { id: 'main-dc-busbar',       label: 'Main DC busbar',       emphasis: 'secondary' },
      { id: 'main-dc-disconnector', label: 'Main DC disconnector', emphasis: 'secondary' },
      { id: 'main-spd-type1-2',     label: 'Type 1+2 DC SPD',      emphasis: 'secondary' },
      { id: 'pv-side-imd',          label: 'PV-side IMD',          emphasis: 'secondary' },
      { id: 'pv-bus-vi-meter',      label: 'PV bus V/I metering',  emphasis: 'secondary' },
    ],
    anchorRight: { x: 780, y: 310 },
  },
  {
    id: 'dcdc-skid',
    name: 'DC/DC converter skid',
    badge: '4 × 250 kW SiC',
    x: 830, y: 140, width: 280, height: 280,
    rows: [
      { id: 'dcdc-skid',              label: 'DC/DC converter skid',           emphasis: 'primary'                    },
      { id: 'dcdc-module',            label: 'DC/DC module',                   emphasis: 'primary',   indent: 12      },
      { id: 'input-ar-fuse',          label: 'Input aR fuse',                  emphasis: 'secondary', indent: 24      },
      { id: 'input-disconnector',     label: 'Input disconnector',             emphasis: 'secondary', indent: 24      },
      { id: 'input-contactor',        label: 'Input contactor',                emphasis: 'secondary', indent: 24      },
      { id: 'pre-charge-circuit',     label: 'Pre-charge circuit',             emphasis: 'secondary', indent: 24      },
      { id: 'input-emc-filter',       label: 'Input EMC filter',               emphasis: 'secondary', indent: 24      },
      { id: 'dc-link-caps',           label: 'DC link capacitors',             emphasis: 'secondary', indent: 24      },
      { id: 'sic-power-stage',        label: 'SiC power stage',                emphasis: 'secondary', indent: 24      },
      { id: 'output-inductor-filter', label: 'Output inductor & filter',       emphasis: 'secondary', indent: 24      },
      { id: 'reverse-block-diode',    label: 'Reverse-blocking diode',         emphasis: 'secondary', indent: 24      },
      { id: 'cabinet-temp-sensors',   label: 'Cabinet & busbar temp sensors',  emphasis: 'secondary', indent: 24      },
    ],
    anchorRight: { x: 1110, y: 310 },
  },
  {
    id: 'output-mccb-uvr',
    name: 'Output protection',
    x: 1160, y: 180, width: 200, height: 260,
    rows: [
      { id: 'output-ar-fuse',      label: 'Output aR fuse',           emphasis: 'secondary' },
      { id: 'output-contactor',    label: 'Output contactor',         emphasis: 'secondary' },
      { id: 'discharge-circuit',   label: 'Discharge circuit',        emphasis: 'secondary' },
      { id: 'output-mccb-uvr',     label: 'Motorised DC MCCB w/ UVR', emphasis: 'primary',   annotation: '← keystone' },
      { id: 'output-disconnector', label: 'Output disconnector',      emphasis: 'secondary' },
      { id: 'output-spd-type2',    label: 'Type 2 DC SPD, output',    emphasis: 'secondary' },
      { id: 'output-side-imd',     label: 'Output-side IMD',          emphasis: 'secondary' },
      { id: 'output-bus-vi-meter', label: 'Output bus V/I metering',  emphasis: 'secondary' },
      { id: 'output-cable',        label: 'Output cable',             emphasis: 'secondary' },
    ],
    anchorRight: { x: 1360, y: 310 },
  },
];

const SAFETY_STRIP: SafetyStripDef = {
  x: 540, y: 60, width: 820, height: 60,
  header: 'Safety controls',
  labelY: 92,
  labels: [
    { id: 'safety-plc',             x: 635,  label: 'Cat 3 PL d safety PLC'    },
    { id: 'e-stop-loop',            x: 825,  label: 'Plant E-stop loop'        },
    { id: 'permissive-trip-wiring', x: 1015, label: 'Permissive / trip wiring' },
    { id: 'door-interlocks',        x: 1205, label: 'Cabinet door interlocks'  },
  ],
};

const BONDING_BAR: BondingBarDef = {
  x: 20, y: 540, width: 1340, height: 28,
  label: 'Equipotential bonding network',
  labelAt: { x: 690, y: 558 },
};

const CHAIN_CONNECTIONS: ChainConn[] = [
  { x1: 220,  x2: 270,  y: 310 },
  { x1: 490,  x2: 540,  y: 310 },
  { x1: 780,  x2: 830,  y: 310 },
  { x1: 1110, x2: 1160, y: 310 },
  { x1: 1360, x2: 1380, y: 310 },
];

// Vertical bonding drops from each container bottom centre down to
// the bonding bar at y=540. Container 4 height was tightened to
// 280 → its bottom is now y=420.
const BONDING_DROPS: BondingDrop[] = [
  { x: 120,  y1: 380, y2: 540 },  // C1
  { x: 380,  y1: 420, y2: 540 },  // C2
  { x: 660,  y1: 440, y2: 540 },  // C3
  { x: 970,  y1: 420, y2: 540 },  // C4
  { x: 1260, y1: 440, y2: 540 },  // C5
];

// Dashed control polylines from safety-strip anchors down to the
// most-relevant container. Each polyline drops, jogs, then enters
// the container's top edge.
const CONTROL_CONNECTIONS: ControlConn[] = [
  {
    from: 'safety-plc',
    points: [{ x: 635, y: 120 }, { x: 635, y: 160 }, { x: 1260, y: 160 }, { x: 1260, y: 180 }],
  },
  {
    from: 'permissive-trip-wiring',
    points: [{ x: 1015, y: 120 }, { x: 1015, y: 170 }, { x: 1260, y: 170 }, { x: 1260, y: 180 }],
  },
  {
    from: 'door-interlocks',
    points: [{ x: 1205, y: 120 }, { x: 1205, y: 132 }, { x: 970, y: 132 }, { x: 970, y: 140 }],
  },
];

const LAYERS: DiagramLayer[] = ['energy', 'protection', 'control', 'bonding', 'standards'];

const componentById: Map<ComponentId, Component> = new Map(
  components.map((c) => [c.id, c]),
);

function rowVisible(id: ComponentId | null, active: Set<DiagramLayer>): boolean {
  if (!id) return true;
  const c = componentById.get(id);
  if (!c) return true;
  return c.visibleOnLayers.some((l) => active.has(l));
}

// ────────────────────────────────────────────────────────────────
// Section component
// ────────────────────────────────────────────────────────────────

interface HoverInfo {
  id: ComponentId;
  x: number;
  y: number;
}

export function Interface() {
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const activeLayers = useAppStore((s) => s.activeLayers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const language = useAppStore((s) => s.language);
  const selectedId = useAppStore((s) => s.selectedComponent);
  const setSelected = useAppStore((s) => s.setSelectedComponent);

  const [hovered, setHovered] = useState<HoverInfo | null>(null);

  const energyOn    = activeLayers.has('energy');
  const controlOn   = activeLayers.has('control');
  const bondingOn   = activeLayers.has('bonding');
  const standardsOn = activeLayers.has('standards');

  const onHover = (info: HoverInfo) => setHovered(info);
  const onUnhover = () => setHovered(null);

  return (
    <section id="interface" className="min-h-screen px-8 py-16">
      <div className="mx-auto max-w-7xl flex flex-col gap-6">
        <div className="flex items-start justify-between gap-8 flex-wrap">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[12px] leading-none text-inkMuted">&lt;002&gt;</span>
            <span className="font-mono text-[12px] leading-none text-inkMuted">interface</span>
          </div>

          <div className="flex items-center gap-6">
            <ViewToggle view={view} setView={setView} />
            <div className="flex items-center gap-2">
              {LAYERS.map((layer) => (
                <LayerChip
                  key={layer}
                  layer={layer}
                  active={activeLayers.has(layer)}
                  onClick={() => toggleLayer(layer)}
                />
              ))}
            </div>
          </div>
        </div>

        <svg role="img" viewBox="0 0 1480 720" className="w-full block">
          <title>Schematic: PV strings to electrolyser DC terminals via main switchgear and modular DC/DC conversion.</title>

          <defs>
            <marker
              id="arrow"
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

          {/* Bonding bar + earth electrode + their (toggleable) drops */}
          <BondingBar
            def={BONDING_BAR}
            selected={selectedId === 'equipotential-bonding'}
            onSelect={() => setSelected('equipotential-bonding')}
            onHover={onHover}
            onUnhover={onUnhover}
          />
          <EarthElectrode
            selected={selectedId === 'earth-electrode'}
            onSelect={() => setSelected('earth-electrode')}
            onHover={onHover}
            onUnhover={onUnhover}
          />
          {bondingOn && (
            <g>
              {BONDING_DROPS.map((d) => (
                <line
                  key={d.x}
                  x1={d.x} x2={d.x} y1={d.y1} y2={d.y2}
                  stroke={colors.earth} strokeWidth={0.5}
                  strokeDasharray="3 3"
                />
              ))}
            </g>
          )}

          {/* Containers */}
          {CONTAINERS.map((def) => (
            <ContainerBox
              key={def.id}
              def={def}
              activeLayers={activeLayers}
              selectedId={selectedId}
              hoveredId={hovered?.id ?? null}
              onSelect={setSelected}
              onHover={onHover}
              onUnhover={onUnhover}
              showStandards={standardsOn}
            />
          ))}

          {/* Sentinel — to electrolyser */}
          <Sentinel />

          {/* Chain arrows — energy layer */}
          {energyOn && CHAIN_CONNECTIONS.map((c, i) => (
            <ChainArrow key={i} conn={c} />
          ))}

          {/* Control connections — dashed polylines from safety strip */}
          {controlOn && CONTROL_CONNECTIONS.map((c) => (
            <polyline
              key={c.from}
              points={c.points.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={colors.inkMuted}
              strokeWidth={0.5}
              strokeDasharray="3 3"
            />
          ))}

          {/* Safety strip (top) */}
          <SafetyStrip
            def={SAFETY_STRIP}
            selectedId={selectedId}
            hoveredId={hovered?.id ?? null}
            onSelect={setSelected}
            onHover={onHover}
            onUnhover={onUnhover}
          />

          {/* Tooltip — rendered last so it floats on top */}
          {hovered && <HoverTooltip info={hovered} language={language} />}
        </svg>
      </div>

      <Inspector />
    </section>
  );
}

// ────────────────────────────────────────────────────────────────
// ContainerBox
// ────────────────────────────────────────────────────────────────

interface ContainerBoxProps {
  def: ContainerDef;
  activeLayers: Set<DiagramLayer>;
  selectedId: ComponentId | null;
  hoveredId: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  onHover: (info: HoverInfo) => void;
  onUnhover: () => void;
  showStandards: boolean;
}

function ContainerBox({
  def, activeLayers, selectedId, hoveredId,
  onSelect, onHover, onUnhover, showStandards,
}: ContainerBoxProps) {
  const { x, y, width, height, name, badge, rows, id } = def;
  const headerCentre = { x: x + width / 2, y: y + 18 };
  const headerHovered = hoveredId === id;
  const headerSelected = selectedId === id;

  return (
    <g>
      <rect
        x={x} y={y} width={width} height={height} rx={6}
        stroke={colors.line} strokeWidth={0.5} fill={colors.surface}
      />

      {/* Header band — clickable */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelect(id)}
        onMouseEnter={() => onHover({ id, x: headerCentre.x, y: headerCentre.y })}
        onMouseLeave={onUnhover}
      >
        <rect
          x={x} y={y} width={width} height={28}
          rx={6} ry={6}
          fill={headerSelected || headerHovered ? `${colors.pv}1F` : 'transparent'}
        />
        <text
          x={x + 12} y={y + 18}
          fontSize={12} fontWeight={500}
          fill={colors.ink} fontFamily={fonts.sans}
        >
          {name}
        </text>
        {badge && (
          <text
            x={x + width - 12} y={y + 18}
            textAnchor="end" fontSize={10}
            fill={colors.inkMuted} fontFamily={fonts.mono}
          >
            {badge}
          </text>
        )}
      </g>

      <line
        x1={x} x2={x + width} y1={y + 28} y2={y + 28}
        stroke={colors.border} strokeWidth={0.5}
      />

      {rows.map((row, i) => (
        <RowText
          key={row.id ?? `row-${i}`}
          row={row}
          rowIndex={i}
          containerX={x}
          containerWidth={width}
          containerY={y}
          activeLayers={activeLayers}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelect={onSelect}
          onHover={onHover}
          onUnhover={onUnhover}
          showStandards={showStandards}
          showSkidDivider={id === 'dcdc-skid' && i === 0}
        />
      ))}
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// RowText
// ────────────────────────────────────────────────────────────────

interface RowTextProps {
  row: RowDef;
  rowIndex: number;
  containerX: number;
  containerWidth: number;
  containerY: number;
  activeLayers: Set<DiagramLayer>;
  selectedId: ComponentId | null;
  hoveredId: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  onHover: (info: HoverInfo) => void;
  onUnhover: () => void;
  showStandards: boolean;
  showSkidDivider: boolean;
}

function RowText({
  row, rowIndex, containerX, containerWidth, containerY,
  activeLayers, selectedId, hoveredId,
  onSelect, onHover, onUnhover, showStandards, showSkidDivider,
}: RowTextProps) {
  const rowY = containerY + 28 + 14 + rowIndex * 18;
  const baseX = containerX + 12 + (row.indent ?? 0);
  const visible = rowVisible(row.id, activeLayers);
  const isSelected = row.id !== null && selectedId === row.id;
  const isHovered = row.id !== null && hoveredId === row.id;
  const isPrimary = row.emphasis === 'primary';

  let fill: string;
  if (isSelected) fill = colors.pv;
  else if (isHovered) fill = colors.ink;
  else fill = isPrimary ? colors.ink : colors.inkMuted;

  const standardId = row.id ? componentById.get(row.id)?.governingStandardIds[0] : undefined;
  const stdLabel = standardId ? standardCode[standardId] : null;

  const handleEnter = row.id
    ? () => onHover({ id: row.id!, x: containerX + containerWidth / 2, y: rowY })
    : undefined;
  const handleClick = row.id ? () => onSelect(row.id!) : undefined;

  return (
    <g
      opacity={visible ? 1 : 0}
      pointerEvents={visible && row.id ? 'auto' : 'none'}
      style={row.id ? { cursor: 'pointer' } : undefined}
      onMouseEnter={handleEnter}
      onMouseLeave={row.id ? onUnhover : undefined}
      onClick={handleClick}
    >
      <text
        x={baseX} y={rowY}
        fontSize={11} fontFamily={fonts.mono}
        fill={fill}
      >
        {row.label}
        {row.annotation && (
          <tspan dx={8} fontSize={9} fill={colors.inkMuted}>
            {row.annotation}
          </tspan>
        )}
        {showStandards && stdLabel && isPrimary && (
          <tspan dx={8} fontSize={9} fill={colors.inkMuted}>
            {stdLabel}
          </tspan>
        )}
      </text>
      {showSkidDivider && (
        <line
          x1={containerX + 12} x2={containerX + containerWidth - 12}
          y1={rowY + 9} y2={rowY + 9}
          stroke={colors.border} strokeWidth={0.5}
          strokeDasharray="2 3"
        />
      )}
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// SafetyStrip
// ────────────────────────────────────────────────────────────────

interface SafetyStripProps {
  def: SafetyStripDef;
  selectedId: ComponentId | null;
  hoveredId: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  onHover: (info: HoverInfo) => void;
  onUnhover: () => void;
}

function SafetyStrip({
  def, selectedId, hoveredId, onSelect, onHover, onUnhover,
}: SafetyStripProps) {
  const { x, y, width, height, header, labelY, labels } = def;
  return (
    <g>
      <rect
        x={x} y={y} width={width} height={height} rx={6}
        stroke={colors.inkMuted} strokeWidth={0.5} fill={colors.surface}
      />
      <text
        x={x + 12} y={y + 18}
        fontSize={11} fill={colors.inkMuted} fontFamily={fonts.mono}
      >
        {header}
      </text>
      {labels.map((l) => {
        const isSelected = selectedId === l.id;
        const isHovered = hoveredId === l.id;
        let fill: string;
        if (isSelected) fill = colors.pv;
        else if (isHovered) fill = colors.ink;
        else fill = colors.inkMuted;
        return (
          <g
            key={l.id}
            style={{ cursor: 'pointer' }}
            onClick={() => onSelect(l.id)}
            onMouseEnter={() => onHover({ id: l.id, x: l.x, y: labelY })}
            onMouseLeave={onUnhover}
          >
            <text
              x={l.x} y={labelY}
              textAnchor="middle"
              fontSize={11} fill={fill} fontFamily={fonts.mono}
            >
              {l.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// BondingBar
// ────────────────────────────────────────────────────────────────

interface BondingBarProps {
  def: BondingBarDef;
  selected: boolean;
  onSelect: () => void;
  onHover: (info: HoverInfo) => void;
  onUnhover: () => void;
}

function BondingBar({ def, selected, onSelect, onHover, onUnhover }: BondingBarProps) {
  const { x, y, width, height, label, labelAt } = def;
  return (
    <g
      style={{ cursor: 'pointer' }}
      onClick={onSelect}
      onMouseEnter={() => onHover({ id: 'equipotential-bonding', x: labelAt.x, y: labelAt.y })}
      onMouseLeave={onUnhover}
    >
      <rect
        x={x} y={y} width={width} height={height} rx={4}
        stroke={selected ? colors.pv : colors.earth} strokeWidth={selected ? 1 : 0.5}
        fill={colors.surface}
      />
      <text
        x={labelAt.x} y={labelAt.y}
        textAnchor="middle"
        fontSize={11} fill={colors.inkMuted} fontFamily={fonts.mono}
      >
        {label}
      </text>
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// EarthElectrode
// ────────────────────────────────────────────────────────────────

interface EarthElectrodeProps {
  selected: boolean;
  onSelect: () => void;
  onHover: (info: HoverInfo) => void;
  onUnhover: () => void;
}

function EarthElectrode({ selected, onSelect, onHover, onUnhover }: EarthElectrodeProps) {
  const stroke = selected ? colors.pv : colors.earth;
  return (
    <g
      style={{ cursor: 'pointer' }}
      onClick={onSelect}
      onMouseEnter={() => onHover({ id: 'earth-electrode', x: 1342, y: 600 })}
      onMouseLeave={onUnhover}
    >
      <line x1={1320} x2={1320} y1={568} y2={590} stroke={stroke} strokeWidth={1} />
      <line x1={1305} x2={1335} y1={590} y2={590} stroke={stroke} strokeWidth={1.5} />
      <line x1={1310} x2={1330} y1={596} y2={596} stroke={stroke} strokeWidth={1.2} />
      <line x1={1315} x2={1325} y1={602} y2={602} stroke={stroke} strokeWidth={1} />
      <text
        x={1342} y={600}
        textAnchor="start"
        fontSize={10} fill={colors.inkMuted} fontFamily={fonts.mono}
      >
        Earth electrode
      </text>
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// Sentinel + ChainArrow + HoverTooltip
// ────────────────────────────────────────────────────────────────

function Sentinel() {
  return (
    <g pointerEvents="none">
      <rect
        x={1380} y={290} width={60} height={40} rx={4}
        stroke={colors.inkMuted} strokeWidth={0.5} strokeDasharray="3 3"
        fill="none"
      />
      <text
        x={1410} y={313}
        textAnchor="middle"
        fontSize={10} fill={colors.inkMuted} fontFamily={fonts.mono}
      >
        to electrolyser
      </text>
    </g>
  );
}

function ChainArrow({ conn }: { conn: ChainConn }) {
  return (
    <line
      x1={conn.x1} x2={conn.x2}
      y1={conn.y} y2={conn.y}
      stroke={colors.line} strokeWidth={1}
      fill="none"
      markerEnd="url(#arrow)"
    />
  );
}

interface HoverTooltipProps {
  info: HoverInfo;
  language: 'engineer' | 'plain';
}

function HoverTooltip({ info, language }: HoverTooltipProps) {
  const c = componentById.get(info.id);
  if (!c) return null;
  const text = c.hoverNote?.[language] ?? c.name[language];
  const charW = 6.6;
  const padX = 8;
  const width = Math.max(80, text.length * charW + padX * 2);
  const height = 20;
  const rectX = info.x - width / 2;
  const rectY = info.y - height - 12;
  return (
    <g pointerEvents="none">
      <rect
        x={rectX} y={rectY} width={width} height={height} rx={4}
        fill={colors.surface}
        stroke={colors.border} strokeWidth={1}
      />
      <text
        x={info.x} y={rectY + 14}
        textAnchor="middle"
        fontSize={11} fill={colors.ink} fontFamily={fonts.mono}
      >
        {text}
      </text>
    </g>
  );
}

// ────────────────────────────────────────────────────────────────
// Toolbar controls (carried over from Phase 4)
// ────────────────────────────────────────────────────────────────

interface ViewToggleProps {
  view: InterfaceView;
  setView: (v: InterfaceView) => void;
}

function ViewToggle({ view, setView }: ViewToggleProps) {
  return (
    <div className="flex items-center font-mono text-[12px]">
      <button
        type="button"
        onClick={() => setView('schematic')}
        className={`px-3 py-1 ${view === 'schematic' ? 'text-ink' : 'text-inkMuted'} focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm`}
      >
        schematic
      </button>
      <span className="h-4 w-px bg-border" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setView('skid')}
        className={`px-3 py-1 ${view === 'skid' ? 'text-ink' : 'text-inkMuted'} focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm`}
      >
        skid cutaway
      </button>
    </div>
  );
}

interface LayerChipProps {
  layer: DiagramLayer;
  active: boolean;
  onClick: () => void;
}

function LayerChip({ layer, active, onClick }: LayerChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`font-mono text-[11px] px-2 py-1 rounded-sm border focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
        active ? 'border-ink text-ink' : 'border-border text-inkMuted'
      }`}
    >
      {layer}
    </button>
  );
}
