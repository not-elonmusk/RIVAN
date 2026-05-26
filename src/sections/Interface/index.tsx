import { useAppStore, type InterfaceView } from '@/lib/store';
import type { DiagramLayer } from '@/lib/types';

const LAYERS: DiagramLayer[] = ['energy', 'protection', 'control', 'bonding', 'standards'];

export function Interface() {
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const activeLayers = useAppStore((s) => s.activeLayers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);

  const activeList = LAYERS.filter((l) => activeLayers.has(l)).join(', ') || 'none';

  return (
    <section
      id="interface"
      className="min-h-screen px-8 py-16"
    >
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

        <div className="border border-border rounded-md min-h-[480px] flex items-center justify-center">
          <span className="font-mono text-[13px] text-inkMuted">
            phase 6 will render the schematic here. current view: {view}
          </span>
        </div>

        <div className="font-mono text-[12px] text-inkMuted">
          active layers: {activeList}
        </div>
      </div>
    </section>
  );
}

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
