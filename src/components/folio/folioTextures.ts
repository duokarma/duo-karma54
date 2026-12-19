import * as THREE from 'three';
import type { FolioProject } from './folioData';

export const PW = 900;
export const PH = 1220;
export const CW = 1080;
export const CH = 1464;

export const fonts = {
  serif: '"Cormorant Garamond", "Fraunces", Georgia, serif',
  sans: 'Inter, system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
};

export type LeatherVariant = 'black' | 'burgundy' | 'forest';

export const LEATHER: Record<LeatherVariant, { base: string; glow: string; stitch: string }> = {
  black: {
    base: '#191410',
    glow: 'rgba(220,178,108,.09)',
    stitch: 'rgba(201,164,92,.48)',
  },
  burgundy: {
    base: '#3B1118',
    glow: 'rgba(235,175,130,.10)',
    stitch: 'rgba(224,186,120,.50)',
  },
  forest: {
    base: '#10271D',
    glow: 'rgba(180,210,165,.08)',
    stitch: 'rgba(208,176,112,.48)',
  },
};

export const epi = { ruleY: 668 };

type C = CanvasRenderingContext2D;

/** Deterministic pseudo-random generator for stable organic leather/paper grain */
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
        `italic 500 24px ${fonts.serif}`,
        `400 20px ${fonts.sans}`,
        `600 20px ${fonts.sans}`,
        `500 14px ${fonts.mono}`,
      ].map((f) => document.fonts.load(f))
    );
  } catch {
    /* fallback to system fonts */
  }
}

/* ---------- image caches (project screenshots + circular gold DK crest) ---------- */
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
        /* safely fall back to drawn UI preview */
      };
      img.src = src;
    })
  );
}

/* ---------- canvas helpers ---------- */
function rr(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  if (typeof c.roundRect === 'function') {
    c.roundRect(x, y, w, h, r);
  } else {
    c.rect(x, y, w, h);
  }
}

function wrap(c: C, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(/\s+/);
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (c.measureText(test).width > maxWidth && line) {
      c.fillText(line, x, y);
      y += lineHeight;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) c.fillText(line, x, y);
  return y;
}

function label(
  c: C,
  text: string,
  x: number,
  y: number,
  al: CanvasTextAlign = 'left',
  color = '#87724B',
  size = 12
) {
  c.save();
  c.textAlign = al;
  c.font = `500 ${size}px ${fonts.mono}`;
  ls(c, '2.6px');
  c.fillStyle = color;
  c.fillText(text, x, y);
  ls(c, '0px');
  c.restore();
}

function drawCrestOrMonogram(
  c: C,
  cx: number,
  cy: number,
  radius: number,
  color: string,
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
      c.lineWidth = 2.5;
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
  c.strokeRect(-radius * 0.72, -radius * 0.72, radius * 1.44, radius * 1.44);
  c.lineWidth = 1.4;
  c.strokeRect(-radius * 0.6, -radius * 0.6, radius * 1.2, radius * 1.2);
  c.restore();

  c.save();
  c.textAlign = 'center';
  c.fillStyle = color;
  c.font = `600 ${Math.round(radius * 0.8)}px ${fonts.serif}`;
  c.fillText('DK', cx, cy + radius * 0.26);
  c.restore();
}

