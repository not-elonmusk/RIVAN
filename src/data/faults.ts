import type { Fault } from '@/lib/types';

// Source of truth for the eight canonical fault scenarios shown
// in the Fault Lab. Each fault has a fixed six-step timeline in
// FAULT_PHASES order: steady → inception → detection → action →
// isolation → safe.
//
// componentStates is SPARSE — only components whose appearance
// differs from 'nominal' are listed. The Schematic treats missing
// ids as 'nominal'.

export const faults: Fault[] = [
  // ────────────────────────────────────────────────────────────────
  // 1. PV string short / module fault
  // ────────────────────────────────────────────────────────────────
  {
    id: 'pv-string-short',
    name: {
      engineer: 'PV string short / module fault',
      plain: 'A solar string short-circuits',
    },
    summary: {
      engineer:
        'One PV string develops a low-impedance fault. Healthy parallel strings drive reverse current into the faulted string at up to (N−1)×Isc. The gPV string fuses on both poles of the faulted string clear the back-feed before module reverse-current limits are exceeded. The other 79 strings continue producing.',
      plain:
        'One solar string shorts out. Power from the other strings starts pushing backwards into the broken one. The string\'s own fuses cut it loose before anything is damaged, and the other 79 strings keep producing.',
    },
    primaryComponents: ['pv-string', 'gpv-string-fuse'],
    defendedBy: ['gpv-string-fuse'],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Eighty PV strings feed eight combiners; the array produces full rated DC current into the converter skid.',
          plain:
            'All eighty solar strings are producing power as normal, feeding into the combiner boxes.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'pv-string': 'faulted' },
        caption: {
          engineer:
            'A module inside one string fails short. The other 79 strings begin pushing reverse current into the faulted string at up to (N−1)×Isc.',
          plain:
            'One solar string develops a short. The other 79 strings start pushing current backwards into the broken one.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'pv-string': 'faulted',
          'gpv-string-fuse': 'active',
        },
        caption: {
          engineer:
            'Reverse current exceeds the gPV fuse rating on both poles. The fuse elements begin to melt under sustained I²t.',
          plain:
            'The current rushing into the broken string is too much for its fuses. Both fuses start to melt.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'pv-string': 'faulted',
          'gpv-string-fuse': 'tripped',
        },
        caption: {
          engineer:
            'The gPV string fuses clear on both poles within milliseconds, opening the back-feed loop. BS EN 60269-6 sizing matches module reverse-current limits.',
          plain:
            'Both string fuses blow within milliseconds, breaking the loop before any cable or module overheats.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'pv-string': 'isolated',
          'gpv-string-fuse': 'tripped',
        },
        caption: {
          engineer:
            'The faulted string is electrically disconnected from the parallel array. Plant continues at 79/80 string capacity until the faulted module is replaced.',
          plain:
            'The faulted string is cut off from the rest. The other 79 strings keep producing — just under 99% of normal output.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'pv-string': 'isolated',
          'gpv-string-fuse': 'tripped',
        },
        caption: {
          engineer:
            'Plant in declared safe state at 98.75% capacity. Next step: locate and replace the faulted string at the combiner; renew both fuses.',
          plain:
            'The system is running normally on the remaining strings. An engineer will find and fix the broken string at the next visit.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 2. Combiner feeder cable short
  // ────────────────────────────────────────────────────────────────
  {
    id: 'combiner-feeder-short',
    name: {
      engineer: 'Combiner feeder cable short',
      plain: 'A field cable shorts out',
    },
    summary: {
      engineer:
        'A DC feeder cable between one field combiner and the main switchgear develops a line-to-line fault (dig-in, rodent, or insulation failure). The corresponding feeder DC MCCB at the main switchgear trips selectively, isolating that combiner from the busbar. The other seven combiners are unaffected; plant runs at 87.5% capacity.',
      plain:
        'A buried cable from one of the field combiners gets cut or damaged. The breaker for that cable at the main panel snaps open. The other seven combiners keep delivering power — about 87% of normal.',
    },
    primaryComponents: ['field-dc-cable', 'feeder-dc-mccb'],
    defendedBy: ['feeder-dc-mccb'],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Eight combiner feeders deliver collected DC to the main switchgear busbar. All feeder MCCBs closed; busbar at full bus voltage.',
          plain:
            'Eight cables from the field combiners are feeding power into the main panel. Everything is normal.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'field-dc-cable': 'faulted' },
        caption: {
          engineer:
            'One feeder cable develops a line-to-line short — dig-in, rodent damage, or insulation breakdown. Fault current rises toward the prospective short-circuit value.',
          plain:
            'One of the cables from a field combiner gets cut or damaged. A heavy short-circuit current starts to flow.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'field-dc-cable': 'faulted',
          'feeder-dc-mccb': 'active',
        },
        caption: {
          engineer:
            'The corresponding feeder DC MCCB senses overcurrent well beyond its trip threshold. Magnetic trip initiates within its rated reaction time.',
          plain:
            'The breaker for that one cable detects the heavy current and prepares to open.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'field-dc-cable': 'faulted',
          'feeder-dc-mccb': 'tripped',
        },
        caption: {
          engineer:
            'The feeder MCCB opens, clearing the fault selectively. The other seven feeders are unaffected and remain in service.',
          plain:
            'The breaker snaps open, stopping the short. The other seven field cables keep delivering power normally.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'field-dc-cable': 'isolated',
          'field-combiner-box': 'isolated',
          'feeder-dc-mccb': 'tripped',
        },
        caption: {
          engineer:
            'The faulted feeder and its combiner box are isolated from the busbar. Plant continues at 7/8 combiner capacity — roughly 87% of nominal.',
          plain:
            'The damaged cable and its combiner box are now cut off from the rest. The other seven combiners are still producing — about 87% of normal output.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'field-dc-cable': 'isolated',
          'field-combiner-box': 'isolated',
          'feeder-dc-mccb': 'tripped',
        },
        caption: {
          engineer:
            'Plant in declared safe state at 87.5% capacity. Next step: trace and repair the feeder cable, inspect the combiner, and re-close the MCCB under permit.',
          plain:
            'The system is running on the seven good cables. Engineers will find and fix the damaged cable, then close the breaker again.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 3. Lightning-induced surge on field cables
  // ────────────────────────────────────────────────────────────────
  {
    id: 'lightning-surge',
    name: {
      engineer: 'Lightning-induced surge on field cables',
      plain: 'A nearby lightning strike',
    },
    summary: {
      engineer:
        'A nearby lightning strike induces a high-voltage transient on the field DC cables. The Type 2 SPDs at the field combiners clamp first, with the Type 1+2 SPDs at the main switchgear acting as the second stage of a coordinated cascade per BS EN 62305-4. The bonding network conducts the surge to earth. No equipment damage; plant continues operating.',
      plain:
        'Lightning strikes near the site and sends a voltage spike along the cables. The arresters in the field absorb most of it, and a second set at the main panel handles the rest. The bonding wires carry the energy to the earth electrode. Nothing is damaged.',
    },
    primaryComponents: ['combiner-spd-type2', 'main-spd-type1-2'],
    defendedBy: [
      'combiner-spd-type2',
      'main-spd-type1-2',
      'equipotential-bonding',
      'earth-electrode',
    ],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Plant operating normally. A storm cell tracks across the site; the lightning protection system is armed.',
          plain:
            'The plant is running normally. A thunderstorm is approaching the site.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'field-dc-cable': 'faulted' },
        caption: {
          engineer:
            'A lightning strike hits near the field. A high-voltage transient is induced on the DC cables, propagating toward the combiners.',
          plain:
            'Lightning strikes nearby. A voltage spike travels along the cables toward the combiner boxes.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'field-dc-cable': 'faulted',
          'combiner-spd-type2': 'active',
        },
        caption: {
          engineer:
            'Field combiner Type 2 SPDs see the rising overvoltage and begin to conduct, clamping the transient at the first stage of the cascade per BS EN 62305-4.',
          plain:
            'The surge protectors in each combiner box detect the spike and start absorbing it.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'field-dc-cable': 'faulted',
          'combiner-spd-type2': 'active',
          'main-spd-type1-2': 'active',
          'equipotential-bonding': 'active',
          'earth-electrode': 'active',
        },
        caption: {
          engineer:
            'Type 2 SPDs clamp the peak. Residual energy passes to the main switchgear, where the Type 1+2 bank handles the remainder. Bonding network conducts surge current to earth.',
          plain:
            'The combiner-box arresters absorb most of the spike. The bigger arrester at the main panel catches what is left. The bonding wires carry the energy to the earth electrode.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {},
        caption: {
          engineer:
            'Transient has dissipated. SPDs reset thermally; no equipment damage logged. Insulation resistance values nominal; bus voltages return to MPP.',
          plain:
            'The surge is over. The arresters cool down and reset. No damage anywhere — the protection did its job.',
        },
      },
      {
        phase: 'safe',
        componentStates: {},
        caption: {
          engineer:
            'Plant in nominal operation. Next step: review SPD wear-indicators in the next maintenance window; reset event log.',
          plain:
            'The plant continues producing as normal. Engineers will check the arresters\' wear indicators at the next routine visit.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 4. First earth fault on PV-side positive
  // ────────────────────────────────────────────────────────────────
  {
    id: 'first-earth-fault',
    name: {
      engineer: 'First earth fault on PV-side positive',
      plain: 'A wire touches metal — first time',
    },
    summary: {
      engineer:
        'A PV-side conductor (positive pole) develops insulation failure to the bonding network. On the IT-earthed system, no fault current flows — there is no return path. The PV-side IMD detects the insulation drop and raises an alarm via the safety PLC, but does NOT trip the plant. The alarm itself is the protection: the IT topology\'s first-fault tolerance is by design, allowing maintenance to clear the fault before a second one can develop.',
      plain:
        'A wire\'s insulation fails and the wire touches the metal frame. Because the system "floats" with no earth reference, nothing dangerous happens — but an alarm goes off so engineers can fix it before a second wire fails. The alarm is the protection.',
    },
    primaryComponents: ['pv-side-imd', 'equipotential-bonding'],
    defendedBy: ['pv-side-imd'],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Plant operating normally. PV-side IMD reads insulation resistance above 1 MΩ to bonding; output-side IMD also nominal.',
          plain:
            'The plant is running normally. The watchdogs that check the wiring insulation see nothing wrong.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'field-dc-cable': 'faulted' },
        caption: {
          engineer:
            'A PV-side positive-pole conductor develops an insulation failure to the bonding network. No current flows — the IT topology has no defined return path.',
          plain:
            'A wire\'s insulation breaks down and the wire touches the metal frame. Because nothing is earthed, no current actually flows.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'field-dc-cable': 'faulted',
          'pv-side-imd': 'alarmed',
        },
        caption: {
          engineer:
            'The PV-side IMD measures insulation resistance to bonding and sees it has collapsed on the positive pole. Threshold crossed; alarm raised to the safety PLC.',
          plain:
            'The insulation watchdog sees that one wire is touching metal. It raises an alarm to the safety system.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'field-dc-cable': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'alarmed',
        },
        caption: {
          engineer:
            'Alarm propagates to operator HMI and remote monitoring. NO trip occurs. The IT system is, by design, tolerant of a single fault — the alarm IS the protection.',
          plain:
            'The operator gets an alarm — but nothing trips. With no earth reference, one fault is not yet dangerous. The alarm IS the protection.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'field-dc-cable': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'alarmed',
        },
        caption: {
          engineer:
            'Plant continues to operate with the first-fault condition logged. No equipment isolated. A second earth fault on the opposite pole would now form a low-impedance loop at full bus voltage.',
          plain:
            'The plant keeps producing. Nothing is cut off. But if a second wire fails before this one is fixed, the two together would be very dangerous.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'field-dc-cable': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'alarmed',
        },
        caption: {
          engineer:
            'Plant in declared safe state: alarmed operation. Operator\'s next step: locate and clear the first earth fault before any second fault can develop. Do not silence the alarm.',
          plain:
            'The plant\'s safe state is to keep running with the alarm on. Engineers must find and fix the broken insulation before a second wire fails. Never silence the alarm.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 5. Second earth fault — first not yet cleared
  // ────────────────────────────────────────────────────────────────
  {
    id: 'second-earth-fault',
    name: {
      engineer: 'Second earth fault — first not yet cleared',
      plain: 'A second wire touches metal before the first was fixed',
    },
    summary: {
      engineer:
        'With the first earth fault from Fault 4 still uncleared, a second insulation failure occurs on the opposite pole. The two faults now form a low-impedance loop through the bonding network at full bus voltage. The PV-side IMD trips, the safety PLC drops the UVR coil on the output MCCB, PWM is inhibited, the output contactor opens, and the discharge circuit activates — all within milliseconds.',
      plain:
        'Maintenance didn\'t fix the first fault from before, and now a second wire has failed on the opposite pole. The two faults complete a circuit through the metalwork at full voltage. The safety system shuts the converter and electrolyser side down within milliseconds.',
    },
    primaryComponents: ['pv-side-imd', 'safety-plc', 'output-mccb-uvr'],
    defendedBy: [
      'pv-side-imd',
      'safety-plc',
      'output-mccb-uvr',
      'discharge-circuit',
    ],
    timeline: [
      {
        phase: 'steady',
        componentStates: {
          'field-dc-cable': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'alarmed',
        },
        caption: {
          engineer:
            'Plant in alarmed operation from Fault 4: PV-side IMD reports first-fault on positive pole, still uncleared. Production continues.',
          plain:
            'The plant is running with the first-fault alarm still active from earlier. The broken insulation has not been fixed yet.',
        },
      },
      {
        phase: 'inception',
        componentStates: {
          'field-dc-cable': 'faulted',
          'main-dc-busbar': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'alarmed',
        },
        caption: {
          engineer:
            'A second insulation failure occurs on the negative pole at the main DC busbar. With the positive-pole first fault still present, the two faults form a low-impedance loop through bonding at full bus voltage.',
          plain:
            'A second wire\'s insulation fails — this time on the opposite pole, inside the main panel. The two faults together now make a circuit through the metalwork at full voltage.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'field-dc-cable': 'faulted',
          'main-dc-busbar': 'faulted',
          'pv-side-imd': 'active',
          'safety-plc': 'alarmed',
        },
        caption: {
          engineer:
            'PV-side IMD insulation resistance collapses on both poles simultaneously — the loop is closed. IMD trip threshold crossed; trip signal asserted to the safety PLC.',
          plain:
            'The insulation watchdog sees the wiring fault on both wires at once. This is the dangerous condition. It tells the safety system to shut down immediately.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'field-dc-cable': 'faulted',
          'main-dc-busbar': 'faulted',
          'pv-side-imd': 'active',
          'safety-plc': 'active',
          'output-mccb-uvr': 'active',
          'output-contactor': 'active',
          'dcdc-module': 'active',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Safety PLC drops the UVR coil. Within milliseconds the output MCCB opens under spring force, the output contactor opens, converter PWM inhibits, and the discharge circuit fires to bleed the output bus.',
          plain:
            'The safety system reacts in milliseconds. The main breaker drops open mechanically, the contactor opens, the converters stop, and the output cables are bled off.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'field-dc-cable': 'faulted',
          'main-dc-busbar': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'tripped',
          'output-mccb-uvr': 'tripped',
          'output-contactor': 'tripped',
          'dcdc-module': 'isolated',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Output side isolated from the electrolyser; converter modules de-energised; discharge complete below 60 V per BS EN IEC 62109-1. Faulted conductors remain energised from the PV side — manual isolation required.',
          plain:
            'The electrolyser is cut off and the converters are off. The output cables are drained. The field cables are still live — engineers must manually open the main isolator before going out.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'field-dc-cable': 'faulted',
          'main-dc-busbar': 'faulted',
          'pv-side-imd': 'alarmed',
          'safety-plc': 'tripped',
          'output-mccb-uvr': 'tripped',
          'output-contactor': 'tripped',
          'dcdc-module': 'isolated',
          'dc-link-caps': 'safe',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Plant in declared safe state on the conversion and output side. Operator\'s next step: open the main DC disconnector, locate and clear both earth faults before reset. Fault 4 — heeded — would have prevented this.',
          plain:
            'The plant is safely shut down on the output side. The engineer must manually open the main solar isolator, find both broken wires, then restart. The earlier alarm should have prevented this.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 6. Converter SiC semiconductor short-circuit
  // ────────────────────────────────────────────────────────────────
  {
    id: 'converter-semi-short',
    name: {
      engineer: 'Converter SiC semiconductor short-circuit',
      plain: 'A power chip inside the converter blows',
    },
    summary: {
      engineer:
        'One of the SiC half-bridge devices in a DC/DC converter module experiences an internal short — gate driver fault or thermal runaway. The aR-class semiconductor input fuse opens within microseconds, faster than the silicon\'s short-circuit withstand time. Firmware overcurrent trip simultaneously inhibits PWM. The faulted module isolates; the three remaining modules continue. Plant operates at ~75% capacity.',
      plain:
        'A power chip inside one of the four converter blocks fails. A super-fast fuse blows before the chip can damage anything else, and the converter\'s own software shuts down that block instantly. The other three blocks keep working at three-quarters power.',
    },
    primaryComponents: ['sic-power-stage', 'input-ar-fuse'],
    defendedBy: ['input-ar-fuse', 'dcdc-module'],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Four 250 kW interleaved DC/DC modules operate in parallel, delivering 1 MW to the electrolyser. Per-module current balanced; output ripple within stack limit.',
          plain:
            'All four converter blocks are working together, sending 1 MW of power to the electrolyser.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'sic-power-stage': 'faulted' },
        caption: {
          engineer:
            'A SiC half-bridge device in one module develops an internal short — gate driver fault or thermal runaway. Shoot-through current rises into the kA range.',
          plain:
            'A power chip inside one of the four converter blocks fails — its internal switch shorts out. A huge current surges through the chip.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'sic-power-stage': 'faulted',
          'input-ar-fuse': 'active',
          'dcdc-module': 'active',
        },
        caption: {
          engineer:
            'The module\'s input aR fuse heats rapidly past its I²t curve. Module firmware overcurrent trip latches PWM inhibit. Detection happens in microseconds.',
          plain:
            'The super-fast fuse on the bad module\'s input heats up. The converter\'s own software simultaneously sees the overcurrent and stops switching.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'sic-power-stage': 'faulted',
          'input-ar-fuse': 'tripped',
          'dcdc-module': 'active',
          'input-contactor': 'active',
        },
        caption: {
          engineer:
            'The aR fuse clears within microseconds — faster than SiC short-circuit withstand. PWM remains inhibited. The other three modules continue at 750 kW total.',
          plain:
            'The fuse blows in microseconds — faster than the chip can be destroyed. The other three modules keep working, delivering three-quarters of the power.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'sic-power-stage': 'isolated',
          'input-ar-fuse': 'tripped',
          'dcdc-module': 'isolated',
          'input-contactor': 'tripped',
        },
        caption: {
          engineer:
            'Faulted module isolated by its own fuse and contactor. Modules 1, 3, and 4 continue current-sharing at increased per-module load. Plant runs at ~75% capacity.',
          plain:
            'The broken converter block is now cut off from the rest. The other three modules take up the load. The plant continues at three-quarters power.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'sic-power-stage': 'isolated',
          'input-ar-fuse': 'tripped',
          'dcdc-module': 'isolated',
          'input-contactor': 'tripped',
          'dc-link-caps': 'safe',
        },
        caption: {
          engineer:
            'Plant operating at 75% capacity on three modules. Faulted module in declared safe state — DC link discharged, contactor open. Next step: replace the SiC bridge and the aR fuse under permit.',
          plain:
            'Three converter blocks are running normally and the broken one is safely shut down. Engineers will swap the broken chip and its fuse during the next service window.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 7. Electrolyser process trip (hardwired) — THE keystone fault
  // ────────────────────────────────────────────────────────────────
  {
    id: 'electrolyser-process-trip',
    name: {
      engineer: 'Electrolyser process trip (hardwired)',
      plain: 'The electrolyser tells the converter to stop, urgently',
    },
    summary: {
      engineer:
        'The electrolyser\'s process safety system detects a fault (hydrogen leak, coolant loss, cell overvoltage, etc.) and drops the hardwired trip signal to the safety PLC. The PLC immediately de-energises the UVR coil on the output MCCB — the MCCB mechanically trips regardless of any software state. The output contactor opens, PWM inhibits, and the discharge circuit activates. The UVR pattern means none of this depends on software working correctly.',
      plain:
        'The electrolyser detects a problem — perhaps a gas leak or overheating — and pulls the safety wire. The safety system responds in milliseconds: a mechanical breaker drops, the contactor opens, and the converter\'s leftover energy is bled off. None of this depends on software working.',
    },
    primaryComponents: [
      'permissive-trip-wiring',
      'safety-plc',
      'output-mccb-uvr',
    ],
    defendedBy: [
      'safety-plc',
      'output-mccb-uvr',
      'output-contactor',
      'discharge-circuit',
    ],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Plant operating normally. Hardwired trip line from the electrolyser is asserted high; safety PLC holds the UVR coil on the output MCCB energised. All permissives present.',
          plain:
            'The plant is running. A dedicated safety wire from the electrolyser is sending an "all clear". The safety system uses that signal to hold the main breaker closed.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'permissive-trip-wiring': 'active' },
        caption: {
          engineer:
            'The electrolyser\'s process safety system detects a hydrogen leak (or stack overvoltage, or coolant loss). It drops the hardwired trip line to the safety PLC.',
          plain:
            'The electrolyser detects a serious problem — perhaps a gas leak or overheating. It pulls the safety wire to send a stop command.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'permissive-trip-wiring': 'active',
          'safety-plc': 'active',
        },
        caption: {
          engineer:
            'Safety PLC\'s dual-channel safety input registers the loss of permissive. Internal logic asserts the trip output — pull-low on the UVR coil bus.',
          plain:
            'The safety system sees the stop command on its dedicated wire. It immediately moves to drop the main breaker.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'permissive-trip-wiring': 'active',
          'safety-plc': 'active',
          'output-mccb-uvr': 'active',
          'output-contactor': 'active',
          'dcdc-module': 'active',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'UVR coil de-energises. The MCCB opens under spring force within ~50 ms. Output contactor opens in parallel; PWM inhibits; discharge circuit engages. None of this depends on software.',
          plain:
            'The coil holding the breaker closed loses power. The breaker opens in milliseconds — mechanically, no software. The converters stop and the leftover voltage drains.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'permissive-trip-wiring': 'tripped',
          'safety-plc': 'tripped',
          'output-mccb-uvr': 'tripped',
          'output-contactor': 'tripped',
          'dcdc-module': 'isolated',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Output side fully isolated from the electrolyser. Converter modules de-energised; DC link discharged. The UVR pattern delivers protection in ~50 ms with no software in the failure path.',
          plain:
            'The electrolyser is cut off, the converters are off, the output cables drained. The UVR uses a coil (not a computer) to hold the breaker closed, so the response works even if software crashes.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'permissive-trip-wiring': 'tripped',
          'safety-plc': 'tripped',
          'output-mccb-uvr': 'tripped',
          'output-contactor': 'tripped',
          'dcdc-module': 'isolated',
          'dc-link-caps': 'safe',
          'output-inductor-filter': 'safe',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Plant in declared safe state per BS EN IEC 62109-1; DC link below 60 V. Operator\'s next step: investigate the upstream trip, clear it, reset the safety chain, then re-close the MCCB under permit.',
          plain:
            'The plant is safely shut down. Engineers will work out what triggered the electrolyser trip, fix the underlying problem, then reset the safety system and close the breaker again.',
        },
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 8. Output bus short to ground
  // ────────────────────────────────────────────────────────────────
  {
    id: 'output-short-to-ground',
    name: {
      engineer: 'Output bus short to ground',
      plain: 'The cable to the electrolyser shorts to the metalwork',
    },
    summary: {
      engineer:
        'A line-to-earth fault develops on the output cable between the skid and the electrolyser DC terminals. The output-side IMD detects the insulation collapse; firmware overcurrent trip inhibits PWM in microseconds; the reverse-blocking diode prevents stack capacitance from back-feeding into the fault; the aR output fuse clears any sustained current; the output contactor opens; UVR drops the output MCCB. Without the reverse-blocking diode the stack itself would have been the dominant fault source.',
      plain:
        'The high-current cable between the converter and the electrolyser shorts to its metal containment. The system has multiple layers of protection: a diode stops the electrolyser from feeding back, a fast fuse blows, the contactor opens, and the main breaker trips. The plant is safe within milliseconds.',
    },
    primaryComponents: [
      'output-cable',
      'output-side-imd',
      'reverse-block-diode',
    ],
    defendedBy: [
      'output-side-imd',
      'reverse-block-diode',
      'output-ar-fuse',
      'output-contactor',
      'output-mccb-uvr',
      'discharge-circuit',
    ],
    timeline: [
      {
        phase: 'steady',
        componentStates: {},
        caption: {
          engineer:
            'Plant delivering 1 MW DC to the electrolyser through the output bus. Output-side IMD nominal; all four modules current-sharing within balance.',
          plain:
            'The plant is delivering full power to the electrolyser. Everything is normal.',
        },
      },
      {
        phase: 'inception',
        componentStates: { 'output-cable': 'faulted' },
        caption: {
          engineer:
            'A line-to-earth fault develops on the output cable between the skid and the electrolyser. Fault current rises rapidly, sourced both by the converter and — would-be — by the stack capacitance.',
          plain:
            'The output cable shorts to its metal containment. A heavy fault current starts to flow.',
        },
      },
      {
        phase: 'detection',
        componentStates: {
          'output-cable': 'faulted',
          'output-side-imd': 'active',
          'dcdc-module': 'active',
        },
        caption: {
          engineer:
            'Module firmware overcurrent trip detects the surge in microseconds; output-side IMD sees insulation collapse simultaneously. PWM inhibit asserts; safety PLC asserts trip.',
          plain:
            'The converter\'s own software sees the overcurrent in microseconds. The insulation watchdog sees the fault at the same time. Everything moves to stop the current.',
        },
      },
      {
        phase: 'action',
        componentStates: {
          'output-cable': 'faulted',
          'output-side-imd': 'active',
          'reverse-block-diode': 'active',
          'output-ar-fuse': 'active',
          'output-contactor': 'active',
          'output-mccb-uvr': 'active',
          'dcdc-module': 'active',
          'safety-plc': 'active',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Multiple defences engage in parallel: the reverse-blocking diode prevents stack back-feed; the aR output fuse clears; the contactor and MCCB open; the discharge circuit fires.',
          plain:
            'Several defences fire at once. The one-way diode stops the electrolyser feeding back into the fault. A super-fast fuse blows. The contactor and main breaker open. The cables start draining.',
        },
      },
      {
        phase: 'isolation',
        componentStates: {
          'output-cable': 'isolated',
          'output-disconnector': 'tripped',
          'output-side-imd': 'alarmed',
          'reverse-block-diode': 'tripped',
          'output-ar-fuse': 'tripped',
          'output-contactor': 'tripped',
          'output-mccb-uvr': 'tripped',
          'dcdc-module': 'isolated',
          'safety-plc': 'tripped',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Output cable isolated from both sides: converter side via tripped MCCB, contactor, and fuse; electrolyser side blocked by the reverse-blocking diode. Without that diode the stack itself would be the fault source.',
          plain:
            'The cable is cut off from both sides. The converter side is open at the breaker; the electrolyser side is blocked by the diode. Without that diode the electrolyser itself would keep feeding the fault.',
        },
      },
      {
        phase: 'safe',
        componentStates: {
          'output-cable': 'isolated',
          'output-disconnector': 'tripped',
          'output-side-imd': 'alarmed',
          'reverse-block-diode': 'tripped',
          'output-ar-fuse': 'tripped',
          'output-contactor': 'tripped',
          'output-mccb-uvr': 'tripped',
          'dcdc-module': 'isolated',
          'safety-plc': 'tripped',
          'dc-link-caps': 'safe',
          'output-inductor-filter': 'safe',
          'discharge-circuit': 'active',
        },
        caption: {
          engineer:
            'Plant in declared safe state; output cable at 0 V; DC link discharged. Operator\'s next step: locate the line-to-earth fault on the output cable, repair, prove insulation, then reset under permit.',
          plain:
            'The plant is safely shut down and the cables are drained. Engineers will find and repair the damaged cable, check the insulation is good again, and only then restart the system.',
        },
      },
    ],
  },
];
