export type SplitMode = 'auto' | 'single' | 'grid2x2' | 'rows2' | 'cols2';

export type PaperSize = 'A4' | 'Letter';

export type MarginPreset = 'compact' | 'normal' | 'spacious';

export type ColoringFillMode = 'merge' | 'per-slot';

export type ColoringThemeId =
  | 'basant'
  | 'truck'
  | 'garden'
  | 'peacock'
  | 'rocket'
  | 'fruits'
  | 'mandala'
  | 'car'
  | 'airplane'
  | 'fish'
  | 'butterfly'
  | 'elephant'
  | 'lion'
  | 'house'
  | 'train'
  | 'cat'
  | 'dog'
  | 'dinosaur'
  | 'boat'
  | 'mango-single'
  | 'tree-sun'
  | 'thanks-daraz'
  | 'thanks-store'
  | 'custom-upload'
  | 'none';

export type ColoringShape = 'slot' | 'half' | 'lshape';

export type Language = 'en' | 'ur';

export interface NormalizedBox {
  /** 0..1 relative to page width */
  x: number;
  /** 0..1 relative to page height (top-down coordinate system) */
  y: number;
  /** 0..1 relative to page width */
  width: number;
  /** 0..1 relative to page height */
  height: number;
}

export interface SourceFile {
  id: string;
  name: string;
  kind: 'pdf' | 'image';
  sizeBytes: number;
  pageCount: number;
  /** Raw bytes kept in memory for vector PDF embedding */
  bytes: Uint8Array;
  /** Per-page override (default 'auto') */
  splitMode: SplitMode;
  /** Rendered low-res page thumbnails for manual crop preview */
  pageAspects: number[];
}

export interface DetectedLabel {
  id: string;
  sourceFileId: string;
  sourceFileName: string;
  sourceKind: 'pdf' | 'image';
  /** 0-indexed page in source PDF */
  pageIndex: number;
  /** Normalized crop box (top-down origin) */
  box: NormalizedBox;
  /** Extra quarter-turns clockwise (0, 90, 180, 270) */
  rotation: 0 | 90 | 180 | 270;
  /** Preview PNG data URL cropped to the box */
  previewUrl: string;
  /** Pixel aspect ratio (width / height) of the unrotated cropped box */
  aspect: number;
  /** Label index inside source page (1-based) */
  detectedIndex: number;
  /** Total labels detected on that source page */
  detectedTotalOnPage: number;
}

export interface PrintSettings {
  paperSize: PaperSize;
  marginPreset: MarginPreset;
  cutLines: boolean;
  coloringTheme: ColoringThemeId;
  coloringFillMode: ColoringFillMode;
  /**
   * Per-empty-slot painting choice (index 0..2 = Empty slot 1..3).
   * null = follow the main drawing above (or the mix, when mix is on).
   */
  slotColoringThemes: (ColoringThemeId | null)[];
  rotateRandomColoring: boolean;
  /** User-uploaded painting/image (data URL, browser-only, never sent to a server) */
  customArtDataUrl: string | null;
  customArtName: string | null;
}

export interface ColoringThemeMeta {
  id: ColoringThemeId;
  labelEn: string;
  labelUr: string;
}

export interface OutputSheet {
  index: number;
  labels: DetectedLabel[];
  emptyCount: number;
  /** Active coloring theme resolved for this sheet */
  coloringTheme: ColoringThemeId;
  /** Resolved painting for each empty slot, in order (length === emptyCount) */
  slotThemes: ColoringThemeId[];
  /** Shape used when fillMode === 'merge' */
  mergeShape: ColoringShape | null;
}

export const PAPER_DIMENSIONS_PT: Record<PaperSize, { width: number; height: number; label: string }> = {
  A4: { width: 595.28, height: 841.89, label: 'A4 (210 × 297 mm)' },
  Letter: { width: 612, height: 792, label: 'Letter (8.5 × 11 in)' },
};

export const MARGIN_PT: Record<MarginPreset, number> = {
  compact: 10,
  normal: 18,
  spacious: 28,
};