/* ---------- cotton archival paper base ---------- */
function paper(c: C, side: 'L' | 'R', seed: number) {
  const rng = createRng(seed);
  const baseGrad = c.createLinearGradient(0, 0, PW, PH);
  baseGrad.addColorStop(0, '#F5EDDC');
  baseGrad.addColorStop(0.5, '#EFE5CE');
  baseGrad.addColorStop(1, '#E8DCC1');
  c.fillStyle = baseGrad;
  c.fillRect(0, 0, PW, PH);

  // Fine cotton rag fibers & subtle flecks
  for (let i = 0; i < 6500; i++) {
    const isLight = rng() > 0.52;
    c.fillStyle = `rgba(${isLight ? '255,252,244' : '96,74,38'},${0.018 + rng() * 0.045})`;
    c.fillRect(rng() * PW, rng() * PH, 1 + rng() * 2.2, 1 + rng() * 2);
  }
  c.strokeStyle = 'rgba(110,85,48,0.025)';
  c.lineWidth = 0.8;
  for (let i = 0; i < 90; i++) {
    const x = rng() * PW;
    const y = rng() * PH;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (rng() - 0.5) * 26, y + (rng() - 0.5) * 14);
    c.stroke();
  }

  // Spine gutter ambient occlusion curve
  const isLeft = side === 'L';
  const g = c.createLinearGradient(isLeft ? PW : 0, 0, isLeft ? PW * 0.82 : PW * 0.18, 0);
  g.addColorStop(0, 'rgba(42,28,10,.46)');
  g.addColorStop(0.28, 'rgba(58,40,16,.20)');
  g.addColorStop(1, 'rgba(60,40,10,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);

  // Soft outer deckle vignette
  const v = c.createRadialGradient(PW / 2, PH / 2, PH * 0.34, PW / 2, PH / 2, PH * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(84,56,16,.22)');
  c.fillStyle = v;
  c.fillRect(0, 0, PW, PH);

  // Faint archival inner frame
  const ml = isLeft ? 68 : 94;
  const mr = isLeft ? 94 : 68;
  c.strokeStyle = 'rgba(138,116,74,.18)';
  c.lineWidth = 1;
  c.strokeRect(ml - 18, 42, PW - ml - mr + 36, PH - 84);
}

function foot(c: C, l: string, r: string, ml: number, mr: number) {
  c.strokeStyle = 'rgba(130,108,68,.42)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(ml, 1126);
  c.lineTo(PW - mr, 1126);
  c.stroke();
  label(c, l, ml, 1158, 'left', '#7A6642', 11.5);
  label(c, r, PW - mr, 1158, 'right', '#7A6642', 11.5);
}

/* ---------- left monograph page ---------- */
export function drawLeftPage(c: C, p: FolioProject, i: number, total: number) {
  paper(c, 'L', 1000 + i * 37);
  const ml = 68;
  const mr = 94;
  const tw = PW - ml - mr;

  // Header eyebrow
  label(c, `PROJECT ${pad(i + 1)} / ${pad(total)}`, ml, 82, 'left', '#8C6B32', 12.5);
  label(c, p.status.toUpperCase(), PW - mr, 82, 'right', '#6B5A3C', 11);

  c.strokeStyle = 'rgba(128,104,64,.30)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(ml, 98);
  c.lineTo(PW - mr, 98);
  c.stroke();
  c.fillStyle = '#B08A3E';
  c.fillRect(ml, 96.5, 62, 3);

  // Subtitle category
  label(c, p.category.toUpperCase(), ml, 134, 'left', '#5F5138', 11.5);

  // Big serif project title
  let fs = p.name.length > 14 ? 72 : 98;
  c.fillStyle = '#18130C';
  c.textAlign = 'left';
  while (fs > 44) {
    c.font = `600 ${fs}px ${fonts.serif}`;
    if (c.measureText(p.name).width <= tw) break;
    fs -= 4;
  }
  const titleY = fs < 70 ? 212 : 226;
  const titleEndY =
    c.measureText(p.name).width > tw
      ? wrap(c, p.name, ml, titleY - 12, tw, Math.round(fs * 1.02))
      : (c.fillText(p.name, ml, titleY), titleY);

  // Gold accent hairline
  const grad = c.createLinearGradient(ml, 0, ml + 120, 0);
  grad.addColorStop(0, '#B08A3E');
  grad.addColorStop(1, 'rgba(176,138,62,0)');
  c.fillStyle = grad;
  c.fillRect(ml, titleEndY + 22, 120, 3);

  // Structured metadata strip (Sector / Platform)
  const metaY = titleEndY + 52;
  const colW = tw / 2;
  c.fillStyle = 'rgba(138,116,74,.08)';
  c.strokeStyle = 'rgba(138,116,74,.28)';
  c.lineWidth = 1;
  rr(c, ml, metaY, tw, 64, 8);
  c.fill();
  c.stroke();

  c.beginPath();
  c.moveTo(ml + colW, metaY + 12);
  c.lineTo(ml + colW, metaY + 52);
  c.stroke();

  label(c, 'SECTOR', ml + 16, metaY + 24, 'left', '#8A7348', 9.5);
  c.fillStyle = '#241E14';
  c.font = `600 15.5px ${fonts.sans}`;
  c.fillText(p.sector, ml + 16, metaY + 46);

  label(c, 'PLATFORM', ml + colW + 16, metaY + 24, 'left', '#8A7348', 9.5);
  c.fillStyle = '#241E14';
  c.font = `600 15.5px ${fonts.sans}`;
  c.fillText(p.platform, ml + colW + 16, metaY + 46);

  // Overview block
  const overviewLabelY = metaY + 104;
  label(c, 'OVERVIEW', ml, overviewLabelY, 'left', '#8C6B32', 11.5);
  c.fillStyle = '#3B3224';
  c.font = `400 20.5px ${fonts.sans}`;
  const overviewEnd = wrap(c, p.overview, ml, overviewLabelY + 34, tw, 32);

  // Capabilities list with Roman numerals
  const capStartY = Math.max(overviewEnd + 46, 560);
  label(c, 'DELIVERED CAPABILITIES', ml, capStartY, 'left', '#8C6B32', 11.5);
  const romans = ['i', 'ii', 'iii', 'iv'];
  let cy = capStartY + 22;
  const rowGap = p.features.length >= 4 ? 78 : 96;
  p.features.slice(0, 4).forEach((feat, k) => {
    c.fillStyle = '#B08A3E';
    c.font = `italic 500 32px ${fonts.serif}`;
    c.fillText(romans[k], ml, cy + 30);

    c.fillStyle = '#2E261A';
    c.font = `400 18.5px ${fonts.sans}`;
    wrap(c, feat, ml + 52, cy + 24, tw - 52, 26);

    c.fillStyle = 'rgba(138,116,74,.22)';
    c.fillRect(ml, cy + rowGap - 10, tw, 1);
    cy += rowGap;
  });

  // Key Technologies pills
  const techLabelY = Math.min(cy + 34, 982);
  label(c, 'KEY TECHNOLOGIES', ml, techLabelY, 'left', '#8C6B32', 11.5);
  let px = ml;
  let py = techLabelY + 20;
  c.font = `500 13.5px ${fonts.mono}`;
  p.stack.forEach((t) => {
    const w = c.measureText(t).width + 32;
    if (px + w > ml + tw) {
      px = ml;
      py += 44;
    }
    c.fillStyle = 'rgba(255,250,240,.55)';
    c.strokeStyle = 'rgba(138,116,74,.58)';
    c.lineWidth = 1.2;
    rr(c, px, py, w, 34, 17);
    c.fill();
    c.stroke();
    c.fillStyle = '#3C3220';
    c.fillText(t, px + 16, py + 22);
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

/* ---------- bespoke UI mockups for projects without external screenshots ---------- */
function drawBespokeMockup(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  p: FolioProject
) {
  c.fillStyle = p.bg;
  rr(c, x, y, w, h, 14);
  c.fill();

  // Top browser/app chrome
  c.fillStyle = 'rgba(0,0,0,.45)';
  c.fillRect(x, y, w, 38);
  ['#FF6B5F', '#FFC23D', '#3ECF5B'].forEach((col, j) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x + 22 + j * 20, y + 19, 5.5, 0, Math.PI * 2);
    c.fill();
  });
  label(c, `${p.name} — ${p.platform.toUpperCase()}`, x + 94, y + 23, 'left', 'rgba(255,255,255,.55)', 10.5);

  const sx = x + 16;
  const sy = y + 54;
  const sw = w - 32;
  const sh = h - 70;

  // Sidebar
  const navW = Math.round(sw * 0.24);
  c.fillStyle = 'rgba(255,255,255,.035)';
  rr(c, sx, sy, navW, sh, 10);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.07)';
  c.lineWidth = 1;
  c.stroke();

  c.fillStyle = p.accentColor;
  c.font = `600 18px ${fonts.serif}`;
  c.fillText(p.name.split(' ')[0], sx + 14, sy + 32);

  const navItems =
    p.mockupKind === 'pos-barcode'
      ? ['POS Billing', 'Barcode Lab', 'Inventory', 'Thermal Print', 'Daily Ledger', 'GST Reports']
      : p.mockupKind === 'gymos'
        ? ['Overview', 'Members', 'QR Check-In', 'Subscriptions', 'Billing / GST', 'Backups']
        : ['Dashboard', 'Calendar', 'Appointments', 'Packages', 'Inventory', 'Accounts'];

  navItems.forEach((item, idx) => {
    const ny = sy + 64 + idx * 42;
    if (idx === 0) {
      c.fillStyle = p.accentColor;
      c.globalAlpha = 0.2;
      rr(c, sx + 10, ny - 20, navW - 20, 32, 7);
      c.fill();
      c.globalAlpha = 1;
      c.fillStyle = p.accentColor;
    } else {
      c.fillStyle = 'rgba(255,255,255,.55)';
    }
    c.font = `500 12.5px ${fonts.sans}`;
    c.fillText(item, sx + 18, ny);
  });

  // Main workspace area
  const mx = sx + navW + 18;
  const mw = sw - navW - 18;

  // Workspace heading
  c.fillStyle = '#F6F1E6';
  c.font = `600 24px ${fonts.serif}`;
  const headline =
    p.mockupKind === 'pos-barcode'
      ? 'Quick POS & Barcode Terminal'
      : p.mockupKind === 'gymos'
        ? 'Offline SQLite Command Center'
        : 'Executive Salon Console';
  c.fillText(headline, mx, sy + 28);

  c.fillStyle = 'rgba(255,255,255,.48)';
  c.font = `400 12px ${fonts.mono}`;
  c.fillText(
    p.mockupKind === 'pos-barcode'
      ? 'USB & WEBCAM SCANNER READY  •  5% GST'
      : p.mockupKind === 'gymos'
        ? 'WINDOWS DESKTOP  •  AES-256 ENCRYPTED VAULT'
        : 'APPOINTMENTS  •  STAFF  •  INVOICING',
    mx,
    sy + 48
  );

  // KPI cards row
  const kpiY = sy + 68;
  const kpiW = (mw - 24) / 3;
  const kpis =
    p.mockupKind === 'pos-barcode'
      ? [
          { lbl: 'SCAN LATENCY', val: '18 ms' },
          { lbl: 'LABEL FORMAT', val: '50×35mm' },
          { lbl: 'RECEIPT MODE', val: '80mm GST' },
        ]
      : p.mockupKind === 'gymos'
        ? [
            { lbl: 'STORAGE ENGINE', val: 'SQLite WAL' },
            { lbl: 'CHECK-IN', val: 'QR / RFID' },
            { lbl: 'SYNC MODE', val: 'Offline-First' },
          ]
        : [
            { lbl: 'BOOKINGS', val: 'Live Slot' },
            { lbl: 'BILLING', val: 'PDF GST' },
            { lbl: 'CLIENTS', val: 'CRM Logs' },
          ];

  kpis.forEach((k, idx) => {
    const kx = mx + idx * (kpiW + 12);
    c.fillStyle = 'rgba(255,255,255,.045)';
    rr(c, kx, kpiY, kpiW, 84, 10);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.08)';
    c.stroke();

    c.fillStyle = 'rgba(255,255,255,.46)';
    c.font = `500 10px ${fonts.mono}`;
    c.fillText(k.lbl, kx + 14, kpiY + 28);

    c.fillStyle = idx === 0 ? p.accentColor : '#F4EFE4';
    c.font = `600 20px ${fonts.sans}`;
    c.fillText(k.val, kx + 14, kpiY + 60);
  });

  // Lower feature visual panel
  const panelY = kpiY + 104;
  const panelH = sh - (panelY - sy) - 10;
  c.fillStyle = 'rgba(255,255,255,.035)';
  rr(c, mx, panelY, mw, panelH, 12);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.08)';
  c.stroke();

  if (p.mockupKind === 'pos-barcode') {
    // Stylized CODE128 thermal label card
    const bx = mx + 24;
    const by = panelY + 26;
    const bw = mw - 48;
    c.fillStyle = '#F7F1E3';
    rr(c, bx, by, bw, 178, 10);
    c.fill();
    c.fillStyle = '#18130C';
    c.font = `600 16px ${fonts.serif}`;
    c.fillText('AL-BHURANI SWEETS & DRY ITEMS', bx + 20, by + 32);
    c.font = `400 12px ${fonts.mono}`;
    c.fillStyle = '#4A3F2B';
    c.fillText('KAJU KATLI  •  500g  •  BATCH #AB-2026', bx + 20, by + 56);

    // Draw crisp barcode bars
    const rng = createRng(42);
    let barX = bx + 20;
    while (barX < bx + bw - 34) {
      const barW = 2 + Math.floor(rng() * 5);
      c.fillStyle = '#111';
      c.fillRect(barX, by + 72, barW, 68);
      barX += barW + 2 + Math.floor(rng() * 4);
    }
    c.font = `500 12px ${fonts.mono}`;
    c.fillStyle = '#18130C';
    c.textAlign = 'center';
    c.fillText('8 901234 567890  •  CODE128 THERMAL LABEL', bx + bw / 2, by + 162);
    c.textAlign = 'left';

    // Cart rows below
    const items = ['Kaju Katli (500g)', 'Motichoor Ladoo (1kg)', 'California Badam (250g)'];
    items.forEach((it, idx) => {
      const ry = by + 216 + idx * 46;
      c.fillStyle = 'rgba(255,255,255,.05)';
      rr(c, bx, ry, bw, 36, 7);
      c.fill();
      c.fillStyle = '#EEE7D6';
      c.font = `500 13px ${fonts.sans}`;
      c.fillText(it, bx + 14, ry + 23);
      c.fillStyle = p.accentColor;
      c.font = `500 12px ${fonts.mono}`;
      c.textAlign = 'right';
      c.fillText('SCANNED ✓', bx + bw - 14, ry + 23);
      c.textAlign = 'left';
    });
  } else {
    // Stylized analytics bar chart + live activity rows
    const bx = mx + 22;
    const by = panelY + 24;
    const bw = mw - 44;
    c.fillStyle = 'rgba(255,255,255,.72)';
    c.font = `500 11px ${fonts.mono}`;
    c.fillText(
      p.mockupKind === 'gymos' ? 'WEEKLY ATTENDANCE & RENEWALS' : 'APPOINTMENTS & BRANCH ACTIVITY',
      bx,
      by + 12
    );

    const bars = [0.42, 0.65, 0.54, 0.82, 0.72, 0.94, 0.68, 0.88, 0.76, 0.91];
    const barGap = 10;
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
            ['Member Check-In', 'QR Scanned • Active Plan'],
            ['Backup Snapshot', 'AES-256-GCM • Verified'],
            ['Offline License', 'Ed25519 Signed • Valid'],
          ]
        : [
            ['Styling Slot', 'Stylist Assigned • Confirmed'],
            ['Package Renewal', 'Digital Ledger Updated'],
            ['GST Invoice', 'PDF Generated & Shared'],
          ];

    rows.forEach((r, idx) => {
      const ry = chartTop + chartH + 28 + idx * 46;
      c.fillStyle = 'rgba(255,255,255,.05)';
      rr(c, bx, ry, bw, 36, 7);
      c.fill();
      c.fillStyle = '#F2ECDF';
      c.font = `500 13px ${fonts.sans}`;
      c.fillText(r[0], bx + 14, ry + 23);
      c.fillStyle = p.accentColor;
      c.font = `400 11.5px ${fonts.mono}`;
      c.textAlign = 'right';
      c.fillText(r[1], bx + bw - 14, ry + 23);
      c.textAlign = 'left';
    });
  }
}

