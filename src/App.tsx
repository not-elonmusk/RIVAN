import { useAppStore, type Language } from '@/lib/store';
import { Overview } from '@/sections/Overview';
import { Interface } from '@/sections/Interface';
import { FaultLab } from '@/sections/FaultLab';
import { Design } from '@/sections/Design';

export default function App() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <TopBar />
      <main>
        <Overview />
        <Interface />
        <FaultLab />
        <Design />
      </main>
    </div>
  );
}

function TopBar() {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  return (
    <header className="sticky top-0 z-10 h-14 bg-bg border-b border-border">
      <div className="mx-auto max-w-7xl h-full px-8 flex items-center justify-between">
        <span className="font-mono text-[12px] text-ink">pv → stack</span>
        <LanguageToggle language={language} setLanguage={setLanguage} />
      </div>
    </header>
  );
}

interface LanguageToggleProps {
  language: Language;
  setLanguage: (l: Language) => void;
}

function LanguageToggle({ language, setLanguage }: LanguageToggleProps) {
  return (
    <div className="flex items-center font-mono text-[12px]">
      <button
        type="button"
        onClick={() => setLanguage('engineer')}
        className={`px-3 py-1 ${language === 'engineer' ? 'text-ink' : 'text-inkMuted'} focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm`}
        aria-pressed={language === 'engineer'}
      >
        engineer
      </button>
      <span className="h-4 w-px bg-border" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage('plain')}
        className={`px-3 py-1 ${language === 'plain' ? 'text-ink' : 'text-inkMuted'} focus:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-sm`}
        aria-pressed={language === 'plain'}
      >
        plain
      </button>
    </div>
  );
}
