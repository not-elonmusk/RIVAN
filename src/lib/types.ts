// Domain types for the pv → stack interface artifact.
// Read by data files, sections, and the inspector drawer.

// ────────────────────────────────────────────────────────────────
// Categories — used to group components in the inspector and to
// drive the protection-layer toggle on the schematic.
// ────────────────────────────────────────────────────────────────
export type ComponentCategory =
  | 'pv-collection'        // strings, modules, in-field cabling
  | 'switchgear'           // combiners, main DC switchgear, isolators
  | 'power-conversion'     // converter modules, pre-charge, EMC, DC link
  | 'output-protection'    // output contactor, MCCB+UVR, fuses, reverse block
  | 'earthing-bonding'     // bonding network, earth bar, IMDs
  | 'safety-controls'      // safety PLC, E-stops, permissive/trip wiring
  | 'measurement';         // sensors, IMDs in their measurement role, metering

export const COMPONENT_CATEGORIES: ComponentCategory[] = [
  'pv-collection',
  'switchgear',
  'power-conversion',
  'output-protection',
  'earthing-bonding',
  'safety-controls',
  'measurement',
];

// ────────────────────────────────────────────────────────────────
// Status — used as a coloured chip in the inspector.
// ────────────────────────────────────────────────────────────────
export type ComponentStatus =
  | 'mandatory'             // safety/standards require it
  | 'strongly-recommended'  // best engineering practice
  | 'conditional'           // depends on OEM, voltage class, etc.
  | 'optional';             // genuine upgrade

// ────────────────────────────────────────────────────────────────
// Diagram layers — control which protection/control/bonding glyphs
// render on the schematic. Used by useLayers().
// ────────────────────────────────────────────────────────────────
export type DiagramLayer =
  | 'energy'
  | 'protection'
  | 'control'
  | 'bonding'
  | 'standards';

// ────────────────────────────────────────────────────────────────
// All 40 component ids, brand-typed so typos fail at compile time.
// ────────────────────────────────────────────────────────────────
export type ComponentId =
  | 'pv-string'
  | 'field-combiner-box'
  | 'gpv-string-fuse'
  | 'combiner-spd-type2'
  | 'combiner-isolator'
  | 'field-dc-cable'
  | 'combiner-string-monitor'
  | 'main-dc-switchgear'
  | 'feeder-dc-mccb'
  | 'main-dc-busbar'
  | 'main-dc-disconnector'
  | 'main-spd-type1-2'
  | 'dcdc-skid'
  | 'dcdc-module'
  | 'input-ar-fuse'
  | 'input-disconnector'
  | 'pre-charge-circuit'
  | 'input-contactor'
  | 'input-emc-filter'
  | 'dc-link-caps'
  | 'sic-power-stage'
  | 'output-inductor-filter'
  | 'reverse-block-diode'
  | 'output-ar-fuse'
  | 'output-contactor'
  | 'discharge-circuit'
  | 'output-mccb-uvr'
  | 'output-disconnector'
  | 'output-spd-type2'
  | 'output-cable'
  | 'equipotential-bonding'
  | 'pv-side-imd'
  | 'output-side-imd'
  | 'earth-electrode'
  | 'safety-plc'
  | 'e-stop-loop'
  | 'permissive-trip-wiring'
  | 'door-interlocks'
  | 'pv-bus-vi-meter'
  | 'output-bus-vi-meter'
  | 'cabinet-temp-sensors';

export const COMPONENT_IDS: ComponentId[] = [
  'pv-string',
  'field-combiner-box',
  'gpv-string-fuse',
  'combiner-spd-type2',
  'combiner-isolator',
  'field-dc-cable',
  'combiner-string-monitor',
  'main-dc-switchgear',
  'feeder-dc-mccb',
  'main-dc-busbar',
  'main-dc-disconnector',
  'main-spd-type1-2',
  'dcdc-skid',
  'dcdc-module',
  'input-ar-fuse',
  'input-disconnector',
  'pre-charge-circuit',
  'input-contactor',
  'input-emc-filter',
  'dc-link-caps',
  'sic-power-stage',
  'output-inductor-filter',
  'reverse-block-diode',
  'output-ar-fuse',
  'output-contactor',
  'discharge-circuit',
  'output-mccb-uvr',
  'output-disconnector',
  'output-spd-type2',
  'output-cable',
  'equipotential-bonding',
  'pv-side-imd',
  'output-side-imd',
  'earth-electrode',
  'safety-plc',
  'e-stop-loop',
  'permissive-trip-wiring',
  'door-interlocks',
  'pv-bus-vi-meter',
  'output-bus-vi-meter',
  'cabinet-temp-sensors',
];