function drawShowcaseFrame(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  p: FolioProject,
  src?: string
) {
  // Grounded paper shadow
  c.save();
  c.shadowColor = 'rgba(34,20,4,.42)';
  c.shadowBlur = 24;
  c.shadowOffsetY = 12;
  c.fillStyle = '#F8F3E8';
  rr(c, x, y, w, h, 14);
  c.fill();
  c.restore();

  // Warm gold archival mat border
  c.strokeStyle = 'rgba(138,116,74,.48)';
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
    // Preserve aspect ratio cleanly against matching project backdrop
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

  c.restore();
}

/* ---------- right visual showcase page ---------- */
export function drawRightPage(c: C, p: FolioProject, i: number, total: number) {
  paper(c, 'R', 2000 + i * 53);
  const ml = 94;
  const mr = 68;
  const tw = PW - ml - mr;

  label(c, 'INTERFACE & VISUAL SHOWCASE', ml, 82, 'left', '#8C6B32', 12);
  label(c, `${pad(i + 1)} · ${p.name}`, PW - mr, 82, 'right', '#2E261A', 12);

  c.strokeStyle = 'rgba(128,104,64,.30)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(ml, 98);
  c.lineTo(PW - mr, 98);
  c.stroke();
  c.fillStyle = '#B08A3E';
  c.fillRect(ml, 96.5, 62, 3);

  if (p.screenshots.length >= 2) {
    const slotH = 382;
    drawShowcaseFrame(c, ml, 134, tw, slotH, p, p.screenshots[0]);
    drawShowcaseFrame(c, ml, 134 + slotH + 26, tw, slotH, p, p.screenshots[1]);
  } else {
    drawShowcaseFrame(c, ml, 152, tw, 760, p, p.screenshots[0]);
  }

  const capY = 964;
  label(
    c,
    p.screenshots.length >= 2
      ? `FIG. ${pad(i + 1)}  ·  PRIMARY & COMPANION VIEWS`
      : p.screenshots.length === 1
        ? `FIG. ${pad(i + 1)}  ·  ${p.category.toUpperCase()}`
        : `FIG. ${pad(i + 1)}  ·  ARCHITECTURE INTERFACE PREVIEW`,
    ml,
    capY,
    'left',
    '#8C6B32',
    11.5
  );

  c.fillStyle = '#3B3224';
  c.font = `italic 500 29px ${fonts.serif}`;
  wrap(
    c,
    `${p.name} — ${p.category}, engineered with ${p.stack.slice(0, 3).join(', ')}.`,
    ml,
    capY + 42,
    tw,
    36
  );

  foot(c, 'DUOKARMA ENGINEERING FOLIO', `PAGE ${pad(2 * i + 2)} / ${pad(total * 2)}`, ml, mr);
}

