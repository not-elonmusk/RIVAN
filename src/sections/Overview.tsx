import { useEffect } from 'react';
import {
  motion as fm,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import type { ComponentId } from '@/lib/types';
import { colors, fonts, motion as motionTokens } from '@/styles/tokens';

interface DotDef {
  x: number;
  num: string;
  name: string;
  // When set, the name label is split across two lines via a
  // <tspan>. Used only by 'string connection boxes' (dot 02),
  // which would otherwise overflow its grouping rect.
  nameLines?: [string, string];
  verb: string;
  componentId: ComponentId;
}

const DOTS: DotDef[] = [
  { x: 200,  num: '01', name: 'PV strings',              verb: 'gather',  componentId: 'pv-string'              },
  { x: 340,  num: '02', name: 'string connection boxes', nameLines: ['string', 'connection boxes'], verb: 'combine', componentId: 'field-combiner-box'     },
  { x: 480,  num: '03', name: 'DC collector',            verb: 'collect', componentId: 'main-dc-switchgear'     },
  { x: 620,  num: '04', name: 'DC/DC converter',         verb: 'convert', componentId: 'dcdc-skid'              },
  { x: 760,  num: '05', name: 'protection',              verb: 'defend',  componentId: 'output-mccb-uvr'        },
  { x: 900,  num: '06', name: 'bonding',                 verb: 'earth',   componentId: 'equipotential-bonding'  },
  { x: 1040, num: '07', name: 'cable',                   verb: 'deliver', componentId: 'output-cable'           },
];

// Sun centred at (70, 120).
const SUN_TICKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return {
    x1: 70 + 32 * Math.cos(a),
    y1: 120 + 32 * Math.sin(a),
    x2: 70 + 38 * Math.cos(a),
    y2: 120 + 38 * Math.sin(a),
  };
});

// One amber-then-coral pulse travelling along the connecting line.
// Colour switches hard at x=605 (midpoint of 110→1100, which lands
// at the DC/DC converter dot) via useTransform — the position drives
// the fill, not a timed keyframe, so the transition stays locked to
// the geometry regardless of easing.
function Pulse({ delay }: { delay: number }) {
  const cx = useMotionValue(110);
  const fill = useTransform(cx, (v) => (v >= 605 ? colors.bus : colors.pv));

  useEffect(() => {
    const controls = animate(cx, [110, 1100], {
      duration: 4,
      repeat: Infinity,
      ease: motionTokens.ease,
      delay,
    });
    return () => controls.stop();
  }, [cx, delay]);

  return <fm.circle r={3} cy={120} cx={cx} style={{ fill }} />;
}

