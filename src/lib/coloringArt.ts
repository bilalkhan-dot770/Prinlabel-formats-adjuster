import type { ColoringShape, ColoringThemeId, ColoringThemeMeta } from '../types';

export const COLORING_THEMES: ColoringThemeMeta[] = [
  { id: 'basant', labelEn: 'Basant Kites', labelUr: 'Basant Patang' },
  { id: 'truck', labelEn: 'Truck Art', labelUr: 'Truck Art' },
  { id: 'garden', labelEn: 'Flower Garden', labelUr: 'Phool Bagicha' },
  { id: 'masjid', labelEn: 'Masjid & Lanterns', labelUr: 'Masjid Fanoos' },
  { id: 'rocket', labelEn: 'Space Rocket', labelUr: 'Rocket & Sitaray' },
  { id: 'fruits', labelEn: 'Mango Basket', labelUr: 'Phal Tokri' },
  { id: 'mandala', labelEn: 'Mandala', labelUr: 'Mandala' },
  { id: 'car', labelEn: 'Car', labelUr: 'Gaari' },
  { id: 'airplane', labelEn: 'Airplane', labelUr: 'Jahaz' },
  { id: 'fish', labelEn: 'Fish', labelUr: 'Machli' },
  { id: 'butterfly', labelEn: 'Butterfly', labelUr: 'Titli' },
  { id: 'elephant', labelEn: 'Elephant', labelUr: 'Hathi' },
  { id: 'lion', labelEn: 'Lion', labelUr: 'Sher' },
  { id: 'house', labelEn: 'House', labelUr: 'Ghar' },
  { id: 'train', labelEn: 'Train', labelUr: 'Rail Gaari' },
  { id: 'cat', labelEn: 'Cat', labelUr: 'Billi' },
  { id: 'dog', labelEn: 'Dog', labelUr: 'Kutta' },
  { id: 'dinosaur', labelEn: 'Dinosaur', labelUr: 'Dinosaur' },
  { id: 'boat', labelEn: 'Boat', labelUr: 'Kashti' },
  { id: 'mango-single', labelEn: 'Big Mango', labelUr: 'Bara Aam' },
  { id: 'tree-sun', labelEn: 'Tree & Sun', labelUr: 'Darakht & Sooraj' },
  { id: 'thanks-daraz', labelEn: 'Daraz Thank You Note', labelUr: 'Daraz Thanks Note' },
  { id: 'thanks-store', labelEn: 'Store Thank You Note', labelUr: 'Store Thanks Note' },
  { id: 'none', labelEn: 'None (Blank)', labelUr: 'Khali (No Art)' },
];

export const ACTIVE_COLORING_IDS: ColoringThemeId[] = COLORING_THEMES.map((t) => t.id).filter(
  (id) => id !== 'none' && id !== 'thanks-daraz' && id !== 'thanks-store'
);

export function getShapeViewBox(shape: ColoringShape): { width: number; height: number } {
  if (shape === 'lshape') return { width: 800, height: 1120 };
  if (shape === 'half') return { width: 800, height: 480 };
  return { width: 420, height: 580 };
}

/* ── Reusable monochrome line-art SVG primitives ── */

function drawKite(cx: number, cy: number, size: number, rotDeg: number, tailLen = 90): string {
  const w = size * 0.68;
  const h = size;
  const topY = -h * 0.45;
  const botY = h * 0.55;
  const bows: string[] = [];
  const bowCount = Math.max(2, Math.floor(tailLen / 28));
  for (let i = 1; i <= bowCount; i++) {
    const t = i / (bowCount + 0.5);
    const bx = Math.sin(t * 4.2) * 14;
    const by = botY + t * tailLen;
    bows.push(
      `<path d="M ${bx} ${by} L ${bx - 12} ${by - 7} L ${bx - 10} ${by + 7} Z M ${bx} ${by} L ${bx + 12} ${by - 7} L ${bx + 10} ${by + 7} Z" fill="#fff" stroke="#000" stroke-width="2.2" stroke-linejoin="round"/>`
    );
  }
  const tailPath = `M 0 ${botY} C 16 ${botY + tailLen * 0.35}, -18 ${botY + tailLen * 0.65}, 4 ${botY + tailLen}`;
  return `
  <g transform="translate(${cx} ${cy}) rotate(${rotDeg})">
    <path d="${tailPath}" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"/>
    ${bows.join('')}
    <polygon points="0,${topY} ${w},${-h * 0.05} 0,${botY} ${-w},${-h * 0.05}" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/>
    <line x1="0" y1="${topY}" x2="0" y2="${botY}" stroke="#000" stroke-width="2.2"/>
    <path d="M ${-w} ${-h * 0.05} Q 0 ${-h * 0.28} ${w} ${-h * 0.05}" fill="none" stroke="#000" stroke-width="2.2"/>
    <line x1="${-w * 0.55}" y1="${-h * 0.05}" x2="${-w * 0.55}" y2="${h * 0.23}" stroke="#000" stroke-width="1.6"/>
    <line x1="${w * 0.55}" y1="${-h * 0.05}" x2="${w * 0.55}" y2="${h * 0.23}" stroke="#000" stroke-width="1.6"/>
    <line x1="${-w * 0.5}" y1="${h * 0.24}" x2="${w * 0.5}" y2="${h * 0.24}" stroke="#000" stroke-width="1.6"/>
    <circle cx="0" cy="${-h * 0.05}" r="4.5" fill="#fff" stroke="#000" stroke-width="2"/>
  </g>`;
}

