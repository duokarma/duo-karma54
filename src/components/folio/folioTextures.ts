import * as THREE from 'three';
import type { FolioProject } from './folioData';

export const PW = 920;
export const PH = 1240;
export const CW = 1080;
export const CH = 1464;

export const fonts = {
  serif: '"Cormorant Garamond", "Fraunces", Georgia, serif',
  sans: 'Inter, system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
};

export type LeatherVariant = 'black' | 'burgundy' | 'forest';

export const LEATHER: Record<
  LeatherVariant,
  { base: string; edge: string; glow: string; stitch: string }
> = {
  black: {
    base: '#1B1612',
    edge: '#0B0907',
    glow: 'rgba(232,190,118,.11)',
    stitch: 'rgba(212,174,102,.52)',
  },
  burgundy: {
    base: '#401219',
    edge: '#1B0609',
    glow: 'rgba(240,180,132,.12)',
    stitch: 'rgba(228,190,122,.54)',
  },
  forest: {
    base: '#122C20',
    edge: '#07130D',
    glow: 'rgba(186,216,170,.10)',
    stitch: 'rgba(214,182,116,.52)',
  },
};

export const epi = { ruleY: 668, ruleW: 320, centerX: PW / 2 + 12 };

type C = CanvasRenderingContext2D;

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, '0');
const ls = (c: C, v: string) => {
  (c as C & { letterSpacing?: string }).letterSpacing = v;
};

export const makeCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

export async function loadFonts() {
  try {
    await Promise.all(
      [
        `600 24px ${fonts.serif}`,
        `500 24px ${fonts.serif}`,
        `italic 500 24px ${fonts.serif}`,
        `400 20px ${fonts.sans}`,
        `500 20px ${fonts.sans}`,
        `600 20px ${fonts.sans}`,
        `500 14px ${fonts.mono}`,
      ].map((f) => document.fonts.load(f))
    );
  } catch {
    /* fallback to system fonts */
  }
}

/* ---------- image caches ---------- */
export const shotCache: Record<string, HTMLImageElement> = {};
let crestImg: HTMLImageElement | null = null;

export function loadShots(projects: FolioProject[], onLoad: () => void) {
  const loadedCrest = new Image();
  loadedCrest.onload = () => {
    crestImg = loadedCrest;
    onLoad();
  };
  loadedCrest.onerror = () => {
    crestImg = null;
  };
  loadedCrest.src = '/icon-512.png';

  projects.forEach((p) =>
    p.screenshots.forEach((src) => {
      if (shotCache[src]) return;
      const img = new Image();
      img.onload = () => {
        shotCache[src] = img;
        onLoad();
      };
      img.onerror = () => {
        /* fallback cleanly to procedural preview */
      };
      img.src = src;
    })
  );
}

/* ---------- drawing & text measurement helpers ---------- */
function rr(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  if (typeof c.roundRect === 'function') {
    c.roundRect(x, y, w, h, r);
  } else {
    c.rect(x, y, w, h);
  }
}

