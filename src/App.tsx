import { useCallback, useMemo, useRef, useState } from 'react';
import { Loader2, Printer } from 'lucide-react';
import { ColoringGallery } from './components/ColoringGallery';
import { CropModal } from './components/CropModal';
import { EmptyState } from './components/EmptyState';
import { InspectorRail } from './components/InspectorRail';
import { LabelQueue } from './components/LabelQueue';
import { PrintGuide } from './components/PrintGuide';
import { ProfitCalculator } from './components/ProfitCalculator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SheetPreview } from './components/SheetPreview';
import { TopBar, type ActiveTab } from './components/TopBar';
import { ZoomModal } from './components/ZoomModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { COLORING_THEMES } from './lib/coloringArt';
import { COPY } from './lib/i18n';
import { analyzeSourceFile, renderCroppedLabelPreview } from './lib/labelDetector';
import { buildOutputSheets, generateOutputPdfBytes } from './lib/pdfBuilder';
import type {
  ColoringThemeId,
  DetectedLabel,
  Language,
  NormalizedBox,
  OutputSheet,
  PrintSettings,
  SourceFile,
  SplitMode,
} from './types';

const SAMPLE_FILES = [
  { name: '2a_daraz_marketplace.pdf', url: '/assets/aistudio/2a_44528ddd.pdf' },
  { name: '1a_daraz_express.pdf', url: '/assets/aistudio/1a_9129f0fb.pdf' },
];