function drawSun(cx: number, cy: number, r: number, rays = 14): string {
  const rayEls: string[] = [];
  for (let i = 0; i < rays; i++) {
    const a = (i * 2 * Math.PI) / rays;
    const x1 = cx + Math.cos(a) * (r + 8);
    const y1 = cy + Math.sin(a) * (r + 8);
    const len = i % 2 === 0 ? 22 : 13;
    const x2 = cx + Math.cos(a) * (r + 8 + len);
    const y2 = cy + Math.sin(a) * (r + 8 + len);
    rayEls.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>`);
  }
  return `<g>${rayEls.join('')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#000" stroke-width="3"/></g>`;
}

function drawCloud(cx: number, cy: number, s = 1): string {
  return `
  <g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M -38 14 C -52 14 -56 -8 -36 -10 C -34 -28 -6 -32 4 -16 C 14 -30 40 -22 36 -4 C 54 -4 56 14 38 14 Z" fill="#fff" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/>
  </g>`;
}

function drawBird(cx: number, cy: number, s = 1): string {
  return `<path d="M ${cx - 14 * s} ${cy + 3 * s} Q ${cx - 6 * s} ${cy - 8 * s} ${cx} ${cy + 1 * s} Q ${cx + 6 * s} ${cy - 8 * s} ${cx + 14 * s} ${cy + 3 * s}" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>`;
}

function drawStar(cx: number, cy: number, outer: number, inner?: number): string {
  const ir = inner ?? outer * 0.44;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outer : ir;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="#fff" stroke="#000" stroke-width="2.3" stroke-linejoin="round"/>`;
}

function drawSkyline(startX: number, endX: number, baseY: number, scale = 1): string {
  const w = endX - startX;
  const buildings: string[] = [];
  const winGrid = (bx: number, by: number, cols: number, rows: number, ww: number, wh: number, gx: number, gy: number) => {
    let out = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out += `<rect x="${(bx + c * gx).toFixed(1)}" y="${(by + r * gy).toFixed(1)}" width="${ww}" height="${wh}" fill="#fff" stroke="#000" stroke-width="2"/>`;
      }
    }
    return out;
  };

  if (w >= 650) {
    // Full skyline with central mosque dome + minarets + Lahore houses
    const mCx = startX + w * 0.47;
    buildings.push(
      // Left tall house
      `<rect x="${startX + 18}" y="${baseY - 190 * scale}" width="92" height="${190 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<rect x="${startX + 12}" y="${baseY - 202 * scale}" width="104" height="${12 * scale}" fill="#fff" stroke="#000" stroke-width="2.6"/>`,
      winGrid(startX + 32, baseY - 168 * scale, 2, 4, 22, 26 * scale, 36, 40 * scale),
      // Left mid house + tank
      `<rect x="${startX + 110}" y="${baseY - 145 * scale}" width="86" height="${145 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<rect x="${startX + 128}" y="${baseY - 178 * scale}" width="32" height="${33 * scale}" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      `<ellipse cx="${startX + 144}" cy="${baseY - 178 * scale}" rx="16" ry="5" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      winGrid(startX + 124, baseY - 122 * scale, 2, 3, 22, 22 * scale, 36, 36 * scale),
      // Mosque side minarets
      `<rect x="${mCx - 110}" y="${baseY - 220 * scale}" width="20" height="${220 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<polygon points="${mCx - 114},${baseY - 220 * scale} ${mCx - 100},${baseY - 262 * scale} ${mCx - 86},${baseY - 220 * scale}" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      `<rect x="${mCx + 90}" y="${baseY - 220 * scale}" width="20" height="${220 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<polygon points="${mCx + 86},${baseY - 220 * scale} ${mCx + 100},${baseY - 262 * scale} ${mCx + 114},${baseY - 220 * scale}" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      // Mosque main body & dome
      `<rect x="${mCx - 90}" y="${baseY - 118 * scale}" width="180" height="${118 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<path d="M ${mCx - 64} ${baseY - 118 * scale} C ${mCx - 64} ${baseY - 196 * scale} ${mCx - 16} ${baseY - 210 * scale} ${mCx} ${baseY - 230 * scale} C ${mCx + 16} ${baseY - 210 * scale} ${mCx + 64} ${baseY - 196 * scale} ${mCx + 64} ${baseY - 118 * scale} Z" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<line x1="${mCx}" y1="${baseY - 230 * scale}" x2="${mCx}" y2="${baseY - 246 * scale}" stroke="#000" stroke-width="2.8"/>`,
      // Dome ribs
      `<path d="M ${mCx - 30} ${baseY - 118 * scale} Q ${mCx - 26} ${baseY - 178 * scale} ${mCx} ${baseY - 226 * scale}" fill="none" stroke="#000" stroke-width="1.8"/>`,
      `<path d="M ${mCx + 30} ${baseY - 118 * scale} Q ${mCx + 26} ${baseY - 178 * scale} ${mCx} ${baseY - 226 * scale}" fill="none" stroke="#000" stroke-width="1.8"/>`,
      // Arches
      ...[-54, 0, 54].map(
        (dx) =>
          `<path d="M ${mCx + dx - 18} ${baseY} L ${mCx + dx - 18} ${baseY - 58 * scale} Q ${mCx + dx} ${baseY - 90 * scale} ${mCx + dx + 18} ${baseY - 58 * scale} L ${mCx + dx + 18} ${baseY} Z" fill="#fff" stroke="#000" stroke-width="2.6"/>`
      ),
      // Right houses
      `<rect x="${mCx + 110}" y="${baseY - 175 * scale}" width="102" height="${175 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<rect x="${mCx + 104}" y="${baseY - 187 * scale}" width="114" height="${12 * scale}" fill="#fff" stroke="#000" stroke-width="2.6"/>`,
      winGrid(mCx + 126, baseY - 152 * scale, 2, 4, 24, 24 * scale, 40, 36 * scale),
      `<rect x="${mCx + 212}" y="${baseY - 140 * scale}" width="92" height="${140 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      winGrid(mCx + 228, baseY - 116 * scale, 2, 3, 22, 22 * scale, 36, 36 * scale),
      `<rect x="${mCx + 304}" y="${baseY - 198 * scale}" width="104" height="${198 * scale}" fill="#fff" stroke="#000" stroke-width="3"/>`,
      `<rect x="${mCx + 298}" y="${baseY - 210 * scale}" width="116" height="${12 * scale}" fill="#fff" stroke="#000" stroke-width="2.6"/>`,
      winGrid(mCx + 320, baseY - 176 * scale, 2, 4, 24, 25 * scale, 40, 40 * scale)
    );
  } else {
    // Compact single-slot skyline
    const cx = startX + w * 0.5;
    buildings.push(
      `<rect x="${startX + 12}" y="${baseY - 120 * scale}" width="84" height="${120 * scale}" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      winGrid(startX + 26, baseY - 98 * scale, 2, 3, 20, 20 * scale, 34, 30 * scale),
      `<rect x="${cx - 72}" y="${baseY - 92 * scale}" width="144" height="${92 * scale}" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      `<path d="M ${cx - 50} ${baseY - 92 * scale} C ${cx - 50} ${baseY - 150 * scale} ${cx - 12} ${baseY - 160 * scale} ${cx} ${baseY - 176 * scale} C ${cx + 12} ${baseY - 160 * scale} ${cx + 50} ${baseY - 150 * scale} ${cx + 50} ${baseY - 92 * scale} Z" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      `<rect x="${cx - 88}" y="${baseY - 162 * scale}" width="16" height="${162 * scale}" fill="#fff" stroke="#000" stroke-width="2.6"/>`,
      `<polygon points="${cx - 91},${baseY - 162 * scale} ${cx - 80},${baseY - 190 * scale} ${cx - 69},${baseY - 162 * scale}" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      `<rect x="${cx + 72}" y="${baseY - 162 * scale}" width="16" height="${162 * scale}" fill="#fff" stroke="#000" stroke-width="2.6"/>`,
      `<polygon points="${cx + 69},${baseY - 162 * scale} ${cx + 80},${baseY - 190 * scale} ${cx + 91},${baseY - 162 * scale}" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      `<path d="M ${cx - 22} ${baseY} L ${cx - 22} ${baseY - 46 * scale} Q ${cx} ${baseY - 72 * scale} ${cx + 22} ${baseY - 46 * scale} L ${cx + 22} ${baseY} Z" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      `<rect x="${endX - 96}" y="${baseY - 134 * scale}" width="84" height="${134 * scale}" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      winGrid(endX - 82, baseY - 110 * scale, 2, 3, 20, 22 * scale, 34, 34 * scale)
    );
  }
  return `<g>${buildings.join('')}<line x1="${startX}" y1="${baseY}" x2="${endX}" y2="${baseY}" stroke="#000" stroke-width="3"/></g>`;
}

/* ── Individual Theme Builders ── */

function buildBasant(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      // Strings descending from kites to rooftops
      `<path d="M 455 180 Q 470 500 505 880" fill="none" stroke="#000" stroke-width="1.8"/>`,
      `<path d="M 595 270 Q 620 550 610 880" fill="none" stroke="#000" stroke-width="1.8"/>`,
      `<path d="M 705 225 Q 720 560 755 880" fill="none" stroke="#000" stroke-width="1.8"/>`,
      `<path d="M 685 450 Q 705 680 735 880" fill="none" stroke="#000" stroke-width="1.8"/>`,
      `<path d="M 190 725 Q 210 810 235 880" fill="none" stroke="#000" stroke-width="1.8"/>`,
      `<path d="M 520 570 Q 500 720 480 880" fill="none" stroke="#000" stroke-width="1.8"/>`,
      // Sky elements strictly outside top-left label zone (x>405 or y>565)
      drawSun(700, 92, 42, 16),
      drawCloud(468, 92, 0.9),
      drawCloud(702, 290, 0.72),
      drawCloud(130, 625, 0.95),
      drawCloud(365, 650, 0.75),
      drawBird(340, 600, 1.05),
      drawBird(410, 645, 0.9),
      drawBird(610, 420, 1.0),
      drawBird(545, 455, 0.8),
      drawBird(255, 725, 0.95),
      // Kites across right column & bottom row
      drawKite(455, 160, 74, -14, 95),
      drawKite(595, 228, 128, -8, 130),
      drawKite(696, 185, 68, 14, 80),
      drawKite(492, 345, 86, 16, 100),
      drawKite(684, 412, 118, -12, 120),
      drawKite(532, 535, 82, 18, 92),
      drawKite(210, 710, 108, -10, 105),
      drawKite(96, 805, 84, 24, 90),
      drawKite(332, 742, 74, -18, 80),
      // Rooftop skyline across bottom
      drawSkyline(0, 800, 1106, 1.08),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawSun(700, 74, 34, 14),
      drawCloud(135, 70, 0.95),
      drawCloud(415, 62, 0.8),
      drawBird(260, 110, 0.9),
      drawBird(530, 86, 1.0),
      drawBird(585, 118, 0.85),
      `<path d="M 190 190 Q 210 270 220 350" fill="none" stroke="#000" stroke-width="1.6"/>`,
      `<path d="M 340 165 Q 355 260 360 350" fill="none" stroke="#000" stroke-width="1.6"/>`,
      `<path d="M 605 180 Q 620 260 645 350" fill="none" stroke="#000" stroke-width="1.6"/>`,
      drawKite(175, 150, 92, -16, 95),
      drawKite(345, 132, 76, 18, 85),
      drawKite(595, 145, 96, -12, 95),
      drawKite(475, 178, 66, 14, 70),
      drawSkyline(0, 800, 470, 0.72),
    ].join('');
  }
  // single slot
  return [
    drawSun(330, 72, 32, 12),
    drawCloud(100, 82, 0.82),
    drawBird(215, 72, 0.85),
    drawBird(250, 108, 0.7),
    `<path d="M 135 230 Q 150 320 140 420" fill="none" stroke="#000" stroke-width="1.7"/>`,
    `<path d="M 275 215 Q 290 320 315 420" fill="none" stroke="#000" stroke-width="1.7"/>`,
    drawKite(135, 195, 96, -16, 100),
    drawKite(275, 185, 82, 15, 90),
    drawKite(210, 290, 62, -10, 65),
    drawSkyline(0, 420, 568, 0.86),
  ].join('');
}

