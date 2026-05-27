# pv → stack — project context for Claude Code

## What this is
An interactive single-page web app explaining the minimum-excellent
electrical interface between a 1 MW solar PV array and a 1 MW DC
electrolyser. The audience is Rivan Industries (rivan.com) — senior
electrical engineers and founders working on direct-coupled DC
hydrogen production.

The artifact must be technically credible first, beautiful second.
A senior engineer should trust it. A founder should be able to walk
through it without an interpreter.

## Brand & visual rules — non-negotiable
- Palette: warm off-white `#F5F2EB` page background, near-black
  `#111111` ink, muted `#6B6862` for secondary text, `#1A1A1A` for
  diagram strokes, `#DCD7CB` for subtle borders.
- Functional accents (used only when physics demands, never
  decoratively): amber `#E8A91C` for PV/sun, coral `#C8531E` for DC
  bus, forest `#2F6F4E` for safe/armed, deep red `#B22C2C` for
  fault/trip, graphite `#4A4A47` for bonding/earth.
- Type: Inter (variable, self-hosted) for body and display.
  JetBrains Mono (variable, self-hosted) for technical labels,
  section tags like `<001>`, and any numeric readouts.
- Sentence case everywhere except `<001>`-style section tags.
  Never Title Case. Never ALL CAPS.
- 0.5px strokes on diagrams. 1px borders on cards. No gradients,
  no drop shadows, no glow, no neon. Motion communicates energy,
  not blur.
- Layout density: technical-magazine, not SaaS dashboard.
  Generous whitespace, thin rules, restrained colour.

## Engineering rules — equally non-negotiable
- Architecture: PV strings → field combiner boxes → main DC
  switchgear → 4 × 250 kW interleaved SiC buck DC/DC modules →
  output protection → electrolyser DC terminals.
- IT (unearthed) DC on both sides. PV-side IMD + output-side IMD.
- Hardwired Cat 3 PL d safety chain on a dedicated safety PLC,
  independent of the converter control system.
- Primary output isolation is a motorised DC MCCB with an
  undervoltage release (UVR) coil driven by the safety loop — this
  is the keystone fail-safe device.
- No grid, no inverter, no transformer, no battery, no SCADA in
  scope. These are explicitly excluded.
- The canonical engineering reference is
  `docs/engineering-answer.md` (added in a later phase). When in
  doubt about a component, its purpose, or a standard, defer to
  that file.

## Stack
- Vite 5 + React 18 + TypeScript (strict).
- Tailwind 3 for styling. CSS variables mirror the palette in
  `src/styles/global.css` for SVG stroke/fill use.
- `src/styles/tokens.ts` exports typed tokens for use inside .tsx.
- Framer Motion for animation. Zustand for cross-component state
  (layer toggles, selected component, language mode). Lucide React
  for icons.
- SVG for all diagrams. No canvas, no WebGL, no Three.js.
- No router (single-page, scroll-driven). No backend. No env vars.
  No external APIs at runtime.

## File conventions
- Path alias: `@/*` maps to `src/*`. Use it.
- One component per file, named export. No default exports except
  for Vite's `App.tsx` and `main.tsx`.
- Data files in `src/data/` export both the data and its TypeScript
  interface.
- SVG diagrams: viewBox is the source of truth, never pixel
  width/height. Every `<text>` element has an explicit class.
  Every interactive SVG has `<title>` and `role="img"`.
- Accessibility: every interactive element is keyboard-reachable
  with a visible focus ring.

## Things to never do
- Never invent component data — every component must come from
  `src/data/components.ts` (once it exists).
- Never use Title Case or ALL CAPS outside `<001>`-style section
  tags.
- Never add 3D, Three.js, `@react-three/fiber`, or any WebGL.
- Never add a router.
- Never use Tailwind arbitrary-value classes (`text-[#abc123]`) for
  colours. Extend the theme instead — the palette is already there.
- Never add a UI kit (shadcn, MUI, Chakra, Mantine, etc.).
- Never add a chart library. SVG only.
- Never ship a `console.log` or `debugger` statement.

## How to work
- Read existing data and component files before adding to them.
- When asked to "build a section", build the data first, then the
  component, then styling.
- Run `npm run build` and confirm zero TypeScript errors before
  declaring a phase done.
- Keep changes scoped to the phase. Do not refactor unrelated
  files. If you spot something wrong outside scope, mention it in
  your final reply rather than fixing it silently.

## Phase status (update at the end of each phase)
- Phase 0 — Project scaffold — complete.
- Phase 1 — CLAUDE.md, tokens, design-system proof — complete.
- Phase 2 — Data model — complete.
- Phase 3 — Fault data — complete.
- Phase 4 — Layout shell + output-cable correction — complete.
- Phase 5 — Overview section — complete.
- Phase 6 — Interface section — complete.
- Phase 7 — Interface inspector — complete.
- Phase 8 — Scope reduction (remove cutaway, control layer, safety strip) — complete.
- Phase 9 — Fault lab — complete.
- Phase 10 — Scope cut, headline refresh, label alignment — complete.
- Phase 11 — Consolidated edit pass (ten changes) — complete.
- Phase 12 — UI refinement pass (eight changes) — complete.
- Phase 14 — Final polish: hide 2 faults, sun/stack states, keyboard shortcuts, viewBox fix — complete.
- Phase 15 — Final batch: zoom, clickable overview, brand mark, scope legend, OE labels — complete.
- Phase 16 — Canvas widening, Fault Lab restructure, scrollable inspector — complete.
- Phase 17 — Overflow fix pass — complete.
- Phase 18 — Alignment fix, caption deletion, tier-1 annotation — complete.
