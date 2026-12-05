import * as THREE from 'three';
import type { FolioProject } from './folio-projects';

const COVER_W = 896;
const COVER_H = 1200;
const PAGE_W = 896;
const PAGE_H = 1168;

function drawBuckramLinen(ctx: CanvasRenderingContext2D, w: number, h: number, baseTop: string, baseBottom: string) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, baseTop);
  grad.addColorStop(0.5, '#070B13');
  grad.addColorStop(1, baseBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven linen micro-grain
  ctx.strokeStyle = 'rgba(255,255,255,0.018)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(197,164,109,0.015)';
  for (let x = 0; x < w; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
}

export function createHardcoverFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = COVER_W;
  canvas.height = COVER_H;
  const ctx = canvas.getContext('2d')!;

  drawBuckramLinen(ctx, COVER_W, COVER_H, '#0C1423', '#04060B');

  // Spine crease indentation along left edge
  const spineGrad = ctx.createLinearGradient(0, 0, 56, 0);
  spineGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
  spineGrad.addColorStop(0.42, 'rgba(197,164,109,0.16)');
  spineGrad.addColorStop(0.7, 'rgba(0,0,0,0.45)');
  spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 56, COVER_H);

  // Architectural bronze & muted gold foil double border
  ctx.strokeStyle = 'rgba(197,164,109,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 46, COVER_W - 96, COVER_H - 92);

  ctx.strokeStyle = 'rgba(197,164,109,0.65)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(72, 60, COVER_W - 124, COVER_H - 120);

  // Corner bronze foil brackets
  const corners: [number, number, number, number][] = [
    [58, 46, 1, 1],
    [COVER_W - 38, 46, -1, 1],
    [58, COVER_H - 46, 1, -1],
    [COVER_W - 38, COVER_H - 46, -1, -1],
  ];
  ctx.strokeStyle = '#C5A46D';
  ctx.lineWidth = 2.5;
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * 22);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * 22, cy);
    ctx.stroke();
  }

  const midX = COVER_W * 0.52;

  // Edition header
  ctx.fillStyle = '#C5A46D';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARCHIVAL MONOGRAPH  //  SELECTED SYSTEMS', midX, 140);

  // Geometric brushed-bronze emblem plate
  ctx.save();
  ctx.translate(midX, 410);
  const foilGrad = ctx.createLinearGradient(-90, -90, 90, 90);
  foilGrad.addColorStop(0, '#E8CA94');
  foilGrad.addColorStop(0.5, '#C5A46D');
  foilGrad.addColorStop(1, '#8E6937');
  ctx.strokeStyle = foilGrad;
  ctx.lineWidth = 3;

  // Outer & inner chamfered architectural diamond + D/K monogram stamp
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(108, 0);
  ctx.lineTo(0, 108);
  ctx.lineTo(-108, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.lineWidth = 1.2;
  ctx.strokeRect(-62, -62, 124, 124);

  ctx.fillStyle = foilGrad;
  ctx.font = 'italic 500 54px "Fraunces", Georgia, serif';
  ctx.fillText('DK', 0, 18);
  ctx.restore();

  // Optional crisp DK emblem image overlay if present
  const logoImg = new Image();
  logoImg.src = '/duokarma-emblem.png';

  // Main embossed foil title
  ctx.fillStyle = '#F3EEE3';
  ctx.font = '400 72px "Fraunces", Georgia, serif';
  ctx.fillText('DUOKARMA', midX, 645);

  // Bronze hairline divider
  ctx.strokeStyle = 'rgba(197,164,109,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(midX - 105, 682);
  ctx.lineTo(midX + 105, 682);
  ctx.stroke();

  ctx.fillStyle = '#C5A46D';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText('PROJECT FOLIO', midX, 725);

  ctx.fillStyle = '#9E998E';
  ctx.font = '400 21px "Inter", sans-serif';
  ctx.fillText('Your Vision, Engineered.', midX, 772);

  // Bottom engraved footer
  ctx.fillStyle = 'rgba(197,164,109,0.72)';
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText('PRODUCTION SYSTEMS  •  SOFTWARE STUDIO', midX, 1070);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  logoImg.onload = () => {
    // Draw authentic Duokarma bronze emblem cleanly centered inside the diamond plate
    ctx.save();
    ctx.fillStyle = '#070B13';
    ctx.fillRect(midX - 58, 410 - 58, 116, 116);
    ctx.drawImage(logoImg, midX - 52, 410 - 52, 104, 104);
    ctx.restore();
    tex.needsUpdate = true;
  };

  return tex;
}