function drawTruck(cx: number, cy: number, s = 1): string {
  return `
  <g transform="translate(${cx} ${cy}) scale(${s})">
    <!-- Decorative cargo box -->
    <rect x="-150" y="-92" width="215" height="122" rx="8" fill="#fff" stroke="#000" stroke-width="3.2"/>
    <rect x="-140" y="-82" width="195" height="102" rx="4" fill="none" stroke="#000" stroke-width="2"/>
    <!-- Crown top -->
    <path d="M -146 -92 Q -105 -128 -65 -92 Q -42 -136 -18 -92 Q 20 -128 60 -92 Z" fill="#fff" stroke="#000" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- Ornamental arches -->
    ${[-105, -42, 21].map(
      (ax) => `
      <path d="M ${ax - 24} 16 L ${ax - 24} -44 Q ${ax} -76 ${ax + 24} -44 L ${ax + 24} 16 Z" fill="#fff" stroke="#000" stroke-width="2.3"/>
      <circle cx="${ax}" cy="-28" r="12" fill="#fff" stroke="#000" stroke-width="2"/>
      <circle cx="${ax}" cy="-28" r="5" fill="#fff" stroke="#000" stroke-width="1.8"/>`
    ).join('')}
    <!-- Cab -->
    <path d="M 65 -68 L 122 -68 L 146 -22 L 154 -14 L 154 30 L 65 30 Z" fill="#fff" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="78,-56 116,-56 134,-22 78,-22" fill="#fff" stroke="#000" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- Headlight & bumper -->
    <circle cx="146" cy="8" r="8" fill="#fff" stroke="#000" stroke-width="2.2"/>
    <rect x="-162" y="26" width="324" height="16" rx="4" fill="#fff" stroke="#000" stroke-width="3"/>
    <!-- Decorative chain tassels -->
    <path d="M -150 42 L -150 56 M -130 42 L -130 56 M -110 42 L -110 56 M 118 42 L 118 56 M 138 42 L 138 56" stroke="#000" stroke-width="2.4" stroke-linecap="round"/>
    <!-- Wheels -->
    <circle cx="-94" cy="44" r="30" fill="#fff" stroke="#000" stroke-width="3.2"/>
    <circle cx="-94" cy="44" r="15" fill="#fff" stroke="#000" stroke-width="2.4"/>
    <circle cx="-94" cy="44" r="5" fill="#fff" stroke="#000" stroke-width="2"/>
    <circle cx="102" cy="44" r="30" fill="#fff" stroke="#000" stroke-width="3.2"/>
    <circle cx="102" cy="44" r="15" fill="#fff" stroke="#000" stroke-width="2.4"/>
    <circle cx="102" cy="44" r="5" fill="#fff" stroke="#000" stroke-width="2"/>
  </g>`;
}

