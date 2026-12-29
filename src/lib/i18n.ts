import { Language } from '../types';

export interface CopyDict {
  navWorkspace: string;
  navFiles: string;
  navColoring: string;
  navCalc: string;
  navGuide: string;
  downloadPdf: string;
  printNow: string;
  uploadTitle: string;
  uploadHint: string;
  addMoreFiles: string;
  loadSamples: string;
  clearAll: string;
  sourceFiles: string;
  noFilesYet: string;
  printSettings: string;
  paperSize: string;
  cutLines: string;
  cutLinesHint: string;
  labelMargin: string;
  marginCompact: string;
  marginNormal: string;
  marginSpacious: string;
  coloringTitle: string;
  coloringHint: string;
  fillMode: string;
  fillMerge: string;
  fillPerSlot: string;
  rotateRandom: string;
  slotPickerTitle: string;
  slotPickerHint: string;
  slotMergeHint: string;
  emptySlot: string;
  sameAsMain: string;
  slotReset: string;
  tapToChange: string;
  viewSheets: string;
  viewQueue: string;
  emptyHeadline: string;
  emptyBody: string;
  dropPdfButton: string;
  beforeLabel: string;
  afterLabel: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  processing: string;
  splitAuto: string;
  splitSingle: string;
  splitGrid: string;
  splitRows: string;
  splitCols: string;
  labelsWord: string;
  pagesWord: string;
  sheetWord: string;
  coloringWord: string;
  sheetsWord: string;
  cropButton: string;
  rotateButton: string;
  removeButton: string;
  moveLeft: string;
  moveRight: string;
  cropModalTitle: string;
  cropModalDesc: string;
  saveCrop: string;
  cancel: string;
  resetCrop: string;
  close: string;
  guideTitle: string;
  guideNote: string;
}

