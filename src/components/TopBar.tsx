import { Download } from 'lucide-react';
import type { CopyDict } from '../lib/i18n';

export type ActiveTab = 'sheets' | 'queue' | 'coloring' | 'calc' | 'guide';

interface TopBarProps {
  copy: CopyDict;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  hasLabels: boolean;
  isExporting: boolean;
  onDownload: () => void;
}

export function TopBar({
  copy,
  activeTab,
  onSelectTab,
  hasLabels,
  isExporting,
  onDownload,
}: TopBarProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'sheets', label: copy.navWorkspace },
    { id: 'queue', label: copy.navFiles },
    { id: 'coloring', label: copy.navColoring },
    { id: 'calc', label: copy.navCalc },
    { id: 'guide', label: copy.navGuide },
  ];

  return (
    <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-8 h-16 px-5 lg:px-8 bg-white border-b border-neutral-200">
      <button
        type="button"
        onClick={() => onSelectTab('sheets')}
        className="font-display text-xl font-bold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded"
      >
        LabelPack
      </button>

      <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded ${
                isActive ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-orange-600" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onDownload}
          disabled={!hasLabels || isExporting}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isExporting ? 'Preparing…' : copy.downloadPdf}</span>
        </button>
      </div>
    </header>
  );
}
