import { useRef } from 'react';
import { Check, ImagePlus, Trash2 } from 'lucide-react';
import { COLORING_THEMES, getColoringSvgString } from '../lib/coloringArt';
import type { CopyDict } from '../lib/i18n';
import type { ColoringThemeId, Language } from '../types';

interface ColoringGalleryProps {
  selected: ColoringThemeId;
  lang: Language;
  copy: CopyDict;
  onSelect: (id: ColoringThemeId) => void;
  customArtDataUrl: string | null;
  customArtName: string | null;
  onUploadCustom: (dataUrl: string, name: string) => void;
  onRemoveCustom: () => void;
}

export function ColoringGallery({
  selected,
  lang,
  copy,
  onSelect,
  customArtDataUrl,
  customArtName,
  onUploadCustom,
  onRemoveCustom,
}: ColoringGalleryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onUploadCustom(reader.result, file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-neutral-900">{copy.coloringTitle}</h2>
        <p className="text-sm text-neutral-600 mt-1">{copy.coloringHint}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* Manual painting / image upload (stays in the browser, no server upload) */}
        <div
          className={`text-left bg-white border rounded-xl p-4 transition-colors ${
            selected === 'custom-upload'
              ? 'border-orange-600 ring-1 ring-orange-600'
              : 'border-dashed border-neutral-300'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {customArtDataUrl ? (
            <>
              <button
                type="button"
                onClick={() => onSelect('custom-upload')}
                className="block w-full cursor-pointer"
              >
                <span className="block aspect-[210/297] max-h-64 mx-auto bg-white border border-neutral-200 rounded overflow-hidden">
                  <img
                    src={customArtDataUrl}
                    alt={customArtName ?? 'Uploaded painting'}
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="flex items-center justify-between gap-2 mt-3">
                  <span>
                    <span className="block text-sm font-semibold text-neutral-900">
                      {lang === 'en' ? 'My Painting / Image' : 'Meri Painting / Image'}
                    </span>
                    <span className="block text-xs text-neutral-500 truncate max-w-56">
                      {customArtName}
                    </span>
                  </span>
                  {selected === 'custom-upload' && (
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-600 text-white shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </span>
              </button>
              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 px-3 py-2 text-xs font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg cursor-pointer"
                >
                  {lang === 'en' ? 'Change image' : 'Image badlein'}
                </button>
                <button
                  type="button"
                  onClick={onRemoveCustom}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {lang === 'en' ? 'Remove' : 'Hata dein'}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center w-full min-h-56 gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-orange-50 text-orange-600">
                <ImagePlus className="w-7 h-7" />
              </span>
              <span className="text-sm font-semibold text-neutral-900">
                {lang === 'en' ? 'Upload my painting / image' : 'Apni painting / image lagayen'}
              </span>
              <span className="text-xs text-neutral-500 text-center leading-snug">
                {lang === 'en'
                  ? 'Your image fills the empty space on the sheet, just like the coloring art. It stays in your browser.'
                  : 'Aap ki image sheet ki khali jaga par lagegi, coloring art ki tarah. Image browser mein hi rehti hai.'}
              </span>
            </button>
          )}
        </div>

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
