import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { DetectedLabel, NormalizedBox, SourceFile, SplitMode } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const DETECT_MAX_DIM = 960;
const PREVIEW_SCALE = 2.0;

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

interface InkMask {
  width: number;
  height: number;
  data: Uint8Array;
}

function buildInkMask(canvas: HTMLCanvasElement): InkMask {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { width: canvas.width, height: canvas.height, data: new Uint8Array(0) };
  }
  const { width, height } = canvas;
  const img = ctx.getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < img.length; i += 4, p++) {
    const a = img[i + 3];
    if (a < 24) continue;
    const r = img[i];
    const g = img[i + 1];
    const b = img[i + 2];
    // Treat non-white pixels as ink (threshold catches light borders & barcodes)
    if (r < 240 || g < 240 || b < 240) {
      mask[p] = 1;
    }
  }
  return { width, height, data: mask };
}

function tightInkBounds(
  mask: InkMask,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): { tx0: number; ty0: number; tx1: number; ty1: number; inkCount: number } | null {
  const { width, data } = mask;
  let minX = x1;
  let minY = y1;
  let maxX = x0;
  let maxY = y0;
  let inkCount = 0;

  const sx0 = Math.max(0, Math.floor(x0));
  const sy0 = Math.max(0, Math.floor(y0));
  const sx1 = Math.min(mask.width, Math.ceil(x1));
  const sy1 = Math.min(mask.height, Math.ceil(y1));

  for (let y = sy0; y < sy1; y++) {
    const rowOff = y * width;
    for (let x = sx0; x < sx1; x++) {
      if (data[rowOff + x]) {
        inkCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (inkCount < 40 || maxX <= minX || maxY <= minY) return null;
  return { tx0: minX, ty0: minY, tx1: maxX + 1, ty1: maxY + 1, inkCount };
}

/**
 * Remove ultra-thin full-page dashed cut lines (e.g., from already-arranged 4-up PDFs)
 * into a copy of the mask so gutter detection can cleanly split those PDFs too.
 */
function maskWithoutCutLines(mask: InkMask): InkMask {
  const { width, height, data } = mask;
  const copy = new Uint8Array(data);

  // Check central vertical band around 50% width for a thin dashed crosshair line
  const midX = Math.floor(width * 0.5);
  for (let x = Math.max(0, midX - 6); x <= Math.min(width - 1, midX + 6); x++) {
    const leftClean = x - 5 >= 0 ? columnInkCount(mask, x - 5, 0, height) / height < 0.04 : false;
    const rightClean = x + 5 < width ? columnInkCount(mask, x + 5, 0, height) / height < 0.04 : false;
    if (leftClean && rightClean) {
      for (let y = 0; y < height; y++) copy[y * width + x] = 0;
    }
  }

  // Check central horizontal band around 50% height for a thin dashed crosshair line
  const midY = Math.floor(height * 0.5);
  for (let y = Math.max(0, midY - 6); y <= Math.min(height - 1, midY + 6); y++) {
    const topClean = y - 5 >= 0 ? rowInkCount(mask, y - 5, 0, width) / width < 0.04 : false;
    const botClean = y + 5 < height ? rowInkCount(mask, y + 5, 0, width) / width < 0.04 : false;
    if (topClean && botClean) {
      const off = y * width;
      for (let x = 0; x < width; x++) copy[off + x] = 0;
    }
  }

  return { width, height, data: copy };
}

function columnInkCount(mask: InkMask, x: number, y0: number, y1: number): number {
  let count = 0;
  const { width, data } = mask;
  for (let y = y0; y < y1; y++) {
    if (data[y * width + x]) count++;
  }
  return count;
}

function rowInkCount(mask: InkMask, y: number, x0: number, x1: number): number {
  let count = 0;
  const off = y * mask.width;
  const { data } = mask;
  for (let x = x0; x < x1; x++) {
    if (data[off + x]) count++;
  }
  return count;
}

function findVerticalSplit(
  mask: InkMask,
  region: { x0: number; y0: number; x1: number; y1: number },
  pageW: number,
  pageH: number
): number | null {
  const tight = tightInkBounds(mask, region.x0, region.y0, region.x1, region.y1);
  if (!tight) return null;

  // A single Daraz marketplace label spans ~50% of page width, never split below 60%
  if (tight.tx1 - tight.tx0 < pageW * 0.6) return null;

  const searchStart = Math.max(tight.tx0 + Math.floor(pageW * 0.16), Math.floor(pageW * 0.36));
  const searchEnd = Math.min(tight.tx1 - Math.floor(pageW * 0.16), Math.floor(pageW * 0.64));
  if (searchEnd <= searchStart) return null;

  const minGutter = Math.max(6, Math.floor(pageW * 0.012));
  const h = tight.ty1 - tight.ty0;

  let bestCenter: number | null = null;
  let bestWidth = 0;
  let runStart = -1;

  for (let x = searchStart; x <= searchEnd; x++) {
    const empty = x < searchEnd && columnInkCount(mask, x, tight.ty0, tight.ty1) <= Math.max(1, h * 0.004);
    if (empty) {
      if (runStart === -1) runStart = x;
    } else if (runStart !== -1) {
      const runWidth = x - runStart;
      if (runWidth >= minGutter && runWidth > bestWidth) {
        bestWidth = runWidth;
        bestCenter = Math.floor((runStart + x) / 2);
      }
      runStart = -1;
    }
  }

  if (bestCenter === null) return null;

  const left = tightInkBounds(mask, region.x0, region.y0, bestCenter, region.y1);
  const right = tightInkBounds(mask, bestCenter, region.y0, region.x1, region.y1);
  if (!left || !right) return null;

  const minW = pageW * 0.2;
  const minH = pageH * 0.18;
  if (
    left.tx1 - left.tx0 < minW ||
    left.ty1 - left.ty0 < minH ||
    right.tx1 - right.tx0 < minW ||
    right.ty1 - right.ty0 < minH ||
    left.inkCount < 600 ||
    right.inkCount < 600
  ) {
    return null;
  }

  return bestCenter;
}

function findHorizontalSplit(
  mask: InkMask,
  region: { x0: number; y0: number; x1: number; y1: number },
  pageW: number,
  pageH: number
): number | null {
  const tight = tightInkBounds(mask, region.x0, region.y0, region.x1, region.y1);
  if (!tight) return null;

  // A single Daraz marketplace label spans ~58% of page height, never split below 63%
  if (tight.ty1 - tight.ty0 < pageH * 0.63) return null;

  const searchStart = Math.max(tight.ty0 + Math.floor(pageH * 0.2), Math.floor(pageH * 0.4));
  const searchEnd = Math.min(tight.ty1 - Math.floor(pageH * 0.2), Math.floor(pageH * 0.6));
  if (searchEnd <= searchStart) return null;

  const minGutter = Math.max(6, Math.floor(pageH * 0.012));
  const w = tight.tx1 - tight.tx0;

  let bestCenter: number | null = null;
  let bestHeight = 0;
  let runStart = -1;

  for (let y = searchStart; y <= searchEnd; y++) {
    const empty = y < searchEnd && rowInkCount(mask, y, tight.tx0, tight.tx1) <= Math.max(1, w * 0.004);
    if (empty) {
      if (runStart === -1) runStart = y;
    } else if (runStart !== -1) {
      const runHeight = y - runStart;
      if (runHeight >= minGutter && runHeight > bestHeight) {
        bestHeight = runHeight;
        bestCenter = Math.floor((runStart + y) / 2);
      }
      runStart = -1;
    }
  }

  if (bestCenter === null) return null;

  const top = tightInkBounds(mask, region.x0, region.y0, region.x1, bestCenter);
  const bottom = tightInkBounds(mask, region.x0, bestCenter, region.x1, region.y1);
  if (!top || !bottom) return null;

  const minW = pageW * 0.2;
  const minH = pageH * 0.18;
  if (
    top.tx1 - top.tx0 < minW ||
    top.ty1 - top.ty0 < minH ||
    bottom.tx1 - bottom.tx0 < minW ||
    bottom.ty1 - bottom.ty0 < minH ||
    top.inkCount < 600 ||
    bottom.inkCount < 600
  ) {
    return null;
  }

  return bestCenter;
}

function padBox(
  tx0: number,
  ty0: number,
  tx1: number,
  ty1: number,
  pageW: number,
  pageH: number
): NormalizedBox {
  const padX = Math.max(4, pageW * 0.009);
  const padY = Math.max(4, pageH * 0.008);
  const x0 = Math.max(0, tx0 - padX) / pageW;
  const y0 = Math.max(0, ty0 - padY) / pageH;
  const x1 = Math.min(pageW, tx1 + padX) / pageW;
  const y1 = Math.min(pageH, ty1 + padY) / pageH;
  return { x: x0, y: y0, width: Math.max(0.05, x1 - x0), height: Math.max(0.05, y1 - y0) };
}

function detectLabelBoxesOnCanvas(canvas: HTMLCanvasElement, splitMode: SplitMode): NormalizedBox[] {
  const rawMask = buildInkMask(canvas);
  const mask = maskWithoutCutLines(rawMask);
  const { width: pageW, height: pageH } = mask;

  const fullTight = tightInkBounds(mask, 0, 0, pageW, pageH);
  if (!fullTight) return [];

  if (splitMode === 'single') {
    return [padBox(fullTight.tx0, fullTight.ty0, fullTight.tx1, fullTight.ty1, pageW, pageH)];
  }

  if (splitMode === 'grid2x2') {
    const regions = [
      { x0: 0, y0: 0, x1: pageW / 2, y1: pageH / 2 },
      { x0: pageW / 2, y0: 0, x1: pageW, y1: pageH / 2 },
      { x0: 0, y0: pageH / 2, x1: pageW / 2, y1: pageH },
      { x0: pageW / 2, y0: pageH / 2, x1: pageW, y1: pageH },
    ];
    const boxes: NormalizedBox[] = [];
    for (const r of regions) {
      const t = tightInkBounds(mask, r.x0, r.y0, r.x1, r.y1);
      if (t && t.inkCount >= 500) {
        boxes.push(padBox(t.tx0, t.ty0, t.tx1, t.ty1, pageW, pageH));
      }
    }
    return boxes.length ? boxes : [padBox(fullTight.tx0, fullTight.ty0, fullTight.tx1, fullTight.ty1, pageW, pageH)];
  }

  if (splitMode === 'rows2') {
    const regions = [
      { x0: 0, y0: 0, x1: pageW, y1: pageH / 2 },
      { x0: 0, y0: pageH / 2, x1: pageW, y1: pageH },
    ];
    const boxes: NormalizedBox[] = [];
    for (const r of regions) {
      const t = tightInkBounds(mask, r.x0, r.y0, r.x1, r.y1);
      if (t && t.inkCount >= 500) {
        boxes.push(padBox(t.tx0, t.ty0, t.tx1, t.ty1, pageW, pageH));
      }
    }
    return boxes.length ? boxes : [padBox(fullTight.tx0, fullTight.ty0, fullTight.tx1, fullTight.ty1, pageW, pageH)];
  }

  if (splitMode === 'cols2') {
    const regions = [
      { x0: 0, y0: 0, x1: pageW / 2, y1: pageH },
      { x0: pageW / 2, y0: 0, x1: pageW, y1: pageH },
    ];
    const boxes: NormalizedBox[] = [];
    for (const r of regions) {
      const t = tightInkBounds(mask, r.x0, r.y0, r.x1, r.y1);
      if (t && t.inkCount >= 500) {
        boxes.push(padBox(t.tx0, t.ty0, t.tx1, t.ty1, pageW, pageH));
      }
    }
    return boxes.length ? boxes : [padBox(fullTight.tx0, fullTight.ty0, fullTight.tx1, fullTight.ty1, pageW, pageH)];
  }

  // AUTO MODE: Recursive XY-cut with reading-order sorting
  const resultBoxes: NormalizedBox[] = [];
  const fullRegion = { x0: 0, y0: 0, x1: pageW, y1: pageH };

  const vSplit = findVerticalSplit(mask, fullRegion, pageW, pageH);
  if (vSplit !== null) {
    const cols = [
      { x0: 0, y0: 0, x1: vSplit, y1: pageH },
      { x0: vSplit, y0: 0, x1: pageW, y1: pageH },
    ];
    for (const col of cols) {
      const hSplit = findHorizontalSplit(mask, col, pageW, pageH);
      if (hSplit !== null) {
        const top = tightInkBounds(mask, col.x0, col.y0, col.x1, hSplit);
        const bot = tightInkBounds(mask, col.x0, hSplit, col.x1, col.y1);
        if (top) resultBoxes.push(padBox(top.tx0, top.ty0, top.tx1, top.ty1, pageW, pageH));
        if (bot) resultBoxes.push(padBox(bot.tx0, bot.ty0, bot.tx1, bot.ty1, pageW, pageH));
      } else {
        const single = tightInkBounds(mask, col.x0, col.y0, col.x1, col.y1);
        if (single) resultBoxes.push(padBox(single.tx0, single.ty0, single.tx1, single.ty1, pageW, pageH));
      }
    }
  } else {
    const hSplit = findHorizontalSplit(mask, fullRegion, pageW, pageH);
    if (hSplit !== null) {
      const rows = [
        { x0: 0, y0: 0, x1: pageW, y1: hSplit },
        { x0: 0, y0: hSplit, x1: pageW, y1: pageH },
      ];
      for (const row of rows) {
        const vs = findVerticalSplit(mask, row, pageW, pageH);
        if (vs !== null) {
          const l = tightInkBounds(mask, row.x0, row.y0, vs, row.y1);
          const r = tightInkBounds(mask, vs, row.y0, row.x1, row.y1);
          if (l) resultBoxes.push(padBox(l.tx0, l.ty0, l.tx1, l.ty1, pageW, pageH));
          if (r) resultBoxes.push(padBox(r.tx0, r.ty0, r.tx1, r.ty1, pageW, pageH));
        } else {
          const single = tightInkBounds(mask, row.x0, row.y0, row.x1, row.y1);
          if (single) resultBoxes.push(padBox(single.tx0, single.ty0, single.tx1, single.ty1, pageW, pageH));
        }
      }
    } else {
      resultBoxes.push(padBox(fullTight.tx0, fullTight.ty0, fullTight.tx1, fullTight.ty1, pageW, pageH));
    }
  }

  // Sort in reading order: top row first, then left-to-right
  resultBoxes.sort((a, b) => {
    const rowA = Math.round((a.y + a.height / 2) * 3);
    const rowB = Math.round((b.y + b.height / 2) * 3);
    if (rowA !== rowB) return rowA - rowB;
    return a.x - b.x;
  });

  return resultBoxes;
}

function cropCanvasToDataUrl(srcCanvas: HTMLCanvasElement, box: NormalizedBox): { dataUrl: string; aspect: number } {
  const sx = Math.max(0, Math.round(box.x * srcCanvas.width));
  const sy = Math.max(0, Math.round(box.y * srcCanvas.height));
  const sw = Math.max(10, Math.round(box.width * srcCanvas.width));
  const sh = Math.max(10, Math.round(box.height * srcCanvas.height));

  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sw, sh);
    ctx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  }
  return { dataUrl: out.toDataURL('image/png'), aspect: sw / sh };
}

export async function renderPdfPageCanvas(
  bytes: Uint8Array,
  pageIndex: number,
  maxWidth = 1400
): Promise<{ canvas: HTMLCanvasElement; pageAspect: number }> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const doc = await loadingTask.promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    const baseVp = page.getViewport({ scale: 1 });
    const scale = Math.min(2.6, Math.max(1.2, maxWidth / baseVp.width));
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
    }
    return { canvas, pageAspect: baseVp.width / baseVp.height };
  } finally {
    await loadingTask.destroy();
  }
}