// ────────────────────────────────────────────────────────────────
// All canonical standard ids referenced in the engineering answer.
// ────────────────────────────────────────────────────────────────
export type StandardId =
  | 'bs-7671'
  | 'bs-en-iec-62548'
  | 'bs-en-50618'
  | 'bs-en-62446-1'
  | 'bs-en-60269-6'
  | 'bs-en-60947-1'
  | 'bs-en-60947-2'
  | 'bs-en-60947-3'
  | 'bs-en-60947-4-1'
  | 'bs-en-iec-61439-1'
  | 'bs-en-iec-61439-2'
  | 'bs-en-50539-11'
  | 'bs-en-61643-31'
  | 'bs-en-62305'
  | 'bs-en-61557-8'
  | 'bs-en-61557-9'
  | 'bs-en-iec-62109-1'
  | 'bs-en-iec-62109-2'
  | 'bs-en-iec-62477-1'
  | 'bs-en-61000-6-2'
  | 'bs-en-61000-6-4'
  | 'bs-en-60204-1'
  | 'bs-en-iso-13849-1'
  | 'bs-en-iec-62061'
  | 'eaw-1989'
  | 'smsr-2008'
  | 'dsear-2002';

export const STANDARD_IDS: StandardId[] = [
  'bs-7671',
  'bs-en-iec-62548',
  'bs-en-50618',
  'bs-en-62446-1',
  'bs-en-60269-6',
  'bs-en-60947-1',
  'bs-en-60947-2',
  'bs-en-60947-3',
  'bs-en-60947-4-1',
  'bs-en-iec-61439-1',
  'bs-en-iec-61439-2',
  'bs-en-50539-11',
  'bs-en-61643-31',
  'bs-en-62305',
  'bs-en-61557-8',
  'bs-en-61557-9',
  'bs-en-iec-62109-1',
  'bs-en-iec-62109-2',
  'bs-en-iec-62477-1',
  'bs-en-61000-6-2',
  'bs-en-61000-6-4',
  'bs-en-60204-1',
  'bs-en-iso-13849-1',
  'bs-en-iec-62061',
  'eaw-1989',
  'smsr-2008',
  'dsear-2002',
];

// ────────────────────────────────────────────────────────────────
// Bilingual text. Every user-facing string in the data files is a
// LangPair so the Engineer/Plain toggle is a one-line lookup.
// ────────────────────────────────────────────────────────────────
export interface LangPair {
  engineer: string;
  plain: string;
}

// ────────────────────────────────────────────────────────────────
// Standards — referenced by id from components and faults.
// Populated later in `src/data/standards.ts`. Defined here so the
// component type can reference it now.
// ────────────────────────────────────────────────────────────────
export interface Standard {
  id: StandardId;      // e.g. 'bs-en-60269-6'
  code: string;        // display form, e.g. 'BS EN 60269-6'
  title: string;       // short title, e.g. 'gPV class fuses for PV systems'
  scope: string;       // one sentence: what part of the interface it touches
}

// ────────────────────────────────────────────────────────────────
// Position on the two main diagrams. viewBox-relative.
// Both diagrams use a 1280 × 480 viewBox for consistency.
// (x, y) is the centre of the component's symbol.
// ────────────────────────────────────────────────────────────────
export interface DiagramPosition {
  x: number;
  y: number;
}

// ────────────────────────────────────────────────────────────────
// A single piece of equipment in the interface.
// ────────────────────────────────────────────────────────────────
export interface Component {
  id: ComponentId;                     // kebab-case, stable forever
  name: LangPair;                      // shown as the component title
  category: ComponentCategory;
  status: ComponentStatus;

  // Inspector drawer copy
  whatItIs: LangPair;                  // 1 sentence — "what it is"
  whyItIsHere: LangPair;               // 1 short paragraph — failure mode protected
  failureModes: string[];              // bullets, engineer-language only
  governingStandardIds: StandardId[];  // references into standards.ts

  // Visual positions
  schematicPosition: DiagramPosition;  // for the horizontal block diagram
  skidPosition: DiagramPosition;       // for the skid cutaway

  // Which diagram layers must be on for this component to be visible.
  // Most components belong on the 'energy' layer (always visible);
  // protection devices belong on 'protection' (hidden until toggled).
  visibleOnLayers: DiagramLayer[];

  // Optional grouping — useful for combiner boxes, converter modules,
  // etc. where the diagram shows one symbol that represents N units.
  multiplicity?: {
    count: number;                     // e.g. 8 combiner boxes, 4 modules
    labelSuffix: LangPair;             // e.g. "× 8 in field" / "× 8 boxes"
  };

  /**
   * Brief glanceable label shown on diagram hover.
   * NOT a substitute for `whatItIs.plain` — that's the drawer copy.
   * `hoverNote` is what a passer-by glancing at the schematic sees in
   * 2 seconds; `whatItIs.plain` is what they read after clicking.
   * If you have nothing meaningful beyond the component name, omit
   * `hoverNote` entirely.
   */
  hoverNote?: LangPair;
}

// ────────────────────────────────────────────────────────────────
// Connections between components on the schematic — used to draw
// the energy-flow lines and to compute fault propagation.
// ────────────────────────────────────────────────────────────────
export interface Connection {
  id: string;                          // kebab-case (constructed, not referenced)
  from: ComponentId;                   // component id
  to: ComponentId;                     // component id
  kind: 'pv-dc' | 'collected-dc' | 'main-dc-bus' | 'converted-dc'
      | 'signal' | 'bonding';
  // Optional waypoints if the line needs to bend; (x,y) in viewBox.
  waypoints?: DiagramPosition[];
}

