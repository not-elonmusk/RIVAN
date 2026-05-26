import { create } from 'zustand';
import type { DiagramLayer, ComponentId, FaultId } from '@/lib/types';

export type Language = 'engineer' | 'plain';
export type InterfaceView = 'schematic' | 'skid';

interface AppState {
  // Global UI state
  language: Language;
  setLanguage: (lang: Language) => void;

  // Interface section state
  view: InterfaceView;
  setView: (view: InterfaceView) => void;

  activeLayers: Set<DiagramLayer>;
  toggleLayer: (layer: DiagramLayer) => void;

  selectedComponent: ComponentId | null;
  setSelectedComponent: (id: ComponentId | null) => void;

  // Fault Lab state
  selectedFault: FaultId | null;
  setSelectedFault: (id: FaultId | null) => void;
  faultStepIndex: number;          // 0..5, indexes FAULT_PHASES
  setFaultStepIndex: (i: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  language: 'engineer',
  setLanguage: (language) => set({ language }),

  view: 'schematic',
  setView: (view) => set({ view }),

  // Energy is on by default; everything else off.
  activeLayers: new Set<DiagramLayer>(['energy']),
  toggleLayer: (layer) => set((s) => {
    const next = new Set(s.activeLayers);
    if (next.has(layer)) next.delete(layer);
    else next.add(layer);
    return { activeLayers: next };
  }),

  selectedComponent: null,
  setSelectedComponent: (id) => set({ selectedComponent: id }),

  selectedFault: null,
  setSelectedFault: (id) => set({ selectedFault: id, faultStepIndex: 0 }),
  faultStepIndex: 0,
  setFaultStepIndex: (i) => set({ faultStepIndex: i }),
}));
