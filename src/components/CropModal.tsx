import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { CopyDict } from '../lib/i18n';
import { renderPdfPageCanvas } from '../lib/labelDetector';
import type { DetectedLabel, NormalizedBox, SourceFile } from '../types';

interface CropModalProps {
  label: DetectedLabel;
  sourceFile: SourceFile;
  copy: CopyDict;
  onSave: (labelId: string, box: NormalizedBox) => void;
  onClose: () => void;
}

export function CropModal({ label, sourceFile, copy, onSave, onClose }: CropModalProps) {
  const [pageUrl, setPageUrl] = useState<string | null>(null);
  const [pageAspect, setPageAspect] = useState(210 / 297);
  const [box, setBox] = useState<NormalizedBox>(label.box);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragMode = useRef<null | 'move' | 'nw' | 'ne' | 'sw' | 'se'>(null);
  const dragStart = useRef<{ x: number; y: number; box: NormalizedBox }>({
    x: 0,
    y: 0,
    box: label.box,
  });

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    (async () => {
      if (sourceFile.kind === 'image') {
        objectUrl = URL.createObjectURL(new Blob([sourceFile.bytes.slice()]));
        const img = new Image();
        img.src = objectUrl;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
        if (!active) return;
        setPageUrl(objectUrl);
        if (img.naturalWidth && img.naturalHeight) {
          setPageAspect(img.naturalWidth / img.naturalHeight);
        }
      } else {
        const { canvas, pageAspect: asp } = await renderPdfPageCanvas(
          sourceFile.bytes,
          label.pageIndex,
          1000
        );
        if (!active) return;
        setPageAspect(asp);
        setPageUrl(canvas.toDataURL('image/png'));
      }
    })();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [sourceFile, label.pageIndex]);

  const startDrag = (mode: 'move' | 'nw' | 'ne' | 'sw' | 'se', e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragMode.current = mode;
    dragStart.current = { x: e.clientX, y: e.clientY, box };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragMode.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dx = (e.clientX - dragStart.current.x) / rect.width;
    const dy = (e.clientY - dragStart.current.y) / rect.height;
    const b = dragStart.current.box;
    const minSize = 0.08;

    let nx = b.x;
    let ny = b.y;
    let nw = b.width;
    let nh = b.height;

    if (dragMode.current === 'move') {
      nx = Math.max(0, Math.min(1 - nw, b.x + dx));
      ny = Math.max(0, Math.min(1 - nh, b.y + dy));
    } else if (dragMode.current === 'nw') {
      const right = b.x + b.width;
      const bottom = b.y + b.height;
      nx = Math.max(0, Math.min(right - minSize, b.x + dx));
      ny = Math.max(0, Math.min(bottom - minSize, b.y + dy));
      nw = right - nx;
      nh = bottom - ny;
    } else if (dragMode.current === 'ne') {
      const bottom = b.y + b.height;
      nw = Math.max(minSize, Math.min(1 - b.x, b.width + dx));
      ny = Math.max(0, Math.min(bottom - minSize, b.y + dy));
      nh = bottom - ny;
    } else if (dragMode.current === 'sw') {
      const right = b.x + b.width;
      nx = Math.max(0, Math.min(right - minSize, b.x + dx));
      nw = right - nx;
      nh = Math.max(minSize, Math.min(1 - b.y, b.height + dy));
    } else if (dragMode.current === 'se') {
      nw = Math.max(minSize, Math.min(1 - b.x, b.width + dx));
      nh = Math.max(minSize, Math.min(1 - b.y, b.height + dy));
    }

    setBox({ x: nx, y: ny, width: nw, height: nh });
  };

  const endDrag = () => {
    dragMode.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-neutral-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-neutral-200">
          <div>
            <h2 className="font-display text-lg font-bold text-neutral-900">{copy.cropModalTitle}</h2>
            <p className="text-xs text-neutral-500 mt-0.5">{copy.cropModalDesc}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-neutral-100 p-5 flex items-center justify-center min-h-[320px]">
          {!pageUrl ? (
            <div className="text-sm text-neutral-500">Loading page…</div>
          ) : (
            <div
              ref={containerRef}
              style={{ aspectRatio: `${pageAspect}` }}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className="relative h-[58vh] max-w-full bg-white shadow-md select-none touch-none"
            >
              <img
                src={pageUrl}
                alt="Source PDF page"
                draggable={false}
                className="w-full h-full object-contain pointer-events-none"
              />

              {/* Subtle dim outside crop box */}
              <div
                className="absolute border-2 border-orange-600 shadow-[0_0_0_9999px_rgba(17,24,39,0.42)] cursor-move"
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.width * 100}%`,
                  height: `${box.height * 100}%`,
                }}
                onPointerDown={(e) => startDrag('move', e)}
              >
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                  <span
                    key={corner}
                    onPointerDown={(e) => startDrag(corner, e)}
                    className={`absolute w-3.5 h-3.5 bg-white border-2 border-orange-600 rounded-xs ${
                      corner === 'nw'
                        ? '-top-2 -left-2 cursor-nwse-resize'
                        : corner === 'ne'
                          ? '-top-2 -right-2 cursor-nesw-resize'
                          : corner === 'sw'
                            ? '-bottom-2 -left-2 cursor-nesw-resize'
                            : '-bottom-2 -right-2 cursor-nwse-resize'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-neutral-200 bg-white">
          <button
            type="button"
            onClick={() => setBox({ x: 0, y: 0, width: 1, height: 1 })}
            className="text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
          >
            {copy.resetCrop}
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg cursor-pointer"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              onClick={() => onSave(label.id, box)}
              className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
            >
              {copy.saveCrop}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
