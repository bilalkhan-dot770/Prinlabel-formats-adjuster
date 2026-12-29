import { ArrowLeft, ArrowRight, Crop, Maximize2, RotateCw, Trash2 } from 'lucide-react';
import { COLORING_THEMES, getColoringSvgString } from '../lib/coloringArt';
import type { CopyDict } from '../lib/i18n';
import type { ColoringThemeId, DetectedLabel, Language, OutputSheet, PrintSettings } from '../types';
import { PAPER_DIMENSIONS_PT } from '../types';

interface SheetPreviewProps {
  sheet: OutputSheet;
  totalSheets: number;
  settings: PrintSettings;
  copy: CopyDict;
  lang?: Language;
  onCycleSlotTheme?: (emptyIndex: number, current: ColoringThemeId) => void;
  interactive?: boolean;
  onZoom?: (sheet: OutputSheet) => void;
  onRotateLabel?: (labelId: string) => void;
  onRemoveLabel?: (labelId: string) => void;
  onCropLabel?: (label: DetectedLabel) => void;
  onMoveLabel?: (labelId: string, delta: -1 | 1) => void;
  totalLabelsCount: number;
  globalOffset: number;
}

export function SheetPreview({
  sheet,
  totalSheets,
  settings,
  copy,
  lang = 'en',
  onCycleSlotTheme,
  interactive = true,
  onZoom,
  onRotateLabel,
  onRemoveLabel,
  onCropLabel,
  onMoveLabel,
  totalLabelsCount,
  globalOffset,
}: SheetPreviewProps) {
  const dims = PAPER_DIMENSIONS_PT[settings.paperSize];
  const aspectStyle = { aspectRatio: `${dims.width} / ${dims.height}` };
  const padPct =
    settings.marginPreset === 'compact' ? '1.8%' : settings.marginPreset === 'normal' ? '3%' : '4.5%';

  const isMergedLShape =
    sheet.emptyCount === 3 &&
    sheet.coloringTheme !== 'none' &&
    settings.coloringFillMode === 'merge';

  const isMergedHalf =
    sheet.emptyCount === 2 &&
    sheet.coloringTheme !== 'none' &&
    settings.coloringFillMode === 'merge';

  const showCrosshairVerticalFull = settings.cutLines && !isMergedLShape && !isMergedHalf;
  const showCrosshairVerticalTop = settings.cutLines && isMergedHalf;
  const showCrosshairHorizontal = settings.cutLines && !isMergedLShape;

  const lShapeSvg = isMergedLShape ? getColoringSvgString(sheet.coloringTheme, 'lshape', settings.customArtDataUrl) : '';
  const halfSvg = isMergedHalf ? getColoringSvgString(sheet.coloringTheme, 'half', settings.customArtDataUrl) : '';

  const quadPositions = [
    { left: '0%', top: '0%' },
    { left: '50%', top: '0%' },
    { left: '0%', top: '50%' },
    { left: '50%', top: '50%' },
  ];

  return (
    <div className="flex flex-col">
      {interactive && (
        <div className="flex items-center justify-between gap-3 mb-2.5 px-0.5">
          <div className="flex items-center gap-2 text-xs text-neutral-600 tabular-nums">
            <span className="font-semibold text-neutral-900">
              {copy.sheetWord} {sheet.index + 1} / {totalSheets}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {sheet.labels.length} {copy.labelsWord}
            </span>
            {sheet.emptyCount > 0 && sheet.slotThemes.some((t) => t !== 'none') && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-neutral-500">{copy.coloringWord}</span>
              </>
            )}
          </div>
          {onZoom && (
            <button
              type="button"
              onClick={() => onZoom(sheet)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Zoom</span>
            </button>
          )}
        </div>
      )}

      {/* Physical Sheet Frame */}
      <div
        style={aspectStyle}
        className="relative w-full bg-white border border-neutral-300/90 shadow-sm overflow-hidden select-none"
      >
        {/* Full L-shape coloring drawing behind top-left label (exact match to example_3) */}
        {isMergedLShape && (
          <div
            className="absolute inset-0 pointer-events-none [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: lShapeSvg }}
          />
        )}

        {/* Merged bottom half coloring drawing */}
        {isMergedHalf && (
          <div
            className="absolute left-0 right-0 bottom-0 h-1/2 p-[2%] flex items-center justify-center pointer-events-none [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: halfSvg }}
          />
        )}

        {/* Individual empty slot coloring art — each slot has its own painting */}
        {!isMergedLShape &&
          !isMergedHalf &&
          [0, 1, 2, 3].slice(sheet.labels.length).map((slotIdx) => {
            const pos = quadPositions[slotIdx];
            const emptyIndex = slotIdx - sheet.labels.length;
            const themeId = sheet.slotThemes[emptyIndex] ?? sheet.coloringTheme;
            const slotSvg =
              themeId !== 'none'
                ? getColoringSvgString(themeId, 'slot', settings.customArtDataUrl)
                : '';
            const themeMeta = COLORING_THEMES.find((t) => t.id === themeId);
            const themeLabel =
              themeId === 'custom-upload'
                ? lang === 'en'
                  ? 'My Painting'
                  : 'Meri Painting'
                : themeMeta
                  ? lang === 'en'
                    ? themeMeta.labelEn
                    : themeMeta.labelUr
                  : themeId;
            const canChange =
              interactive &&
              settings.coloringFillMode === 'per-slot' &&
              Boolean(onCycleSlotTheme);
            return (
              <div
                key={`art-${slotIdx}`}
                style={{ left: pos.left, top: pos.top }}
                className="absolute w-1/2 h-1/2"
              >
                {slotSvg && (
                  <div
                    style={{ padding: padPct }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: slotSvg }}
                  />
                )}
                {canChange && (
                  <button
                    type="button"
                    onClick={() => onCycleSlotTheme?.(emptyIndex, themeId)}
                    title={`${copy.emptySlot} ${emptyIndex + 1}: ${themeLabel} — ${copy.tapToChange}`}
                    aria-label={`${copy.emptySlot} ${emptyIndex + 1}: ${themeLabel}. ${copy.tapToChange}`}
                    className="no-print absolute inset-0 w-full h-full cursor-pointer group/slot"
                  >
                    <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 max-w-[92%] truncate px-2 py-1 rounded-full bg-neutral-900/75 group-hover/slot:bg-orange-600 text-white text-[10px] font-medium whitespace-nowrap transition-colors">
                      {copy.emptySlot} {emptyIndex + 1}: {themeLabel} · {copy.tapToChange}
                    </span>
                  </button>
                )}
              </div>
            );
          })}

        {/* Labels */}
        {sheet.labels.map((label, localIdx) => {
          const pos = quadPositions[localIdx];
          const globalIdx = globalOffset + localIdx;
          const isSideways = label.rotation === 90 || label.rotation === 270;
          return (
            <div
              key={label.id}
              style={{ left: pos.left, top: pos.top, padding: padPct }}
              className="group absolute w-1/2 h-1/2 flex items-center justify-center"
            >
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                <img
                  src={label.previewUrl}
                  alt={`Shipping label ${globalIdx + 1} from ${label.sourceFileName}`}
                  draggable={false}
                  style={{
                    transform: `rotate(${label.rotation}deg)`,
                    maxWidth: isSideways ? '74%' : '100%',
                    maxHeight: isSideways ? '132%' : '100%',
                  }}
                  className="object-contain transition-transform duration-150"
                />

                {interactive && (
                  <div className="no-print absolute inset-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity bg-neutral-900/12 flex items-center justify-center p-2">
                    <div className="flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-neutral-200 rounded-lg p-1 shadow-md">
                      {onMoveLabel && (
                        <button
                          type="button"
                          disabled={globalIdx === 0}
                          onClick={() => onMoveLabel(label.id, -1)}
                          title={copy.moveLeft}
                          aria-label={copy.moveLeft}
                          className="p-1.5 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 rounded cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onMoveLabel && (
                        <button
                          type="button"
                          disabled={globalIdx >= totalLabelsCount - 1}
                          onClick={() => onMoveLabel(label.id, 1)}
                          title={copy.moveRight}
                          aria-label={copy.moveRight}
                          className="p-1.5 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 rounded cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onRotateLabel && (
                        <button
                          type="button"
                          onClick={() => onRotateLabel(label.id)}
                          title={copy.rotateButton}
                          aria-label={copy.rotateButton}
                          className="p-1.5 text-neutral-700 hover:bg-neutral-100 rounded cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onCropLabel && (
                        <button
                          type="button"
                          onClick={() => onCropLabel(label)}
                          title={copy.cropButton}
                          aria-label={copy.cropButton}
                          className="p-1.5 text-neutral-700 hover:bg-neutral-100 rounded cursor-pointer"
                        >
                          <Crop className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onRemoveLabel && (
                        <button
                          type="button"
                          onClick={() => onRemoveLabel(label.id)}
                          title={copy.removeButton}
                          aria-label={copy.removeButton}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Dashed Cut Lines matching example_2 */}
        {showCrosshairHorizontal && (
          <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-neutral-500/80 pointer-events-none" />
        )}
        {showCrosshairVerticalFull && (
          <div className="absolute top-0 bottom-0 left-1/2 border-l border-dashed border-neutral-500/80 pointer-events-none" />
        )}
        {showCrosshairVerticalTop && (
          <div className="absolute top-0 bottom-1/2 left-1/2 border-l border-dashed border-neutral-500/80 pointer-events-none" />
        )}
      </div>
    </div>
  );
}
