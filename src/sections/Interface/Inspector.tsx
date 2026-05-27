import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { components } from '@/data/components';
import { standardCode } from '@/data/standards';
import { colors, statusColor, motion as motionTokens } from '@/styles/tokens';
import type { Component, ComponentId, ComponentStatus } from '@/lib/types';

const componentById: Map<ComponentId, Component> = new Map(
  components.map((c) => [c.id, c]),
);

// Which parent components have a "contains" section listing children.
// pv-string and output-mccb-uvr are deliberately omitted: pv-string is
// a single object, output-mccb-uvr is a single device.
const CONTAINS: Partial<Record<ComponentId, ComponentId[]>> = {
  'field-combiner-box': [
    'gpv-string-fuse', 'combiner-spd-type2', 'combiner-isolator',
    'combiner-string-monitor',
  ],
  'main-dc-switchgear': [
    'feeder-dc-mccb', 'main-dc-busbar', 'main-dc-disconnector',
    'main-spd-type1-2', 'pv-side-imd', 'pv-bus-vi-meter',
  ],
  'dcdc-skid': [
    'dcdc-module', 'input-ar-fuse', 'input-disconnector',
    'input-contactor', 'pre-charge-circuit', 'input-emc-filter',
    'dc-link-caps', 'sic-power-stage', 'output-inductor-filter',
    'reverse-block-diode', 'cabinet-temp-sensors',
  ],
  'dcdc-module': [
    'input-ar-fuse', 'input-disconnector', 'input-contactor',
    'pre-charge-circuit', 'input-emc-filter', 'dc-link-caps',
    'sic-power-stage', 'output-inductor-filter', 'reverse-block-diode',
  ],
};

// True for components whose purpose is protective — fuses, breakers,
// SPDs, IMDs, contactors, isolators, the discharge and pre-charge
// circuits, the reverse-block diode, door interlocks, and the safety
// PLC. The "protects against" section renders only for these; for
// everyone else the failureModes list is suppressed because it'd read
// as a fault catalogue, not a justification.
function isProtectiveComponent(id: ComponentId): boolean {
  if (id === 'safety-plc') return true;
  const protectiveSubstrings = [
    'fuse', 'mccb', 'spd', 'imd', 'contactor',
    'discharge', 'pre-charge', 'block-diode',
    'interlock', 'isolator', 'disconnector',
  ];
  return protectiveSubstrings.some((s) => id.includes(s));
}

export function Inspector() {
  const selectedId = useAppStore((s) => s.selectedComponent);
  const setSelected = useAppStore((s) => s.setSelectedComponent);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSelected]);

  const close = () => setSelected(null);
  const c = selectedId ? componentById.get(selectedId) ?? null : null;
  const children = c ? CONTAINS[c.id] : undefined;
  const showProtects = c ? isProtectiveComponent(c.id) : false;

  return (
    <AnimatePresence>
      {c && (
        <>
          <motion.div
            key="overlay"
            className="fixed inset-0 z-20 bg-ink/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionTokens.duration.fast, ease: motionTokens.ease }}
            onClick={close}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label={`Inspector: ${c.name.engineer}`}
            className="fixed top-0 right-0 z-30 h-screen w-full md:w-[400px] bg-bg border-l border-border flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: motionTokens.duration.base, ease: motionTokens.ease }}
          >
            {/* Sticky header — section tag, status chip, close button.
                Stays pinned while the body below scrolls. */}
            <div className="flex-shrink-0 flex items-center justify-between gap-4 px-8 pt-6 pb-4 bg-bg border-b border-border">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[11px] text-inkMuted leading-none">
                  &lt;002.{c.category}&gt;
                </span>
                <StatusChip status={c.status} />
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close inspector"
                className="text-inkMuted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable content — uses the inspector-scroll class
                from global.css for a slim ink-muted scrollbar. */}
            <div className="inspector-scroll flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-4">
              <h3 className="font-sans text-[24px] font-medium text-ink leading-tight">
                {c.name.engineer}
              </h3>

              <Block header="what it is">
                <p className="font-sans text-[16px] text-ink">{c.whatItIs.engineer}</p>
              </Block>

              <Block header="why it's here">
                <p className="font-sans text-[16px] text-ink">{c.whyItIsHere.engineer}</p>
              </Block>

              {children && children.length > 0 && (
                <Block header="contains">
                  <ul className="flex flex-col gap-1">
                    {children.map((childId) => {
                      const child = componentById.get(childId);
                      if (!child) return null;
                      return (
                        <li key={childId}>
                          <button
                            type="button"
                            onClick={() => setSelected(childId)}
                            className="font-mono text-[12px] text-link hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-link rounded-sm text-left"
                          >
                            {child.name.engineer}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </Block>
              )}

              {showProtects && c.failureModes.length > 0 && (
                <Block header="protects against">
                  <ul className="list-disc pl-5 font-sans text-[14px] text-ink flex flex-col gap-1">
                    {c.failureModes.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </Block>
              )}

              <Block header="governed by">
                <div className="flex flex-wrap gap-1.5">
                  {c.governingStandardIds.map((sid) => (
                    <span
                      key={sid}
                      className="font-mono text-[10px] text-inkMuted border border-border bg-surface rounded-md px-2 py-0.5"
                    >
                      {standardCode[sid]}
                    </span>
                  ))}
                </div>
              </Block>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function StatusChip({ status }: { status: ComponentStatus }) {
  const hex = colors[statusColor[status]];
  return (
    <span
      className="font-mono text-[10px] rounded-md px-2 py-0.5 leading-none"
      style={{ color: colors.ink, backgroundColor: `${hex}1F` }}
    >
      {status}
    </span>
  );
}

function Block({ header, children }: { header: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[11px] text-inkMuted leading-none">{header}</span>
      {children}
    </div>
  );
}