export function createHardcoverBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = COVER_W;
  canvas.height = COVER_H;
  const ctx = canvas.getContext('2d')!;

  drawBuckramLinen(ctx, COVER_W, COVER_H, '#0A101D', '#04060B');

  ctx.strokeStyle = 'rgba(197,164,109,0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, COVER_W - 104, COVER_H - 104);

  ctx.fillStyle = '#C5A46D';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DUOKARMA  //  YOUR VISION, ENGINEERED.', COVER_W / 2, COVER_H / 2 - 12);

  ctx.fillStyle = '#8F8A7F';
  ctx.font = '400 16px "IBM Plex Mono", monospace';
  ctx.fillText('SOFTWARE ENGINEERING STUDIO', COVER_W / 2, COVER_H / 2 + 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHardcoverSpineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = COVER_H;
  const ctx = canvas.getContext('2d')!;

  drawBuckramLinen(ctx, 128, COVER_H, '#0B1220', '#05080F');

  // Raised book-binding gold hub bands
  ctx.fillStyle = 'rgba(197,164,109,0.55)';
  [140, 152, COVER_H - 152, COVER_H - 140].forEach((y) => {
    ctx.fillRect(10, y, 108, 3);
  });

  ctx.save();
  ctx.translate(64, COVER_H / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#C5A46D';
  ctx.font = '600 19px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DUOKARMA  •  PROJECT FOLIO', 0, 7);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPageBlockEdgesTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E6E0D3';
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? 'rgba(40,32,20,0.08)' : 'rgba(255,252,245,0.28)';
    ctx.fillRect(x, 0, 1.5, 512);
  }
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(60,48,32,0.06)' : 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let y = startY;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawArchivalPaperBase(ctx: CanvasRenderingContext2D, isLeft: boolean) {
  const grad = ctx.createLinearGradient(0, 0, PAGE_W, 0);
  if (isLeft) {
    grad.addColorStop(0, '#F5F0E6');
    grad.addColorStop(0.86, '#F4EFE4');
    grad.addColorStop(0.96, '#E6DEC9');
    grad.addColorStop(1, '#D3C9B2');
  } else {
    grad.addColorStop(0, '#D3C9B2');
    grad.addColorStop(0.04, '#E6DEC9');
    grad.addColorStop(0.14, '#F4EFE4');
    grad.addColorStop(1, '#F5F0E6');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Fine archival fiber dots (lightweight deterministic pattern)
  ctx.fillStyle = 'rgba(24,20,14,0.025)';
  for (let i = 0; i < 420; i++) {
    const px = ((i * 197) % PAGE_W);
    const py = ((i * 313) % PAGE_H);
    ctx.fillRect(px, py, 2, 1.5);
  }
}