const DEFAULT_SETTINGS: PrintSettings = {
  paperSize: 'A4',
  marginPreset: 'normal',
  cutLines: true,
  coloringTheme: 'basant',
  coloringFillMode: 'merge',
  slotColoringThemes: [null, null, null],
  rotateRandomColoring: false,
  customArtDataUrl: null,
  customArtName: null,
};

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('sheets');
  const [sourceFiles, setSourceFiles] = useState<SourceFile[]>([]);
  const [labels, setLabels] = useState<DetectedLabel[]>([]);
  const [settings, setSettings] = useState<PrintSettings>(DEFAULT_SETTINGS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [zoomedSheetIndex, setZoomedSheetIndex] = useState<number | null>(null);
  const [croppingLabel, setCroppingLabel] = useState<DetectedLabel | null>(null);
  const printFrameRef = useRef<HTMLIFrameElement | null>(null);

  const copy = COPY[lang];
  const isOnline = useOnlineStatus();

  const sheets = useMemo(() => buildOutputSheets(labels, settings), [labels, settings]);

  const labelCountsByFile = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const lbl of labels) {
      counts[lbl.sourceFileId] = (counts[lbl.sourceFileId] ?? 0) + 1;
    }
    return counts;
  }, [labels]);

  const zoomedSheet: OutputSheet | null =
    zoomedSheetIndex !== null ? sheets[zoomedSheetIndex] ?? null : null;

  const coloringSheetCount = useMemo(
    () =>
      sheets.filter((s) => s.emptyCount > 0 && s.slotThemes.some((t) => t !== 'none')).length,
    [sheets]
  );

  const handleUpdateSettings = useCallback((patch: Partial<PrintSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Tap an empty slot on the sheet preview to move it to the next painting.
  const handleCycleSlotTheme = useCallback((emptyIndex: number, current: ColoringThemeId) => {
    setSettings((prev) => {
      const order: ColoringThemeId[] = [
        ...COLORING_THEMES.map((t) => t.id),
        ...(prev.customArtDataUrl ? (['custom-upload'] as ColoringThemeId[]) : []),
      ];
      const nextTheme = order[(order.indexOf(current) + 1) % order.length];
      const slotColoringThemes = [...(prev.slotColoringThemes ?? [null, null, null])];
      while (slotColoringThemes.length < 3) slotColoringThemes.push(null);
      slotColoringThemes[emptyIndex] = nextTheme;
      return { ...prev, coloringFillMode: 'per-slot', slotColoringThemes };
    });
  }, []);

  const ingestFileBuffers = useCallback(
    async (items: { name: string; bytes: Uint8Array; kind: 'pdf' | 'image' }[]) => {
      if (items.length === 0) return;
      setIsProcessing(true);
      setErrorMsg(null);
      try {
        const addedFiles: SourceFile[] = [];
        const addedLabels: DetectedLabel[] = [];
        for (const item of items) {
          const { sourceFile, labels: found } = await analyzeSourceFile(
            item.name,
            item.bytes,
            item.kind,
            'auto'
          );
          addedFiles.push(sourceFile);
          addedLabels.push(...found);
        }
        setSourceFiles((prev) => [...prev, ...addedFiles]);
        setLabels((prev) => [...prev, ...addedLabels]);
        setActiveTab('sheets');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not read the uploaded file.';
        setErrorMsg(message);
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const handleAddFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      const valid: { name: string; bytes: Uint8Array; kind: 'pdf' | 'image' }[] = [];
      for (const file of files) {
        const lower = file.name.toLowerCase();
        const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
        const isImg =
          file.type.startsWith('image/') ||
          lower.endsWith('.png') ||
          lower.endsWith('.jpg') ||
          lower.endsWith('.jpeg') ||
          lower.endsWith('.webp');
        if (!isPdf && !isImg) continue;
        const buf = await file.arrayBuffer();
        valid.push({ name: file.name, bytes: new Uint8Array(buf), kind: isPdf ? 'pdf' : 'image' });
      }
      if (valid.length === 0) {
        setErrorMsg('Please select PDF, PNG, or JPG shipping label files.');
        return;
      }
      await ingestFileBuffers(valid);
    },
    [ingestFileBuffers]
  );

  const handleLoadSamples = useCallback(async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const items: { name: string; bytes: Uint8Array; kind: 'pdf' | 'image' }[] = [];
      for (const sample of SAMPLE_FILES) {
        const res = await fetch(sample.url);
        if (!res.ok) throw new Error(`Sample file missing: ${sample.name}`);
        const buf = await res.arrayBuffer();
        items.push({ name: sample.name, bytes: new Uint8Array(buf), kind: 'pdf' });
      }
      await ingestFileBuffers(items);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load sample PDFs.');
      setIsProcessing(false);
    }
  }, [ingestFileBuffers]);

  const handleRemoveFile = useCallback((fileId: string) => {
    setSourceFiles((prev) => prev.filter((f) => f.id !== fileId));
    setLabels((prev) => prev.filter((l) => l.sourceFileId !== fileId));
  }, []);

  const handleClearAll = useCallback(() => {
    setSourceFiles([]);
    setLabels([]);
    setErrorMsg(null);
    setZoomedSheetIndex(null);
    setCroppingLabel(null);
  }, []);

  const handleChangeSplitMode = useCallback(
    async (fileId: string, splitMode: SplitMode) => {
      const target = sourceFiles.find((f) => f.id === fileId);
      if (!target) return;
      setIsProcessing(true);
      setErrorMsg(null);
      try {
        const { sourceFile: updated, labels: newFileLabels } = await analyzeSourceFile(
          target.name,
          target.bytes,
          target.kind,
          splitMode,
          target.id
        );
        setSourceFiles((prev) => prev.map((f) => (f.id === fileId ? updated : f)));
        setLabels((prev) => {
          const firstIdx = prev.findIndex((l) => l.sourceFileId === fileId);
          const others = prev.filter((l) => l.sourceFileId !== fileId);
          if (firstIdx === -1) return [...others, ...newFileLabels];
          const next = [...others];
          const insertAt = Math.min(firstIdx, next.length);
          next.splice(insertAt, 0, ...newFileLabels);
          return next;
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Could not re-split PDF page.');
      } finally {
        setIsProcessing(false);
      }
    },
    [sourceFiles]
  );

  const handleMoveLabel = useCallback((labelId: string, delta: -1 | 1) => {
    setLabels((prev) => {
      const idx = prev.findIndex((l) => l.id === labelId);
      const target = idx + delta;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copyArr = [...prev];
      const [item] = copyArr.splice(idx, 1);
      copyArr.splice(target, 0, item);
      return copyArr;
    });
  }, []);

  const handleRotateLabel = useCallback((labelId: string) => {
    setLabels((prev) =>
      prev.map((l) =>
        l.id === labelId
          ? { ...l, rotation: (((l.rotation + 90) % 360) as 0 | 90 | 180 | 270) }
          : l
      )
    );
  }, []);

  const handleRemoveLabel = useCallback((labelId: string) => {
    setLabels((prev) => prev.filter((l) => l.id !== labelId));
  }, []);

  const handleSaveCrop = useCallback(
    async (labelId: string, box: NormalizedBox) => {
      const lbl = labels.find((l) => l.id === labelId);
      if (!lbl) return;
      const src = sourceFiles.find((f) => f.id === lbl.sourceFileId);
      if (!src) return;
      setCroppingLabel(null);
      setIsProcessing(true);
      try {
        const { previewUrl, aspect } = await renderCroppedLabelPreview(src, lbl.pageIndex, box);
        setLabels((prev) =>
          prev.map((item) => (item.id === labelId ? { ...item, box, previewUrl, aspect } : item))
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Could not update crop preview.');
      } finally {
        setIsProcessing(false);
      }
    },
    [labels, sourceFiles]
  );

  const handleDownloadPdf = useCallback(async () => {
    if (labels.length === 0) return;
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const pdfBytes = await generateOutputPdfBytes(sourceFiles, labels, settings);
      const blob = new Blob([pdfBytes.slice()], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `daraz-labels-4up-${labels.length}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not generate PDF.');
    } finally {
      setIsExporting(false);
    }
  }, [sourceFiles, labels, settings]);

  const handlePrintNow = useCallback(async () => {
    if (labels.length === 0) return;
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const pdfBytes = await generateOutputPdfBytes(sourceFiles, labels, settings);
      const blob = new Blob([pdfBytes.slice()], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const frame = printFrameRef.current;
      if (!frame) {
        URL.revokeObjectURL(url);
        return;
      }
      frame.onload = () => {
        try {
          frame.contentWindow?.focus();
          frame.contentWindow?.print();
        } catch {
          setErrorMsg('Print dialog was blocked by browser preview. Use Download PDF to print.');
        }
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      };
      frame.src = url;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not prepare PDF for printing.');
    } finally {
      setIsExporting(false);
    }
  }, [sourceFiles, labels, settings]);

  const croppingSource = croppingLabel
    ? sourceFiles.find((f) => f.id === croppingLabel.sourceFileId) ?? null
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f4f6] text-neutral-900">
      <TopBar
        copy={copy}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        hasLabels={labels.length > 0}
        isExporting={isExporting}
        onDownload={handleDownloadPdf}
      />

      {/* Mobile Nav Strip */}
      <div className="no-print md:hidden flex items-center gap-1 px-4 py-2 bg-white border-b border-neutral-200 overflow-x-auto">
        {(
          [
            ['sheets', copy.navWorkspace],
            ['queue', copy.navFiles],
            ['coloring', copy.navColoring],
            ['calc', copy.navCalc],
            ['guide', copy.navGuide],
          ] as [ActiveTab, string][]
        ).map(([id, text]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === id
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {activeTab !== 'calc' && (labels.length > 0 || activeTab === 'coloring' || activeTab === 'guide') ? (
          <InspectorRail
            copy={copy}
            lang={lang}
            sourceFiles={sourceFiles}
            labelCountsByFile={labelCountsByFile}
            settings={settings}
            isProcessing={isProcessing}
            onAddFiles={handleAddFiles}
            onLoadSamples={handleLoadSamples}
            onRemoveFile={handleRemoveFile}
            onChangeSplitMode={handleChangeSplitMode}
            onClearAll={handleClearAll}
            onUpdateSettings={handleUpdateSettings}
          />
        ) : null}

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Workspace Toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 px-5 lg:px-8 py-3.5 bg-white border-b border-neutral-200">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-600 tabular-nums min-w-0">
              {labels.length > 0 ? (
                <>
                  <span className="font-semibold text-neutral-900">
                    {labels.length} {copy.labelsWord}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {sheets.length} {settings.paperSize}{' '}
                    {sheets.length === 1 ? 'page' : copy.sheetsWord}
                  </span>
                  {coloringSheetCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {coloringSheetCount} {copy.coloringWord}
                      </span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-neutral-500">
                  {settings.paperSize} · 4-up print layout
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton lang={lang} />

              {/* EN / Roman Urdu toggle */}
              <div className="flex items-center p-0.5 bg-neutral-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    lang === 'en' ? 'bg-white text-neutral-900 shadow-2xs' : 'text-neutral-600'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ur')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    lang === 'ur' ? 'bg-white text-neutral-900 shadow-2xs' : 'text-neutral-600'
                  }`}
                >
                  Roman Urdu
                </button>
              </div>

              {labels.length > 0 && (
                <button
                  type="button"
                  onClick={handlePrintNow}
                  disabled={isExporting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{copy.printNow}</span>
                </button>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="no-print mx-5 lg:mx-8 mt-4 px-4 py-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg flex items-center justify-between gap-3">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer shrink-0"
              >
                {copy.close}
              </button>
            </div>
          )}

          {isProcessing && (
            <div className="no-print mx-5 lg:mx-8 mt-4 px-4 py-3 bg-white border border-neutral-200 rounded-lg flex items-center gap-2.5 text-sm text-neutral-700">
              <Loader2 className="w-4 h-4 text-orange-600 animate-spin shrink-0" />
              <span>{copy.processing}</span>
            </div>
          )}

          {/* Main Content Switch */}
          <div className="flex-1 p-5 lg:p-8">
            {activeTab === 'calc' ? (
              <ProfitCalculator lang={lang} />
            ) : activeTab === 'coloring' ? (
              <ColoringGallery
                selected={settings.coloringTheme}
                lang={lang}
                copy={copy}
                customArtDataUrl={settings.customArtDataUrl}
                customArtName={settings.customArtName}
                onUploadCustom={(dataUrl, name) => {
                  handleUpdateSettings({
                    customArtDataUrl: dataUrl,
                    customArtName: name,
                    coloringTheme: 'custom-upload',
                  });
                  if (labels.length > 0) setActiveTab('sheets');
                }}
                onRemoveCustom={() =>
                  handleUpdateSettings({
                    customArtDataUrl: null,
                    customArtName: null,
                    coloringTheme:
                      settings.coloringTheme === 'custom-upload' ? 'basant' : settings.coloringTheme,
                    slotColoringThemes: (settings.slotColoringThemes ?? [null, null, null]).map(
                      (t) => (t === 'custom-upload' ? null : t)
                    ),
                  })
                }
                onSelect={(id) => {
                  handleUpdateSettings({ coloringTheme: id });
                  if (labels.length > 0) setActiveTab('sheets');
                }}
              />
            ) : activeTab === 'guide' ? (
              <PrintGuide copy={copy} lang={lang} />
            ) : labels.length === 0 ? (
              <EmptyState
                copy={copy}
                isProcessing={isProcessing}
                onAddFiles={handleAddFiles}
                onLoadSamples={handleLoadSamples}
              />
            ) : activeTab === 'queue' ? (
              <LabelQueue
                labels={labels}
                copy={copy}
                onMoveLabel={handleMoveLabel}
                onRotateLabel={handleRotateLabel}
                onRemoveLabel={handleRemoveLabel}
                onCropLabel={setCroppingLabel}
              />
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 max-w-[1160px] mx-auto">
                {sheets.map((sheet) => (
                  <SheetPreview
                    key={sheet.index}
                    sheet={sheet}
                    totalSheets={sheets.length}
                    settings={settings}
                    copy={copy}
                    lang={lang}
                    onCycleSlotTheme={handleCycleSlotTheme}
                    totalLabelsCount={labels.length}
                    globalOffset={sheet.index * 4}
                    onZoom={(s) => setZoomedSheetIndex(s.index)}
                    onRotateLabel={handleRotateLabel}
                    onRemoveLabel={handleRemoveLabel}
                    onCropLabel={setCroppingLabel}
                    onMoveLabel={handleMoveLabel}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {zoomedSheet && (
        <ZoomModal
          sheet={zoomedSheet}
          totalSheets={sheets.length}
          settings={settings}
          copy={copy}
          lang={lang}
          totalLabelsCount={labels.length}
          onClose={() => setZoomedSheetIndex(null)}
        />
      )}

      {croppingLabel && croppingSource && (
        <CropModal
          label={croppingLabel}
          sourceFile={croppingSource}
          copy={copy}
          onSave={handleSaveCrop}
          onClose={() => setCroppingLabel(null)}
        />
      )}

      {/* Hidden iframe strictly for direct vector PDF printing */}
      <iframe
        ref={printFrameRef}
        title="Print Preview Frame"
        className="fixed w-0 h-0 border-0 opacity-0 pointer-events-none"
      />

      {!isOnline && (
        <div className="no-print fixed bottom-4 left-4 z-40 px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-medium shadow-lg">
          {lang === 'en'
            ? 'Offline mode — PDF processing works normally'
            : 'Offline mode — PDF processing bina internet chal rahi hai'}
        </div>
      )}
    </div>
  );
}