// ────────────────────────────────────────────────────────────────
// Fault model — drives the Fault Lab in phase 9.
//
// A Fault is a named scenario (e.g. "First earth fault on PV side")
// that the user can step through. Each fault has a fixed six-phase
// timeline. Every phase declares which components are in which
// dynamic state, plus a bilingual caption explaining what's
// happening.
//
// Phase 9's Fault Lab will:
//   - render the same Schematic SVG from phase 6
//   - apply per-component visual states from the timeline phase
//   - show the bilingual caption beside the diagram
//   - animate between phases via Framer Motion
// ────────────────────────────────────────────────────────────────

/**
 * The six canonical phases every fault timeline passes through.
 * Names are deliberately short — they double as timeline-scrubber
 * tick labels in the UI.
 */
export type FaultPhase =
  | 'steady'      // plant operating normally before the fault
  | 'inception'   // the fault occurs
  | 'detection'   // a sensor or device registers the fault
  | 'action'      // a protective device operates
  | 'isolation'   // the faulted zone is cut off from the rest
  | 'safe';       // discharge complete, plant in declared safe state

export const FAULT_PHASES: FaultPhase[] = [
  'steady', 'inception', 'detection', 'action', 'isolation', 'safe',
];

/**
 * Per-component visual state at a given phase.
 * The Schematic will translate these into stroke/fill changes,
 * glow animations, and dimming.
 *
 * - 'nominal'  : default appearance, energy may be flowing
 * - 'active'   : actively doing its protective job right now
 *                (e.g. the fuse element melting, the MCCB tripping)
 * - 'faulted'  : the component is the seat of the fault
 *                (or directly affected by it — e.g. the shorted string)
 * - 'isolated' : separated from the rest of the plant; greyed out
 * - 'alarmed'  : detected a condition but not (yet) tripped
 *                (e.g. an IMD raising first-fault alarm)
 * - 'tripped'  : has operated and is now open / locked-out
 * - 'safe'     : discharged, de-energised, safe to touch
 */
export type ComponentVisualState =
  | 'nominal'
  | 'active'
  | 'faulted'
  | 'isolated'
  | 'alarmed'
  | 'tripped'
  | 'safe';

/**
 * One step in a fault timeline. Maps a phase to per-component
 * visual states and a bilingual caption.
 *
 * Only components whose state DIFFERS from 'nominal' need to be
 * listed in `componentStates`. The Schematic treats missing ids as
 * 'nominal' by default. This keeps the data file readable —
 * a fault that touches 4 components has 4 entries per phase,
 * not 40.
 */
export interface FaultTimelineStep {
  phase: FaultPhase;
  /**
   * Sparse map: only components changing from nominal appear here.
   * Missing components are treated as 'nominal' by the renderer.
   */
  componentStates: Partial<Record<ComponentId, ComponentVisualState>>;
  /**
   * Bilingual caption shown alongside the diagram for this phase.
   * Engineer: 1–2 sentences, technical. Plain: 1–2 sentences,
   * jargon-free. Both should explain what JUST happened in this
   * phase, not the fault as a whole.
   */
  caption: LangPair;
}

/**
 * Branded id for faults — same protection as ComponentId.
 * Eight faults, fixed list.
 */
export type FaultId =
  | 'pv-string-short'
  | 'combiner-feeder-short'
  | 'lightning-surge'
  | 'first-earth-fault'
  | 'second-earth-fault'
  | 'converter-semi-short'
  | 'electrolyser-process-trip'
  | 'output-short-to-ground';

export const FAULT_IDS: FaultId[] = [
  'pv-string-short',
  'combiner-feeder-short',
  'lightning-surge',
  'first-earth-fault',
  'second-earth-fault',
  'converter-semi-short',
  'electrolyser-process-trip',
  'output-short-to-ground',
];

/**
 * A named fault scenario. Six timeline steps, one per FaultPhase,
 * in the canonical order from FAULT_PHASES.
 */
export interface Fault {
  id: FaultId;
  name: LangPair;
  /**
   * One-paragraph summary of the fault, used in the Fault Lab's
   * left rail tile and as the intro shown before the user starts
   * scrubbing the timeline.
   */
  summary: LangPair;
  /**
   * The components most directly involved — used to highlight in
   * the left rail and to pre-focus the diagram on the right region.
   * Order matters: the first id is the "seat" of the fault.
   */
  primaryComponents: ComponentId[];
  /**
   * The components that successfully defended against this fault —
   * what the user should walk away knowing protected them.
   * Used in the Fault Lab summary card after the timeline ends.
   */
  defendedBy: ComponentId[];
  /**
   * Six steps, in FAULT_PHASES order. Phase 9 will assert this
   * at runtime; TypeScript can't enforce length-6 cleanly without
   * a more complex tuple type, and that complexity isn't worth it.
   */
  timeline: FaultTimelineStep[];
}