function buildTruck(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      drawSun(680, 110, 44, 14),
      drawCloud(480, 130, 0.9),
      drawCloud(640, 290, 0.8),
      drawStar(500, 260, 22),
      drawStar(575, 405, 18),
      drawStar(710, 420, 24),
      drawStar(120, 650, 24),
      drawStar(245, 625, 16),
      drawCloud(320, 680, 0.85),
      // Rolling hills behind truck
      `<path d="M 0 880 Q 170 720 350 860 Q 540 690 800 840 L 800 1000 L 0 1000 Z" fill="#fff" stroke="#000" stroke-width="3"/>`,
      // Little trees
      ...[90, 720].map(
        (tx) => `<g transform="translate(${tx} 855)">
          <rect x="-8" y="0" width="16" height="58" fill="#fff" stroke="#000" stroke-width="2.6"/>
          <circle cx="0" cy="-22" r="34" fill="#fff" stroke="#000" stroke-width="2.8"/>
          <circle cx="-22" cy="0" r="22" fill="#fff" stroke="#000" stroke-width="2.4"/>
          <circle cx="22" cy="0" r="22" fill="#fff" stroke="#000" stroke-width="2.4"/>
        </g>`
      ),
      // Road
      `<rect x="0" y="998" width="800" height="122" fill="#fff" stroke="#000" stroke-width="3"/>`,
      ...[40, 180, 320, 460, 600, 720].map(
        (dx) => `<rect x="${dx}" y="1055" width="76" height="16" rx="4" fill="#fff" stroke="#000" stroke-width="2.2"/>`
      ),
      drawTruck(415, 920, 1.55),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawSun(700, 76, 34, 12),
      drawCloud(130, 82, 0.9),
      drawCloud(480, 76, 0.8),
      drawStar(280, 72, 16),
      drawStar(610, 130, 18),
      `<path d="M 0 310 Q 180 205 400 300 Q 600 200 800 290 L 800 400 L 0 400 Z" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      `<rect x="0" y="395" width="800" height="85" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
      ...[40, 190, 340, 490, 640].map(
        (dx) => `<rect x="${dx}" y="432" width="76" height="12" rx="3" fill="#fff" stroke="#000" stroke-width="2"/>`
      ),
      drawTruck(395, 322, 1.28),
    ].join('');
  }
  return [
    drawSun(325, 86, 34, 12),
    drawCloud(110, 110, 0.88),
    drawStar(225, 190, 20),
    drawStar(85, 225, 16),
    drawStar(335, 255, 18),
    `<path d="M 0 390 Q 120 300 250 380 Q 340 310 420 365 L 420 475 L 0 475 Z" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
    `<rect x="0" y="470" width="420" height="110" fill="#fff" stroke="#000" stroke-width="2.8"/>`,
    `<rect x="28" y="520" width="74" height="14" rx="3" fill="#fff" stroke="#000" stroke-width="2.2"/>`,
    `<rect x="174" y="520" width="74" height="14" rx="3" fill="#fff" stroke="#000" stroke-width="2.2"/>`,
    `<rect x="318" y="520" width="74" height="14" rx="3" fill="#fff" stroke="#000" stroke-width="2.2"/>`,
    drawTruck(210, 405, 1.02),
  ].join('');
}

function drawFlower(cx: number, cy: number, r: number, petals = 8, stemH = 110): string {
  const petalEls: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a = (i * 360) / petals;
    petalEls.push(
      `<ellipse cx="0" cy="${-r * 1.15}" rx="${r * 0.48}" ry="${r * 0.78}" transform="rotate(${a})" fill="#fff" stroke="#000" stroke-width="2.5"/>`
    );
  }
  return `
  <g transform="translate(${cx} ${cy})">
    <path d="M 0 ${r * 0.5} Q 8 ${stemH * 0.5} 0 ${stemH}" fill="none" stroke="#000" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M 2 ${stemH * 0.58} Q 34 ${stemH * 0.36} 40 ${stemH * 0.68} Q 14 ${stemH * 0.74} 2 ${stemH * 0.58} Z" fill="#fff" stroke="#000" stroke-width="2.5"/>
    <path d="M 0 ${stemH * 0.72} Q -32 ${stemH * 0.5} -38 ${stemH * 0.8} Q -14 ${stemH * 0.86} 0 ${stemH * 0.72} Z" fill="#fff" stroke="#000" stroke-width="2.5"/>
    ${petalEls.join('')}
    <circle cx="0" cy="0" r="${r * 0.62}" fill="#fff" stroke="#000" stroke-width="2.8"/>
    <circle cx="0" cy="0" r="${r * 0.34}" fill="#fff" stroke="#000" stroke-width="1.8"/>
  </g>`;
}

function drawButterfly(cx: number, cy: number, s = 1, rot = 0): string {
  return `
  <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
    <path d="M -4 -4 C -40 -42 -58 -6 -24 6 Z" fill="#fff" stroke="#000" stroke-width="2.6"/>
    <path d="M 4 -4 C 40 -42 58 -6 24 6 Z" fill="#fff" stroke="#000" stroke-width="2.6"/>
    <path d="M -4 4 C -36 18 -30 48 -6 28 Z" fill="#fff" stroke="#000" stroke-width="2.6"/>
    <path d="M 4 4 C 36 18 30 48 6 28 Z" fill="#fff" stroke="#000" stroke-width="2.6"/>
    <circle cx="-24" cy="-8" r="7" fill="#fff" stroke="#000" stroke-width="1.8"/>
    <circle cx="24" cy="-8" r="7" fill="#fff" stroke="#000" stroke-width="1.8"/>
    <ellipse cx="0" cy="8" rx="6" ry="20" fill="#fff" stroke="#000" stroke-width="2.4"/>
    <path d="M -2 -10 Q -12 -24 -18 -20 M 2 -10 Q 12 -24 18 -20" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

function buildGarden(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      drawSun(690, 96, 42, 16),
      drawCloud(485, 110, 0.9),
      drawCloud(125, 640, 0.9),
      drawButterfly(580, 260, 1.15, -18),
      drawButterfly(695, 465, 0.92, 14),
      drawButterfly(245, 695, 1.1, 16),
      drawButterfly(515, 580, 0.85, -12),
      // Picket fence along ground
      `<rect x="0" y="965" width="800" height="16" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      `<rect x="0" y="1028" width="800" height="16" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      ...Array.from({ length: 12 }, (_, i) => {
        const px = 12 + i * 68;
        return `<polygon points="${px},1105 ${px},925 ${px + 21},895 ${px + 42},925 ${px + 42},1105" fill="#fff" stroke="#000" stroke-width="2.4"/>`;
      }),
      `<path d="M 0 1105 Q 200 1055 400 1090 Q 600 1050 800 1095 L 800 1120 L 0 1120 Z" fill="#fff" stroke="#000" stroke-width="2.6"/>`,
      drawFlower(120, 860, 48, 8, 225),
      drawFlower(285, 900, 40, 7, 195),
      drawFlower(440, 845, 54, 10, 240),
      drawFlower(605, 885, 46, 8, 210),
      drawFlower(720, 835, 38, 6, 245),
      drawFlower(575, 410, 42, 8, 120),
      drawFlower(475, 455, 34, 6, 95),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawSun(705, 70, 32, 12),
      drawCloud(130, 68, 0.9),
      drawButterfly(270, 118, 0.9, -15),
      drawButterfly(535, 105, 0.95, 14),
      `<rect x="0" y="370" width="800" height="14" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
      ...Array.from({ length: 12 }, (_, i) => {
        const px = 10 + i * 68;
        return `<polygon points="${px},480 ${px},328 ${px + 20},302 ${px + 40},328 ${px + 40},480" fill="#fff" stroke="#000" stroke-width="2.4"/>`;
      }),
      drawFlower(115, 255, 42, 8, 210),
      drawFlower(265, 290, 36, 7, 175),
      drawFlower(410, 235, 48, 10, 230),
      drawFlower(565, 275, 40, 8, 190),
      drawFlower(700, 250, 44, 8, 215),
    ].join('');
  }
  return [
    drawSun(325, 72, 32, 12),
    drawCloud(105, 86, 0.85),
    drawButterfly(205, 195, 1.05, -14),
    drawButterfly(315, 275, 0.72, 16),
    `<rect x="0" y="455" width="420" height="14" fill="#fff" stroke="#000" stroke-width="2.4"/>`,
    ...Array.from({ length: 6 }, (_, i) => {
      const px = 14 + i * 68;
      return `<polygon points="${px},570 ${px},415 ${px + 20},388 ${px + 40},415 ${px + 40},570" fill="#fff" stroke="#000" stroke-width="2.4"/>`;
    }),
    drawFlower(98, 345, 42, 8, 215),
    drawFlower(218, 305, 50, 10, 255),
    drawFlower(332, 365, 38, 7, 195),
  ].join('');
}

function drawLantern(cx: number, topY: number, chainH: number, s = 1): string {
  const y = topY + chainH;
  return `
  <g>
    <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${y}" stroke="#000" stroke-width="2.4"/>
    <g transform="translate(${cx} ${y}) scale(${s})">
      <path d="M -12 0 L 12 0 L 18 14 L -18 14 Z" fill="#fff" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -22 14 L 22 14 L 28 52 L 16 74 L -16 74 L -28 52 Z" fill="#fff" stroke="#000" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="0" y1="14" x2="0" y2="74" stroke="#000" stroke-width="2"/>
      <path d="M -10 14 Q -14 44 -8 74 M 10 14 Q 14 44 8 74" fill="none" stroke="#000" stroke-width="1.8"/>
      <polygon points="0,30 8,44 0,58 -8,44" fill="#fff" stroke="#000" stroke-width="2"/>
      <path d="M -10 74 L 10 74 L 6 88 L -6 88 Z" fill="#fff" stroke="#000" stroke-width="2.4"/>
    </g>
  </g>`;
}

function drawCrescent(cx: number, cy: number, r: number): string {
  return `
  <path d="M ${cx + r * 0.25} ${cy - r} A ${r} ${r} 0 1 0 ${cx + r * 0.85} ${cy + r * 0.55} A ${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.25} ${cy - r} Z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/>`;
}

function buildMasjid(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      drawCrescent(640, 125, 52),
      drawStar(500, 100, 22),
      drawStar(735, 195, 18),
      drawStar(560, 220, 14),
      drawStar(460, 280, 18),
      drawStar(650, 310, 20),
      drawStar(105, 625, 22),
      drawStar(280, 610, 18),
      drawStar(195, 700, 14),
      drawLantern(470, 0, 165, 1.05),
      drawLantern(725, 0, 120, 0.9),
      drawLantern(590, 0, 260, 0.95),
      drawLantern(355, 565, 70, 0.88),
      drawLantern(120, 565, 115, 0.82),
      drawCloud(480, 465, 0.85),
      drawCloud(700, 520, 0.75),
      drawSkyline(0, 800, 1106, 1.32),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawCrescent(660, 88, 36),
      drawStar(110, 75, 18),
      drawStar(260, 95, 14),
      drawStar(530, 68, 16),
      drawStar(735, 130, 14),
      drawLantern(190, 0, 75, 0.82),
      drawLantern(430, 0, 55, 0.9),
      drawLantern(590, 0, 88, 0.78),
      drawSkyline(0, 800, 470, 0.92),
    ].join('');
  }
  return [
    drawCrescent(290, 92, 38),
    drawStar(95, 86, 18),
    drawStar(195, 125, 14),
    drawStar(345, 165, 16),
    drawStar(75, 225, 14),
    drawLantern(115, 0, 110, 0.88),
    drawLantern(215, 0, 65, 0.82),
    drawSkyline(0, 420, 568, 1.15),
  ].join('');
}

function drawRocket(cx: number, cy: number, s = 1, rotDeg = -28): string {
  return `
  <g transform="translate(${cx} ${cy}) rotate(${rotDeg}) scale(${s})">
    <!-- Flames -->
    <path d="M -22 92 L -14 142 L 0 120 L 14 142 L 22 92 Z" fill="#fff" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M -10 92 L 0 124 L 10 92 Z" fill="#fff" stroke="#000" stroke-width="2"/>
    <!-- Fins -->
    <path d="M -38 24 L -78 88 L -34 78 Z" fill="#fff" stroke="#000" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M 38 24 L 78 88 L 34 78 Z" fill="#fff" stroke="#000" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- Body -->
    <path d="M 0 -122 C 36 -74 44 -14 38 80 L -38 80 C -44 -14 -36 -74 0 -122 Z" fill="#fff" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M -34 -56 Q 0 -46 34 -56" fill="none" stroke="#000" stroke-width="2.4"/>
    <rect x="-26" y="80" width="52" height="14" rx="3" fill="#fff" stroke="#000" stroke-width="2.6"/>
    <!-- Porthole -->
    <circle cx="0" cy="-6" r="22" fill="#fff" stroke="#000" stroke-width="2.8"/>
    <circle cx="0" cy="-6" r="14" fill="#fff" stroke="#000" stroke-width="2"/>
  </g>`;
}

