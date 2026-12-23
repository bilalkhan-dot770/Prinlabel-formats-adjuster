import { useRef, useState } from 'react';
import { ArrowRight, Upload } from 'lucide-react';
import { getColoringSvgString } from '../lib/coloringArt';
import type { CopyDict } from '../lib/i18n';

interface EmptyStateProps {
  copy: CopyDict;
  isProcessing: boolean;
  onAddFiles: (files: FileList | File[]) => void;
  onLoadSamples: () => void;
}

function MiniBarcode() {
  const widths = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3];
  return (
    <div className="flex items-stretch gap-[1px] h-3.5 justify-center">
      {widths.map((w, i) => (
        <span
          key={i}
          style={{ width: `${w}px` }}
          className={i % 2 === 0 ? 'bg-neutral-900' : 'bg-transparent'}
        />
      ))}
    </div>
  );
}

function MiniLabel({ accent = false }: { accent?: boolean }) {
  return (
    <div className="border border-neutral-800 bg-white p-1.5 flex flex-col gap-1">
      <MiniBarcode />
      <div className="flex items-center justify-between gap-1 border-t border-b border-neutral-300 py-0.5">
        <span
          className={`text-[6px] font-bold tracking-tight ${
            accent ? 'text-orange-600' : 'text-neutral-900'
          }`}
        >
          {accent ? 'dEX' : 'Daraz'}
        </span>
        <span className="text-[5px] font-mono text-neutral-600">COD</span>
      </div>
      <div className="grid grid-cols-[10px_1fr] gap-1 items-center">
        <div className="w-2.5 h-2.5 border border-neutral-900 grid grid-cols-2 grid-rows-2 p-[1px] gap-[1px]">
          <span className="bg-neutral-900" />
          <span className="bg-white" />
          <span className="bg-neutral-900" />
          <span className="bg-neutral-900" />
        </div>
        <div className="space-y-0.5">
          <div className="h-0.5 w-full bg-neutral-400" />
          <div className="h-0.5 w-3/4 bg-neutral-300" />
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ copy, isProcessing, onAddFiles, onLoadSamples }: EmptyStateProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const basantLShape = getColoringSvgString('basant', 'lshape');

  return (
    <div className="max-w-5xl mx-auto py-8 lg:py-12 px-4 sm:px-6">
      {/* Main Hero & Dropzone Split */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.08fr_0.92fr] gap-10 xl:gap-12 items-center">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-neutral-900 leading-[1.12] text-balance">
            {copy.emptyHeadline}
          </h1>
          <p className="text-[15px] text-neutral-600 leading-relaxed mt-4 max-w-xl">
            {copy.emptyBody}
          </p>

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
            className={`mt-7 p-6 bg-white border border-dashed rounded-xl transition-colors ${
              dragging ? 'border-orange-600 bg-orange-50/60' : 'border-neutral-300'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:bg-neutral-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>{copy.dropPdfButton}</span>
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={onLoadSamples}
                className="inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.loadSamples}
              </button>
            </div>
            <p className="text-xs text-neutral-500 mt-3">{copy.uploadHint}</p>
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
        </div>

        {/* Before → After Visual Proof */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <div className="grid grid-cols-[1fr_auto_1.22fr] items-center gap-3">
            {/* Before: 2 awkward PDFs */}
            <div className="space-y-3">
              <div className="aspect-[210/297] w-full max-w-[116px] mx-auto bg-white border border-neutral-300 p-1.5 shadow-2xs">
                <div className="w-1/2">
                  <MiniLabel />
                </div>
              </div>
              <div className="aspect-[210/297] w-full max-w-[116px] mx-auto bg-white border border-neutral-300 p-1.5 shadow-2xs grid grid-cols-2 grid-rows-2 gap-1">
                <MiniLabel accent />
                <MiniLabel accent />
                <MiniLabel accent />
                <div />
              </div>
              <p className="text-[11px] text-center text-neutral-500 leading-snug">
                {copy.beforeLabel}
              </p>
            </div>

            <ArrowRight className="w-5 h-5 text-orange-600 shrink-0" />

            {/* After: packed 4-up A4 + L-shape coloring sheet */}
            <div className="space-y-3">
              <div className="aspect-[210/297] w-full max-w-[152px] mx-auto bg-white border border-neutral-300 shadow-sm relative grid grid-cols-2 grid-rows-2 p-1.5 gap-1.5">
                <MiniLabel />
                <MiniLabel accent />
                <MiniLabel accent />
                <MiniLabel accent />
                <span className="absolute left-0 right-0 top-1/2 border-t border-dashed border-neutral-400 pointer-events-none" />
                <span className="absolute top-0 bottom-0 left-1/2 border-l border-dashed border-neutral-400 pointer-events-none" />
              </div>

              <div className="aspect-[210/297] w-full max-w-[152px] mx-auto bg-white border border-neutral-300 shadow-sm relative overflow-hidden">
                <div
                  className="absolute inset-0 [&>svg]:w-full [&>svg]:h-full pointer-events-none"
                  dangerouslySetInnerHTML={{ __html: basantLShape }}
                />
                <div className="absolute top-0 left-0 w-1/2 h-1/2 p-1.5">
                  <MiniLabel />
                </div>
              </div>
              <p className="text-[11px] text-center text-neutral-500 leading-snug">
                {copy.afterLabel}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Simple 3-Step Horizontal Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 mt-12 border-t border-neutral-200">
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">{copy.step1Title}</h2>
          <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{copy.step1Desc}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">{copy.step2Title}</h2>
          <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{copy.step2Desc}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">{copy.step3Title}</h2>
          <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{copy.step3Desc}</p>
        </div>
      </div>
    </div>
  );
}