export function createSpreadLeftTexture(
  project: FolioProject,
  totalCount: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;

  drawArchivalPaperBase(ctx, true);

  const padX = 76;
  const contentW = PAGE_W - padX * 2 - 14;

  // Top editorial bar: Folio Index + Category
  ctx.fillStyle = '#9D7741';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`PROJECT ${project.number} / ${String(totalCount).padStart(2, '0')}`, padX, 86);

  ctx.fillStyle = '#6E6659';
  ctx.textAlign = 'right';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText(project.category.toUpperCase(), padX + contentW, 86);

  // Subtle accent line
  ctx.strokeStyle = 'rgba(22,20,16,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, 112);
  ctx.lineTo(padX + contentW, 112);
  ctx.stroke();

  // Accent swatch rule under header
  ctx.fillStyle = project.accentColor;
  ctx.fillRect(padX, 110, 74, 4);

  // Project Title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#121316';
  ctx.font = '500 62px "Fraunces", Georgia, serif';
  ctx.fillText(project.name, padX, 206);

  // Short Overview section
  ctx.fillStyle = '#8F6A34';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('OVERVIEW', padX, 276);

  ctx.fillStyle = '#38352E';
  ctx.font = '400 24px "Inter", sans-serif';
  let curY = wrapText(ctx, project.overview, padX, 318, contentW, 38);

  // Verified Features section
  curY += 28;
  ctx.strokeStyle = 'rgba(22,20,16,0.11)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, curY);
  ctx.lineTo(padX + contentW, curY);
  ctx.stroke();

  curY += 44;
  ctx.fillStyle = '#8F6A34';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('VERIFIED CAPABILITIES', padX, curY);
  curY += 42;

  for (const feat of project.features) {
    ctx.fillStyle = project.accentColor;
    ctx.beginPath();
    ctx.arc(padX + 7, curY - 7, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E1D19';
    ctx.font = '400 22px "Inter", sans-serif';
    curY = wrapText(ctx, feat, padX + 26, curY, contentW - 26, 33);
    curY += 12;
  }

  // Key Technologies pills anchored near lower half
  const techStartY = Math.max(curY + 24, 830);
  ctx.fillStyle = '#8F6A34';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('KEY TECHNOLOGIES', padX, techStartY);

  let pillX = padX;
  let pillY = techStartY + 26;
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  for (const tech of project.stack) {
    const tw = ctx.measureText(tech).width + 32;
    if (pillX + tw > padX + contentW) {
      pillX = padX;
      pillY += 50;
    }
    ctx.fillStyle = '#EBE4D5';
    ctx.strokeStyle = 'rgba(22,20,16,0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, tw, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1D1B17';
    ctx.fillText(tech, pillX + 16, pillY + 25);
    pillX += tw + 12;
  }

  // Footer colophon line
  ctx.strokeStyle = 'rgba(22,20,16,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, PAGE_H - 94);
  ctx.lineTo(padX + contentW, PAGE_H - 94);
  ctx.stroke();

  ctx.fillStyle = '#6E6659';
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(
    project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, '') : 'DUOKARMA ARCHIVE',
    padX,
    PAGE_H - 54
  );
  ctx.textAlign = 'right';
  ctx.fillText(`FOLIO // ${project.number}`, padX + contentW, PAGE_H - 54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createSpreadRightTexture(project: FolioProject): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const paintPage = (loadedImages: (HTMLImageElement | null)[]) => {
    drawArchivalPaperBase(ctx, false);

    const padX = 68;
    const contentW = PAGE_W - padX * 2;

    // Header
    ctx.fillStyle = '#8F6A34';
    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('INTERFACE & VISUAL SHOWCASE', padX + 12, 86);

    ctx.fillStyle = '#6E6659';
    ctx.textAlign = 'right';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(project.name, padX + contentW, 86);

    ctx.strokeStyle = 'rgba(22,20,16,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX + 12, 112);
    ctx.lineTo(padX + contentW, 112);
    ctx.stroke();

    const frameX = padX + 12;
    const frameW = contentW - 12;
    const imgs = loadedImages.filter(Boolean) as HTMLImageElement[];

    if (imgs.length <= 1) {
      // Single centered editorial showcase frame
      const frameY = 158;
      const frameH = 560;

      // Drop shadow under interface frame
      ctx.save();
      ctx.fillStyle = 'rgba(10,12,18,0.18)';
      ctx.beginPath();
      ctx.roundRect(frameX + 8, frameY + 14, frameW, frameH, 16);
      ctx.fill();
      ctx.restore();

      // Matte charcoal window frame
      ctx.fillStyle = '#0D1017';
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 14);
      ctx.fill();

      // Window chrome dots
      ['#D96B5E', '#D8A64B', '#54AD79'].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(frameX + 24 + idx * 18, frameY + 20, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      const img = imgs[0];
      if (img) {
        const innerX = frameX + 10;
        const innerY = frameY + 38;
        const innerW = frameW - 20;
        const innerH = frameH - 48;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(innerX, innerY, innerW, innerH, 8);
        ctx.clip();
        const scale = Math.max(innerW / img.width, innerH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, innerX + (innerW - dw) / 2, innerY, dw, dh);
        ctx.restore();
      } else {
        ctx.fillStyle = '#9E998E';
        ctx.textAlign = 'center';
        ctx.font = '500 18px "IBM Plex Mono", monospace';
        ctx.fillText(`LOADING ${project.name} CAPTURE...`, frameX + frameW / 2, frameY + frameH / 2);
      }

      // Architecture caption box below
      const boxY = 768;
      ctx.fillStyle = '#EAE3D3';
      ctx.strokeStyle = 'rgba(22,20,16,0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(frameX, boxY, frameW, 210, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = project.accentColor;
      ctx.fillRect(frameX + 26, boxY + 28, 48, 3.5);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#8F6A34';
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.fillText('SYSTEM SNAPSHOT', frameX + 26, boxY + 60);

      ctx.fillStyle = '#1E1D19';
      ctx.font = '400 22px "Fraunces", Georgia, serif';
      wrapText(
        ctx,
        `${project.name} — ${project.category}. Engineered by DuoKarma with ${project.stack.join(', ')}.`,
        frameX + 26,
        boxY + 102,
        frameW - 52,
        34
      );
    } else {
      // Two stacked crisp preview frames (Top Hero + Scroll Interface View)
      const slots = [
        { y: 146, h: 416, label: 'PRIMARY INTERFACE' },
        { y: 598, h: 416, label: 'PRODUCT EXPERIENCE' },
      ];
      slots.forEach((slot, i) => {
        ctx.fillStyle = 'rgba(10,12,18,0.16)';
        ctx.beginPath();
        ctx.roundRect(frameX + 6, slot.y + 10, frameW, slot.h, 12);
        ctx.fill();

        ctx.fillStyle = '#0D1017';
        ctx.beginPath();
        ctx.roundRect(frameX, slot.y, frameW, slot.h, 12);
        ctx.fill();

        const img = imgs[i];
        if (img) {
          const innerX = frameX + 8;
          const innerY = slot.y + 8;
          const innerW = frameW - 16;
          const innerH = slot.h - 16;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(innerX, innerY, innerW, innerH, 7);
          ctx.clip();
          const scale = Math.max(innerW / img.width, innerH / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, innerX + (innerW - dw) / 2, innerY, dw, dh);
          ctx.restore();
        }
      });
    }

    // Footer
    ctx.strokeStyle = 'rgba(22,20,16,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(frameX, PAGE_H - 94);
    ctx.lineTo(frameX + frameW, PAGE_H - 94);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6E6659';
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText('VERIFIED DUOKARMA SYSTEM', frameX, PAGE_H - 54);

    ctx.textAlign = 'right';
    ctx.fillText(`PLATE // ${project.number}`, frameX + frameW, PAGE_H - 54);

    tex.needsUpdate = true;
  };

  paintPage([]);

  const loaded: (HTMLImageElement | null)[] = project.screenshots.map(() => null);
  project.screenshots.forEach((src, idx) => {
    const img = new Image();
    img.onload = () => {
      loaded[idx] = img;
      paintPage(loaded);
    };
    img.src = src;
  });

  return tex;
}
