import { useEffect } from 'react';
import {
  motion as fm,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from 'framer-motion';
import { colors, fonts, motion as motionTokens } from '@/styles/tokens';

const DOTS = [
  { x: 180, num: '01', name: 'strings',    verb: 'gather'   },
  { x: 280, num: '02', name: 'combiners',  verb: 'combine'  },
  { x: 380, num: '03', name: 'switchgear', verb: 'collect'  },
  { x: 480, num: '04', name: 'converter',  verb: 'convert'  },
  { x: 580, num: '05', name: 'protection', verb: 'defend'   },
  { x: 680, num: '06', name: 'bonding',    verb: 'earth'    },
  { x: 780, num: '07', name: 'cable',      verb: 'deliver'  },
];

const SUN_TICKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return {
    x1: 60 + 32 * Math.cos(a),
    y1: 100 + 32 * Math.sin(a),
    x2: 60 + 38 * Math.cos(a),
    y2: 100 + 38 * Math.sin(a),
  };
});

// One amber-then-coral pulse travelling along the connecting line.
// Colour switches hard at x=480 (the converter dot) via useTransform —
// the position drives the fill, not a timed keyframe, so the transition
// stays locked to the geometry regardless of easing.
function Pulse({ delay }: { delay: number }) {
  const cx = useMotionValue(98);
  const fill = useTransform(cx, (v) => (v >= 480 ? colors.bus : colors.pv));

  useEffect(() => {
    const controls = animate(cx, [98, 860], {
      duration: 4,
      repeat: Infinity,
      ease: motionTokens.ease,
      delay,
    });
    return () => controls.stop();
  }, [cx, delay]);

  return <fm.circle r={3} cy={100} cx={cx} style={{ fill }} />;
}

export function Overview() {
  const reduced = useReducedMotion();

  const enterInterface = () => {
    document.getElementById('interface')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="overview" className="relative min-h-screen">
      <div className="mx-auto max-w-7xl px-8 min-h-screen flex flex-col justify-center gap-12">
        {/* Row 1 — statement */}
        <div className="max-w-[720px]">
          <div className="flex flex-col gap-1 mb-8">
            <span className="font-mono text-[12px] leading-none text-inkMuted">&lt;001&gt;</span>
            <span className="font-mono text-[12px] leading-none text-inkMuted">overview</span>
          </div>
          <h2 className="font-sans text-5xl font-medium leading-[1.1] tracking-tight text-ink">
            From the sun to the stack, seven things stand between a 1 MW solar farm and a 1 MW electrolyser.
          </h2>
          <p className="mt-6 font-sans text-lg font-normal text-inkMuted max-w-[560px]">
            An interactive engineering artifact. Click any component to see what it does, what it protects against, and why a 1 MW DC-coupled hydrogen plant cannot ship without it.
          </p>
        </div>

        {/* Row 2 — headline diagram */}
        <svg
          role="img"
          viewBox="0 0 960 200"
          className="w-full max-w-[960px] mx-auto block"
        >
          <title>Headline diagram: solar PV through seven stages of an electrical interface to a 1 MW DC electrolyser.</title>

          {/* Sun */}
          <circle cx={60} cy={100} r={28} style={{ fill: colors.pv }} />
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
            x1={98} y1={100} x2={860} y2={100}
            style={{ stroke: colors.line }}
            strokeWidth={0.5}
          />

          {/* Seven labelled dots */}
          {DOTS.map((d) => (
            <g key={d.num}>
              <text
                x={d.x} y={78} textAnchor="middle"
                fontSize={11}
                style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
              >
                {d.num}
              </text>
              <circle cx={d.x} cy={100} r={4} style={{ fill: colors.ink }} />
              <text
                x={d.x} y={128} textAnchor="middle"
                fontSize={11}
                style={{ fill: colors.ink, fontFamily: fonts.mono }}
              >
                {d.name}
              </text>
              <text
                x={d.x} y={144} textAnchor="middle"
                fontSize={9}
                style={{ fill: colors.inkMuted, fontFamily: fonts.mono }}
              >
                {d.verb}
              </text>
            </g>
          ))}

          {/* Stack — three 60×14 rectangles, 4 px vertical gaps, centred on (900, 100) */}
          <rect x={870} y={75}  width={60} height={14} style={{ fill: colors.surface, stroke: colors.ink }} strokeWidth={1} />
          <rect x={870} y={93}  width={60} height={14} style={{ fill: colors.surface, stroke: colors.ink }} strokeWidth={1} />
          <rect x={870} y={111} width={60} height={14} style={{ fill: colors.surface, stroke: colors.ink }} strokeWidth={1} />

          {/* Energy pulses — rendered last so they sit above the line and dots */}
          {reduced ? (
            <>
              <circle r={3} cy={100} cx={200} style={{ fill: colors.pv  }} />
              <circle r={3} cy={100} cx={480} style={{ fill: colors.bus }} />
              <circle r={3} cy={100} cx={760} style={{ fill: colors.bus }} />
            </>
          ) : (
            <>
              <Pulse delay={0} />
              <Pulse delay={1.33} />
              <Pulse delay={2.66} />
            </>
          )}
        </svg>

        {/* Footer */}
        <div className="font-mono text-[12px] text-inkMuted">
          Click any stage to learn what it protects against, what it does, and why it's mandatory.
        </div>
      </div>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={enterInterface}
        className="absolute bottom-8 right-8 font-sans text-[14px] text-ink border border-border rounded-md px-4 py-2 hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        enter the interface →
      </button>
    </section>
  );
}