/** Measures wrapped lines strictly inside maxWidth without drawing */
function getWrappedLines(c: C, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (c.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Draws wrapped text strictly within maxWidth, returning bottom baseline Y */
function drawWrapped(
  c: C,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 8
): { endY: number; lineCount: number } {
  const all = getWrappedLines(c, text, maxWidth);
  const lines = all.slice(0, maxLines);
  if (all.length > maxLines && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (last.length > 4 && c.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    lines[lines.length - 1] = `${last}…`;
  }
  let y = startY;
  for (let i = 0; i < lines.length; i++) {
    c.fillText(lines[i], x, y, maxWidth);
    if (i < lines.length - 1) y += lineHeight;
  }
  return { endY: y, lineCount: lines.length };
}

/** Shrinks font size cleanly until text fits maxWidth (or clamps with maxWidth) */
function drawFittedSingleLine(
  c: C,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  weight: string,
  startSize: number,
  minSize: number,
  family: string,
  color: string,
  align: CanvasTextAlign = 'left',
  tracking = '0px'
) {
  c.save();
  c.textAlign = align;
  c.fillStyle = color;
  ls(c, tracking);
  let size = startSize;
  while (size > minSize) {
    c.font = `${weight} ${size}px ${family}`;
    if (c.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  c.font = `${weight} ${size}px ${family}`;
  c.fillText(text, x, y, maxWidth);
  ls(c, '0px');
  c.restore();
}

function label(
  c: C,
  text: string,
  x: number,
  y: number,
  al: CanvasTextAlign = 'left',
  color = '#87724B',
  size = 11.5,
  maxWidth?: number
) {
  c.save();
  c.textAlign = al;
  c.font = `500 ${size}px ${fonts.mono}`;
  ls(c, '2px');
  c.fillStyle = color;
  if (maxWidth !== undefined) {
    c.fillText(text, x, y, maxWidth);
  } else {
    c.fillText(text, x, y);
  }
  ls(c, '0px');
  c.restore();
}

function drawCrestOrMonogram(
  c: C,
  cx: number,
  cy: number,
  radius: number,
  color: string | CanvasGradient,
  includeBorder = true
) {
  if (crestImg) {
    c.save();
    c.beginPath();
    c.arc(cx, cy, radius, 0, Math.PI * 2);
    c.clip();
    c.drawImage(crestImg, cx - radius, cy - radius, radius * 2, radius * 2);
    c.restore();
    if (includeBorder) {
      c.save();
      c.strokeStyle = color;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(cx, cy, radius + 3, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
    return;
  }

  c.save();
  c.translate(cx, cy);
  c.rotate(Math.PI / 4);
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.strokeRect(-radius * 0.7, -radius * 0.7, radius * 1.4, radius * 1.4);
  c.lineWidth = 1.4;
  c.strokeRect(-radius * 0.58, -radius * 0.58, radius * 1.16, radius * 1.16);
  c.restore();

  c.save();
  c.textAlign = 'center';
  c.fillStyle = color;
  c.font = `600 ${Math.round(radius * 0.78)}px ${fonts.serif}`;
  c.fillText('DK', cx, cy + radius * 0.27);
  c.restore();
}

/* ---------- warm woven cotton archival paper ---------- */
function paper(c: C, side: 'L' | 'R', seed: number) {
  const rng = createRng(seed);
  const baseGrad = c.createLinearGradient(0, 0, PW, PH);
  baseGrad.addColorStop(0, '#F7F0E0');
  baseGrad.addColorStop(0.5, '#F0E6CF');
  baseGrad.addColorStop(1, '#E6D9BC');
  c.fillStyle = baseGrad;
  c.fillRect(0, 0, PW, PH);

  // Subtle horizontal laid-paper watermark lines
  c.fillStyle = 'rgba(120,96,56,0.022)';
  for (let y = 0; y < PH; y += 6) {
    c.fillRect(0, y, PW, 1);
  }
  c.fillStyle = 'rgba(120,96,56,0.015)';
  for (let x = 0; x < PW; x += 64) {
    c.fillRect(x, 0, 1, PH);
  }

  // Organic cotton rag fibers & subtle warm flecks
  for (let i = 0; i < 8200; i++) {
    const isLight = rng() > 0.5;
    c.fillStyle = `rgba(${isLight ? '255,253,246' : '98,72,34'},${0.016 + rng() * 0.042})`;
    c.fillRect(rng() * PW, rng() * PH, 1 + rng() * 2.2, 1 + rng() * 2);
  }
  c.strokeStyle = 'rgba(104,78,42,0.032)';
  c.lineWidth = 0.8;
  for (let i = 0; i < 120; i++) {
    const x = rng() * PW;
    const y = rng() * PH;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (rng() - 0.5) * 28, y + (rng() - 0.5) * 14);
    c.stroke();
  }

  // Soft curved spine gutter ambient occlusion
  const isLeft = side === 'L';
  const g = c.createLinearGradient(isLeft ? PW : 0, 0, isLeft ? PW * 0.8 : PW * 0.2, 0);
  g.addColorStop(0, 'rgba(38,24,8,.50)');
  g.addColorStop(0.26, 'rgba(58,40,16,.22)');
  g.addColorStop(0.65, 'rgba(72,50,20,.05)');
  g.addColorStop(1, 'rgba(60,40,10,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);

  // Soft deckle perimeter vignette
  const v = c.createRadialGradient(PW / 2, PH / 2, PH * 0.34, PW / 2, PH / 2, PH * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(84,56,16,.23)');
  c.fillStyle = v;
  c.fillRect(0, 0, PW, PH);

  // Double hairline archival border strictly enclosing page content
  const fx = isLeft ? 48 : 74;
  const fw = PW - 122;
  const fy = 40;
  const fh = PH - 80;
  c.strokeStyle = 'rgba(136,112,68,.26)';
  c.lineWidth = 1.2;
  c.strokeRect(fx, fy, fw, fh);

  // Delicate brass corner bracket accents
  const bl = 14;
  c.strokeStyle = 'rgba(176,138,62,.52)';
  c.lineWidth = 1.8;
  const pts: [number, number, number, number][] = [
    [fx, fy, 1, 1],
    [fx + fw, fy, -1, 1],
    [fx, fy + fh, 1, -1],
    [fx + fw, fy + fh, -1, -1],
  ];
  pts.forEach(([x, y, dx, dy]) => {
    c.beginPath();
    c.moveTo(x + dx * bl, y);
    c.lineTo(x, y);
    c.lineTo(x, y + dy * bl);
    c.stroke();
  });
}

function foot(c: C, leftText: string, rightText: string, ml: number, mr: number) {
  const ruleY = 1142;
  c.strokeStyle = 'rgba(128,104,64,.38)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(ml, ruleY);
  c.lineTo(PW - mr, ruleY);
  c.stroke();
  label(c, leftText, ml, 1172, 'left', '#725D3A', 11, 380);
  label(c, rightText, PW - mr, 1172, 'right', '#725D3A', 11, 220);
}

/* ---------- left monograph page (guaranteed zero overflow!) ---------- */
export function drawLeftPage(c: C, p: FolioProject, i: number, total: number) {
  paper(c, 'L', 1000 + i * 37);
  const ml = 72;
  const mr = 98;
  const tw = PW - ml - mr; // 750 px usable inside frame (48..846)
  const CONTENT_BOTTOM_LIMIT = 1112; // strictly above footer rule at y=1142

  // 1. Top eyebrow row
  label(c, `PROJECT ${pad(i + 1)} / ${pad(total)}`, ml, 82, 'left', '#8C6B32', 11.5, 260);
  label(c, p.status.toUpperCase(), PW - mr, 82, 'right', '#5F5138', 10.5, 280);

  c.strokeStyle = 'rgba(128,104,64,.30)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(ml, 98);
  c.lineTo(PW - mr, 98);
  c.stroke();
  c.fillStyle = '#B08A3E';
  c.fillRect(ml, 96.5, 64, 3);

  // 2. Category eyebrow (strictly clamped to tw)
  label(c, p.category.toUpperCase(), ml, 128, 'left', '#5D4E35', 11, tw);

  // 3. Project Title — auto-sized cleanly (max 1 line for neat vertical balance!)
  let titleSize = 86;
  c.textAlign = 'left';
  while (titleSize > 46) {
    c.font = `600 ${titleSize}px ${fonts.serif}`;
    if (c.measureText(p.name).width <= tw) break;
    titleSize -= 2;
  }
  const titleY = 208;
  c.fillStyle = '#18130C';
  c.font = `600 ${titleSize}px ${fonts.serif}`;
  c.fillText(p.name, ml, titleY, tw);

  // Brushed gold accent bar
  const barGrad = c.createLinearGradient(ml, 0, ml + 140, 0);
  barGrad.addColorStop(0, '#B08A3E');
  barGrad.addColorStop(1, 'rgba(176,138,62,0)');
  c.fillStyle = barGrad;
  c.fillRect(ml, titleY + 20, 140, 3);

  // 4. Sector / Platform Metadata Card (clipped + auto-fitted text!)
  const metaY = titleY + 46;
  const metaH = 66;
  const colW = tw / 2;

  c.save();
  rr(c, ml, metaY, tw, metaH, 9);
  c.fillStyle = 'rgba(138,116,74,.085)';
  c.fill();
  c.strokeStyle = 'rgba(138,116,74,.32)';
  c.lineWidth = 1.2;
  c.stroke();
  c.clip();

  c.beginPath();
  c.moveTo(ml + colW, metaY + 12);
  c.lineTo(ml + colW, metaY + metaH - 12);
  c.strokeStyle = 'rgba(138,116,74,.32)';
  c.stroke();

  label(c, 'SECTOR', ml + 16, metaY + 23, 'left', '#8A7348', 9.5);
  drawFittedSingleLine(
    c,
    p.sector,
    ml + 16,
    metaY + 48,
    colW - 30,
    '600',
    15.5,
    12,
    fonts.sans,
    '#241E14'
  );

  label(c, 'PLATFORM', ml + colW + 16, metaY + 23, 'left', '#8A7348', 9.5);
  drawFittedSingleLine(
    c,
    p.platform,
    ml + colW + 16,
    metaY + 48,
    colW - 30,
    '600',
    15.5,
    12,
    fonts.sans,
    '#241E14'
  );
  c.restore();

  // 5. Overview section (measured dynamically!)
  let curY = metaY + metaH + 40;
  label(c, 'OVERVIEW', ml, curY, 'left', '#8C6B32', 11.5);
  curY += 32;
  c.fillStyle = '#382F22';
  c.font = `400 19.5px ${fonts.sans}`;
  const ov = drawWrapped(c, p.overview, ml, curY, tw, 30, 5);
  curY = ov.endY + 46;

  // 6. Measure bottom tech pills height so capabilities ALWAYS stay strictly above pills!
  c.font = `500 13px ${fonts.mono}`;
  let pillRows = 1;
  let simX = 0;
  p.stack.forEach((t) => {
    const w = c.measureText(t).width + 30;
    if (simX > 0 && simX + w > tw) {
      pillRows += 1;
      simX = w + 10;
    } else {
      simX += w + 10;
    }
  });
  const techBlockH = 26 + pillRows * 34 + (pillRows - 1) * 10;
  const techTopY = CONTENT_BOTTOM_LIMIT - techBlockH;

  // 7. Delivered Capabilities — dynamically sized to fit perfectly between curY and techTopY - 28!
  label(c, 'DELIVERED CAPABILITIES', ml, curY, 'left', '#8C6B32', 11.5);
  curY += 24;

  const caps = p.features.slice(0, 4);
  const availCapH = Math.max(160, techTopY - 28 - curY);
  const romans = ['i', 'ii', 'iii', 'iv'];

  // Pick crisp font size that comfortably fits all capabilities without collision
  let capFont = 17.5;
  let capLH = 24;
  let totalMeasured = 0;
  while (capFont >= 14.5) {
    c.font = `400 ${capFont}px ${fonts.sans}`;
    totalMeasured = 0;
    caps.forEach((feat) => {
      const lines = getWrappedLines(c, feat, tw - 54).length;
      const clampedLines = Math.min(lines, 2);
      totalMeasured += Math.max(54, clampedLines * capLH + 26);
    });
    if (totalMeasured <= availCapH) break;
    capFont -= 0.5;
    capLH -= 0.5;
  }

  c.font = `400 ${capFont}px ${fonts.sans}`;
  const extraSpace = Math.max(0, (availCapH - totalMeasured) / Math.max(1, caps.length));

  caps.forEach((feat, k) => {
    const lines = Math.min(getWrappedLines(c, feat, tw - 54).length, 2);
    const blockH = Math.max(54, lines * capLH + 24) + Math.min(extraSpace, 18);

    c.fillStyle = '#B08A3E';
    c.font = `italic 500 30px ${fonts.serif}`;
    c.fillText(romans[k], ml, curY + 28);

    c.fillStyle = '#2A2217';
    c.font = `400 ${capFont}px ${fonts.sans}`;
    drawWrapped(c, feat, ml + 52, curY + 24, tw - 52, capLH, 2);

    if (k < caps.length - 1 || curY + blockH < techTopY - 12) {
      c.fillStyle = 'rgba(138,116,74,.22)';
      c.fillRect(ml, curY + blockH - 8, tw, 1);
    }
    curY += blockH;
  });

  // 8. Key Technologies pills (anchored cleanly above footer!)
  label(c, 'KEY TECHNOLOGIES', ml, techTopY, 'left', '#8C6B32', 11.5);
  let px = ml;
  let py = techTopY + 18;
  c.font = `500 13px ${fonts.mono}`;
  p.stack.forEach((t) => {
    const w = c.measureText(t).width + 30;
    if (px > ml && px + w > ml + tw) {
      px = ml;
      py += 44;
    }
    c.fillStyle = 'rgba(255,250,240,.65)';
    c.strokeStyle = 'rgba(138,116,74,.58)';
    c.lineWidth = 1.2;
    rr(c, px, py, w, 34, 17);
    c.fill();
    c.stroke();
    c.fillStyle = '#362D1D';
    c.fillText(t, px + 15, py + 22);
    px += w + 10;
  });

  foot(
    c,
    p.demoUrl ? 'INTERACTIVE DEMO LIVE' : 'DUOKARMA ARCHIVE',
    `PAGE ${pad(2 * i + 1)} / ${pad(total * 2)}`,
    ml,
    mr
  );
}

/* ---------- bespoke UI mockups (100% clipped, zero overflow!) ---------- */
function drawBespokeMockup(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  p: FolioProject
) {
  c.save();
  rr(c, x, y, w, h, 10);
  c.clip();

  c.fillStyle = p.bg;
  c.fillRect(x, y, w, h);

  // App Chrome Bar
  c.fillStyle = 'rgba(0,0,0,.48)';
  c.fillRect(x, y, w, 38);
  ['#FF6B5F', '#FFC23D', '#3ECF5B'].forEach((col, j) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x + 22 + j * 18, y + 19, 5, 0, Math.PI * 2);
    c.fill();
  });
  drawFittedSingleLine(
    c,
    `${p.name} — ${p.platform.toUpperCase()}`,
    x + 86,
    y + 23,
    w - 104,
    '500',
    10.5,
    8.5,
    fonts.mono,
    'rgba(255,255,255,.58)',
    'left',
    '1.4px'
  );

  const sx = x + 16;
  const sy = y + 54;
  const sw = w - 32;
  const sh = h - 70;

  // Sidebar
  const navW = Math.round(sw * 0.25);
  c.save();
  rr(c, sx, sy, navW, sh, 10);
  c.fillStyle = 'rgba(255,255,255,.04)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.09)';
  c.lineWidth = 1;
  c.stroke();
  c.clip();

  drawFittedSingleLine(
    c,
    p.name.split(' ')[0],
    sx + 14,
    sy + 34,
    navW - 24,
    '600',
    19,
    13,
    fonts.serif,
    p.accentColor
  );

  const navItems =
    p.mockupKind === 'pos-barcode'
      ? ['POS Billing', 'Barcode Lab', 'Inventory', 'Thermal Print', 'Daily Ledger', 'GST Reports']
      : p.mockupKind === 'gymos'
        ? ['Overview', 'Members', 'QR Check-In', 'Plans', 'Billing / GST', 'Backups']
        : ['Dashboard', 'Calendar', 'Appointments', 'Packages', 'Inventory', 'Accounts'];

  navItems.forEach((item, idx) => {
    const ny = sy + 70 + idx * 42;
    if (idx === 0) {
      c.fillStyle = p.accentColor;
      c.globalAlpha = 0.2;
      rr(c, sx + 10, ny - 20, navW - 20, 32, 7);
      c.fill();
      c.globalAlpha = 1;
    }
    drawFittedSingleLine(
      c,
      item,
      sx + 18,
      ny,
      navW - 32,
      '500',
      12.5,
      10,
      fonts.sans,
      idx === 0 ? p.accentColor : 'rgba(255,255,255,.62)'
    );
  });
  c.restore();

  // Main workspace area
  const mx = sx + navW + 18;
  const mw = sw - navW - 18;

  const headline =
    p.mockupKind === 'pos-barcode'
      ? 'Quick POS & Barcode Terminal'
      : p.mockupKind === 'gymos'
        ? 'Offline SQLite Command Center'
        : 'Executive Salon Console';
  drawFittedSingleLine(c, headline, mx, sy + 28, mw, '600', 23, 16, fonts.serif, '#F6F1E6');

  const subline =
    p.mockupKind === 'pos-barcode'
      ? 'USB & WEBCAM SCANNER  •  5% GST READY'
      : p.mockupKind === 'gymos'
        ? 'WINDOWS DESKTOP  •  AES-256 ENCRYPTED'
        : 'APPOINTMENTS  •  STAFF  •  INVOICING';
  drawFittedSingleLine(
    c,
    subline,
    mx,
    sy + 48,
    mw,
    '400',
    10.5,
    8.5,
    fonts.mono,
    'rgba(255,255,255,.52)'
  );

  // KPI cards row (strictly clipped & auto-fitted inside each box!)
  const kpiY = sy + 68;
  const kpiGap = 10;
  const kpiW = (mw - kpiGap * 2) / 3;
  const kpiH = 82;
  const kpis =
    p.mockupKind === 'pos-barcode'
      ? [
          { lbl: 'SCAN SPEED', val: '18 ms' },
          { lbl: 'LABEL SIZE', val: '50×35mm' },
          { lbl: 'RECEIPT', val: '80mm GST' },
        ]
      : p.mockupKind === 'gymos'
        ? [
            { lbl: 'STORAGE', val: 'SQLite WAL' },
            { lbl: 'CHECK-IN', val: 'QR / RFID' },
            { lbl: 'MODE', val: 'Offline-First' },
          ]
        : [
            { lbl: 'BOOKINGS', val: 'Live Slots' },
            { lbl: 'BILLING', val: 'PDF GST' },
            { lbl: 'CLIENTS', val: 'CRM Logs' },
          ];

  kpis.forEach((k, idx) => {
    const kx = mx + idx * (kpiW + kpiGap);
    c.save();
    rr(c, kx, kpiY, kpiW, kpiH, 9);
    c.fillStyle = 'rgba(255,255,255,.048)';
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.09)';
    c.stroke();
    c.clip();

    drawFittedSingleLine(
      c,
      k.lbl,
      kx + 12,
      kpiY + 26,
      kpiW - 24,
      '500',
      9.5,
      8,
      fonts.mono,
      'rgba(255,255,255,.48)'
    );
    drawFittedSingleLine(
      c,
      k.val,
      kx + 12,
      kpiY + 58,
      kpiW - 24,
      '600',
      17.5,
      12,
      fonts.sans,
      idx === 0 ? p.accentColor : '#F4EFE4'
    );
    c.restore();
  });

  // Lower feature panel (clipped!)
  const panelY = kpiY + kpiH + 18;
  const panelH = sh - (panelY - sy) - 6;
  c.save();
  rr(c, mx, panelY, mw, panelH, 11);
  c.fillStyle = 'rgba(255,255,255,.038)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.09)';
  c.stroke();
  c.clip();

  const bx = mx + 18;
  const bw = mw - 36;

  if (p.mockupKind === 'pos-barcode') {
    const by = panelY + 20;
    const cardH = 166;
    c.fillStyle = '#F7F1E3';
    rr(c, bx, by, bw, cardH, 10);
    c.fill();
    drawFittedSingleLine(
      c,
      'AL-BHURANI SWEETS & DRY ITEMS',
      bx + 18,
      by + 30,
      bw - 36,
      '600',
      15.5,
      11,
      fonts.serif,
      '#18130C'
    );
    drawFittedSingleLine(
      c,
      'KAJU KATLI  •  500g  •  BATCH #AB-2026',
      bx + 18,
      by + 52,
      bw - 36,
      '400',
      10.5,
      8.5,
      fonts.mono,
      '#4A3F2B'
    );

    const rng = createRng(42);
    let barX = bx + 18;
    const maxBarX = bx + bw - 18;
    while (barX + 6 < maxBarX) {
      const barW = 2 + Math.floor(rng() * 5);
      c.fillStyle = '#111';
      c.fillRect(barX, by + 68, barW, 64);
      barX += barW + 2 + Math.floor(rng() * 4);
    }
    drawFittedSingleLine(
      c,
      '8 901234 567890  •  CODE128 LABEL',
      bx + bw / 2,
      by + 150,
      bw - 32,
      '500',
      11,
      9,
      fonts.mono,
      '#18130C',
      'center'
    );

    const items = ['Kaju Katli (500g)', 'Motichoor Ladoo (1kg)', 'California Badam (250g)'];
    items.forEach((it, idx) => {
      const ry = by + cardH + 22 + idx * 48;
      if (ry + 36 > panelY + panelH - 12) return;
      c.fillStyle = 'rgba(255,255,255,.055)';
      rr(c, bx, ry, bw, 38, 7);
      c.fill();
      drawFittedSingleLine(
        c,
        it,
        bx + 14,
        ry + 24,
        bw - 110,
        '500',
        12.5,
        10,
        fonts.sans,
        '#EEE7D6'
      );
      drawFittedSingleLine(
        c,
        'SCANNED ✓',
        bx + bw - 14,
        ry + 24,
        92,
        '500',
        11,
        9,
        fonts.mono,
        p.accentColor,
        'right'
      );
    });
  } else {
    const by = panelY + 20;
    drawFittedSingleLine(
      c,
      p.mockupKind === 'gymos' ? 'WEEKLY ATTENDANCE & RENEWALS' : 'APPOINTMENTS & BRANCH ACTIVITY',
      bx,
      by + 14,
      bw,
      '500',
      10.5,
      8.5,
      fonts.mono,
      'rgba(255,255,255,.72)'
    );

    const bars = [0.42, 0.65, 0.54, 0.82, 0.72, 0.94, 0.68, 0.88, 0.76, 0.91];
    const barGap = 9;
    const barW = (bw - barGap * (bars.length - 1)) / bars.length;
    const chartH = 148;
    const chartTop = by + 34;

    bars.forEach((val, idx) => {
      const bh = val * chartH;
      const rx = bx + idx * (barW + barGap);
      const ry = chartTop + (chartH - bh);
      const g = c.createLinearGradient(0, ry, 0, chartTop + chartH);
      g.addColorStop(0, p.accentColor);
      g.addColorStop(1, 'rgba(255,255,255,.08)');
      c.fillStyle = g;
      rr(c, rx, ry, barW, bh, 5);
      c.fill();
    });

    const rows =
      p.mockupKind === 'gymos'
        ? [
            ['Member Check-In', 'QR Verified'],
            ['Backup Snapshot', 'AES-256-GCM'],
            ['Offline License', 'Ed25519 Valid'],
          ]
        : [
            ['Styling Slot', 'Assigned'],
            ['Package Renewal', 'Ledger Synced'],
            ['GST Invoice', 'PDF Ready'],
          ];

    rows.forEach((r, idx) => {
      const ry = chartTop + chartH + 24 + idx * 46;
      if (ry + 36 > panelY + panelH - 10) return;
      c.fillStyle = 'rgba(255,255,255,.055)';
      rr(c, bx, ry, bw, 36, 7);
      c.fill();
      drawFittedSingleLine(
        c,
        r[0],
        bx + 14,
        ry + 23,
        bw * 0.54,
        '500',
        12.5,
        10,
        fonts.sans,
        '#F2ECDF'
      );
      drawFittedSingleLine(
        c,
        r[1],
        bx + bw - 14,
        ry + 23,
        bw * 0.38,
        '400',
        11,
        9,
        fonts.mono,
        p.accentColor,
        'right'
      );
    });
  }

  c.restore();
  c.restore();
}

function drawShowcaseFrame(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  p: FolioProject,
  src?: string,
  badgeText?: string
) {
  // Grounded natural shadow on cotton paper
  c.save();
  c.shadowColor = 'rgba(34,20,4,.38)';
  c.shadowBlur = 22;
  c.shadowOffsetY = 10;
  c.fillStyle = '#FBF7EE';
  rr(c, x, y, w, h, 14);
  c.fill();
  c.restore();

  // Outer brass-tinted mat border
  c.strokeStyle = 'rgba(138,116,74,.52)';
  c.lineWidth = 1.6;
  rr(c, x, y, w, h, 14);
  c.stroke();

  const padMat = 10;
  const ix = x + padMat;
  const iy = y + padMat;
  const iw = w - padMat * 2;
  const ih = h - padMat * 2;

  c.save();
  rr(c, ix, iy, iw, ih, 9);
  c.clip();

  const img = src ? shotCache[src] : undefined;
  if (img) {
    c.fillStyle = p.bg;
    c.fillRect(ix, iy, iw, ih);
    const scale = Math.min(iw / img.naturalWidth, ih / img.naturalHeight);
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    const dx = ix + Math.round((iw - dw) / 2);
    const dy = iy + Math.round((ih - dh) / 2);
    c.drawImage(img, dx, dy, dw, dh);
  } else {
    drawBespokeMockup(c, ix, iy, iw, ih, p);
  }

  // Optional tiny archival view tag
  if (badgeText) {
    c.fillStyle = 'rgba(14,12,9,0.72)';
    rr(c, ix + 12, iy + ih - 32, 74, 22, 11);
    c.fill();
    drawFittedSingleLine(
      c,
      badgeText,
      ix + 49,
      iy + ih - 17,
      62,
      '500',
      9.5,
      8,
      fonts.mono,
      '#F3DCA0',
      'center',
      '1px'
    );
  }

  c.restore();
}

/* ---------- right visual showcase page ---------- */
export function drawRightPage(c: C, p: FolioProject, i: number, total: number) {
  paper(c, 'R', 2000 + i * 53);
  const ml = 98;
  const mr = 72;
  const tw = PW - ml - mr;

  label(c, 'INTERFACE & VISUAL SHOWCASE', ml, 82, 'left', '#8C6B32', 11.5, 360);
  label(c, `${pad(i + 1)} · ${p.name}`, PW - mr, 82, 'right', '#2E261A', 11.5, 350);

  c.strokeStyle = 'rgba(128,104,64,.30)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(ml, 98);
  c.lineTo(PW - mr, 98);
  c.stroke();
  c.fillStyle = '#B08A3E';
  c.fillRect(ml, 96.5, 64, 3);

  if (p.screenshots.length >= 2) {
    const slotH = 386;
    drawShowcaseFrame(c, ml, 134, tw, slotH, p, p.screenshots[0], 'VIEW 01');
    drawShowcaseFrame(c, ml, 134 + slotH + 24, tw, slotH, p, p.screenshots[1], 'VIEW 02');
  } else {
    drawShowcaseFrame(c, ml, 148, tw, 778, p, p.screenshots[0]);
  }

  // Strictly clamped caption below showcase frame
  const capY = 984;
  label(
    c,
    p.screenshots.length >= 2
      ? `FIG. ${pad(i + 1)}  ·  PRIMARY & COMPANION VIEWS`
      : p.screenshots.length === 1
        ? `FIG. ${pad(i + 1)}  ·  ${p.category.toUpperCase()}`
        : `FIG. ${pad(i + 1)}  ·  INTERFACE ARCHITECTURE PREVIEW`,
    ml,
    capY,
    'left',
    '#8C6B32',
    11,
    tw
  );

  c.fillStyle = '#382F22';
  c.font = `italic 500 26.5px ${fonts.serif}`;
  drawWrapped(
    c,
    `${p.name} — ${p.category}, engineered with ${p.stack.slice(0, 3).join(', ')}.`,
    ml,
    capY + 40,
    tw,
    33,
    2
  );

  foot(
    c,
    'DUOKARMA ENGINEERING FOLIO',
    `PAGE ${pad(2 * i + 2)} / ${pad(total * 2)}`,
    ml,
    mr
  );
}

/* ---------- dark silk-cloth endpapers & epilogue ---------- */
function darkEndpaper(c: C, side: 'L' | 'R', seed: number) {
  const rng = createRng(seed);
  c.fillStyle = '#0F0C08';
  c.fillRect(0, 0, PW, PH);

  // Subtle woven buckram silk cross-hatch
  c.strokeStyle = 'rgba(201,164,92,0.025)';
  c.lineWidth = 1;
  for (let y = 0; y < PH; y += 7) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(PW, y);
    c.stroke();
  }
  for (let i = 0; i < 6500; i++) {
    c.fillStyle = `rgba(201,164,92,${0.01 + rng() * 0.038})`;
    c.fillRect(rng() * PW, rng() * PH, 1 + rng() * 2, 1 + rng() * 2);
  }

  const isLeft = side === 'L';
  const g = c.createLinearGradient(isLeft ? PW : 0, 0, isLeft ? PW * 0.78 : PW * 0.22, 0);
  g.addColorStop(0, 'rgba(0,0,0,.82)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);

  // Double gold archival border
  const bx = isLeft ? 52 : 76;
  const bw = PW - 128;
  c.strokeStyle = 'rgba(201,164,92,.32)';
  c.lineWidth = 1.6;
  c.strokeRect(bx, 52, bw, PH - 104);
  c.strokeStyle = 'rgba(201,164,92,.14)';
  c.lineWidth = 1;
  c.strokeRect(bx + 12, 64, bw - 24, PH - 128);
}

export function drawEndpaper(c: C, total: number) {
  darkEndpaper(c, 'L', 9001);
  const cx = 52 + (PW - 128) / 2;
  drawCrestOrMonogram(c, cx, 500, 92, 'rgba(217,184,112,.8)', true);
  label(c, `ARCHIVAL FOLIO  //  01 — ${pad(total)}`, cx, 678, 'center', '#C9A45C', 13, 560);
  c.textAlign = 'center';
  c.fillStyle = '#B8AD96';
  c.font = `italic 500 34px ${fonts.serif}`;
  c.fillText('Selected Production Systems', cx, 732);
  label(c, 'GANDHINAGAR  •  INDIA  •  WORLDWIDE', cx, 1110, 'center', 'rgba(201,164,92,.62)', 11, 560);
}

export function drawEpilogue(c: C) {
  darkEndpaper(c, 'R', 9002);
  const cx = 76 + (PW - 128) / 2;
  epi.centerX = cx;
  epi.ruleW = 320;

  c.textAlign = 'center';
  label(c, 'EPILOGUE  //  CONTINUOUS ENGINEERING', cx, 260, 'center', '#C9A45C', 12, 580);
  c.fillStyle = '#F5DFAA';
  c.font = `500 72px ${fonts.serif}`;
  const ov = drawWrapped(c, 'The next chapter is being engineered.', cx, 368, 590, 82, 3);
  epi.ruleY = ov.endY + 54;

  // Base dim gold rule (animated shimmer shader sweeps directly over this exact coordinate!)
  c.fillStyle = 'rgba(201,164,92,.36)';
  c.fillRect(cx - epi.ruleW / 2, epi.ruleY - 1, epi.ruleW, 2);

  c.fillStyle = '#C9A45C';
  c.font = `italic 500 40px ${fonts.serif}`;
  c.fillText('And we’re just getting started.', cx, epi.ruleY + 74, 580);

  c.fillStyle = '#B0A796';
  c.font = `400 20px ${fonts.sans}`;
  drawWrapped(
    c,
    'Custom software. Dedicated operating systems. Practical AI automation. Our work continues beyond these pages.',
    cx,
    epi.ruleY + 138,
    520,
    32,
    3
  );

  c.fillStyle = '#F5DFAA';
  c.font = `600 34px ${fonts.serif}`;
  ls(c, '10px');
  c.fillText('DUOKARMA', cx, 956);
  ls(c, '0px');

  label(c, 'MOIZ DHEELA  •  HATIM SUTTAR', cx, 1002, 'center', '#C9A45C', 11.5, 580);
  label(c, 'YOUR VISION, ENGINEERED.', cx, 1042, 'center', '#ACA392', 11, 580);
  label(c, 'END OF FOLIO  ·  MORE IN DEVELOPMENT', cx, 1094, 'center', 'rgba(201,164,92,.62)', 10.5, 580);
}

/* ---------- high-craft multi-scale PBR leather, brushed gold foil & desk ---------- */
function leatherFill(cs: C[], w: number, h: number, n: number, base: string, seed: number) {
  const rng = createRng(seed);
  cs[0].fillStyle = base;
  cs[1].fillStyle = '#808080';
  cs.forEach((c) => c.fillRect(0, 0, w, h));

  // Macro soft leather pebble swells (depth!)
  for (let i = 0; i < Math.floor(n * 0.14); i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 4.5 + rng() * 6.5;
    const light = rng() < 0.45;
    cs[0].fillStyle = light ? 'rgba(255,220,170,0.025)' : 'rgba(0,0,0,0.08)';
    cs[1].fillStyle = light ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.16)';
    cs[0].beginPath();
    cs[0].arc(x, y, r, 0, Math.PI * 2);
    cs[0].fill();
    cs[1].beginPath();
    cs[1].arc(x, y, r, 0, Math.PI * 2);
    cs[1].fill();
  }

  // Fine pebbled grain & pores
  for (let i = 0; i < n; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 0.8 + rng() * 2.6;
    const dark = rng() < 0.56;
    cs[0].fillStyle = dark
      ? `rgba(0,0,0,${0.12 + rng() * 0.34})`
      : `rgba(255,220,170,${0.025 + rng() * 0.065})`;
    cs[1].fillStyle = dark
      ? `rgba(0,0,0,${0.25 + rng() * 0.48})`
      : `rgba(255,255,255,${0.16 + rng() * 0.38})`;
    cs[0].beginPath();
    cs[0].arc(x, y, r, 0, Math.PI * 2);
    cs[0].fill();
    cs[1].beginPath();
    cs[1].arc(x, y, r, 0, Math.PI * 2);
    cs[1].fill();
  }
}

const makeTex = (c: HTMLCanvasElement, srgb: boolean, aniso: number) => {
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export function buildCoverMaps(variant: LeatherVariant, aniso: number, totalProjects: number) {
  const pal = LEATHER[variant] || LEATHER.black;
  const cn = [0, 1, 2, 3].map(() => makeCanvas(CW, CH));
  const cs = cn.map((x) => x.getContext('2d')!);

  leatherFill(cs, CW, CH, 52000, pal.base, 701);

  // Base leather metalness (matte = 0) & roughness (warm satin hide)
  cs[2].fillStyle = '#000000';
  cs[2].fillRect(0, 0, CW, CH);
  cs[3].fillStyle = '#9E9E9E';
  cs[3].fillRect(0, 0, CW, CH);

  // Burnished edge patina darkening around cover perimeter
  const edgePatina = cs[0].createRadialGradient(
    CW * 0.54,
    CH * 0.42,
    CH * 0.16,
    CW * 0.52,
    CH * 0.5,
    CH * 0.72
  );
  edgePatina.addColorStop(0, pal.glow);
  edgePatina.addColorStop(0.68, 'rgba(0,0,0,0.08)');
  edgePatina.addColorStop(1, 'rgba(0,0,0,0.52)');
  cs[0].fillStyle = edgePatina;
  cs[0].fillRect(0, 0, CW, CH);

  // Spine-side double hinge creases (deeply pressed!)
  [76, 94].forEach((gx) => {
    cs[0].fillStyle = 'rgba(0,0,0,.68)';
    cs[0].fillRect(gx, 0, 7, CH);
    cs[1].fillStyle = '#000000';
    cs[1].fillRect(gx, 0, 7, CH);
  });

  // Saddle-stitched perimeter thread
  cs[0].save();
  cs[0].strokeStyle = pal.stitch;
  cs[0].lineWidth = 2.2;
  cs[0].setLineDash([9, 6]);
  rr(cs[0], 114, 48, CW - 156, CH - 96, 12);
  cs[0].stroke();
  cs[0].restore();

  const gold = (c: C) => {
    const g = c.createLinearGradient(0, 0, CW, CH);
    g.addColorStop(0, '#8A6424');
    g.addColorStop(0.24, '#F7E2A4');
    g.addColorStop(0.46, '#BA8E3C');
    g.addColorStop(0.68, '#FBE9B8');
    g.addColorStop(1, '#7D5B20');
    return g;
  };

  // Hot-stamped brushed gold foil across color / debossed bump / metalness / roughness
  const ink = (fn: (c: C) => void) =>
    cs.forEach((c, k) => {
      c.save();
      c.fillStyle = c.strokeStyle = [gold(c), '#141414', '#FFFFFF', '#242424'][k] as string;
      c.textAlign = 'center';
      fn(c);
      c.restore();
    });

  const leftEdge = 144;
  const rightEdge = CW - 68;
  const boxW = rightEdge - leftEdge;
  const cx = leftEdge + boxW / 2;

  ink((c) => {
    // Double debossed gold frame
    c.lineWidth = 3.4;
    c.strokeRect(leftEdge, 76, boxW, CH - 152);
    c.lineWidth = 1.5;
    c.strokeRect(leftEdge + 16, 92, boxW - 32, CH - 184);

    // Classic brass corner protectors
    const corners: [number, number, number, number][] = [
      [leftEdge, 76, 1, 1],
      [rightEdge, 76, -1, 1],
      [leftEdge, CH - 76, 1, -1],
      [rightEdge, CH - 76, -1, -1],
    ];
    corners.forEach(([x, y, dx, dy]) => {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx * 48, y);
      c.lineTo(x, y + dy * 48);
      c.closePath();
      c.fill();
    });

    // Balanced vertical editorial rhythm
    c.font = `600 21px ${fonts.mono}`;
    ls(c, '9px');
    c.fillText(`VOL. I  •  ${pad(totalProjects)} SYSTEMS`, cx, 198);
    ls(c, '0px');

    c.font = `600 138px ${fonts.serif}`;
    c.fillText('DuoKarma', cx, 900);

    c.fillRect(cx - 126, 948, 252, 3);

    c.font = `italic 500 54px ${fonts.serif}`;
    c.fillText('Engineering Folio', cx, 1020);

    c.font = `500 20px ${fonts.mono}`;
    ls(c, '8px');
    c.fillText('DUOKARMA STUDIO  •  2026', cx, 1296);
    ls(c, '0px');
  });

  // Circular embossed gold DK medallion centered cleanly between eyebrow and wordmark
  const crestY = 515;
  const crestR = 162;
  if (crestImg) {
    cs[0].save();
    cs[0].shadowColor = 'rgba(0,0,0,0.68)';
    cs[0].shadowBlur = 24;
    cs[0].shadowOffsetY = 9;
    cs[0].beginPath();
    cs[0].arc(cx, crestY, crestR + 4, 0, Math.PI * 2);
    cs[0].fillStyle = '#0D0B09';
    cs[0].fill();
    cs[0].restore();

    drawCrestOrMonogram(cs[0], cx, crestY, crestR, gold(cs[0]), true);

    [1, 2, 3].forEach((k) => {
      cs[k].save();
      cs[k].strokeStyle = k === 1 ? '#121212' : k === 2 ? '#FFFFFF' : '#242424';
      cs[k].lineWidth = 9;
      cs[k].beginPath();
      cs[k].arc(cx, crestY, crestR + 2, 0, Math.PI * 2);
      cs[k].stroke();
      cs[k].restore();
    });
  } else {
    ink((c) => {
      c.save();
      c.translate(cx, crestY);
      c.rotate(Math.PI / 4);
      c.lineWidth = 5;
      c.strokeRect(-124, -124, 248, 248);
      c.lineWidth = 2;
      c.strokeRect(-102, -102, 204, 204);
      c.restore();
      c.font = `600 112px ${fonts.serif}`;
      c.fillText('DK', cx, crestY + 38);
    });
  }

  return {
    map: makeTex(cn[0], true, aniso),
    bump: makeTex(cn[1], false, aniso),
    met: makeTex(cn[2], false, aniso),
    rough: makeTex(cn[3], false, aniso),
  };
}

export function buildLeatherTile(variant: LeatherVariant, aniso: number) {
  const pal = LEATHER[variant] || LEATHER.black;
  const cn = [makeCanvas(512, 512), makeCanvas(512, 512)];
  leatherFill(
    cn.map((c) => c.getContext('2d')!),
    512,
    512,
    13000,
    pal.base,
    902
  );
  const map = makeTex(cn[0], true, aniso);
  const bump = makeTex(cn[1], false, aniso);
  [map, bump].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
  });
  return { map, bump };
}

export function buildEdgeTexture(aniso: number) {
  const rng = createRng(303);
  const c = makeCanvas(96, 512);
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = `hsl(${38 + rng() * 9}, ${56 + rng() * 14}%, ${42 + rng() * 25}%)`;
    ctx.fillRect(0, y, 96, 1 + rng() * 1.4);
  }
  // Subtle aged gold leaf patina bands
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.03 + rng() * 0.08})`;
    ctx.fillRect(rng() * 96, rng() * 512, 2 + rng() * 12, 2 + rng() * 18);
  }
  return makeTex(c, true, aniso);
}

export function buildDeskTexture(aniso: number) {
  const rng = createRng(404);
  const c = makeCanvas(1024, 1024);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#140F0A';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle walnut plank bevels
  for (let y = 0; y < 1024; y += 256) {
    ctx.fillStyle = 'rgba(0,0,0,.44)';
    ctx.fillRect(0, y, 1024, 2);
    ctx.fillStyle = 'rgba(190,145,92,.05)';
    ctx.fillRect(0, y + 2, 1024, 1);
  }
  // Rich wood grain striations
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = `rgba(${rng() < 0.5 ? '0,0,0' : '132,96,54'},${0.025 + rng() * 0.085})`;
    ctx.fillRect(0, rng() * 1024, 1024, 1 + rng() * 5);
  }
  for (let i = 0; i < 9500; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.03 + rng() * 0.1})`;
    ctx.fillRect(rng() * 1024, rng() * 1024, 1 + rng() * 48, 1);
  }

  const t = makeTex(c, true, aniso);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}
