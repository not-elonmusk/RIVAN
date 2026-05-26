// Diagram coordinate system — pinned at Phase 6.
// Both schematicPosition and skidPosition use the same viewBox.
//
// viewBox: 0 0 1280 480
//
// Schematic (horizontal block diagram):
//   x = 80   PV strings
//   x = 240  combiner box + internals
//   x = 480  main DC switchgear + internals
//   x = 720  DC/DC converter skid + module internals
//   x = 1000 output protection
//   x = 1100 output cable
//   y centreline = 240
//   y = 60   control bus (safety PLC, e-stop, interlocks)
//   y = 420  bonding network bar
//   y = 460  earth electrode

import type { Component, Connection } from '@/lib/types';

// Source of truth for every piece of equipment on the pv → stack interface.
// Read by sections, diagrams, the inspector drawer, and the fault simulator.

export const components: Component[] = [
  // ────────────────────────────────────────────────────────────────
  // PV collection
  // ────────────────────────────────────────────────────────────────
  {
    id: 'pv-string',
    name: { engineer: 'PV string', plain: 'Solar string' },
    category: 'pv-collection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A series-connected group of monocrystalline PV modules, typically 24–30 in series, producing 800–1500 V DC open-circuit per string.',
      plain: 'A line of solar panels wired end-to-end, giving a high DC voltage in sunlight.',
    },
    whyItIsHere: {
      engineer: 'Strings are the energy source for the entire interface. Their open-circuit voltage, MPP voltage, and short-circuit current set the DC class of every downstream component and dictate sizing of fuses, switchgear, and converter input.',
      plain: 'Strings are where the energy comes from. Everything downstream is sized to handle the voltage and current the strings produce on the brightest day.',
    },
    failureModes: [
      'module short-circuit raising downstream fault current',
      'string back-feed if a series block fails',
      'bypass diode failure causing local hot-spotting',
    ],
    governingStandardIds: ['bs-en-iec-62548', 'bs-en-50618'],
    schematicPosition: { x: 80, y: 240 },
    skidPosition: { x: 40, y: 240 },
    visibleOnLayers: ['energy', 'standards'],
    multiplicity: {
      count: 80,
      labelSuffix: { engineer: '× 80 strings', plain: '80 strings' },
    },
    hoverNote: { engineer: 'DC source, 80 strings total', plain: 'Source of all the power' },
  },
  {
    id: 'field-combiner-box',
    name: { engineer: 'Field combiner box', plain: 'Combiner box' },
    category: 'pv-collection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'An outdoor enclosure that parallels ten strings, fuses each pole, provides surge protection, and houses a load-break isolator and string-current monitoring.',
      plain: 'A weatherproof box in the field where ten solar strings come together onto one shared pair of cables.',
    },
    whyItIsHere: {
      engineer: 'Parallels strings to reduce the number of feeders to the main switchgear, contains string-level fuse protection close to the fault source, and gives a local isolation point for safe maintenance on a sub-array.',
      plain: 'Lets several solar strings share a cable to the main building, and gives a place to switch them off safely when working on them.',
    },
    failureModes: [
      'uncontained string fault propagating to neighbours',
      'loss of isolation point for in-field maintenance',
      'weather ingress leading to insulation failure',
    ],
    governingStandardIds: ['bs-en-iec-62548', 'bs-en-iec-61439-1', 'bs-7671'],
    schematicPosition: { x: 240, y: 240 },
    skidPosition: { x: 120, y: 240 },
    visibleOnLayers: ['energy', 'standards'],
    multiplicity: {
      count: 8,
      labelSuffix: { engineer: '× 8 in field', plain: '8 boxes in field' },
    },
    hoverNote: { engineer: 'Parallels 10 strings each, 8 in field', plain: 'Where strings come together' },
  },
  {
    id: 'gpv-string-fuse',
    name: { engineer: 'gPV string fuse, both poles', plain: 'String fuse' },
    category: 'pv-collection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'DC-rated fuse to BS EN 60269-6 (gPV class), fitted on both poles of each PV string to clear reverse-current faults from healthy parallel strings.',
      plain: 'A safety fuse on each end of every solar string, designed to cut the line if too much current is pushed backwards into a faulty string.',
    },
    whyItIsHere: {
      engineer: 'If a single string short-circuits, all the other parallel strings can dump current back through it. The fuse clears this reverse current before module wiring or connectors overheat. Both poles are fused because IT-system DC has no defined return path.',
      plain: 'If one string develops a fault, the others will push current backwards into it. The fuse breaks first, before anything catches fire. Both ends are fused because there is no fixed earth.',
    },
    failureModes: [
      'back-feed current from healthy strings into a faulted string',
      'thermal damage to module wiring under sustained reverse current',
      'uncoordinated tripping that drops the whole array',
    ],
    governingStandardIds: ['bs-en-60269-6', 'bs-en-iec-62548', 'bs-7671'],
    schematicPosition: { x: 200, y: 200 },
    skidPosition: { x: 100, y: 200 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
    multiplicity: {
      count: 160,
      labelSuffix: { engineer: '× 2 per string', plain: '2 per string × 80' },
    },
    hoverNote: { engineer: 'Both poles, clears reverse fault', plain: 'Stops backward current' },
  },
  {
    id: 'combiner-spd-type2',
    name: { engineer: 'Type 2 DC SPD', plain: 'Surge arrester' },
    category: 'pv-collection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'DC surge protective device to BS EN 50539-11, installed inside each combiner box between live poles and the bonding bar, to clamp induced lightning transients.',
      plain: 'A device inside the combiner box that absorbs voltage spikes from nearby lightning before they reach the cables.',
    },
    whyItIsHere: {
      engineer: 'Combiner boxes sit on long DC cable runs in the field, which act as antennas for induced transients during nearby lightning strikes. Without surge clamping, repeated transients degrade module bypass diodes and converter input semiconductors.',
      plain: 'Long cables across a field pick up lightning surges even from strikes that miss the site. The arrester soaks up that spike and protects everything downstream.',
    },
    failureModes: [
      'transient overvoltage degrading module bypass diodes',
      'converter input semiconductor latch-up from induced surge',
      'cumulative wear on cable insulation',
    ],
    governingStandardIds: ['bs-en-50539-11', 'bs-en-61643-31', 'bs-en-62305'],
    schematicPosition: { x: 200, y: 280 },
    skidPosition: { x: 100, y: 280 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'combiner-isolator',
    name: { engineer: 'DC load-break disconnector', plain: 'Combiner isolator' },
    category: 'pv-collection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A lever- or motor-operated DC load-break switch-disconnector to BS EN 60947-3, providing a visible, lockable isolation point for the combined string output.',
      plain: 'A switch you can lock open so the strings feeding this box are safely cut off while someone works on them.',
    },
    whyItIsHere: {
      engineer: 'Live DC arcs do not self-extinguish like AC, so a switch capable of breaking full load DC current is required to make the array safe for maintenance. Visible isolation and lockability satisfy lock-off-tag-off procedures under the Electricity at Work Regulations.',
      plain: 'You cannot just unplug a DC cable carrying full sun current — the arc keeps going. This switch is built to break that arc and lock open so it stays open.',
    },
    failureModes: [
      'inability to make the sub-array dead for maintenance',
      'arc-flash on attempted live disconnection',
      'loss of compliant isolation point',
    ],
    governingStandardIds: ['bs-en-60947-3', 'bs-7671', 'eaw-1989'],
    schematicPosition: { x: 280, y: 200 },
    skidPosition: { x: 140, y: 200 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'field-dc-cable',
    name: { engineer: 'PV DC cable, field run', plain: 'String cable' },
    category: 'pv-collection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'Double-insulated DC cable to BS EN 50618 (H1Z2Z2-K), routed between strings, combiners, and the main DC switchgear, sized for sustained MPP current at site temperature.',
      plain: 'Heavy outdoor cable with thick insulation that carries the solar electricity from the field to the building.',
    },
    whyItIsHere: {
      engineer: 'PV cable is exposed to UV, ozone, and large diurnal temperature swings for the system\'s full life. Standard building cable degrades; H1Z2Z2-K is qualified specifically for outdoor PV duty and is double-insulated to maintain Class II separation in IT-system arrays.',
      plain: 'The cable lives outdoors for twenty-five years, in sun, frost, and rain. Ordinary cable would crack and short. This grade is built for the conditions.',
    },
    failureModes: [
      'insulation degradation from UV and ozone',
      'single insulation breach in an IT system causing a first earth fault',
      'thermal derating exceeded at high ambient',
    ],
    governingStandardIds: ['bs-en-50618', 'bs-7671', 'bs-en-iec-62548'],
    schematicPosition: { x: 160, y: 240 },
    skidPosition: { x: 80, y: 240 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'combiner-string-monitor',
    name: { engineer: 'Per-string current monitoring', plain: 'String monitor' },
    category: 'pv-collection',
    status: 'conditional',
    whatItIs: {
      engineer: 'A per-string current sensor and acquisition module inside the combiner that compares each string\'s current against a reference, raising alarms on under- or over-current.',
      plain: 'Small sensors that watch every solar string and warn the operator when one string starts producing less than its neighbours.',
    },
    whyItIsHere: {
      engineer: 'A failing string degrades slowly — a cracked module, dirty bypass diode, or chafed cable all reduce current before they fail outright. Per-string telemetry catches the degradation while it is still operational, preventing repeated fuse-clearing events and lost yield.',
      plain: 'When a string starts to fail, it usually gets weaker before it breaks. Monitoring every string spots problems early so they can be fixed before the fuse blows.',
    },
    failureModes: [
      'undetected degraded string reducing array yield',
      'repeated nuisance fuse operations from a slow developing fault',
      'no audit trail for warranty claims on module performance',
    ],
    governingStandardIds: ['bs-en-62446-1', 'bs-en-iec-62548'],
    schematicPosition: { x: 280, y: 280 },
    skidPosition: { x: 140, y: 280 },
    visibleOnLayers: ['energy', 'standards'],
  },

  // ────────────────────────────────────────────────────────────────
  // Switchgear
  // ────────────────────────────────────────────────────────────────
  {
    id: 'main-dc-switchgear',
    name: { engineer: 'Main DC switchgear', plain: 'Main DC cabinet' },
    category: 'switchgear',
    status: 'mandatory',
    whatItIs: {
      engineer: 'An IEC 61439-2 LV switchgear assembly housing feeder MCCBs, the main DC busbar, the main lockable disconnector, and the incoming SPD bank for the whole array.',
      plain: 'The main electrical cabinet inside the building, where all the cables from the field meet and are switched and protected.',
    },
    whyItIsHere: {
      engineer: 'Concentrates protection and isolation for the entire PV array in a single inspected and type-tested assembly, providing the access point that all downstream maintenance, commissioning, and emergency work pivots around.',
      plain: 'Everything has to come together somewhere safe and serviceable. This cabinet is that place — the heart of the field-side electrics, with switches and fuses for the whole array.',
    },
    failureModes: [
      'loss of single point of isolation for the array',
      'uncontrolled internal arc fault without proper compartmentation',
      'non-compliant assembly invalidating insurance and certification',
    ],
    governingStandardIds: ['bs-en-iec-61439-1', 'bs-en-iec-61439-2', 'bs-7671'],
    schematicPosition: { x: 480, y: 140 },
    skidPosition: { x: 440, y: 100 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'feeder-dc-mccb',
    name: { engineer: 'Feeder DC MCCB', plain: 'Feeder breaker' },
    category: 'switchgear',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A DC-rated moulded-case circuit breaker per combiner feeder, to BS EN 60947-2, sized to clear a faulted feeder without de-energising the rest of the array.',
      plain: 'A circuit breaker for each cable coming in from the field, so a fault on one cable does not take the whole array down.',
    },
    whyItIsHere: {
      engineer: 'A short on one combiner feeder cable would, without per-feeder protection, force the main disconnector to trip and lose the whole array. Per-feeder DC MCCBs give selective fault clearance, preserving availability and isolating the faulty run for inspection.',
      plain: 'If one cable from the field shorts out, this breaker isolates that one cable instead of shutting down everything. The other seven cables keep producing.',
    },
    failureModes: [
      'whole-array shutdown on a single feeder fault',
      'thermal damage to feeder cable from sustained short',
      'inability to isolate a feeder for repair while the array runs',
    ],
    governingStandardIds: ['bs-en-60947-2', 'bs-en-60947-1', 'bs-7671'],
    schematicPosition: { x: 420, y: 200 },
    skidPosition: { x: 240, y: 240 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
    multiplicity: {
      count: 8,
      labelSuffix: { engineer: '× 8 feeders', plain: '8 feeders' },
    },
    hoverNote: { engineer: 'Selective clearance per combiner feeder', plain: 'Per-cable circuit breaker' },
  },
  {
    id: 'main-dc-busbar',
    name: { engineer: 'Main DC busbar', plain: 'DC busbar' },
    category: 'switchgear',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A pair of tinned-copper bars dimensioned for full PV array short-circuit current with safety margin, type-tested as part of the IEC 61439-2 assembly.',
      plain: 'Two thick copper bars that all the field cables connect to, like a backbone for the electricity.',
    },
    whyItIsHere: {
      engineer: 'Aggregates the eight combiner feeders into a single high-current DC bus that feeds the converter skid. Sized for prospective short-circuit current so a downstream fault does not soften or distort the conductors before the protective device clears.',
      plain: 'All eight cables from the field have to merge into one path before going to the converters. The busbar is that merging point, built to handle the full current without overheating.',
    },
    failureModes: [
      'conductor softening under prospective short-circuit',
      'loose joint hot-spot',
      'insufficient inter-pole creepage for site altitude or humidity',
    ],
    governingStandardIds: ['bs-en-iec-61439-2', 'bs-en-iec-61439-1'],
    schematicPosition: { x: 480, y: 240 },
    skidPosition: { x: 400, y: 240 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'main-dc-disconnector',
    name: { engineer: 'Main DC disconnector', plain: 'Main isolator' },
    category: 'switchgear',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A motor-operated lockable DC load-break switch-disconnector to BS EN 60947-3, providing the single point of isolation between the whole array and the converter skid.',
      plain: 'The big lockable switch that cuts off the whole solar array from the rest of the equipment.',
    },
    whyItIsHere: {
      engineer: 'Every safety procedure for downstream work — converter maintenance, electrolyser hot-work, output-bay inspection — assumes an upstream isolation point that can be locked open. This is that point. Without it, the only way to make the converters dead is to wait for nightfall.',
      plain: 'To work safely on anything downstream, the whole array must be switched off. This is the switch that does it. It locks open so nobody can turn it on while work is happening.',
    },
    failureModes: [
      'inability to isolate the converter side for maintenance',
      'unauthorised re-energisation during work',
      'arc-flash on attempted live disconnect',
    ],
    governingStandardIds: ['bs-en-60947-3', 'eaw-1989', 'bs-7671'],
    schematicPosition: { x: 540, y: 200 },
    skidPosition: { x: 460, y: 240 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
    hoverNote: { engineer: 'Single lockable isolation point for array', plain: 'Master off switch' },
  },
  {
    id: 'main-spd-type1-2',
    name: { engineer: 'Type 1+2 SPD bank', plain: 'Main surge arrester' },
    category: 'switchgear',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A combined Type 1 + Type 2 DC surge protective device to BS EN 61643-31, fitted at the incoming feeders to handle direct lightning current and conducted surges from the field.',
      plain: 'A heavier-duty arrester at the main cabinet that catches lightning surges coming in along the field cables.',
    },
    whyItIsHere: {
      engineer: 'Field cables can conduct a fraction of a direct lightning strike through the structural lightning protection system. Combiner-level Type 2 devices alone cannot dissipate that energy. A Type 1+2 bank at the incoming bay handles the partial strike and protects everything inside the cabinet.',
      plain: 'Lightning hitting the site can travel along the field cables into the building. The arresters at the combiner are not big enough on their own. This bigger one at the main cabinet handles the heavy hit.',
    },
    failureModes: [
      'direct-strike energy reaching the busbar and converter inputs',
      'cumulative surge damage to switchgear insulation',
      'loss of LPS coordination',
    ],
    governingStandardIds: ['bs-en-61643-31', 'bs-en-62305', 'bs-7671'],
    schematicPosition: { x: 420, y: 300 },
    skidPosition: { x: 300, y: 240 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },

  // ────────────────────────────────────────────────────────────────
  // Power conversion
  // ────────────────────────────────────────────────────────────────
  {
    id: 'dcdc-skid',
    name: { engineer: 'DC/DC converter skid', plain: 'Converter skid' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A self-contained compartmentalised cabinet housing the four 250 kW SiC buck modules, their input and output protection, the DC link, control gear, and the EMC enclosure.',
      plain: 'The big steel enclosure that holds the four power converter modules and everything that supports them.',
    },
    whyItIsHere: {
      engineer: 'The skid provides EMC containment, defined access for compartmented maintenance, structural mounting for the modules, and the single bonded structure that anchors the whole power-conversion stage. Without the skid envelope the converter\'s emissions and touch-voltage classifications collapse.',
      plain: 'The skid is the steel box that holds and protects the converters, keeps electrical noise contained, and gives the bonding a single point of attachment.',
    },
    failureModes: [
      'EMC envelope breached, failing emissions compliance',
      'no defined access compartmentation for live maintenance',
      'loss of single bonded reference for the conversion stage',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-iec-61439-1', 'bs-en-61000-6-4', 'dsear-2002'],
    schematicPosition: { x: 720, y: 100 },
    skidPosition: { x: 670, y: 100 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'dcdc-module',
    name: { engineer: 'SiC buck DC/DC module, 250 kW', plain: 'Converter module' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'One of four interleaved 250 kW silicon-carbide buck converter modules that step the PV bus voltage down to the electrolyser\'s operating window with controlled current.',
      plain: 'One of four power converter units that take the high voltage from the panels and deliver a controlled current to the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'Splitting 1 MW across four interleaved modules halves the per-switch current, reduces ripple by a factor of four, and provides graceful degradation: a faulted module can be isolated and the remaining three keep the stack productive at part load.',
      plain: 'Using four converters instead of one big one means cleaner DC, less wear on each, and the system can keep running at three-quarters power if one module needs servicing.',
    },
    failureModes: [
      'loss of full output if a single large converter were used instead',
      'uncoordinated ripple on the stack',
      'no graceful degradation path',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-iec-62109-2', 'bs-en-iec-62477-1'],
    schematicPosition: { x: 720, y: 240 },
    skidPosition: { x: 670, y: 240 },
    visibleOnLayers: ['energy', 'standards'],
    multiplicity: {
      count: 4,
      labelSuffix: { engineer: '× 4 modules', plain: '4 modules' },
    },
    hoverNote: { engineer: '4× interleaved, 250 kW each', plain: 'Four converters in parallel' },
  },
  {
    id: 'input-ar-fuse',
    name: { engineer: 'Input aR semiconductor fuse', plain: 'Converter input fuse' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A fast-acting aR (semiconductor) fuse on the input bus of each converter module, sized to clear faster than the SiC switches can fail from a shoot-through fault.',
      plain: 'A very fast fuse on each converter\'s input, designed to blow before the converter\'s switching transistors can be destroyed by a fault.',
    },
    whyItIsHere: {
      engineer: 'SiC MOSFETs have very low thermal mass and fail in microseconds under shoot-through or shorted-load conditions. A standard breaker is far too slow. aR fuses are designed specifically to interrupt before the silicon dies, preserving the rest of the module.',
      plain: 'Modern semiconductors break in microseconds under fault. A normal breaker is too slow. This fuse is designed to be faster than the transistor.',
    },
    failureModes: [
      'destruction of SiC bridge from shoot-through before MCCB can react',
      'cascading failure across the module',
      'unsafe energy delivered to a shorted load',
    ],
    governingStandardIds: ['bs-en-60269-6', 'bs-en-iec-62477-1'],
    schematicPosition: { x: 640, y: 200 },
    skidPosition: { x: 540, y: 180 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'input-disconnector',
    name: { engineer: 'Module input disconnector', plain: 'Module input switch' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A lockable DC switch-disconnector per module to BS EN 60947-3, allowing one module to be isolated for maintenance while the other three modules continue to operate.',
      plain: 'A switch for each converter so one can be turned off and worked on while the others keep running.',
    },
    whyItIsHere: {
      engineer: 'Without per-module isolation the only way to service a single faulted module would be to drop the entire converter stage. Per-module disconnectors are what enable the redundant N+1 architecture to actually be serviced live.',
      plain: 'Without this, fixing one converter means turning off all four. With it, you can isolate just the broken one and let the others keep producing hydrogen.',
    },
    failureModes: [
      'forced full-skid outage for single-module servicing',
      'lockout-tagout cannot be applied at module level',
      'live-side working risk during repair',
    ],
    governingStandardIds: ['bs-en-60947-3', 'eaw-1989'],
    schematicPosition: { x: 640, y: 280 },
    skidPosition: { x: 540, y: 260 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'pre-charge-circuit',
    name: { engineer: 'Pre-charge circuit', plain: 'Soft-start' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A series resistor and contactor that limit the inrush current charging the DC-link capacitors when the module is first connected, before the main input contactor closes.',
      plain: 'A small circuit that charges the converter\'s capacitors slowly when it starts up, so they are not damaged by a sudden inrush.',
    },
    whyItIsHere: {
      engineer: 'Closing onto an uncharged DC-link bank at full PV bus voltage produces inrush currents tens of times the rated current, which welds contactors, blows fuses, and stresses capacitor ESR. The pre-charge resistor limits the current until the bank is near bus voltage, then the main contactor closes onto a soft load.',
      plain: 'If the converter is switched on with its capacitors empty, a huge surge of current would damage them. The pre-charge fills them slowly first, then the main switch closes safely.',
    },
    failureModes: [
      'welded input contactor on first energisation',
      'fuse rupture on cold start',
      'accelerated capacitor ESR ageing',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-iec-62477-1'],
    schematicPosition: { x: 680, y: 200 },
    skidPosition: { x: 580, y: 180 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'input-contactor',
    name: { engineer: 'Module input contactor', plain: 'Main input switch' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A DC-rated contactor to BS EN 60947-4-1 that connects the module\'s input bus to the DC link after pre-charge, and opens on a fault command from the safety chain.',
      plain: 'An electrically operated switch that connects the converter to the array once it has charged up, and can disconnect it automatically on a fault.',
    },
    whyItIsHere: {
      engineer: 'The contactor is the module\'s primary controlled means of disconnection. It is closed by the converter controller after pre-charge completes, and is forced open by the safety chain via its drop-out coil under any trip condition.',
      plain: 'This is the main switch the converter uses to connect or disconnect itself, and the safety system uses to cut a converter off if something goes wrong.',
    },
    failureModes: [
      'inability to disconnect the module under control',
      'delayed fault clearance dependent on slower devices',
      'welded contacts due to no pre-charge sequence',
    ],
    governingStandardIds: ['bs-en-60947-4-1', 'bs-en-iec-62109-1'],
    schematicPosition: { x: 680, y: 280 },
    skidPosition: { x: 580, y: 260 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'input-emc-filter',
    name: { engineer: 'Input EMC filter', plain: 'Input noise filter' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A passive LC filter on the module input that attenuates conducted switching noise back onto the DC bus, sized to meet BS EN 61000-6-4 industrial emission limits.',
      plain: 'A filter that stops the converter\'s switching noise from going back along the cables and interfering with other equipment.',
    },
    whyItIsHere: {
      engineer: 'Hard-switched SiC bridges generate substantial common-mode and differential-mode noise. Without input EMC filtering, that noise propagates onto the shared DC bus, couples into the other three modules, and breaches industrial emission limits with the site as the antenna.',
      plain: 'The converters switch on and off thousands of times a second, making electrical noise. Without filtering, that noise spreads everywhere and breaks compliance rules.',
    },
    failureModes: [
      'EMC emission limits exceeded on the DC bus',
      'cross-talk between module controllers',
      'induced noise on field cables affecting telemetry',
    ],
    governingStandardIds: ['bs-en-61000-6-2', 'bs-en-61000-6-4'],
    schematicPosition: { x: 700, y: 200 },
    skidPosition: { x: 620, y: 180 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'dc-link-caps',
    name: { engineer: 'DC-link capacitor bank', plain: 'DC-link caps' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A bank of polypropylene film capacitors on the converter\'s internal DC link, sized to source the peak switching current and to ride through brief PV bus dips, with a bleed resistor for safe discharge.',
      plain: 'Capacitors inside the converter that smooth the DC and hold a small reserve for the switching cycles.',
    },
    whyItIsHere: {
      engineer: 'The DC link is the converter\'s energy reservoir on the timescale of the switching period. Without sufficient capacitance, switching current pulls the bus down, ripple climbs, and the control loop loses its operating point. Film capacitors are used for their long life and benign failure mode.',
      plain: 'The converter draws huge pulses of current every microsecond. These capacitors supply that pulse so the rest of the system sees a smooth draw.',
    },
    failureModes: [
      'bus voltage collapse during switching',
      'excess ripple from inadequate capacitance',
      'electrolytic-capacitor explosive failure (avoided by using film)',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-iec-62477-1'],
    schematicPosition: { x: 720, y: 280 },
    skidPosition: { x: 620, y: 260 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'sic-power-stage',
    name: { engineer: 'SiC half-bridge power stage', plain: 'Power transistors' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'The silicon-carbide half-bridge that performs the buck conversion, switching at 30–50 kHz to regulate the output current delivered to the electrolyser.',
      plain: 'The actual power transistors that switch the DC up and down very fast to control the current sent to the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'SiC was chosen over silicon IGBTs for higher switching frequency (smaller magnetics), lower conduction losses at high current, and far better behaviour at the high DC bus voltage. The power stage is where the conversion physically happens.',
      plain: 'These are the working parts that do the actual converting. The choice of silicon carbide makes them efficient and lets the surrounding parts be smaller.',
    },
    failureModes: [
      'thermal runaway under inadequate cooling',
      'shoot-through from gate-driver fault',
      'cosmic-ray-induced single-event burnout (mitigated by derating)',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-iec-62477-1'],
    schematicPosition: { x: 740, y: 200 },
    skidPosition: { x: 660, y: 180 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'output-inductor-filter',
    name: { engineer: 'Output inductor and filter', plain: 'Output smoothing' },
    category: 'power-conversion',
    status: 'mandatory',
    whatItIs: {
      engineer: 'The buck inductor and final-stage EMC filter that convert the switched output into a smooth DC current with ripple well below the electrolyser\'s specified limit.',
      plain: 'Coils and capacitors after the transistors that turn the choppy switching waveform back into smooth DC for the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'Stack manufacturers specify maximum AC ripple on the DC supply (typically below 5%); high-frequency ripple causes parasitic losses in the membrane and accelerates degradation. The output filter delivers DC that the stack will accept for its full warranted life.',
      plain: 'Electrolysers do not like choppy power — it shortens their life. The filter smooths the converter\'s output into clean DC that the stack can run on for decades.',
    },
    failureModes: [
      'excessive ripple accelerating stack membrane degradation',
      'audible saturation hum from undersized inductor',
      'EMC emissions on the output cable',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-61000-6-4'],
    schematicPosition: { x: 760, y: 280 },
    skidPosition: { x: 720, y: 180 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'reverse-block-diode',
    name: { engineer: 'Output reverse-blocking diode', plain: 'Reverse-block diode' },
    category: 'power-conversion',
    status: 'conditional',
    whatItIs: {
      engineer: 'A series Schottky or SiC diode on the converter output that prevents the electrolyser stack from back-feeding stored chemical energy into the converter when the input is removed.',
      plain: 'A one-way valve on the converter output that stops the electrolyser from pushing electricity back into the converter at night.',
    },
    whyItIsHere: {
      engineer: 'A pressurised electrolyser stack stores significant chemical energy and behaves like a battery for some time after disconnection. Without a reverse-block element, that energy could be driven back through the converter output filter into the DC link, energising parts that should be dead. Some converters provide active blocking in firmware; a passive diode is the belt-and-braces fallback.',
      plain: 'An electrolyser still has chemical energy stored when you turn it off, like a partly-charged battery. The diode makes sure that energy cannot flow back into the converter when the sun is down.',
    },
    failureModes: [
      'back-feed from pressurised stack energising dead-side components',
      'current circulation between modules with shared output',
      'false electrolyser indication while disconnected',
    ],
    governingStandardIds: ['bs-en-iec-62477-1', 'bs-en-iec-62109-1'],
    schematicPosition: { x: 800, y: 200 },
    skidPosition: { x: 780, y: 180 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
    hoverNote: {
      engineer: 'Conditional; some OEMs provide active blocking',
      plain: 'Stops back-feed at night',
    },
  },

  // ────────────────────────────────────────────────────────────────
  // Output protection
  // ────────────────────────────────────────────────────────────────
  {
    id: 'output-ar-fuse',
    name: { engineer: 'Output aR semiconductor fuse', plain: 'Output fuse' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A fast aR fuse on each converter output, sized to clear an output-side fault before the SiC bridge fails or the output cable becomes a fire risk.',
      plain: 'A very fast fuse on each converter\'s output, blowing in time to protect the converter from a fault on the cable to the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'Without dedicated output protection, a short on the cable to the electrolyser would force the converter\'s internal protection to absorb the fault — designed to last microseconds at most. The output aR fuse clears externally, isolating the fault from the bridge and the rest of the skid.',
      plain: 'If something shorts between the converter and the electrolyser, this fuse blows before the converter has to handle the fault itself.',
    },
    failureModes: [
      'output cable short propagating into the bridge',
      'thermal incident in the output cabling',
      'uncoordinated tripping across modules',
    ],
    governingStandardIds: ['bs-en-60269-6', 'bs-en-iec-62477-1'],
    schematicPosition: { x: 920, y: 200 },
    skidPosition: { x: 840, y: 200 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'output-contactor',
    name: { engineer: 'Module output contactor', plain: 'Output switch' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A DC-rated contactor per module to BS EN 60947-4-1, switched by the converter controller and forced open by the safety chain — the controlled disconnect between converter and electrolyser.',
      plain: 'An electrically operated switch on each converter\'s output that connects or disconnects it from the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'Per-module output isolation enables one converter to be taken offline by the controller (for maintenance, fault response, or load shedding) without affecting the others. It also gives the safety system a fast independent path to drop a single module.',
      plain: 'Lets each converter be switched in or out individually. Useful for repairs, and used by the safety system to instantly cut off a misbehaving converter.',
    },
    failureModes: [
      'loss of fine-grained control over module connection',
      'inability to safely drop a single faulted module',
      'welded contacts due to no surge protection upstream',
    ],
    governingStandardIds: ['bs-en-60947-4-1', 'bs-en-iec-62109-1'],
    schematicPosition: { x: 960, y: 280 },
    skidPosition: { x: 840, y: 280 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'discharge-circuit',
    name: { engineer: 'Output discharge circuit', plain: 'Discharge bleeder' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A bleed resistor and contactor across the output bus that actively discharges the output filter and any residual cable capacitance to safe voltage within seconds of trip.',
      plain: 'A circuit that drains any leftover voltage from the cables after the converter is turned off, so the system is safe to touch quickly.',
    },
    whyItIsHere: {
      engineer: 'When the output contactor opens, the output filter inductor and the long cable to the electrolyser still hold significant stored energy. A discharge bleeder takes the residual voltage to a defined safe level within a known timeout, satisfying the safe-state requirement for the safety chain.',
      plain: 'Even after switching off, cables and coils can still hold a dangerous voltage. The bleeder drains it within seconds so an engineer can work safely.',
    },
    failureModes: [
      'residual voltage on the output after trip',
      'delayed safe-state declaration',
      'stored energy released into a fault during fault recovery',
    ],
    governingStandardIds: ['bs-en-iec-62109-1', 'bs-en-iec-62477-1', 'eaw-1989'],
    schematicPosition: { x: 960, y: 200 },
    skidPosition: { x: 880, y: 200 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'output-mccb-uvr',
    name: { engineer: 'Motorised DC MCCB with UVR', plain: 'Safety breaker' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A motorised DC moulded-case circuit breaker to BS EN 60947-2, fitted with an undervoltage release coil held in by the safety chain — the keystone fail-safe disconnect between the converter skid and the electrolyser.',
      plain: 'The main safety breaker between the converters and the electrolyser. The safety system holds it closed; if anything goes wrong, it opens automatically.',
    },
    whyItIsHere: {
      engineer: 'This is the architectural keystone of the interface. The undervoltage release coil is energised by the hardwired safety loop; any loss of permissive — E-stop, IMD trip, stack alarm, cabinet open, comms loss — drops the coil and the breaker opens under its own spring within milliseconds. Fail-safe by physics, not firmware.',
      plain: 'This is the single most important safety device on the skid. A coil holds it closed while everything is normal. The moment something goes wrong, the coil loses power and the breaker opens itself — there is no software involved.',
    },
    failureModes: [
      'catastrophic loss of the keystone safe-state path if absent',
      'dependence on slower software paths for protection',
      'no hardwired authority over the electrolyser stop',
    ],
    governingStandardIds: ['bs-en-60947-2', 'bs-en-iso-13849-1', 'bs-en-iec-62061', 'eaw-1989'],
    schematicPosition: { x: 1000, y: 240 },
    skidPosition: { x: 900, y: 240 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
    hoverNote: {
      engineer: 'Keystone: UVR drops on any safety trip',
      plain: 'Master safety breaker',
    },
  },
  {
    id: 'output-disconnector',
    name: { engineer: 'Output disconnector', plain: 'Electrolyser isolator' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A lockable manual DC switch-disconnector to BS EN 60947-3 on the output side of the safety breaker, providing a visible and lockable isolation point for electrolyser maintenance independent of any electrical control.',
      plain: 'A manual lockable switch right before the electrolyser, so it can be physically cut off from the converters for stack maintenance.',
    },
    whyItIsHere: {
      engineer: 'Electrolyser maintenance — stack inspection, electrode work, gas handling — requires an isolation point with mechanical proof of separation, not just a tripped breaker. The output disconnector provides that point downstream of the MCCB, lockable for the duration of work under a permit-to-work scheme.',
      plain: 'When someone is working on the electrolyser itself, they need a switch with a padlock on it, not just an electrical one. This is that switch.',
    },
    failureModes: [
      'no visible-isolation point for stack maintenance',
      'stack work performed without compliant lock-off',
      'ambiguous safe-state during shared work',
    ],
    governingStandardIds: ['bs-en-60947-3', 'eaw-1989', 'bs-7671'],
    schematicPosition: { x: 1040, y: 200 },
    skidPosition: { x: 940, y: 240 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'output-spd-type2',
    name: { engineer: 'Type 2 DC SPD, output', plain: 'Output surge arrester' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A Type 2 DC surge protective device to BS EN 61643-31 on the converter output, clamping transients induced on the cable run to the electrolyser.',
      plain: 'An arrester on the cable to the electrolyser that clamps lightning-induced spikes before they damage the stack.',
    },
    whyItIsHere: {
      engineer: 'The cable from the skid to the electrolyser can be tens of metres of unshielded DC; it acts as an antenna for nearby strikes and switching transients. Without output-side SPD, those transients land directly on the stack and on the output filter.',
      plain: 'The cable from the converter to the electrolyser picks up spikes from nearby lightning. The arrester catches them before they reach the stack.',
    },
    failureModes: [
      'transient damage to electrolyser stack membrane interface',
      'filter capacitor failure on induced surge',
      'no clamping point near the load',
    ],
    governingStandardIds: ['bs-en-61643-31', 'bs-en-62305'],
    schematicPosition: { x: 1040, y: 280 },
    skidPosition: { x: 940, y: 300 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'output-cable',
    name: { engineer: 'Output DC cable to electrolyser', plain: 'Output cable' },
    category: 'output-protection',
    status: 'mandatory',
    whatItIs: {
      engineer: 'Heavy DC cable carrying the converter output to the electrolyser stack DC terminals, sized for sustained 1 MW current at the operating bus voltage with margin for fault-clearance time.',
      plain: 'The thick power cable that carries the DC electricity from the converter skid to the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'Conducts the converted DC current to the load. Sizing must accommodate full-rated current at site ambient, with thermal margin for the worst-case fault-clearance interval. Insulation breakdown to bonding — the seat of Fault 8 — is the highest-energy failure path in the interface.',
      plain: 'Carries the high-current DC from the converters to the electrolyser. If this cable\'s insulation fails to its metal containment, it becomes the most dangerous fault in the system.',
    },
    failureModes: [
      'insulation breakdown to bonding causing line-to-earth fault',
      'thermal damage during prolonged fault clearance',
      'mechanical damage from cable tray movement or vibration',
    ],
    governingStandardIds: ['bs-7671', 'bs-en-50618', 'bs-en-iec-62548'],
    schematicPosition: { x: 1140, y: 240 },
    skidPosition: { x: 1140, y: 240 },
    visibleOnLayers: ['energy', 'standards'],
    hoverNote: { engineer: 'DC output run to stack terminals', plain: 'Cable to the electrolyser' },
  },

  // ────────────────────────────────────────────────────────────────
  // Earthing & bonding
  // ────────────────────────────────────────────────────────────────
  {
    id: 'equipotential-bonding',
    name: { engineer: 'Equipotential bonding network', plain: 'Bonding network' },
    category: 'earthing-bonding',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A copper bonding bar with star-point topology connecting every metallic enclosure — skid, switchgear, combiner boxes, cable trays, electrolyser frame — to a single low-impedance reference.',
      plain: 'A network of green-and-yellow wires linking every metal box to the same point, so they cannot drift to different voltages.',
    },
    whyItIsHere: {
      engineer: 'On an IT system the first earth fault must not produce a dangerous touch voltage. Comprehensive equipotential bonding ensures all touchable metalwork sits at the same potential, so a fault-to-frame condition raises every surface together — not one box relative to another.',
      plain: 'If a fault inside a cabinet makes the metal live, bonding means every other piece of metal in the site rises with it. Nobody touches two surfaces at different voltages — that is what causes shock.',
    },
    failureModes: [
      'dangerous touch voltage on the first earth fault',
      'transient voltage difference between adjacent enclosures',
      'circulating bonding currents through unintended paths',
    ],
    governingStandardIds: ['bs-7671', 'bs-en-iec-62548', 'eaw-1989'],
    schematicPosition: { x: 640, y: 420 },
    skidPosition: { x: 600, y: 440 },
    visibleOnLayers: ['energy', 'bonding', 'standards'],
    hoverNote: {
      engineer: 'Star-point to all metallic structures',
      plain: 'Ties all metal to one reference',
    },
  },
  {
    id: 'pv-side-imd',
    name: { engineer: 'PV-side insulation monitor', plain: 'PV insulation watcher' },
    category: 'earthing-bonding',
    status: 'mandatory',
    whatItIs: {
      engineer: 'An IT-system insulation monitoring device to BS EN 61557-8 watching the resistance between each PV bus pole and the bonding network, alarming below configurable thresholds.',
      plain: 'A device that constantly checks the insulation between the solar wiring and earth, raising an alarm if it starts to fail.',
    },
    whyItIsHere: {
      engineer: 'In an unearthed (IT) system the first insulation failure does not trip the system — but it must be detected and rectified before a second fault causes a phase-to-phase or phase-to-frame short. The PV-side IMD provides the early warning the IT topology depends on.',
      plain: 'An unearthed system can survive one fault — but two faults together would be very dangerous. The watcher spots the first fault so it can be fixed before a second one happens.',
    },
    failureModes: [
      'undetected first-fault degradation',
      'second-fault short circuit while first fault still present',
      'no compliant IT-system supervision',
    ],
    governingStandardIds: ['bs-en-61557-8', 'bs-en-61557-9', 'bs-en-iec-62548'],
    schematicPosition: { x: 540, y: 300 },
    skidPosition: { x: 500, y: 300 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'output-side-imd',
    name: { engineer: 'Output-side insulation monitor', plain: 'Output insulation watcher' },
    category: 'earthing-bonding',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A second IT-system insulation monitoring device to BS EN 61557-8 watching the converter output and the cable to the electrolyser, separate from the PV-side IMD to localise faults to the correct domain.',
      plain: 'A second insulation watcher, this time looking at the wires between the converter and the electrolyser.',
    },
    whyItIsHere: {
      engineer: 'A single IMD spanning both sides of the converter could not tell whether an insulation drop was on the PV cables or on the electrolyser cable — different teams, different procedures. Two IMDs, one each side, give unambiguous localisation and let the right responder act first.',
      plain: 'Having two watchers — one before the converter, one after — means we know which side has the fault, not just that there is one.',
    },
    failureModes: [
      'ambiguous fault localisation between PV and stack sides',
      'wrong team dispatched to the wrong domain',
      'untracked degradation on the output cable',
    ],
    governingStandardIds: ['bs-en-61557-8', 'bs-en-61557-9'],
    schematicPosition: { x: 1080, y: 300 },
    skidPosition: { x: 1020, y: 180 },
    visibleOnLayers: ['energy', 'protection', 'standards'],
  },
  {
    id: 'earth-electrode',
    name: { engineer: 'Site earth electrode', plain: 'Earth electrode' },
    category: 'earthing-bonding',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A buried earth-electrode system — rods, mat, or foundation electrode — providing the low-impedance reference for the equipotential bonding network and for the structural lightning protection system.',
      plain: 'Copper rods or a mat buried in the ground that the whole site\'s earth is connected to.',
    },
    whyItIsHere: {
      engineer: 'Bonding without an electrode is just a copper net floating at some unknown potential. The electrode anchors it to ground, gives the LPS its discharge path, and provides the reference against which the IMDs measure insulation. Soil resistivity drives sizing and topology.',
      plain: 'The earth electrode is the one place where the site\'s electrical reference actually meets the soil. Without it the bonding network would float, and lightning would have nowhere to go.',
    },
    failureModes: [
      'high impedance to ground compromising LPS',
      'IMD measurement reference floating',
      'step-and-touch voltages elevated on lightning discharge',
    ],
    governingStandardIds: ['bs-en-62305', 'bs-7671', 'bs-en-iec-62548'],
    schematicPosition: { x: 1200, y: 420 },
    skidPosition: { x: 1200, y: 460 },
    visibleOnLayers: ['energy', 'bonding', 'standards'],
  },

  // ────────────────────────────────────────────────────────────────
  // Safety controls
  // ────────────────────────────────────────────────────────────────
  {
    id: 'safety-plc',
    name: { engineer: 'Cat 3 PL d safety PLC', plain: 'Safety controller' },
    category: 'safety-controls',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A dedicated safety-rated programmable logic controller to BS EN ISO 13849-1 category 3 / performance level d, independent of the converter control system, that owns the hardwired permissive and trip loops.',
      plain: 'A dedicated safety computer, separate from the normal controllers, whose only job is to manage the trip and permissive chain.',
    },
    whyItIsHere: {
      engineer: 'Functional safety requires that the protective function does not depend on the same hardware or firmware as normal control. The safety PLC is the certified, independent path: its outputs hold UVRs and contactors closed, and any safety input opens them deterministically and provably.',
      plain: 'The normal control computer runs lots of code and could fail in unpredictable ways. The safety computer runs only the safety logic, is certified to a higher standard, and is the one in charge when something goes wrong.',
    },
    failureModes: [
      'safety function dependent on general-purpose firmware',
      'no certified independent shutdown path',
      'single-fault failure of the whole safety chain',
    ],
    governingStandardIds: ['bs-en-iso-13849-1', 'bs-en-iec-62061', 'bs-en-60204-1', 'smsr-2008'],
    schematicPosition: { x: 720, y: 60 },
    skidPosition: { x: 980, y: 180 },
    visibleOnLayers: ['energy', 'control', 'standards'],
    hoverNote: { engineer: 'Independent Cat 3 PL d hardware', plain: 'Dedicated safety logic' },
  },
  {
    id: 'e-stop-loop',
    name: { engineer: 'Plant E-stop loop', plain: 'Emergency stop chain' },
    category: 'safety-controls',
    status: 'mandatory',
    whatItIs: {
      engineer: 'A hardwired series chain of dual-channel mushroom-head E-stops at the skid, the electrolyser, and the perimeter gate, monitored by the safety PLC.',
      plain: 'The chain of red emergency buttons around the site — one push anywhere drops the whole interface to safe.',
    },
    whyItIsHere: {
      engineer: 'An emergency stop must be a human-accessible, physical, fail-safe interruption of the safety circuit. Series wiring ensures that any single button operation, or any open in the loop, results in safe shutdown. Dual-channel monitoring proves the loop is intact.',
      plain: 'If anything is going wrong, anyone on site can hit a red button and the whole system shuts down safely. The chain is wired so any failure in the cable also stops the system, not just a button press.',
    },
    failureModes: [
      'no operator-accessible last-resort stop',
      'single-fault failure of the stop function',
      'covert loss of trip integrity',
    ],
    governingStandardIds: ['bs-en-60204-1', 'bs-en-iso-13849-1', 'eaw-1989'],
    schematicPosition: { x: 480, y: 60 },
    skidPosition: { x: 1060, y: 180 },
    visibleOnLayers: ['energy', 'control', 'standards'],
  },
  {
    id: 'permissive-trip-wiring',
    name: { engineer: 'Permissive and trip wiring', plain: 'Safety wiring' },
    category: 'safety-controls',
    status: 'mandatory',
    whatItIs: {
      engineer: 'Discrete hardwired permissive and trip signals between the safety PLC, the converter modules, and the electrolyser controller, carried on dedicated cores separate from any data network.',
      plain: 'The dedicated safety wires linking the safety controller, the converters, and the electrolyser — not over a normal network.',
    },
    whyItIsHere: {
      engineer: 'Data networks fail in modes that are difficult to certify (jitter, packet loss, broker outages). Hardwired permissives are a single-state binary that the safety case can reason about. The trip pulls a voltage to zero; the permissive holds it high. No protocol to misbehave.',
      plain: 'Computers and networks can be unreliable. Safety needs a dead-simple wire that is either on or off. These dedicated cables make sure the trip command always gets through.',
    },
    failureModes: [
      'safety function over uncertified data network',
      'non-deterministic delivery of trip',
      'cyber-physical attack surface on the safety path',
    ],
    governingStandardIds: ['bs-en-iso-13849-1', 'bs-en-iec-62061', 'bs-en-60204-1'],
    schematicPosition: { x: 1000, y: 60 },
    skidPosition: { x: 1060, y: 260 },
    visibleOnLayers: ['energy', 'control', 'standards'],
  },
  {
    id: 'door-interlocks',
    name: { engineer: 'Cabinet door interlocks', plain: 'Door switches' },
    category: 'safety-controls',
    status: 'mandatory',
    whatItIs: {
      engineer: 'Positive-mode mechanical interlock switches on every cabinet door, interlocked into the safety PLC, opening the permissive chain whenever any door is unlatched.',
      plain: 'Switches on every cabinet door that drop the safety system the instant a door is opened.',
    },
    whyItIsHere: {
      engineer: 'The skid\'s safe-state design depends on operators not being able to access live conductors while the system is energised. Door interlocks make access mechanically prove safe state: opening a door drops the UVR, contactors open, discharge engages, only then is the door physically free.',
      plain: 'Opening a cabinet door automatically turns off the dangerous parts inside. You cannot accidentally reach in while it is still live — the safety system has already shut it down.',
    },
    failureModes: [
      'live access to internal conductors',
      'operator reach-in during energised state',
      'covert defeat of guarding through bypassed switches',
    ],
    governingStandardIds: ['bs-en-60204-1', 'bs-en-iso-13849-1', 'eaw-1989'],
    schematicPosition: { x: 600, y: 60 },
    skidPosition: { x: 980, y: 260 },
    visibleOnLayers: ['energy', 'control', 'standards'],
  },

  // ────────────────────────────────────────────────────────────────
  // Measurement
  // ────────────────────────────────────────────────────────────────
  {
    id: 'pv-bus-vi-meter',
    name: { engineer: 'PV bus V and I metering', plain: 'PV-side meter' },
    category: 'measurement',
    status: 'strongly-recommended',
    whatItIs: {
      engineer: 'Voltage and Hall-effect current transducers on the main DC busbar feeding the converter skid, providing the operational telemetry for control and yield accounting.',
      plain: 'Sensors on the main cables that record how many volts and amps the solar array is producing.',
    },
    whyItIsHere: {
      engineer: 'Operational visibility of the PV bus is needed for MPP control, yield accounting against module datasheets, and forensic analysis after any trip. Independent of any protective function, the metering is what tells the engineer whether the array is performing as designed.',
      plain: 'Knowing how much electricity is being produced — and when — is essential for running the site well, checking the panels are healthy, and proving performance to the owner.',
    },
    failureModes: [
      'no objective measure of PV-side performance',
      'untrackable yield loss against datasheet',
      'blind operation after a fault event',
    ],
    governingStandardIds: ['bs-en-62446-1'],
    schematicPosition: { x: 480, y: 340 },
    skidPosition: { x: 400, y: 340 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'output-bus-vi-meter',
    name: { engineer: 'Output bus V, I, and ripple metering', plain: 'Output meter' },
    category: 'measurement',
    status: 'strongly-recommended',
    whatItIs: {
      engineer: 'Voltage, current, and AC-ripple measurement on the converter output bus before the electrolyser, used for control feedback, stack-warranty data capture, and ripple-limit supervision.',
      plain: 'Sensors on the cables to the electrolyser that record the voltage, current, and any wobble in the DC.',
    },
    whyItIsHere: {
      engineer: 'The electrolyser\'s warranty depends on the supply staying within specified DC and ripple limits. The output meter is the objective record that the converter delivered what the stack manufacturer required, and feeds the converter\'s outer current control loop.',
      plain: 'If the stack ever needs warranty work, this meter\'s records prove the electricity going to it was within spec. It also lets the converter control its output precisely.',
    },
    failureModes: [
      'unverifiable stack supply conditions on warranty claim',
      'ripple drift exceeding stack limits without alarm',
      'no outer-loop current reference for the converter',
    ],
    governingStandardIds: ['bs-en-62446-1', 'bs-en-iec-62109-1'],
    schematicPosition: { x: 1080, y: 340 },
    skidPosition: { x: 1020, y: 260 },
    visibleOnLayers: ['energy', 'standards'],
  },
  {
    id: 'cabinet-temp-sensors',
    name: { engineer: 'Cabinet and busbar temperature sensors', plain: 'Temperature sensors' },
    category: 'measurement',
    status: 'strongly-recommended',
    whatItIs: {
      engineer: 'Thermocouples and infrared sensors at busbar joints, contactor poles, and cabinet ambient points, telemetering to the converter controller for derating and to the safety PLC for over-temperature trip.',
      plain: 'Sensors inside the cabinet measuring how hot the busbars and joints are getting.',
    },
    whyItIsHere: {
      engineer: 'Loose busbar joints and ageing contactor poles develop hot spots long before they fail. Temperature sensing catches that drift, triggers proactive maintenance, and provides an over-temperature trip path to the safety PLC if a hot spot escalates.',
      plain: 'Joints in heavy electrical conductors gradually loosen and heat up. The sensors spot the warm spot early so it can be fixed before something melts.',
    },
    failureModes: [
      'loose joint hot-spot escalating to fire',
      'no proactive maintenance signal',
      'thermal runaway under summer ambient peak',
    ],
    governingStandardIds: ['bs-en-iec-61439-1'],
    schematicPosition: { x: 800, y: 340 },
    skidPosition: { x: 760, y: 340 },
    visibleOnLayers: ['energy', 'standards'],
  },
];

// ────────────────────────────────────────────────────────────────
// Connections — left-to-right energy flow, safety signals, bonding.
// ────────────────────────────────────────────────────────────────
export const connections: Connection[] = [
  // Energy flow
  {
    id: 'pv-string__field-combiner-box',
    from: 'pv-string',
    to: 'field-combiner-box',
    kind: 'pv-dc',
  },
  {
    id: 'field-combiner-box__main-dc-switchgear',
    from: 'field-combiner-box',
    to: 'main-dc-switchgear',
    kind: 'collected-dc',
  },
  {
    id: 'main-dc-switchgear__dcdc-skid',
    from: 'main-dc-switchgear',
    to: 'dcdc-skid',
    kind: 'main-dc-bus',
  },
  {
    id: 'dcdc-skid__output-mccb-uvr',
    from: 'dcdc-skid',
    to: 'output-mccb-uvr',
    kind: 'converted-dc',
  },
  {
    id: 'output-mccb-uvr__output-disconnector',
    from: 'output-mccb-uvr',
    to: 'output-disconnector',
    kind: 'converted-dc',
  },
  {
    id: 'output-disconnector__output-cable',
    from: 'output-disconnector',
    to: 'output-cable',
    kind: 'converted-dc',
  },

  // Safety signals
  {
    id: 'safety-plc__output-mccb-uvr',
    from: 'safety-plc',
    to: 'output-mccb-uvr',
    kind: 'signal',
  },
  {
    id: 'safety-plc__output-contactor',
    from: 'safety-plc',
    to: 'output-contactor',
    kind: 'signal',
  },
  {
    id: 'permissive-trip-wiring__safety-plc',
    from: 'permissive-trip-wiring',
    to: 'safety-plc',
    kind: 'signal',
  },
  {
    id: 'e-stop-loop__safety-plc',
    from: 'e-stop-loop',
    to: 'safety-plc',
    kind: 'signal',
  },
  {
    id: 'pv-side-imd__safety-plc',
    from: 'pv-side-imd',
    to: 'safety-plc',
    kind: 'signal',
  },
  {
    id: 'output-side-imd__safety-plc',
    from: 'output-side-imd',
    to: 'safety-plc',
    kind: 'signal',
  },
  {
    id: 'door-interlocks__safety-plc',
    from: 'door-interlocks',
    to: 'safety-plc',
    kind: 'signal',
  },

  // Bonding
  {
    id: 'field-combiner-box__equipotential-bonding',
    from: 'field-combiner-box',
    to: 'equipotential-bonding',
    kind: 'bonding',
  },
  {
    id: 'main-dc-switchgear__equipotential-bonding',
    from: 'main-dc-switchgear',
    to: 'equipotential-bonding',
    kind: 'bonding',
  },
  {
    id: 'dcdc-skid__equipotential-bonding',
    from: 'dcdc-skid',
    to: 'equipotential-bonding',
    kind: 'bonding',
  },
  {
    id: 'output-mccb-uvr__equipotential-bonding',
    from: 'output-mccb-uvr',
    to: 'equipotential-bonding',
    kind: 'bonding',
  },
  {
    id: 'equipotential-bonding__earth-electrode',
    from: 'equipotential-bonding',
    to: 'earth-electrode',
    kind: 'bonding',
  },
];
