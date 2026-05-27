import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Overview } from '@/sections/Overview';
import { Interface } from '@/sections/Interface';
import { FaultLab } from '@/sections/FaultLab';
import { motion as motionTokens } from '@/styles/tokens';

export default function App() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <TopBar />
      <main>
        <Overview />
        <Interface />
        <FaultLab />
      </main>
    </div>
  );
}

function TopBar() {
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);

  useEffect(() => {
    if (!assumptionsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAssumptionsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [assumptionsOpen]);

  return (
    <>
      <header className="sticky top-0 z-10 h-14 bg-bg border-b border-border">
        <div className="mx-auto max-w-7xl h-full px-8 flex items-center justify-between">
          <div className="flex flex-col leading-none">
            <span className="font-sans text-[16px] font-bold tracking-wider text-ink">RIVAN</span>
            <span className="font-mono text-[10px] text-inkMuted mt-1">pv → stack</span>
          </div>
          <button
            type="button"
            onClick={() => setAssumptionsOpen((o) => !o)}
            aria-expanded={assumptionsOpen}
            aria-controls="assumptions-panel"
            className="font-sans text-[12px] text-ink hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm"
          >
            assumptions
          </button>
        </div>
      </header>
      <AssumptionsPanel
        open={assumptionsOpen}
        onClose={() => setAssumptionsOpen(false)}
      />
    </>
  );
}

interface AssumptionsPanelProps {
  open: boolean;
  onClose: () => void;
}

function AssumptionsPanel({ open, onClose }: AssumptionsPanelProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Click-outside backdrop — invisible but catches clicks across the page */}
          <div
            className="fixed inset-0 z-30"
            aria-hidden="true"
            onClick={onClose}
          />
          <motion.div
            id="assumptions-panel"
            role="dialog"
            aria-label="Out of scope assumptions"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: motionTokens.ease }}
            className="fixed top-14 z-40 left-4 right-4 md:left-auto md:right-8 md:w-[480px] bg-surface border border-border rounded-md p-6 shadow-sm"
          >
            <div className="flex flex-col gap-4">
              <span className="font-mono text-[11px] leading-none text-inkMuted">
                &lt;assumptions&gt;
              </span>
              <h3 className="font-sans text-[16px] font-medium text-ink">
                Out of scope
              </h3>
              <ul className="space-y-2 font-sans text-[14px] text-inkMuted">
                <li>
                  <span className="font-medium text-ink">Inverter</span>
                  <span> — no AC bus. Removing it saves ~4 % round-trip efficiency and an entire grid-compliance burden.</span>
                </li>
                <li>
                  <span className="font-medium text-ink">Transformer</span>
                  <span> — follows from no AC. Galvanic isolation, if needed, is handled at the DC/DC stage.</span>
                </li>
                <li>
                  <span className="font-medium text-ink">Grid connection / G99 / G100 / anti-islanding</span>
                  <span> — out of scope; islanded DC link.</span>
                </li>
                <li>
                  <span className="font-medium text-ink">Battery and BMS</span>
                  <span> — explicitly excluded. </span>
                  <span className="italic">Engineering note: a modest DC battery would significantly improve electrolyser turndown handling and PV utilisation — first thing to add if scope opens.</span>
                  <span> Pyro fuses avoided due to absence of battery.</span>
                </li>
                <li>
                  <span className="font-medium text-ink">String-level power optimisers</span>
                  <span> — central modular MPPT is sufficient unless severe shading/mismatch is unavoidable.</span>
                </li>
              </ul>
              <span className="font-mono text-[11px] leading-none text-inkMuted pt-2">
                click outside or press ESC to close
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