function drawPlanet(cx: number, cy: number, r: number, rot = -18): string {
  return `
  <g transform="translate(${cx} ${cy}) rotate(${rot})">
    <ellipse cx="0" cy="0" rx="${r * 1.9}" ry="${r * 0.44}" fill="none" stroke="#000" stroke-width="3"/>
    <circle cx="0" cy="0" r="${r}" fill="#fff" stroke="#000" stroke-width="3"/>
    <path d="M ${-r * 0.85} ${-r * 0.28} Q 0 ${-r * 0.08} ${r * 0.85} ${-r * 0.28}" fill="none" stroke="#000" stroke-width="2"/>
    <path d="M ${-r * 0.92} ${r * 0.22} Q 0 ${r * 0.44} ${r * 0.92} ${r * 0.22}" fill="none" stroke="#000" stroke-width="2"/>
    <path d="M ${-r * 1.9} 0 A ${r * 1.9} ${r * 0.44} 0 0 0 ${r * 1.9} 0" fill="none" stroke="#000" stroke-width="3"/>
  </g>`;
}

function buildRocket(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      drawPlanet(660, 175, 48, -18),
      drawCrescent(485, 130, 36),
      drawStar(580, 90, 22),
      drawStar(730, 95, 16),
      drawStar(465, 290, 20),
      drawStar(710, 360, 24),
      drawStar(515, 515, 18),
      drawStar(115, 650, 24),
      drawStar(310, 625, 18),
      drawStar(730, 650, 20),
      drawStar(645, 960, 22),
      drawStar(145, 985, 18),
      drawPlanet(170, 825, 44, 16),
      drawRocket(575, 450, 1.15, 24),
      drawRocket(430, 845, 1.35, -34),
      drawCloud(255, 1020, 1.1),
      drawCloud(485, 1045, 0.95),
      drawCloud(700, 1025, 0.85),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawPlanet(655, 135, 38, -16),
      drawCrescent(125, 95, 30),
      drawStar(270, 85, 18),
      drawStar(510, 75, 20),
      drawStar(735, 260, 18),
      drawStar(145, 315, 16),
      drawStar(590, 325, 20),
      drawRocket(390, 225, 1.15, 45),
      drawCloud(190, 415, 0.95),
      drawCloud(470, 420, 1.0),
      drawCloud(670, 405, 0.85),
    ].join('');
  }
  return [
    drawPlanet(310, 118, 34, -18),
    drawCrescent(92, 92, 26),
    drawStar(195, 78, 18),
    drawStar(78, 265, 16),
    drawStar(345, 275, 18),
    drawStar(120, 410, 20),
    drawStar(320, 445, 16),
    drawRocket(205, 295, 1.12, -22),
    drawCloud(115, 520, 0.9),
    drawCloud(295, 530, 0.88),
  ].join('');
}

function drawMango(cx: number, cy: number, s = 1, rot = 0): string {
  return `
  <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
    <path d="M 0 -46 Q 42 -48 44 -4 C 46 38 14 58 -16 48 C -42 38 -42 -12 -18 -34 Q -8 -44 0 -46 Z" fill="#fff" stroke="#000" stroke-width="3"/>
    <path d="M 0 -46 Q 6 -66 2 -74" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
    <path d="M 4 -58 Q 34 -74 42 -46 Q 20 -38 4 -58 Z" fill="#fff" stroke="#000" stroke-width="2.5"/>
    <line x1="8" y1="-55" x2="34" y2="-48" stroke="#000" stroke-width="1.6"/>
  </g>`;
}

function drawFruitBasket(cx: number, cy: number, s = 1): string {
  return `
  <g transform="translate(${cx} ${cy}) scale(${s})">
    <!-- Fruits poking out of basket -->
    <circle cx="-55" cy="-36" r="38" fill="#fff" stroke="#000" stroke-width="3"/>
    <path d="M -55 -74 Q -52 -90 -42 -94" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="58" cy="-30" r="34" fill="#fff" stroke="#000" stroke-width="3"/>
    <path d="M 46 -62 Q 58 -76 70 -62" fill="none" stroke="#000" stroke-width="2"/>
    ${drawMango(0, -48, 0.96, 16)}
    <!-- Watermelon slice -->
    <g transform="translate(-88 -6) rotate(-18)">
      <path d="M -52 0 A 52 52 0 0 0 52 0 Z" fill="#fff" stroke="#000" stroke-width="3"/>
      <path d="M -40 0 A 40 40 0 0 0 40 0 Z" fill="#fff" stroke="#000" stroke-width="2.2"/>
      <circle cx="-18" cy="18" r="3" fill="#000"/>
      <circle cx="0" cy="24" r="3" fill="#000"/>
      <circle cx="18" cy="18" r="3" fill="#000"/>
    </g>
    <!-- Basket body -->
    <path d="M -126 0 L 126 0 L 96 98 L -96 98 Z" fill="#fff" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="-134" y="-12" width="268" height="18" rx="8" fill="#fff" stroke="#000" stroke-width="3"/>
    <!-- Weave lines -->
    <line x1="-114" y1="30" x2="114" y2="30" stroke="#000" stroke-width="2"/>
    <line x1="-104" y1="64" x2="104" y2="64" stroke="#000" stroke-width="2"/>
    ${[-80, -40, 0, 40, 80].map((x) => `<line x1="${x}" y1="6" x2="${x * 0.78}" y2="98" stroke="#000" stroke-width="2"/>`).join('')}
  </g>`;
}

function buildFruits(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      drawMango(525, 165, 1.35, -18),
      drawMango(685, 295, 1.2, 22),
      drawMango(525, 435, 1.05, 10),
      drawStar(695, 110, 20),
      drawStar(465, 310, 16),
      drawStar(115, 650, 20),
      drawStar(710, 560, 18),
      drawFlower(695, 765, 36, 7, 150),
      drawFlower(115, 815, 34, 6, 130),
      drawFruitBasket(405, 920, 1.48),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawMango(145, 220, 1.2, -16),
      drawMango(665, 225, 1.2, 18),
      drawStar(280, 100, 18),
      drawStar(520, 95, 18),
      drawFruitBasket(400, 285, 1.25),
    ].join('');
  }
  return [
    drawMango(135, 145, 1.05, -20),
    drawMango(295, 165, 0.95, 24),
    drawStar(210, 75, 18),
    drawFruitBasket(210, 415, 1.15),
  ].join('');
}

function drawMandala(cx: number, cy: number, r: number): string {
  const layers: string[] = [];
  const p1 = 12;
  for (let i = 0; i < p1; i++) {
    const a = (i * 360) / p1;
    layers.push(
      `<path d="M 0 ${-r * 0.35} Q ${r * 0.28} ${-r * 0.7} 0 ${-r} Q ${-r * 0.28} ${-r * 0.7} 0 ${-r * 0.35} Z" transform="rotate(${a})" fill="#fff" stroke="#000" stroke-width="2.6"/>`
    );
  }
  for (let i = 0; i < p1; i++) {
    const a = (i * 360) / p1 + 15;
    layers.push(
      `<ellipse cx="0" cy="${-r * 0.56}" rx="${r * 0.14}" ry="${r * 0.28}" transform="rotate(${a})" fill="#fff" stroke="#000" stroke-width="2.3"/>`
    );
  }
  layers.push(`<circle cx="0" cy="0" r="${r * 0.42}" fill="#fff" stroke="#000" stroke-width="2.8"/>`);
  for (let i = 0; i < 8; i++) {
    const a = (i * 360) / 8;
    layers.push(
      `<ellipse cx="0" cy="${-r * 0.22}" rx="${r * 0.1}" ry="${r * 0.18}" transform="rotate(${a})" fill="#fff" stroke="#000" stroke-width="2.2"/>`
    );
  }
  layers.push(`<circle cx="0" cy="0" r="${r * 0.14}" fill="#fff" stroke="#000" stroke-width="2.6"/>`);
  layers.push(`<circle cx="0" cy="0" r="${r * 0.06}" fill="#fff" stroke="#000" stroke-width="2"/>`);
  return `<g transform="translate(${cx} ${cy})">${layers.join('')}</g>`;
}

function buildMandala(shape: ColoringShape): string {
  if (shape === 'lshape') {
    return [
      drawMandala(600, 290, 175),
      drawMandala(405, 835, 225),
      drawMandala(135, 760, 96),
      drawMandala(680, 745, 92),
      drawStar(475, 540, 22),
      drawStar(720, 520, 20),
      drawStar(150, 990, 22),
      drawStar(665, 985, 22),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawMandala(400, 240, 195),
      drawMandala(135, 240, 102),
      drawMandala(665, 240, 102),
      drawStar(260, 78, 18),
      drawStar(540, 78, 18),
      drawStar(260, 405, 18),
      drawStar(540, 405, 18),
    ].join('');
  }
  return [
    drawMandala(210, 290, 178),
    drawStar(86, 86, 20),
    drawStar(334, 86, 20),
    drawStar(86, 494, 20),
    drawStar(334, 494, 20),
  ].join('');
}


