import { ArrowLeft, ArrowRight, Crop, RotateCw, Trash2 } from 'lucide-react';
import type { CopyDict } from '../lib/i18n';
import type { DetectedLabel } from '../types';

interface LabelQueueProps {
  labels: DetectedLabel[];
  copy: CopyDict;
  onMoveLabel: (labelId: string, delta: -1 | 1) => void;
  onRotateLabel: (labelId: string) => void;
  onRemoveLabel: (labelId: string) => void;
  onCropLabel: (label: DetectedLabel) => void;
}

export function LabelQueue({
  labels,
  copy,
  onMoveLabel,
  onRotateLabel,
  onRemoveLabel,
  onCropLabel,
}: LabelQueueProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {labels.map((label, idx) => {
        const sheetNum = Math.floor(idx / 4) + 1;
        const slotNum = (idx % 4) + 1;
        return (
          <div
            key={label.id}
            className="bg-white border border-neutral-200 rounded-xl p-3 flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 mb-2 tabular-nums">
              <span className="font-semibold text-neutral-900">#{idx + 1}</span>
              <span>
                {copy.sheetWord} {sheetNum} · Slot {slotNum}
              </span>
            </div>

            <div className="aspect-[3/4] bg-neutral-50 border border-neutral-100 rounded-lg flex items-center justify-center p-2 overflow-hidden">
              <img
                src={label.previewUrl}
                alt={`Label ${idx + 1}`}
                style={{ transform: `rotate(${label.rotation}deg)` }}
                className="max-w-full max-h-full object-contain transition-transform duration-150"
              />
            </div>

            <p className="text-[11px] text-neutral-500 truncate mt-2.5" title={label.sourceFileName}>
              {label.sourceFileName} · p{label.pageIndex + 1}
            </p>

            <div className="flex items-center justify-between gap-1 mt-2 pt-2 border-t border-neutral-100">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMoveLabel(label.id, -1)}
                  title={copy.moveLeft}
                  aria-label={copy.moveLeft}
                  className="p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 rounded cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === labels.length - 1}
                  onClick={() => onMoveLabel(label.id, 1)}
                  title={copy.moveRight}
                  aria-label={copy.moveRight}
                  className="p-1.5 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 rounded cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onRotateLabel(label.id)}
                  title={copy.rotateButton}
                  aria-label={copy.rotateButton}
                  className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onCropLabel(label)}
                  title={copy.cropButton}
                  aria-label={copy.cropButton}
                  className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded cursor-pointer"
                >
                  <Crop className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveLabel(label.id)}
                  title={copy.removeButton}
                  aria-label={copy.removeButton}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
