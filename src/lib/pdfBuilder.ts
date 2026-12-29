import { PDFDocument, degrees, rgb } from 'pdf-lib';
import type {
  ColoringShape,
  ColoringThemeId,
  DetectedLabel,
  OutputSheet,
  PrintSettings,
  SourceFile,
} from '../types';
import { MARGIN_PT, PAPER_DIMENSIONS_PT } from '../types';
import { ACTIVE_COLORING_IDS, renderColoringSvgToPngBytes } from './coloringArt';

export function buildOutputSheets(labels: DetectedLabel[], settings: PrintSettings): OutputSheet[] {
  if (labels.length === 0) return [];
  const sheets: OutputSheet[] = [];
  const totalPages = Math.ceil(labels.length / 4);

  for (let i = 0; i < totalPages; i++) {
    const chunk = labels.slice(i * 4, i * 4 + 4);
    const emptyCount = 4 - chunk.length;

    let theme: ColoringThemeId = settings.coloringTheme;
    if (emptyCount > 0 && theme !== 'none' && settings.rotateRandomColoring) {
      const baseIdx = Math.max(0, ACTIVE_COLORING_IDS.indexOf(theme));
      theme = ACTIVE_COLORING_IDS[(baseIdx + i) % ACTIVE_COLORING_IDS.length];
    }

    // Resolve the painting for every empty slot: the user's own per-slot
    // choice wins, then the mix rotation, then the main drawing.
    const slotThemes: ColoringThemeId[] = [];
    for (let slot = 0; slot < emptyCount; slot++) {
      const chosen = settings.slotColoringThemes?.[slot] ?? null;
      if (chosen) {
        slotThemes.push(chosen);
      } else if (
        settings.coloringFillMode === 'per-slot' &&
        settings.rotateRandomColoring &&
        theme !== 'none'
      ) {
        const baseIdx = Math.max(0, ACTIVE_COLORING_IDS.indexOf(theme));
        slotThemes.push(ACTIVE_COLORING_IDS[(baseIdx + slot) % ACTIVE_COLORING_IDS.length]);
      } else {
        slotThemes.push(theme);
      }
    }
    const hasSlotArt = slotThemes.some((t) => t !== 'none');

    let mergeShape: ColoringShape | null = null;
    if (emptyCount > 0 && (theme !== 'none' || hasSlotArt)) {
      if (settings.coloringFillMode === 'merge' && theme !== 'none') {
        if (chunk.length === 1) mergeShape = 'lshape';
        else if (chunk.length === 2) mergeShape = 'half';
        else mergeShape = 'slot';
      } else {
        mergeShape = 'slot';
      }
    }

    sheets.push({
      index: i,
      labels: chunk,
      emptyCount,
      coloringTheme: emptyCount > 0 ? theme : 'none',
      slotThemes,
      mergeShape,
    });
  }

  return sheets;
}

/**
 * Draw an embedded PDF page or PNG image centered inside a target rectangle,
 * supporting 0 / 90 / 180 / 270 degree clockwise rotation.
 */
function computeRotatedPlacement(
  srcW: number,
  srcH: number,
  rotationCW: 0 | 90 | 180 | 270,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
): { x: number; y: number; width: number; height: number; rotateDeg: number } {
  const isSideways = rotationCW === 90 || rotationCW === 270;
  const effW = isSideways ? srcH : srcW;
  const effH = isSideways ? srcW : srcH;
  const scale = Math.min(boxW / effW, boxH / effH);

  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const cx = boxX + boxW / 2;
  const cy = boxY + boxH / 2;

  // pdf-lib rotates counter-clockwise around the anchor point (x, y)
  if (rotationCW === 0) {
    return { x: cx - drawW / 2, y: cy - drawH / 2, width: drawW, height: drawH, rotateDeg: 0 };
  }
  if (rotationCW === 90) {
    return { x: cx - drawH / 2, y: cy + drawW / 2, width: drawW, height: drawH, rotateDeg: -90 };
  }
  if (rotationCW === 180) {
    return { x: cx + drawW / 2, y: cy + drawH / 2, width: drawW, height: drawH, rotateDeg: 180 };
  }
  // 270° clockwise == 90° CCW
  return { x: cx + drawH / 2, y: cy - drawW / 2, width: drawW, height: drawH, rotateDeg: 90 };
}