/* ── Kid-friendly outline designs (big empty areas to colour) ── */

const K = 'fill="#fff" stroke="#000" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';

function drawCar(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M -150 30 L -142 -18 Q -140 -34 -118 -38 L -70 -42 L -38 -88 Q -30 -100 -12 -100 L 52 -100 Q 70 -100 82 -86 L 112 -44 L 140 -36 Q 154 -30 154 -12 L 154 30 Z" ${K}/>
    <path d="M -58 -46 L -32 -86 L 2 -86 L 2 -46 Z M 14 -46 L 14 -86 L 50 -86 L 78 -46 Z" ${K}/>
    <line x1="-150" y1="2" x2="154" y2="2" stroke="#000" stroke-width="2.6"/>
    <rect x="118" y="-24" width="30" height="18" rx="6" ${K}/>
    <rect x="-148" y="-24" width="24" height="18" rx="6" ${K}/>
    <rect x="8" y="-34" width="26" height="9" rx="4" ${K}/>
    <circle cx="-88" cy="34" r="34" ${K}/><circle cx="-88" cy="34" r="16" ${K}/>
    <circle cx="94" cy="34" r="34" ${K}/><circle cx="94" cy="34" r="16" ${K}/>
  </g>`;
}

function drawAirplane(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) rotate(-12) scale(${s})">
    <path d="M -160 10 Q -168 -22 -120 -30 L 60 -34 Q 150 -36 168 -8 Q 176 8 150 18 L -110 30 Q -152 30 -160 10 Z" ${K}/>
    <path d="M -150 -26 L -176 -86 L -138 -88 L -104 -32 Z" ${K}/>
    <path d="M -18 22 L -62 96 L -18 98 L 34 24 Z" ${K}/>
    <path d="M -6 -32 L -34 -88 L 2 -90 L 40 -34 Z" ${K}/>
    ${[-92, -52, -12, 28, 68].map((x) => `<circle cx="${x}" cy="-8" r="11" ${K}/>`).join('')}
    <path d="M 108 -30 Q 140 -28 152 -10 L 112 -8 Z" ${K}/>
  </g>`;
}

function drawFish(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M -150 0 Q -60 -92 60 -70 Q 140 -52 158 0 Q 140 52 60 70 Q -60 92 -150 0 Z" ${K}/>
    <path d="M -148 0 L -196 -62 Q -182 0 -196 62 Z" ${K}/>
    <path d="M -30 -78 Q 10 -118 58 -76 Q 16 -62 -30 -78 Z" ${K}/>
    <path d="M -6 30 Q 34 62 66 34 Q 30 12 -6 30 Z" ${K}/>
    <path d="M 88 -58 Q 62 0 88 58" fill="none" stroke="#000" stroke-width="3"/>
    <circle cx="116" cy="-16" r="10" ${K}/><circle cx="116" cy="-16" r="3.5" fill="#000"/>
    <path d="M 132 18 Q 146 26 156 16" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
    ${[-70, -30, 10].map((x) => `<path d="M ${x} -44 Q ${x + 22} 0 ${x} 44" fill="none" stroke="#000" stroke-width="2.4"/>`).join('')}
    <circle cx="-120" cy="-96" r="13" ${K}/><circle cx="-88" cy="-122" r="9" ${K}/><circle cx="150" cy="-96" r="11" ${K}/>
  </g>`;
}

function drawBigButterfly(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M -8 -30 C -70 -120 -168 -104 -160 -30 C -154 26 -70 30 -10 6 Z" ${K}/>
    <path d="M 8 -30 C 70 -120 168 -104 160 -30 C 154 26 70 30 10 6 Z" ${K}/>
    <path d="M -10 12 C -84 22 -120 96 -64 118 C -24 132 -6 76 -4 30 Z" ${K}/>
    <path d="M 10 12 C 84 22 120 96 64 118 C 24 132 6 76 4 30 Z" ${K}/>
    <circle cx="-88" cy="-42" r="26" ${K}/><circle cx="88" cy="-42" r="26" ${K}/>
    <circle cx="-62" cy="66" r="17" ${K}/><circle cx="62" cy="66" r="17" ${K}/>
    <ellipse cx="0" cy="22" rx="17" ry="72" ${K}/>
    <circle cx="0" cy="-58" r="24" ${K}/>
    <circle cx="-8" cy="-62" r="3.5" fill="#000"/><circle cx="8" cy="-62" r="3.5" fill="#000"/>
    <path d="M -8 -48 Q 0 -40 8 -48" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
    <path d="M -10 -78 Q -40 -116 -62 -112 M 10 -78 Q 40 -116 62 -112" fill="none" stroke="#000" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="-64" cy="-112" r="8" ${K}/><circle cx="64" cy="-112" r="8" ${K}/>
  </g>`;
}

function drawElephant(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <ellipse cx="-18" cy="-6" rx="118" ry="86" ${K}/>
    <circle cx="96" cy="-38" r="58" ${K}/>
    <path d="M 66 -84 Q 6 -96 2 -34 Q 0 30 58 34 Q 86 12 80 -40 Q 76 -72 66 -84 Z" ${K}/>
    <path d="M 146 -18 Q 178 26 158 84 Q 148 112 122 104 Q 108 98 118 78 Q 134 44 122 4 Z" ${K}/>
    <path d="M 118 30 Q 142 52 140 76 Q 122 62 110 44 Z" ${K}/>
    <circle cx="104" cy="-48" r="6" fill="#000"/>
    <rect x="-104" y="56" width="42" height="72" rx="12" ${K}/>
    <rect x="-34" y="62" width="42" height="66" rx="12" ${K}/>
    <rect x="38" y="56" width="42" height="72" rx="12" ${K}/>
    <path d="M -132 -40 Q -162 6 -146 58" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/>
    <path d="M -70 -88 Q -18 -112 34 -88 L 26 -52 Q -22 -70 -62 -52 Z" ${K}/>
  </g>`;
}

function drawLion(cx: number, cy: number, s = 1): string {
  const mane: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const x1 = Math.cos(a) * 94, y1 = Math.sin(a) * 94;
    const x2 = Math.cos(a + 0.2) * 152, y2 = Math.sin(a + 0.2) * 152;
    const x3 = Math.cos(a + 0.39) * 94, y3 = Math.sin(a + 0.39) * 94;
    mane.push(`<path d="M ${x1.toFixed(0)} ${y1.toFixed(0)} Q ${x2.toFixed(0)} ${y2.toFixed(0)} ${x3.toFixed(0)} ${y3.toFixed(0)}" fill="#fff" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>`);
  }
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    ${mane.join('')}
    <circle cx="0" cy="0" r="98" ${K}/>
    <circle cx="-72" cy="-70" r="24" ${K}/><circle cx="72" cy="-70" r="24" ${K}/>
    <circle cx="-34" cy="-18" r="7" fill="#000"/><circle cx="34" cy="-18" r="7" fill="#000"/>
    <ellipse cx="0" cy="34" rx="42" ry="32" ${K}/>
    <path d="M -16 16 L 16 16 L 0 34 Z" ${K}/>
    <path d="M 0 34 L 0 46 M 0 46 Q -16 60 -30 48 M 0 46 Q 16 60 30 48" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
    ${[-58, -50, 50, 58].map((x, i) => `<line x1="${x}" y1="${26 + (i % 2) * 14}" x2="${x + (x < 0 ? -34 : 34)}" y2="${20 + (i % 2) * 18}" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>`).join('')}
  </g>`;
}

