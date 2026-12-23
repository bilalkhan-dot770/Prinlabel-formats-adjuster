import { Check } from 'lucide-react';
import { COLORING_THEMES, getColoringSvgString } from '../lib/coloringArt';
import type { CopyDict } from '../lib/i18n';
import type { ColoringThemeId, Language } from '../types';

interface ColoringGalleryProps {
  selected: ColoringThemeId;
  lang: Language;
  copy: CopyDict;
  onSelect: (id: ColoringThemeId) => void;
}

export function ColoringGallery({ selected, lang, copy, onSelect }: ColoringGalleryProps) {
  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-neutral-900">{copy.coloringTitle}</h2>
        <p className="text-sm text-neutral-600 mt-1">{copy.coloringHint}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {COLORING_THEMES.filter((t) => t.id !== 'none').map((theme) => {
          const isSelected = selected === theme.id;
          const lshapeSvg = getColoringSvgString(theme.id, 'lshape');
          const slotSvg = getColoringSvgString(theme.id, 'slot');

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelect(theme.id)}
              className={`text-left bg-white border rounded-xl p-4 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-orange-600 ring-1 ring-orange-600'
                  : 'border-neutral-200 hover:border-neutral-400'
              }`}
            >
              <div className="grid grid-cols-[1.15fr_0.85fr] gap-2.5 items-stretch">
                {/* L-shape preview (1 label + 3 empty slots) */}
                <div className="aspect-[210/297] bg-white border border-neutral-200 rounded relative overflow-hidden">
                  <div
                    className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: lshapeSvg }}
                  />
                  <div className="absolute top-0 left-0 w-1/2 h-1/2 p-1.5">
                    <div className="w-full h-full border border-neutral-300 bg-neutral-50 flex items-center justify-center text-[9px] text-neutral-500 font-medium">
                      Label 1
                    </div>
                  </div>
                </div>

                {/* Single-slot preview (3 labels + 1 empty slot) */}
                <div className="aspect-[210/297] bg-white border border-neutral-200 rounded grid grid-cols-2 grid-rows-2 p-1 gap-1">
                  <div className="border border-neutral-200 bg-neutral-50 flex items-center justify-center text-[8px] text-neutral-400">
                    1
                  </div>
                  <div className="border border-neutral-200 bg-neutral-50 flex items-center justify-center text-[8px] text-neutral-400">
                    2
                  </div>
                  <div className="border border-neutral-200 bg-neutral-50 flex items-center justify-center text-[8px] text-neutral-400">
                    3
                  </div>
                  <div
                    className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: slotSvg }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mt-3">
                <div>
                  <span className="block text-sm font-semibold text-neutral-900">
                    {lang === 'en' ? theme.labelEn : theme.labelUr}
                  </span>
                  <span className="block text-xs text-neutral-500">
                    {lang === 'en' ? theme.labelUr : theme.labelEn}
                  </span>
                </div>
                {isSelected && (
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-600 text-white shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