/* ---------- dark closing endpaper & epilogue ---------- */
function darkEndpaper(c: C, side: 'L' | 'R', seed: number) {
  const rng = createRng(seed);
  c.fillStyle = '#0F0C08';
  c.fillRect(0, 0, PW, PH);

  // Fine gold-tinted cloth texture
  for (let i = 0; i < 6500; i++) {
    c.fillStyle = `rgba(201,164,92,${0.012 + rng() * 0.042})`;
    c.fillRect(rng() * PW, rng() * PH, 1 + rng() * 2, 1 + rng() * 2);
  }

  const isLeft = side === 'L';
  const g = c.createLinearGradient(isLeft ? PW : 0, 0, isLeft ? PW * 0.78 : PW * 0.22, 0);
  g.addColorStop(0, 'rgba(0,0,0,.80)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);

  // Double gold archival border
  c.strokeStyle = 'rgba(201,164,92,.28)';
  c.lineWidth = 1.6;
  c.strokeRect(56, 56, PW - 112, PH - 112);
  c.strokeStyle = 'rgba(201,164,92,.14)';
  c.lineWidth = 1;
  c.strokeRect(68, 68, PW - 136, PH - 136);
}

export function drawEndpaper(c: C, total: number) {
  darkEndpaper(c, 'L', 9001);
  const x = PW / 2 - 14;
  drawCrestOrMonogram(c, x, 505, 86, 'rgba(217,184,112,.75)', true);
  label(c, `ARCHIVAL FOLIO  //  01 — ${pad(total)}`, x, 676, 'center', '#C9A45C', 13);
  c.textAlign = 'center';
  c.fillStyle = '#A69A82';
  c.font = `italic 500 34px ${fonts.serif}`;
  c.fillText('Selected Production Systems', x, 730);
  label(c, 'GANDHINAGAR  •  INDIA  •  WORLDWIDE', x, 1080, 'center', 'rgba(201,164,92,.58)', 11);
}

export function drawEpilogue(c: C) {
  darkEndpaper(c, 'R', 9002);
  const x = PW / 2 + 12;
  c.textAlign = 'center';
  label(c, 'EPILOGUE  //  CONTINUOUS ENGINEERING', x, 270, 'center', '#C9A45C', 12.5);
  c.fillStyle = '#F5DFAA';
  c.font = `500 72px ${fonts.serif}`;
  const y = wrap(c, 'The next chapter is being engineered.', x, 382, 580, 82);
  epi.ruleY = y + 46;

  // Base dim gold rule (animated shimmer shader sweeps directly over it)
  c.fillStyle = 'rgba(201,164,92,.32)';
  c.fillRect(x - 160, epi.ruleY - 1, 320, 2);

  c.fillStyle = '#C9A45C';
  c.font = `italic 500 42px ${fonts.serif}`;
  c.fillText('And we’re just getting started.', x, y + 126);

  c.fillStyle = '#ACA392';
  c.font = `400 21px ${fonts.sans}`;
  wrap(
    c,
    'Custom software. Dedicated operating systems. Practical AI automation. Our work continues beyond these pages.',
    x,
    y + 194,
    500,
    34
  );

  c.fillStyle = '#F5DFAA';
  c.font = `600 34px ${fonts.serif}`;
  ls(c, '10px');
  c.fillText('DUOKARMA', x, 938);
  ls(c, '0px');

  label(c, 'MOIZ DHEELA  •  HATIM SUTTAR', x, 982, 'center', '#C9A45C', 11.5);
  label(c, 'YOUR VISION, ENGINEERED.', x, 1020, 'center', '#A69A82', 11);
  label(c, 'END OF FOLIO  ·  MORE IN DEVELOPMENT', x, 1066, 'center', 'rgba(201,164,92,.62)', 10.5);
}

/* ---------- PBR leather cover, foil, spine ribs, gilt edges & walnut desk ---------- */
function leatherFill(cs: C[], w: number, h: number, n: number, base: string, seed: number) {
  const rng = createRng(seed);
  cs[0].fillStyle = base;
  cs[1].fillStyle = '#808080';
  cs.forEach((c) => c.fillRect(0, 0, w, h));

  // Layered pebbled organic grain
  for (let i = 0; i < n; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 0.9 + rng() * 3.1;
    const dark = rng() < 0.56;
    cs[0].fillStyle = dark
      ? `rgba(0,0,0,${0.1 + rng() * 0.32})`
      : `rgba(255,220,170,${0.02 + rng() * 0.06})`;
    cs[1].fillStyle = dark
      ? `rgba(0,0,0,${0.22 + rng() * 0.45})`
      : `rgba(255,255,255,${0.14 + rng() * 0.34})`;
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

  leatherFill(cs, CW, CH, 42000, pal.base, 701);

  // Metalness (black = matte leather) & roughness (grey = semi-matte hide)
  cs[2].fillStyle = '#000000';
  cs[2].fillRect(0, 0, CW, CH);
  cs[3].fillStyle = '#A6A6A6';
  cs[3].fillRect(0, 0, CW, CH);

  // Warm overhead studio sheen on leather
  const vig = cs[0].createRadialGradient(CW * 0.54, CH * 0.36, 90, CW * 0.5, CH * 0.5, CH * 0.78);
  vig.addColorStop(0, pal.glow);
  vig.addColorStop(1, 'rgba(0,0,0,.40)');
  cs[0].fillStyle = vig;
  cs[0].fillRect(0, 0, CW, CH);

  // Saddle-stitched perimeter thread
  cs[0].save();
  cs[0].strokeStyle = pal.stitch;
  cs[0].lineWidth = 2;
  cs[0].setLineDash([8, 6]);
  rr(cs[0], 110, 44, CW - 146, CH - 88, 12);
  cs[0].stroke();
  cs[0].restore();

  // Deep hinge grooves along spine side
  [76, 94].forEach((gx) => {
    cs[0].fillStyle = 'rgba(0,0,0,.62)';
    cs[0].fillRect(gx, 0, 6, CH);
    cs[1].fillStyle = '#000000';
    cs[1].fillRect(gx, 0, 6, CH);
  });

  const gold = (c: C) => {
    const g = c.createLinearGradient(0, 0, CW, CH);
    g.addColorStop(0, '#8A6728');
    g.addColorStop(0.28, '#F6DF9F');
    g.addColorStop(0.5, '#BA8E3C');
    g.addColorStop(0.72, '#FAE7B5');
    g.addColorStop(1, '#856224');
    return g;
  };

  // Paint onto Color / Bump (debossed black) / Metalness (gold foil = white) / Roughness (shiny dark)
  const ink = (fn: (c: C, layer: number) => void) =>
    cs.forEach((c, k) => {
      c.save();
      c.fillStyle = c.strokeStyle = ([gold(c), '#000000', '#FFFFFF', '#262626'][k] as string);
      c.textAlign = 'center';
      fn(c, k);
      c.restore();
    });

  const cx = (142 + CW - 66) / 2;

  ink((c) => {
    // Double debossed border
    c.lineWidth = 3.2;
    c.strokeRect(142, 76, CW - 208, CH - 152);
    c.lineWidth = 1.4;
    c.strokeRect(158, 92, CW - 240, CH - 184);

    // Classic brass corner protectors
    const corners: [number, number, number, number][] = [
      [142, 76, 1, 1],
      [CW - 66, 76, -1, 1],
      [142, CH - 76, 1, -1],
      [CW - 66, CH - 76, -1, -1],
    ];
    corners.forEach(([x, y, dx, dy]) => {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx * 42, y);
      c.lineTo(x, y + dy * 42);
      c.closePath();
      c.fill();
    });

    // Top eyebrow
    c.font = `600 22px ${fonts.mono}`;
    ls(c, '9px');
    c.fillText(`VOL. I  •  ${pad(totalProjects)} SYSTEMS`, cx, 196);
    ls(c, '0px');

    // Center title typography
    c.font = `600 144px ${fonts.serif}`;
    c.fillText('DuoKarma', cx, 980);

    c.fillRect(cx - 120, 1026, 240, 3);

    c.font = `italic 500 56px ${fonts.serif}`;
    c.fillText('Engineering Folio', cx, 1098);

    c.font = `500 21px ${fonts.mono}`;
    ls(c, '8px');
    c.fillText('DUOKARMA STUDIO  •  2026', cx, 1296);
    ls(c, '0px');
  });

  // Render the embossed circular gold DK medallion on the color map (+ ring emboss on bump/metal)
  if (crestImg) {
    cs[0].save();
    cs[0].shadowColor = 'rgba(0,0,0,0.6)';
    cs[0].shadowBlur = 22;
    cs[0].shadowOffsetY = 8;
    cs[0].beginPath();
    cs[0].arc(cx, 560, 152, 0, Math.PI * 2);
    cs[0].fillStyle = '#0D0B09';
    cs[0].fill();
    cs[0].restore();

    drawCrestOrMonogram(cs[0], cx, 560, 148, gold(cs[0]) as unknown as string, true);
    // Emboss ring into bump, metalness, roughness
    [1, 2, 3].forEach((k) => {
      cs[k].save();
      cs[k].strokeStyle = k === 1 ? '#000' : k === 2 ? '#fff' : '#262626';
      cs[k].lineWidth = 8;
      cs[k].beginPath();
      cs[k].arc(cx, 560, 150, 0, Math.PI * 2);
      cs[k].stroke();
      cs[k].restore();
    });
  } else {
    ink((c) => {
      c.save();
      c.translate(cx, 560);
      c.rotate(Math.PI / 4);
      c.lineWidth = 5;
      c.strokeRect(-124, -124, 248, 248);
      c.lineWidth = 2;
      c.strokeRect(-102, -102, 204, 204);
      c.restore();
      c.font = `600 112px ${fonts.serif}`;
      c.fillText('DK', cx, 596);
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
    10500,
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
  const c = makeCanvas(64, 512);
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = `hsl(${38 + rng() * 8}, ${52 + rng() * 14}%, ${42 + rng() * 24}%)`;
    ctx.fillRect(0, y, 64, 1 + rng() * 1.4);
  }
  return makeTex(c, true, aniso);
}

export function buildDeskTexture(aniso: number) {
  const rng = createRng(404);
  const c = makeCanvas(1024, 1024);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#15100B';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle walnut plank divisions
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  for (let y = 0; y < 1024; y += 256) {
    ctx.fillRect(0, y, 1024, 2);
  }
  // Organic horizontal grain
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = `rgba(${rng() < 0.5 ? '0,0,0' : '125,92,52'},${0.025 + rng() * 0.08})`;
    ctx.fillRect(0, rng() * 1024, 1024, 1 + rng() * 5.5);
  }
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.03 + rng() * 0.1})`;
    ctx.fillRect(rng() * 1024, rng() * 1024, 1 + rng() * 44, 1);
  }

  const t = makeTex(c, true, aniso);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}