export const COPY: Record<Language, CopyDict> = {
  en: {
    navWorkspace: 'Output Sheets',
    navFiles: 'Label Queue',
    navColoring: 'Coloring Art',
    navCalc: 'Profit Calc',
    navGuide: 'Print Tips',
    downloadPdf: 'Download PDF',
    printNow: 'Print Now',
    uploadTitle: 'Upload shipping labels',
    uploadHint: 'Drop Daraz PDFs or images. Single or multi-page files combine automatically.',
    addMoreFiles: 'Add PDFs / Images',
    loadSamples: 'Try Sample Daraz PDFs',
    clearAll: 'Clear All',
    sourceFiles: 'Source Files',
    noFilesYet: 'No files attached yet.',
    printSettings: 'Page Setup',
    paperSize: 'Paper Size',
    cutLines: 'Dashed Cut Lines',
    cutLinesHint: 'Crosshair guide to scissor-cut 4 labels cleanly',
    labelMargin: 'Label Padding',
    marginCompact: 'Compact',
    marginNormal: 'Normal',
    marginSpacious: 'Spacious',
    coloringTitle: 'Leftover Space Drawing',
    coloringHint: 'Fill empty slots on the last page with printable coloring art',
    fillMode: 'Drawing Layout',
    fillMerge: 'Full scene',
    fillPerSlot: 'Per empty slot',
    rotateRandom: 'Mix themes across empty slots',
    slotPickerTitle: 'Painting for each empty slot',
    slotPickerHint: 'Choose a different painting for every available slot. Only the slots that are empty on your sheet are used.',
    slotMergeHint: 'To choose a different painting for each available slot, select "Per empty slot" above.',
    emptySlot: 'Empty slot',
    sameAsMain: 'Same as main drawing',
    slotReset: 'Reset all slots to main drawing',
    tapToChange: 'Tap to change',
    viewSheets: 'Output Sheets',
    viewQueue: 'Label Queue',
    emptyHeadline: '4 shipping labels on every A4 sheet, ready to print',
    emptyBody:
      'Upload single-label or 3-label Daraz PDFs together. Every barcode stays crisp vector, cut lines guide your scissors, and leftover blank space turns into a coloring sheet.',
    dropPdfButton: 'Choose PDF or Image Files',
    beforeLabel: 'Before: mixed PDFs (1 label & 3 labels)',
    afterLabel: 'After: packed 4-up A4 + coloring art',
    step1Title: '1. Drop any Daraz PDFs',
    step1Desc: 'Mix marketplace 1-label files and DEX 3-label pages in one batch.',
    step2Title: '2. Auto 4-per-page packing',
    step2Desc: 'Every label is tightly cropped and kept razor-sharp for scanners.',
    step3Title: '3. Zero wasted paper',
    step3Desc: 'Partial last pages automatically fill empty space with black-and-white coloring art.',
    processing: 'Scanning PDF pages and detecting labels…',
    splitAuto: 'Auto detect',
    splitSingle: '1 label / page',
    splitGrid: '2×2 grid (4)',
    splitRows: 'Top / Bottom (2)',
    splitCols: 'Left / Right (2)',
    labelsWord: 'labels',
    pagesWord: 'pages',
    sheetWord: 'Sheet',
    sheetsWord: 'sheets',
    coloringWord: 'coloring art',
    cropButton: 'Crop',
    rotateButton: 'Rotate',
    removeButton: 'Remove',
    moveLeft: 'Move earlier',
    moveRight: 'Move later',
    cropModalTitle: 'Adjust Label Crop',
    cropModalDesc: 'Drag the handles to frame just this shipping label.',
    saveCrop: 'Apply Crop',
    cancel: 'Cancel',
    resetCrop: 'Reset to Full Page',
    close: 'Close',
    guideTitle: 'Best Print Settings for Daraz Shopkeepers',
    guideNote: 'Download the PDF and print at 100% / Actual Size on A4 paper. Every barcode stays crisp vector so DEX and courier scanners read it instantly.',
  },
  ur: {
    navWorkspace: 'Ready Sheets',
    navFiles: 'Sab Labels',
    navColoring: 'Coloring Art',
    navCalc: 'Profit Calc',
    navGuide: 'Print Tips',
    downloadPdf: 'PDF Download',
    printNow: 'Print Karein',
    uploadTitle: 'Shipping label files lagayein',
    uploadHint: '1 ya multiple Daraz PDFs ya images drop karein. Sab 4-per-page set ho jayenge.',
    addMoreFiles: 'PDF / Image Add Karein',
    loadSamples: 'Sample Daraz PDFs Chalayein',
    clearAll: 'Sab Hatayein',
    sourceFiles: 'Attached Files',
    noFilesYet: 'Abhi koi file attach nahi hai.',
    printSettings: 'Page Setting',
    paperSize: 'Paper Size',
    cutLines: 'Cut Lines (Dashed)',
    cutLinesHint: '4 labels kainchi se aasani se kaatne ke liye line',
    labelMargin: 'Label Padding',
    marginCompact: 'Tight',
    marginNormal: 'Normal',
    marginSpacious: 'Khula',
    coloringTitle: 'Khali Jaga Par Drawing',
    coloringHint: 'Last page par 4 se kam label hon to bachay huay hissay par coloring drawing',
    fillMode: 'Drawing Style',
    fillMerge: 'Bari drawing',
    fillPerSlot: 'Har khali slot',
    rotateRandom: 'Har khali slot mein mukhtalif theme',
    slotPickerTitle: 'Har khali slot ki alag painting',
    slotPickerHint: 'Har available slot ke liye apni marzi ki alag painting select karein. Sirf wohi slots use honge jo sheet par khali hain.',
    slotMergeHint: 'Har available slot ki alag painting select karne ke liye upar "Har khali slot" select karein.',
    emptySlot: 'Khali slot',
    sameAsMain: 'Main drawing jaisi',
    slotReset: 'Sab slots main drawing par wapas',
    tapToChange: 'Badalne ke liye tap karein',
    viewSheets: 'Ready Sheets',
    viewQueue: 'Label Order',
    emptyHeadline: 'Har A4 page par 4 Daraz shipping labels, bina setting ke',
    emptyBody:
      'Chahe 1 label wali file ho ya 3 label wali, sab PDFs ikathi upload karein. Tool har label ko crop kar ke 1 page par 4 fit karega, cut lines dalega, aur khali jaga par kids coloring drawing bana dega.',
    dropPdfButton: 'PDF ya Image Select Karein',
    beforeLabel: 'Pehle: alag PDFs (1 label aur 3 labels)',
    afterLabel: 'Baad mein: 4-per-page A4 + coloring art',
    step1Title: '1. Daraz PDFs upload karein',
    step1Desc: 'Single label aur DEX 3-label files aik sath attach karein.',
    step2Title: '2. Auto 4 labels per page',
    step2Desc: 'Barcodes aur QR codes bilkul sharp rehte hain, scan aasani se hota hai.',
    step3Title: '3. Paper zaya nahi hota',
    step3Desc: 'Agar last page par 1, 2 ya 3 label hon to khali jaga par coloring drawing aa jati hai.',
    processing: 'PDF pages scan ho rahe hain, labels dhoond rahe hain…',
    splitAuto: 'Auto detect',
    splitSingle: '1 label / page',
    splitGrid: '2×2 grid (4)',
    splitRows: 'Upar / Neechay (2)',
    splitCols: 'Left / Right (2)',
    labelsWord: 'labels',
    pagesWord: 'pages',
    sheetWord: 'Page',
    sheetsWord: 'pages',
    coloringWord: 'coloring art',
    cropButton: 'Crop',
    rotateButton: 'Ghumayein',
    removeButton: 'Hatayein',
    moveLeft: 'Peeche karein',
    moveRight: 'Aage karein',
    cropModalTitle: 'Label Crop Set Karein',
    cropModalDesc: 'Handles khainch kar sirf shipping label select karein.',
    saveCrop: 'Crop Save Karein',
    cancel: 'Cancel',
    resetCrop: 'Pura Page',
    close: 'Band Karein',
    guideTitle: 'Dukandaron Ke Liye Print Guide',
    guideNote: 'PDF download kar ke printer mein A4 aur 100% / Actual Size select karein. Har barcode sharp vector mein print hoga.',
  },
};