function drawHouse(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <rect x="76" y="-128" width="34" height="66" ${K}/>
    <path d="M -168 -52 L 0 -156 L 168 -52 L 138 -52 L 138 118 L -138 118 L -138 -52 Z" ${K}/>
    <path d="M -138 -52 L 0 -132 L 138 -52" fill="none" stroke="#000" stroke-width="2.6"/>
    <path d="M -34 118 L -34 8 Q -34 -16 0 -16 Q 34 -16 34 8 L 34 118 Z" ${K}/>
    <circle cx="20" cy="56" r="6" ${K}/>
    <rect x="-112" y="-6" width="52" height="52" rx="6" ${K}/>
    <line x1="-86" y1="-6" x2="-86" y2="46" stroke="#000" stroke-width="2.6"/>
    <line x1="-112" y1="20" x2="-60" y2="20" stroke="#000" stroke-width="2.6"/>
    <rect x="60" y="-6" width="52" height="52" rx="6" ${K}/>
    <line x1="86" y1="-6" x2="86" y2="46" stroke="#000" stroke-width="2.6"/>
    <line x1="60" y1="20" x2="112" y2="20" stroke="#000" stroke-width="2.6"/>
    <circle cx="0" cy="-72" r="24" ${K}/>
    <path d="M -180 118 L 180 118" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>
    ${[-160, -128, 128, 160].map((x) => `<path d="M ${x} 118 Q ${x - 8} 92 ${x - 18} 88 M ${x} 118 Q ${x} 90 ${x + 4} 84 M ${x} 118 Q ${x + 10} 94 ${x + 20} 90" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>`).join('')}
  </g>`;
}

function drawTrain(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <rect x="-178" y="-58" width="150" height="92" rx="10" ${K}/>
    <path d="M -178 -58 L -128 -58 L -112 -104 L -36 -104 L -28 -58 Z" ${K}/>
    <rect x="-96" y="-94" width="40" height="34" rx="5" ${K}/>
    <rect x="-160" y="-104" width="26" height="48" ${K}/>
    <ellipse cx="-147" cy="-106" rx="22" ry="9" ${K}/>
    <circle cx="-178" cy="-128" r="17" ${K}/><circle cx="-140" cy="-152" r="22" ${K}/>
    <path d="M -28 -34 L 66 -34 L 92 34 L -28 34 Z" ${K}/>
    <rect x="92" y="-58" width="86" height="92" rx="10" ${K}/>
    <rect x="108" y="-42" width="54" height="44" rx="6" ${K}/>
    <line x1="-178" y1="34" x2="178" y2="34" stroke="#000" stroke-width="3.2"/>
    <circle cx="-122" cy="58" r="30" ${K}/><circle cx="-122" cy="58" r="13" ${K}/>
    <circle cx="-38" cy="58" r="30" ${K}/><circle cx="-38" cy="58" r="13" ${K}/>
    <circle cx="52" cy="66" r="22" ${K}/><circle cx="52" cy="66" r="9" ${K}/>
    <circle cx="136" cy="66" r="22" ${K}/><circle cx="136" cy="66" r="9" ${K}/>
    <line x1="-196" y1="92" x2="196" y2="92" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>
    ${[-170, -110, -50, 10, 70, 130, 180].map((x) => `<line x1="${x}" y1="92" x2="${x - 10}" y2="108" stroke="#000" stroke-width="3" stroke-linecap="round"/>`).join('')}
  </g>`;
}

function drawCat(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M 84 66 Q 168 60 164 -34 Q 162 -78 128 -88" fill="none" stroke="#000" stroke-width="17" stroke-linecap="round"/>
    <path d="M 84 66 Q 168 60 164 -34 Q 162 -78 128 -88" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="0" cy="52" rx="92" ry="78" ${K}/>
    <circle cx="0" cy="-52" r="74" ${K}/>
    <path d="M -62 -98 L -70 -152 L -18 -116 Z" ${K}/>
    <path d="M 62 -98 L 70 -152 L 18 -116 Z" ${K}/>
    <path d="M -56 -108 L -60 -134 L -34 -114 Z M 56 -108 L 60 -134 L 34 -114 Z" ${K}/>
    <circle cx="-28" cy="-58" r="7" fill="#000"/><circle cx="28" cy="-58" r="7" fill="#000"/>
    <path d="M -9 -34 L 9 -34 L 0 -22 Z" ${K}/>
    <path d="M 0 -22 Q -14 -8 -28 -16 M 0 -22 Q 14 -8 28 -16" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
    ${[-1, 1].map((d) => [0, 1, 2].map((i) => `<line x1="${d * 44}" y1="${-34 + i * 13}" x2="${d * 92}" y2="${-44 + i * 16}" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>`).join('')).join('')}
    <ellipse cx="-48" cy="122" rx="34" ry="17" ${K}/><ellipse cx="48" cy="122" rx="34" ry="17" ${K}/>
    <path d="M -30 6 Q 0 24 30 6 L 24 44 Q 0 56 -24 44 Z" ${K}/>
  </g>`;
}

function drawDog(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <ellipse cx="-6" cy="58" rx="104" ry="72" ${K}/>
    <circle cx="66" cy="-42" r="66" ${K}/>
    <path d="M 18 -92 Q -26 -70 -12 6 Q 2 44 34 22 Q 44 -40 18 -92 Z" ${K}/>
    <ellipse cx="104" cy="-14" rx="40" ry="30" ${K}/>
    <ellipse cx="132" cy="-26" rx="15" ry="11" ${K}/>
    <path d="M 96 10 Q 104 42 84 50 Q 66 38 76 12 Z" ${K}/>
    <circle cx="72" cy="-58" r="7" fill="#000"/>
    <circle cx="40" cy="-6" r="17" ${K}/>
    <rect x="-88" y="96" width="38" height="44" rx="12" ${K}/>
    <rect x="28" y="96" width="38" height="44" rx="12" ${K}/>
    <path d="M -104 22 Q -162 -8 -150 -66" fill="none" stroke="#000" stroke-width="16" stroke-linecap="round"/>
    <path d="M -104 22 Q -162 -8 -150 -66" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M 8 -2 Q 44 20 84 6 L 78 30 Q 40 42 12 22 Z" ${K}/>
  </g>`;
}

function drawDinosaur(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M -150 44 Q -196 20 -188 -34 Q -128 -6 -92 -22 Q -60 -96 34 -100 Q 96 -102 128 -58 L 168 -66 Q 190 -68 188 -44 Q 186 -22 158 -20 L 118 -16 Q 116 34 74 56 L 78 118 L 38 118 L 28 66 Q -30 78 -66 58 L -58 118 L -100 118 L -104 52 Q -128 54 -150 44 Z" ${K}/>
    ${[-70, -24, 22, 66].map((x, i) => `<path d="M ${x} ${-84 + Math.abs(i - 1.5) * 10} L ${x + 20} ${-122 + Math.abs(i - 1.5) * 8} L ${x + 42} ${-82 + Math.abs(i - 1.5) * 10} Z" ${K}/>`).join('')}
    <circle cx="140" cy="-48" r="7" fill="#000"/>
    <path d="M 150 -24 Q 168 -16 184 -26" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
    ${[150, 164].map((x) => `<path d="M ${x} -22 L ${x + 6} -8 L ${x + 12} -22 Z" ${K}/>`).join('')}
    <ellipse cx="-16" cy="6" rx="62" ry="42" ${K}/>
    <circle cx="-52" cy="-52" r="15" ${K}/><circle cx="6" cy="-62" r="12" ${K}/><circle cx="-84" cy="-16" r="11" ${K}/>
    <path d="M 66 8 Q 96 22 92 48" fill="none" stroke="#000" stroke-width="9" stroke-linecap="round"/>
  </g>`;
}

function drawBoat(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <line x1="0" y1="-158" x2="0" y2="42" stroke="#000" stroke-width="5" stroke-linecap="round"/>
    <path d="M 8 -150 L 8 -6 L 118 -6 Q 66 -84 8 -150 Z" ${K}/>
    <path d="M -10 -132 L -10 -6 L -96 -6 Q -58 -74 -10 -132 Z" ${K}/>
    <path d="M 0 -158 L 52 -144 L 0 -128 Z" ${K}/>
    <path d="M -168 42 L 168 42 L 122 122 L -116 122 Z" ${K}/>
    <line x1="-150" y1="76" x2="148" y2="76" stroke="#000" stroke-width="2.8"/>
    ${[-84, -28, 28, 84].map((x) => `<circle cx="${x}" cy="98" r="13" ${K}/>`).join('')}
    ${[-150, -50, 50, 150].map((x) => `<path d="M ${x - 42} 148 Q ${x - 21} 130 ${x} 148 Q ${x + 21} 166 ${x + 42} 148" fill="none" stroke="#000" stroke-width="3.2" stroke-linecap="round"/>`).join('')}
  </g>`;
}

