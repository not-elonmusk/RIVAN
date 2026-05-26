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

export function Inspector() {
  const selectedId = useAppStore((s) => s.selectedComponent);
  const setSelected = useAppStore((s) => s.setSelectedComponent);
  const language = useAppStore((s) => s.language);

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
            aria-label={`Inspector: ${c.name[language]}`}
            className="fixed top-0 right-0 z-30 h-screen w-full md:w-[400px] bg-bg border-l border-border overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: motionTokens.duration.base, ease: motionTokens.ease }}
          >
            <div className="p-8 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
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

              <h3 className="font-sans text-[24px] font-medium text-ink leading-tight">
                {c.name[language]}
              </h3>

              <Block header="what it is">
                <p className="font-sans text-[16px] text-ink">{c.whatItIs[language]}</p>
              </Block>

              <Block header="why it's here">
                <p className="font-sans text-[16px] text-ink">{c.whyItIsHere[language]}</p>
              </Block>

              <Block header="protects against">
                <ul className="list-disc pl-5 font-sans text-[14px] text-ink flex flex-col gap-1">
                  {c.failureModes.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </Block>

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

              {c.multiplicity && (
                <div className="font-mono text-[11px] text-inkMuted">
                  multiplicity: {c.multiplicity.count} × {c.multiplicity.labelSuffix[language]}
                </div>
              )}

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
                            className="font-sans text-[14px] text-ink hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm text-left"
                          >
                            {child.name[language]}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </Block>
              )}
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