export async function renderCroppedLabelPreview(
  source: SourceFile,
  pageIndex: number,
  box: NormalizedBox
): Promise<{ previewUrl: string; aspect: number }> {
  if (source.kind === 'image') {
    const canvas = await loadImageBytesToCanvas(source.bytes);
    const { dataUrl, aspect } = cropCanvasToDataUrl(canvas, box);
    return { previewUrl: dataUrl, aspect };
  }
  const { canvas } = await renderPdfPageCanvas(source.bytes, pageIndex, 1300);
  const { dataUrl, aspect } = cropCanvasToDataUrl(canvas, box);
  return { previewUrl: dataUrl, aspect };
}

async function loadImageBytesToCanvas(bytes: Uint8Array): Promise<HTMLCanvasElement> {
  const blob = new Blob([bytes.slice()]);
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not decode image'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 800;
    canvas.height = img.naturalHeight || 1000;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    }
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function analyzeSourceFile(
  fileName: string,
  bytes: Uint8Array,
  kind: 'pdf' | 'image',
  splitMode: SplitMode = 'auto',
  existingId?: string
): Promise<{ sourceFile: SourceFile; labels: DetectedLabel[] }> {
  const id = existingId ?? makeId('file');

  if (kind === 'image') {
    const canvas = await loadImageBytesToCanvas(bytes);
    const boxes = detectLabelBoxesOnCanvas(canvas, splitMode);
    const effectiveBoxes = boxes.length > 0 ? boxes : [{ x: 0, y: 0, width: 1, height: 1 }];
    const labels: DetectedLabel[] = effectiveBoxes.map((box, idx) => {
      const { dataUrl, aspect } = cropCanvasToDataUrl(canvas, box);
      return {
        id: makeId('lbl'),
        sourceFileId: id,
        sourceFileName: fileName,
        sourceKind: 'image',
        pageIndex: 0,
        box,
        rotation: 0,
        previewUrl: dataUrl,
        aspect,
        detectedIndex: idx + 1,
        detectedTotalOnPage: effectiveBoxes.length,
      };
    });

    const sourceFile: SourceFile = {
      id,
      name: fileName,
      kind: 'image',
      sizeBytes: bytes.byteLength,
      pageCount: 1,
      bytes,
      splitMode,
      pageAspects: [canvas.width / Math.max(1, canvas.height)],
    };
    return { sourceFile, labels };
  }

  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const doc = await loadingTask.promise;
  const pageCount = doc.numPages;
  const labels: DetectedLabel[] = [];
  const pageAspects: number[] = [];

  try {
    for (let i = 0; i < pageCount; i++) {
      const page = await doc.getPage(i + 1);
      const baseVp = page.getViewport({ scale: 1 });
      pageAspects.push(baseVp.width / baseVp.height);

      // Render detection canvas
      const detScale = DETECT_MAX_DIM / Math.max(baseVp.width, baseVp.height);
      const detVp = page.getViewport({ scale: detScale });
      const detCanvas = document.createElement('canvas');
      detCanvas.width = Math.round(detVp.width);
      detCanvas.height = Math.round(detVp.height);
      const detCtx = detCanvas.getContext('2d');
      if (detCtx) {
        detCtx.fillStyle = '#ffffff';
        detCtx.fillRect(0, 0, detCanvas.width, detCanvas.height);
        await page.render({ canvasContext: detCtx, viewport: detVp, canvas: detCanvas }).promise;
      }

      const boxes = detectLabelBoxesOnCanvas(detCanvas, splitMode);
      if (boxes.length === 0) continue;

      // Render sharper preview canvas for cropped label thumbnails
      const prvVp = page.getViewport({ scale: PREVIEW_SCALE });
      const prvCanvas = document.createElement('canvas');
      prvCanvas.width = Math.round(prvVp.width);
      prvCanvas.height = Math.round(prvVp.height);
      const prvCtx = prvCanvas.getContext('2d');
      if (prvCtx) {
        prvCtx.fillStyle = '#ffffff';
        prvCtx.fillRect(0, 0, prvCanvas.width, prvCanvas.height);
        await page.render({ canvasContext: prvCtx, viewport: prvVp, canvas: prvCanvas }).promise;
      }

      boxes.forEach((box, idx) => {
        const { dataUrl, aspect } = cropCanvasToDataUrl(prvCanvas, box);
        labels.push({
          id: makeId('lbl'),
          sourceFileId: id,
          sourceFileName: fileName,
          sourceKind: 'pdf',
          pageIndex: i,
          box,
          rotation: 0,
          previewUrl: dataUrl,
          aspect,
          detectedIndex: idx + 1,
          detectedTotalOnPage: boxes.length,
        });
      });
    }
  } finally {
    await loadingTask.destroy();
  }

  const sourceFile: SourceFile = {
    id,
    name: fileName,
    kind: 'pdf',
    sizeBytes: bytes.byteLength,
    pageCount,
    bytes,
    splitMode,
    pageAspects,
  };

  return { sourceFile, labels };
}