function drawTreeSun(cx: number, cy: number, s = 1): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    ${drawSun(118, -104, 40, 12)}
    <path d="M -58 132 L -40 10 L -118 -44 M -34 132 L -24 -6 L 42 -58 M -46 60 L -104 22 M -30 44 L 34 6" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round"/>
    <path d="M -58 132 L -40 10 L -118 -44 M -34 132 L -24 -6 L 42 -58 M -46 60 L -104 22 M -30 44 L 34 6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-46" cy="-78" r="76" ${K}/>
    <circle cx="-118" cy="-34" r="50" ${K}/>
    <circle cx="30" cy="-40" r="54" ${K}/>
    ${[[-78, -96], [-24, -122], [22, -66], [-112, -22], [-44, -44], [44, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" ${K}/>`).join('')}
    <path d="M -180 132 L 180 132" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>
    ${drawFlower(-132, 84, 22, 6, 48)}
    ${drawFlower(96, 92, 20, 6, 40)}
    ${drawFlower(152, 78, 17, 5, 54)}
  </g>`;
}

const KID_DRAWERS: Partial<Record<ColoringThemeId, (cx: number, cy: number, s: number) => string>> = {
  car: drawCar,
  airplane: drawAirplane,
  fish: drawFish,
  butterfly: drawBigButterfly,
  elephant: drawElephant,
  lion: drawLion,
  house: drawHouse,
  train: drawTrain,
  cat: drawCat,
  dog: drawDog,
  dinosaur: drawDinosaur,
  boat: drawBoat,
  'mango-single': (cx, cy, s) => drawMango(cx, cy, s * 2.6, -8),
  'tree-sun': drawTreeSun,
};

function buildKidDesign(theme: ColoringThemeId, shape: ColoringShape): string {
  const draw = KID_DRAWERS[theme];
  if (!draw) return '';
  if (shape === 'lshape') {
    return [
      drawSun(700, 96, 40, 14),
      drawCloud(480, 110, 0.9),
      drawStar(520, 250, 20),
      drawStar(720, 430, 22),
      drawStar(120, 650, 22),
      drawBird(300, 625, 1.0),
      draw(600, 330, 0.92),
      draw(400, 880, 1.55),
    ].join('');
  }
  if (shape === 'half') {
    return [
      drawSun(712, 72, 32, 12),
      drawCloud(118, 74, 0.9),
      drawStar(268, 78, 17),
      drawStar(540, 70, 19),
      drawBird(660, 150, 0.9),
      draw(400, 268, 1.42),
    ].join('');
  }
  return [
    ...(theme === 'tree-sun' ? [] : [drawSun(330, 74, 32, 12)]),
    drawCloud(102, 88, 0.85),
    drawStar(212, 70, 17),
    drawBird(92, 185, 0.85),
    drawStar(338, 205, 16),
    draw(210, 345, 1.02),
  ].join('');
}

/* ── Thank-you note cards (print-friendly, black & white) ── */

function thanksCard(kind: 'daraz' | 'store', cx: number, cy: number, w: number, h: number): string {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const u = w / 380; // design unit, card designed at 380 wide
  const lines =
    kind === 'daraz'
      ? [
          { t: 'Agar product pasand aaya to', size: 21, dy: 0 },
          { t: 'Daraz par 5-star review', size: 23, dy: 34, bold: true },
          { t: 'zaroor dein.', size: 21, dy: 34 },
          { t: 'Aap ka review hamare liye', size: 20, dy: 52 },
          { t: 'bohat qeemti hai.', size: 20, dy: 30 },
        ]
      : [
          { t: 'Aap ke bharosay ka shukriya.', size: 21, dy: 0 },
          { t: 'Umeed hai product aap ko', size: 20, dy: 52 },
          { t: 'pasand aayega.', size: 20, dy: 30 },
          { t: 'talhabilalstore.com', size: 23, dy: 58, bold: true },
          { t: 'WhatsApp: 0336 0014919', size: 21, dy: 36, bold: true },
        ];
  let ly = cy - 34 * u;
  const textEls = lines
    .map((l) => {
      ly += l.dy * u;
      return `<text x="${cx}" y="${ly}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${l.size * u}" ${l.bold ? 'font-weight="bold"' : ''} fill="#000">${l.t}</text>`;
    })
    .join('');
  const stars = [-2, -1, 0, 1, 2]
    .map((i) => drawStar(cx + i * 44 * u, cy - 78 * u, 16 * u))
    .join('');
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${26 * u}" fill="#fff" stroke="#000" stroke-width="${3.4 * u}"/>
    <rect x="${x + 14 * u}" y="${y + 14 * u}" width="${w - 28 * u}" height="${h - 28 * u}" rx="${18 * u}" fill="none" stroke="#000" stroke-width="${1.8 * u}" stroke-dasharray="${7 * u} ${6 * u}"/>
    <text x="${cx}" y="${cy - 162 * u}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${31 * u}" font-weight="bold" fill="#000">Thank you</text>
    <text x="${cx}" y="${cy - 124 * u}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${31 * u}" font-weight="bold" fill="#000">for your order!</text>
    ${stars}
    ${textEls}
    <line x1="${cx - 90 * u}" y1="${cy + h / 2 - 78 * u}" x2="${cx + 90 * u}" y2="${cy + h / 2 - 78 * u}" stroke="#000" stroke-width="${2 * u}"/>
    <text x="${cx}" y="${cy + h / 2 - 42 * u}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${24 * u}" font-weight="bold" fill="#000">Talha Bilal Store</text>
  </g>`;
}

function buildThanks(kind: 'daraz' | 'store', shape: ColoringShape): string {
  if (shape === 'lshape') {
    // Card in the bottom area (below the top-left label) + small card top-right
    return [
      drawStar(505, 90, 20),
      drawStar(720, 130, 17),
      thanksCard(kind, 602, 300, 330, 452),
      thanksCard(kind, 205, 845, 380, 520),
      thanksCard(kind, 595, 845, 380, 520),
    ].join('');
  }
  if (shape === 'half') {
    return [thanksCard(kind, 205, 240, 340, 465), thanksCard(kind, 595, 240, 340, 465)].join('');
  }
  return thanksCard(kind, 210, 290, 380, 520);
}

/* ── User-uploaded painting/image ── */

function buildCustomUpload(shape: ColoringShape, dataUrl: string): string {
  const { width, height } = getShapeViewBox(shape);
  if (shape === 'lshape') {
    // Clip to the L area so the top-left shipping label stays uncovered
    return `<defs><clipPath id="custom-lclip"><path d="M 400 0 L 800 0 L 800 1120 L 0 1120 L 0 560 L 400 560 Z"/></clipPath></defs>
      <image href="${dataUrl}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#custom-lclip)"/>`;
  }
  return `<image href="${dataUrl}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet"/>`;
}


export function getColoringSvgString(
  theme: ColoringThemeId,
  shape: ColoringShape,
  customArtDataUrl?: string | null
): string {
  if (theme === 'none') return '';
  const { width, height } = getShapeViewBox(shape);

  let content = '';
  switch (theme) {
    case 'basant':
      content = buildBasant(shape);
      break;
    case 'truck':
      content = buildTruck(shape);
      break;
    case 'garden':
      content = buildGarden(shape);
      break;
    case 'masjid':
      content = buildMasjid(shape);
      break;
    case 'rocket':
      content = buildRocket(shape);
      break;
    case 'fruits':
      content = buildFruits(shape);
      break;
    case 'mandala':
      content = buildMandala(shape);
      break;
    case 'thanks-daraz':
      content = buildThanks('daraz', shape);
      break;
    case 'thanks-store':
      content = buildThanks('store', shape);
      break;
    case 'custom-upload':
      content = customArtDataUrl ? buildCustomUpload(shape, customArtDataUrl) : '';
      break;
    default:
      content = buildKidDesign(theme, shape);
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet">${content}</svg>`;
}

/**
 * Rasterize SVG line art onto a crisp high-resolution white canvas and return PNG bytes
 * for razor-sharp PDF embedding across all printers.
 */
export async function renderColoringSvgToPngBytes(
  theme: ColoringThemeId,
  shape: ColoringShape,
  pixelWidth: number,
  pixelHeight: number,
  customArtDataUrl?: string | null
): Promise<Uint8Array> {
  const svgStr = getColoringSvgString(theme, shape, customArtDataUrl);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to render coloring theme: ${theme}`));
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pixelWidth);
    canvas.height = Math.round(pixelHeight);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Keep transparent for lshape so the top-left label underneath is never covered
      if (shape !== 'lshape') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
    });
    const arr = await pngBlob.arrayBuffer();
    return new Uint8Array(arr);
  } finally {
    URL.revokeObjectURL(url);
  }
}