async function cropImageBytesToPng(
  bytes: Uint8Array,
  box: { x: number; y: number; width: number; height: number }
): Promise<{ pngBytes: Uint8Array; width: number; height: number }> {
  const blob = new Blob([bytes.slice()]);
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to decode source image'));
    });
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const sx = Math.max(0, Math.round(box.x * natW));
    const sy = Math.max(0, Math.round(box.y * natH));
    const sw = Math.max(10, Math.round(box.width * natW));
    const sh = Math.max(10, Math.round(box.height * natH));

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sw, sh);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    }
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image crop failed'))), 'image/png');
    });
    return { pngBytes: new Uint8Array(await pngBlob.arrayBuffer()), width: sw, height: sh };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function generateOutputPdfBytes(
  sourceFiles: SourceFile[],
  labels: DetectedLabel[],
  settings: PrintSettings
): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();
  const sheets = buildOutputSheets(labels, settings);
  const { width: pageW, height: pageH } = PAPER_DIMENSIONS_PT[settings.paperSize];
  const halfW = pageW / 2;
  const halfH = pageH / 2;
  const pad = MARGIN_PT[settings.marginPreset];

  const sourceMap = new Map(sourceFiles.map((f) => [f.id, f]));
  const loadedSrcDocs = new Map<string, PDFDocument>();
  const coloringPngCache = new Map<string, Awaited<ReturnType<typeof outDoc.embedPng>>>();

  async function getLoadedPdf(fileId: string): Promise<PDFDocument | null> {
    if (loadedSrcDocs.has(fileId)) return loadedSrcDocs.get(fileId)!;
    const src = sourceMap.get(fileId);
    if (!src || src.kind !== 'pdf') return null;
    const doc = await PDFDocument.load(src.bytes.slice(), { ignoreEncryption: true });
    loadedSrcDocs.set(fileId, doc);
    return doc;
  }

  async function getColoringImage(theme: ColoringThemeId, shape: ColoringShape) {
    const key = `${theme}:${shape}:${theme === 'custom-upload' ? (settings.customArtDataUrl?.length ?? 0) : ''}`;
    const existing = coloringPngCache.get(key);
    if (existing) return existing;
    const dims =
      shape === 'lshape'
        ? { w: 1600, h: 2240 }
        : shape === 'half'
          ? { w: 1600, h: 960 }
          : { w: 840, h: 1160 };
    const pngBytes = await renderColoringSvgToPngBytes(theme, shape, dims.w, dims.h, settings.customArtDataUrl);
    const embedded = await outDoc.embedPng(pngBytes);
    coloringPngCache.set(key, embedded);
    return embedded;
  }

  // Quadrant rects in pdf-lib bottom-up coordinates: TL, TR, BL, BR
  const quadrants = [
    { x: 0, y: halfH, w: halfW, h: halfH },
    { x: halfW, y: halfH, w: halfW, h: halfH },
    { x: 0, y: 0, w: halfW, h: halfH },
    { x: halfW, y: 0, w: halfW, h: halfH },
  ];

  for (const sheet of sheets) {
    const page = outDoc.addPage([pageW, pageH]);

    // 1. If full L-shape coloring drawing is active (1 label + 3 empty slots), draw it behind top-left label
    const isMergedLShape =
      sheet.emptyCount === 3 &&
      sheet.coloringTheme !== 'none' &&
      settings.coloringFillMode === 'merge';

    if (isMergedLShape) {
      const img = await getColoringImage(sheet.coloringTheme, 'lshape');
      page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
    }

    // 2. Place shipping labels with vector-preserved embedding for PDFs
    for (let q = 0; q < sheet.labels.length; q++) {
      const label = sheet.labels[q];
      const quad = quadrants[q];
      const innerX = quad.x + pad;
      const innerY = quad.y + pad;
      const innerW = quad.w - pad * 2;
      const innerH = quad.h - pad * 2;

      const src = sourceMap.get(label.sourceFileId);
      if (!src) continue;

      if (src.kind === 'pdf') {
        const srcDoc = await getLoadedPdf(src.id);
        if (!srcDoc) continue;
        const srcPage = srcDoc.getPage(label.pageIndex);
        const media = srcPage.getCropBox() ?? srcPage.getMediaBox();
        const mx = media.x;
        const my = media.y;
        const mw = media.width;
        const mh = media.height;

        const left = mx + label.box.x * mw;
        const right = mx + (label.box.x + label.box.width) * mw;
        const top = my + (1 - label.box.y) * mh;
        const bottom = my + (1 - (label.box.y + label.box.height)) * mh;

        const embedded = await outDoc.embedPage(srcPage, {
          left,
          bottom,
          right,
          top,
        });

        const placement = computeRotatedPlacement(
          right - left,
          top - bottom,
          label.rotation,
          innerX,
          innerY,
          innerW,
          innerH
        );

        page.drawPage(embedded, {
          x: placement.x,
          y: placement.y,
          width: placement.width,
          height: placement.height,
          rotate: degrees(placement.rotateDeg),
        });
      } else {
        const { pngBytes, width, height } = await cropImageBytesToPng(src.bytes, label.box);
        const embedded = await outDoc.embedPng(pngBytes);
        const placement = computeRotatedPlacement(
          width,
          height,
          label.rotation,
          innerX,
          innerY,
          innerW,
          innerH
        );
        page.drawImage(embedded, {
          x: placement.x,
          y: placement.y,
          width: placement.width,
          height: placement.height,
          rotate: degrees(placement.rotateDeg),
        });
      }
    }

    // 3. Fill remaining empty slots for merged half / single-slot / per-slot modes
    const hasSlotArt = sheet.slotThemes.some((t) => t !== 'none');
    if (sheet.emptyCount > 0 && (sheet.coloringTheme !== 'none' || hasSlotArt) && !isMergedLShape) {
      if (settings.coloringFillMode === 'merge' && sheet.emptyCount === 2) {
        // Wide bottom half coloring scene
        const img = await getColoringImage(sheet.coloringTheme, 'half');
        const imgPad = Math.max(8, pad * 0.75);
        const boxW = pageW - imgPad * 2;
        const boxH = halfH - imgPad * 2;
        const scale = Math.min(boxW / img.width, boxH / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        page.drawImage(img, {
          x: (pageW - w) / 2,
          y: (halfH - h) / 2,
          width: w,
          height: h,
        });
      } else {
        // Individual empty quadrant slots — each slot uses its own chosen painting
        for (let q = sheet.labels.length; q < 4; q++) {
          const quad = quadrants[q];
          const themeId = sheet.slotThemes[q - sheet.labels.length] ?? sheet.coloringTheme;
          if (themeId === 'none') continue;
          const img = await getColoringImage(themeId, 'slot');
          const imgPad = Math.max(8, pad * 0.75);
          const boxW = quad.w - imgPad * 2;
          const boxH = quad.h - imgPad * 2;
          const scale = Math.min(boxW / img.width, boxH / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          page.drawImage(img, {
            x: quad.x + (quad.w - w) / 2,
            y: quad.y + (quad.h - h) / 2,
            width: w,
            height: h,
          });
        }
      }
    }

    // 4. Draw crisp dashed cut lines (matching example_2_60bd4d08.pdf)
    if (settings.cutLines && !isMergedLShape) {
      const dashColor = rgb(0.42, 0.42, 0.42);
      const isMergedHalf =
        sheet.emptyCount === 2 &&
        sheet.coloringTheme !== 'none' &&
        settings.coloringFillMode === 'merge';

      // Horizontal cut line across full width
      page.drawLine({
        start: { x: 0, y: halfH },
        end: { x: pageW, y: halfH },
        thickness: 0.75,
        color: dashColor,
        dashArray: [5, 4],
      });

      // Vertical cut line (top half only when bottom half is a merged coloring drawing)
      page.drawLine({
        start: { x: halfW, y: isMergedHalf ? halfH : 0 },
        end: { x: halfW, y: pageH },
        thickness: 0.75,
        color: dashColor,
        dashArray: [5, 4],
      });
    }
  }

  return await outDoc.save();
}
