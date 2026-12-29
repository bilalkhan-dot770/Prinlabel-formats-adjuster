import { X } from 'lucide-react';
import type { CopyDict } from '../lib/i18n';
import type { Language, OutputSheet, PrintSettings } from '../types';
import { SheetPreview } from './SheetPreview';

interface ZoomModalProps {
  sheet: OutputSheet;
  totalSheets: number;
  settings: PrintSettings;
  copy: CopyDict;
  lang?: Language;
  totalLabelsCount: number;
  onClose: () => void;
}

export function ZoomModal({
  sheet,
  totalSheets,
  settings,
  copy,
  lang,
  totalLabelsCount,
  onClose,
}: ZoomModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[680px] max-h-[94vh] overflow-auto bg-neutral-100 rounded-xl p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="text-sm font-semibold text-neutral-900 tabular-nums">
            {copy.sheetWord} {sheet.index + 1} / {totalSheets}
            <span className="font-normal text-neutral-500">
              {' '}
              · {sheet.labels.length} {copy.labelsWord}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-1.5 text-neutral-600 hover:text-neutral-900 bg-white rounded-lg border border-neutral-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <SheetPreview
          sheet={sheet}
          totalSheets={totalSheets}
          settings={settings}
          copy={copy}
          lang={lang}
          interactive={false}
          totalLabelsCount={totalLabelsCount}
          globalOffset={sheet.index * 4}
        />
      </div>
    </div>
  );
}
