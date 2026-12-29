import { useRef, useState } from 'react';
import { FileText, Image as ImageIcon, Scissors, Trash2, Upload } from 'lucide-react';
import type { CopyDict } from '../lib/i18n';
import { COLORING_THEMES, getColoringSvgString } from '../lib/coloringArt';
import type {
  ColoringFillMode,
  ColoringThemeId,
  Language,
  MarginPreset,
  PaperSize,
  PrintSettings,
  SourceFile,
  SplitMode,
} from '../types';

interface InspectorRailProps {
  copy: CopyDict;
  lang: Language;
  sourceFiles: SourceFile[];
  labelCountsByFile: Record<string, number>;
  settings: PrintSettings;
  isProcessing: boolean;
  onAddFiles: (files: FileList | File[]) => void;
  onLoadSamples: () => void;
  onRemoveFile: (fileId: string) => void;
  onChangeSplitMode: (fileId: string, splitMode: SplitMode) => void;
  onClearAll: () => void;
  onUpdateSettings: (patch: Partial<PrintSettings>) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function InspectorRail({
  copy,
  lang,
  sourceFiles,
  labelCountsByFile,
  settings,
  isProcessing,
  onAddFiles,
  onLoadSamples,
  onRemoveFile,
  onChangeSplitMode,
  onClearAll,
  onUpdateSettings,
}: InspectorRailProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <aside className="no-print w-full lg:w-[320px] xl:w-[340px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-neutral-200 flex flex-col">
      {/* Upload Section */}
      <div className="p-5 border-b border-neutral-200">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files?.length) onAddFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`flex flex-col items-center justify-center text-center px-4 py-5 border border-dashed rounded-lg transition-colors cursor-pointer ${
            dragging
              ? 'border-orange-600 bg-orange-50'
              : 'border-neutral-300 bg-neutral-50 hover:border-orange-500 hover:bg-orange-50/40'
          }`}
        >
          <Upload className={`w-5 h-5 mb-2 ${dragging ? 'text-orange-600' : 'text-neutral-500'}`} />
          <span className="text-sm font-semibold text-neutral-900">
            {sourceFiles.length > 0 ? copy.addMoreFiles : copy.uploadTitle}
          </span>
          <span className="text-xs text-neutral-500 mt-1 leading-relaxed">{copy.uploadHint}</span>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="application/pdf,image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) onAddFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 mt-3">
          <button
            type="button"
            onClick={onLoadSamples}
            disabled={isProcessing}
            className="text-xs font-semibold text-orange-700 hover:text-orange-800 underline underline-offset-4 cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {copy.loadSamples}
          </button>
          {sourceFiles.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-neutral-500 hover:text-red-600 cursor-pointer whitespace-nowrap"
            >
              {copy.clearAll}
            </button>
          )}
        </div>
      </div>

      {/* Source Files List */}
      <div className="p-5 border-b border-neutral-200">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-sm font-semibold text-neutral-900">{copy.sourceFiles}</h2>
          <span className="font-mono text-xs text-neutral-500 tabular-nums">
            {sourceFiles.length}
          </span>
        </div>

        {sourceFiles.length === 0 ? (
          <p className="text-xs text-neutral-500">{copy.noFilesYet}</p>
        ) : (
          <ul className="divide-y divide-neutral-100 -mx-1">
            {sourceFiles.map((file) => {
              const count = labelCountsByFile[file.id] ?? 0;
              return (
                <li key={file.id} className="py-2.5 px-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      {file.kind === 'pdf' ? (
                        <FileText className="w-4 h-4 text-neutral-400 mt-0.5 shrink-0" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-neutral-400 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-neutral-900 truncate" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                          {file.pageCount} {file.pageCount === 1 ? 'page' : 'pages'}
                          <span aria-hidden="true"> · </span>
                          {count} {copy.labelsWord}
                          <span aria-hidden="true"> · </span>
                          {formatBytes(file.sizeBytes)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveFile(file.id)}
                      aria-label={`Remove ${file.name}`}
                      className="p-1 text-neutral-400 hover:text-red-600 rounded transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 pl-6">
                    <select
                      aria-label={`Split mode for ${file.name}`}
                      value={file.splitMode}
                      disabled={isProcessing}
                      onChange={(e) => onChangeSplitMode(file.id, e.target.value as SplitMode)}
                      className="w-full text-xs text-neutral-700 bg-neutral-50 border border-neutral-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-600 cursor-pointer"
                    >
                      <option value="auto">{copy.splitAuto}</option>
                      <option value="single">{copy.splitSingle}</option>
                      <option value="grid2x2">{copy.splitGrid}</option>
                      <option value="rows2">{copy.splitRows}</option>
                      <option value="cols2">{copy.splitCols}</option>
                    </select>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Print Setup */}
      <div className="p-5 border-b border-neutral-200 space-y-4">
        <h2 className="text-sm font-semibold text-neutral-900">{copy.printSettings}</h2>

        {/* Paper Size */}
        <div>
          <span className="block text-xs font-medium text-neutral-600 mb-1.5">{copy.paperSize}</span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg">
            {(['A4', 'Letter'] as PaperSize[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onUpdateSettings({ paperSize: size })}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  settings.paperSize === size
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {size === 'A4' ? 'A4 (Standard)' : 'US Letter'}
              </button>
            ))}
          </div>
        </div>

        {/* Margin Preset */}
        <div>
          <span className="block text-xs font-medium text-neutral-600 mb-1.5">{copy.labelMargin}</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-lg">
            {(
              [
                ['compact', copy.marginCompact],
                ['normal', copy.marginNormal],
                ['spacious', copy.marginSpacious],
              ] as [MarginPreset, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onUpdateSettings({ marginPreset: val })}
                className={`py-1.5 px-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  settings.marginPreset === val
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Dashed Cut Lines Toggle */}
        <label className="flex items-start justify-between gap-3 cursor-pointer select-none pt-1">
          <div className="flex items-start gap-2">
            <Scissors className="w-4 h-4 text-neutral-500 mt-0.5 shrink-0" />
            <div>
              <span className="block text-xs font-medium text-neutral-900">{copy.cutLines}</span>
              <span className="block text-[11px] text-neutral-500 leading-snug mt-0.5">
                {copy.cutLinesHint}
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.cutLines}
            onChange={(e) => onUpdateSettings({ cutLines: e.target.checked })}
            className="mt-0.5 w-4 h-4 accent-orange-600 rounded cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* Coloring Drawing Picker */}
      <div className="p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">{copy.coloringTitle}</h2>
          <p className="text-xs text-neutral-500 mt-0.5 leading-snug">{copy.coloringHint}</p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {COLORING_THEMES.map((theme) => {
            const active = settings.coloringTheme === theme.id;
            const svgMarkup =
              theme.id !== 'none' ? getColoringSvgString(theme.id as ColoringThemeId, 'slot', settings.customArtDataUrl) : '';
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onUpdateSettings({ coloringTheme: theme.id })}
                title={lang === 'en' ? theme.labelEn : theme.labelUr}
                className={`flex flex-col items-center p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-orange-600 bg-orange-50'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div className="w-full aspect-[3/4] rounded bg-white border border-neutral-100 flex items-center justify-center overflow-hidden">
                  {theme.id === 'none' ? (
                    <span className="text-[10px] font-medium text-neutral-400">Blank</span>
                  ) : (
                    <div
                      className="w-full h-full [&>svg]:w-full [&>svg]:h-full p-0.5"
                      dangerouslySetInnerHTML={{ __html: svgMarkup }}
                    />
                  )}
                </div>
                <span className="text-[10px] font-medium text-neutral-700 mt-1 truncate max-w-full">
                  {lang === 'en' ? theme.labelEn.split(' ')[0] : theme.labelUr.split(' ')[0]}
                </span>
              </button>
            );
          })}
          {settings.customArtDataUrl && (
            <button
              type="button"
              onClick={() => onUpdateSettings({ coloringTheme: 'custom-upload' })}
              title={settings.customArtName ?? 'My painting'}
              className={`flex flex-col items-center p-1.5 rounded-lg border transition-colors cursor-pointer ${
                settings.coloringTheme === 'custom-upload'
                  ? 'border-orange-600 bg-orange-50'
                  : 'border-neutral-200 bg-white hover:border-neutral-400'
              }`}
            >
              <div className="w-full aspect-[3/4] rounded bg-white border border-neutral-100 flex items-center justify-center overflow-hidden">
                <img src={settings.customArtDataUrl} alt="" className="w-full h-full object-contain" />
              </div>
              <span className="text-[10px] font-medium text-neutral-700 mt-1 truncate max-w-full">
                {lang === 'en' ? 'My Painting' : 'Meri Painting'}
              </span>
            </button>
          )}
        </div>

        <div className="space-y-2.5 pt-2">
          <div>
            <span className="block text-xs font-medium text-neutral-600 mb-1.5">{copy.fillMode}</span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg">
              {(
                [
                  ['merge', copy.fillMerge],
                  ['per-slot', copy.fillPerSlot],
                ] as [ColoringFillMode, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onUpdateSettings({ coloringFillMode: val })}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.coloringFillMode === val
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {settings.coloringFillMode === 'per-slot' ? (
            <div className="space-y-2">
              <div>
                <span className="block text-xs font-semibold text-neutral-900">
                  {copy.slotPickerTitle}
                </span>
                <p className="text-[11px] text-neutral-500 leading-snug mt-0.5">
                  {copy.slotPickerHint}
                </p>
              </div>
              {[0, 1, 2].map((slot) => {
                const chosen = settings.slotColoringThemes?.[slot] ?? null;
                const shownTheme = chosen ?? settings.coloringTheme;
                const thumbSvg =
                  shownTheme !== 'none'
                    ? getColoringSvgString(shownTheme, 'slot', settings.customArtDataUrl)
                    : '';
                return (
                  <div key={slot} className="flex items-center gap-2">
                    <div className="w-9 h-11 shrink-0 rounded bg-white border border-neutral-200 flex items-center justify-center overflow-hidden">
                      {shownTheme === 'custom-upload' && settings.customArtDataUrl ? (
                        <img
                          src={settings.customArtDataUrl}
                          alt=""
                          className="w-full h-full object-contain"
                        />
                      ) : thumbSvg ? (
                        <div
                          className="w-full h-full [&>svg]:w-full [&>svg]:h-full p-0.5"
                          dangerouslySetInnerHTML={{ __html: thumbSvg }}
                        />
                      ) : (
                        <span className="text-[9px] font-medium text-neutral-400">Blank</span>
                      )}
                    </div>
                    <label className="flex-1 min-w-0">
                      <span className="block text-[11px] font-medium text-neutral-600 mb-0.5">
                        {copy.emptySlot} {slot + 1}
                      </span>
                      <select
                        aria-label={`${copy.emptySlot} ${slot + 1}`}
                        value={chosen ?? ''}
                        onChange={(e) => {
                          const next = [...(settings.slotColoringThemes ?? [null, null, null])];
                          while (next.length < 3) next.push(null);
                          next[slot] =
                            e.target.value === '' ? null : (e.target.value as ColoringThemeId);
                          onUpdateSettings({ slotColoringThemes: next });
                        }}
                        className="w-full text-xs text-neutral-800 bg-neutral-50 border border-neutral-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-600 cursor-pointer"
                      >
                        <option value="">{copy.sameAsMain}</option>
                        {COLORING_THEMES.map((theme) => (
                          <option key={theme.id} value={theme.id}>
                            {lang === 'en' ? theme.labelEn : theme.labelUr}
                          </option>
                        ))}
                        {settings.customArtDataUrl && (
                          <option value="custom-upload">
                            {lang === 'en' ? 'My Painting / Image' : 'Meri Painting / Image'}
                          </option>
                        )}
                      </select>
                    </label>
                  </div>
                );
              })}
              {(settings.slotColoringThemes ?? []).some((t) => t !== null) && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ slotColoringThemes: [null, null, null] })}
                  className="text-[11px] font-semibold text-orange-700 hover:text-orange-800 underline underline-offset-4 cursor-pointer"
                >
                  {copy.slotReset}
                </button>
              )}
              <label className="flex items-center justify-between gap-2 text-xs text-neutral-700 cursor-pointer select-none pt-1">
                <span>{copy.rotateRandom}</span>
                <input
                  type="checkbox"
                  checked={settings.rotateRandomColoring}
                  onChange={(e) => onUpdateSettings({ rotateRandomColoring: e.target.checked })}
                  className="w-4 h-4 accent-orange-600 rounded cursor-pointer shrink-0"
                />
              </label>
            </div>
          ) : (
            <p className="text-[11px] text-neutral-500 leading-snug">{copy.slotMergeHint}</p>
          )}
        </div>
      </div>
    </aside>
  );
}