export function Overview() {
  const reduced = useReducedMotion();
  const setSelectedComponent = useAppStore((s) => s.setSelectedComponent);

  const enterInterface = () => {
    document.getElementById('interface')?.scrollIntoView({ behavior: 'smooth' });
  };

  const navigateToComponent = (id: ComponentId) => {
    setSelectedComponent(id);
    document.getElementById('interface')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section id="overview" className="min-h-screen pt-8">
      <div className="mx-auto max-w-[1600px] px-8 min-h-screen flex flex-col justify-center gap-12">
        {/* Row 1 — headline + CTA */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-12">
          <div className="max-w-[720px]">
            <div className="flex flex-col gap-1 mb-8">
              <span className="font-mono text-[12px] leading-none text-inkMuted">&lt;001&gt;</span>
              <span className="font-mono text-[12px] leading-none text-inkMuted">overview</span>
            </div>
            <h2 className="font-sans text-5xl font-medium leading-[1.1] tracking-tight text-ink">
              What is the minimum equipment required to connect a 1 MW solar plant to a 1 MW electrolyser load?
            </h2>
            <p className="mt-6 font-sans text-lg font-normal text-inkMuted max-w-[560px]">
              An interactive engineering artifact. Click any component to see what it does, what it protects against.
            </p>
          </div>

          <div className="md:flex-shrink-0">
            <EnterInterfaceButton onClick={enterInterface} />
          </div>
        </div>

        {/* Row 2 — headline diagram */}
        <svg
          role="img"
          viewBox="0 0 1200 240"
          className="w-full block"
        >
          <title>Headline diagram: solar PV through seven stages of an electrical interface to a 1 MW DC electrolyser.</title>

          {/* Dashed grouping rectangles (drawn first so chain line and dots overlay them) */}
          {/* Group 1 — in the field, encloses dots 01-02 (widened to fit wrapped "string connection boxes" label) */}
          <text
            x={285} y={72} textAnchor="middle"
            fontSize={10}
            style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
          >
            in the field
          </text>
          <rect
            x={160} y={80} width={250} height={100} rx={4}
            fill="none"
            stroke={colors.inkMuted} strokeWidth={0.5}
            strokeDasharray="4 4"
          />

          {/* Group 2 — in the skid, encloses dots 03-05 */}
          <text
            x={620} y={72} textAnchor="middle"
            fontSize={10}
            style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
          >
            in the skid, close to the electrolyser
          </text>
          <rect
            x={430} y={80} width={380} height={100} rx={4}
            fill="none"
            stroke={colors.inkMuted} strokeWidth={0.5}
            strokeDasharray="4 4"
          />

          {/* Sun */}
          <circle cx={70} cy={120} r={28} style={{ fill: colors.pv }} />
          {SUN_TICKS.map((t, i) => (
            <line
              key={i}
              x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
              style={{ stroke: colors.pv }}
              strokeWidth={1.5}
            />
          ))}

          {/* Connecting line */}
          <line
            x1={110} y1={120} x2={1100} y2={120}
            style={{ stroke: colors.line }}
            strokeWidth={0.5}
          />

          {/* Seven labelled dots — each clickable, opens the inspector */}
          {DOTS.map((d) => (
            <ClickableDot
              key={d.num}
              dot={d}
              onClick={() => navigateToComponent(d.componentId)}
            />
          ))}

          {/* Stack — three 60×14 rectangles, 4 px vertical gaps, centred on (1140, 120) */}
          <rect x={1110} y={95}  width={60} height={14} style={{ fill: colors.surface, stroke: colors.ink }} strokeWidth={1} />
          <rect x={1110} y={113} width={60} height={14} style={{ fill: colors.surface, stroke: colors.ink }} strokeWidth={1} />
          <rect x={1110} y={131} width={60} height={14} style={{ fill: colors.surface, stroke: colors.ink }} strokeWidth={1} />

          {/* RIVAN + electrolyser labels below the stack */}
          <text
            x={1140} y={166} textAnchor="middle"
            fontSize={11} fontWeight={500}
            style={{ fill: colors.ink, fontFamily: fonts.sans }}
          >
            RIVAN
          </text>
          <text
            x={1140} y={180} textAnchor="middle"
            fontSize={9}
            style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
          >
            electrolyser
          </text>

          {/* Energy pulses — rendered last so they sit above the line and dots */}
          {reduced ? (
            <>
              <circle r={3} cy={120} cx={340} style={{ fill: colors.pv  }} />
              <circle r={3} cy={120} cx={620} style={{ fill: colors.bus }} />
              <circle r={3} cy={120} cx={900} style={{ fill: colors.bus }} />
            </>
          ) : (
            <>
              <Pulse delay={0} />
              <Pulse delay={1.33} />
              <Pulse delay={2.66} />
            </>
          )}
        </svg>

      </div>
    </section>
  );
}

interface ClickableDotProps {
  dot: DotDef;
  onClick: () => void;
}

function ClickableDot({ dot, onClick }: ClickableDotProps) {
  const handleKey = (e: React.KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <fm.g
      style={{ cursor: 'pointer' }}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      tabIndex={0}
      role="button"
      aria-label={`Inspect ${dot.name} component`}
      onClick={onClick}
      onKeyDown={handleKey}
      className="focus:outline-none"
    >
      {/* Invisible padding rect catches hover/click in the gap between
          ordinal and verb so the affordance feels generous. */}
      <rect
        x={dot.x - 50} y={84} width={100} height={96}
        fill="transparent"
      />
      <text
        x={dot.x} y={92} textAnchor="middle"
        fontSize={11}
        style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
      >
        {dot.num}
      </text>
      <fm.circle
        cy={120} cx={dot.x}
        variants={{ rest: { r: 4 }, hover: { r: 6 } }}
        transition={{ duration: 0.15, ease: motionTokens.ease }}
        style={{ fill: colors.ink }}
      />
      <fm.text
        x={dot.x} y={148} textAnchor="middle"
        fontSize={11}
        variants={{
          rest: { fill: colors.inkMuted },
          hover: { fill: colors.ink },
        }}
        transition={{ duration: 0.15, ease: motionTokens.ease }}
        style={{ fontFamily: fonts.mono }}
      >
        {dot.nameLines ? (
          <>
            {dot.nameLines[0]}
            <tspan x={dot.x} dy="1.2em">{dot.nameLines[1]}</tspan>
          </>
        ) : (
          dot.name
        )}
      </fm.text>
      <text
        x={dot.x} y={dot.nameLines ? 177 : 164} textAnchor="middle"
        fontSize={9}
        style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
      >
        {dot.verb}
      </text>
    </fm.g>
  );
}

interface EnterInterfaceButtonProps {
  onClick: () => void;
}

function EnterInterfaceButton({ onClick }: EnterInterfaceButtonProps) {
  return (
    <fm.button
      type="button"
      onClick={onClick}
      aria-label="Enter the interface section"
      initial="rest"
      animate="rest"
      whileHover="hover"
      className="font-sans text-[16px] font-medium text-ink bg-surface border border-ink rounded-md px-6 py-3 hover:bg-bg hover:shadow-sm transition-shadow cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ink inline-flex items-center gap-2 w-full md:w-auto justify-center"
    >
      <span>enter the interface</span>
      <fm.span
        variants={{ rest: { x: 0 }, hover: { x: 4 } }}
        transition={{ duration: 0.15, ease: motionTokens.ease }}
        className="inline-flex"
      >
        <ArrowRight size={16} aria-hidden="true" />
      </fm.span>
    </fm.button>
  );
}
