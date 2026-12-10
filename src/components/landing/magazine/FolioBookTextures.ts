import * as THREE from 'three';
import type { FolioProject } from './folio-projects';

const COVER_W = 960;
const COVER_H = 1154;
export const TEX_PAGE_W = 1325;
export const TEX_PAGE_H = 1600;

function drawBuckramLinen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseTop: string,
  baseBottom: string
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, baseTop);
  grad.addColorStop(0.5, '#111318');
  grad.addColorStop(1, baseBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.018)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(185,160,120,0.015)';
  for (let x = 0; x < w; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
}

function drawNavyEndpaperBase(ctx: CanvasRenderingContext2D, isLeft: boolean) {
  const grad = ctx.createLinearGradient(0, 0, TEX_PAGE_W, 0);
  if (isLeft) {
    grad.addColorStop(0, '#191C22');
    grad.addColorStop(0.84, '#14171D');
    grad.addColorStop(0.95, '#111318');
    grad.addColorStop(1, '#0D0F14');
  } else {
    grad.addColorStop(0, '#0D0F14');
    grad.addColorStop(0.05, '#111318');
    grad.addColorStop(0.16, '#14171D');
    grad.addColorStop(1, '#191C22');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TEX_PAGE_W, TEX_PAGE_H);

  // Subtle ambient gold radial glow in center-top
  const glow = ctx.createRadialGradient(
    TEX_PAGE_W * 0.5,
    TEX_PAGE_H * 0.36,
    40,
    TEX_PAGE_W * 0.5,
    TEX_PAGE_H * 0.36,
    TEX_PAGE_W * 0.65
  );
  glow.addColorStop(0, 'rgba(185, 160, 120, 0.075)');
  glow.addColorStop(1, 'rgba(185, 160, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, TEX_PAGE_W, TEX_PAGE_H);

  // Fine subtle linen grain
  ctx.strokeStyle = 'rgba(255,255,255,0.014)';
  ctx.lineWidth = 1;
  for (let y = 0; y < TEX_PAGE_H; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(TEX_PAGE_W, y);
    ctx.stroke();
  }
}

function repaintWhenFontsReady(draw: () => void, tex: THREE.CanvasTexture) {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
}

export function createHardcoverFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = COVER_W;
  canvas.height = COVER_H;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  let loadedLogo: HTMLImageElement | null = null;

  const draw = () => {
    drawBuckramLinen(ctx, COVER_W, COVER_H, '#191C22', '#111318');

    const spineGrad = ctx.createLinearGradient(0, 0, 56, 0);
    spineGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
    spineGrad.addColorStop(0.42, 'rgba(185,160,120,0.16)');
    spineGrad.addColorStop(0.7, 'rgba(0,0,0,0.45)');
    spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 56, COVER_H);

    ctx.strokeStyle = 'rgba(185,160,120,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 46, COVER_W - 96, COVER_H - 92);

    ctx.strokeStyle = 'rgba(185,160,120,0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(72, 60, COVER_W - 124, COVER_H - 120);

    const corners: [number, number, number, number][] = [
      [58, 46, 1, 1],
      [COVER_W - 38, 46, -1, 1],
      [58, COVER_H - 46, 1, -1],
      [COVER_W - 38, COVER_H - 46, -1, -1],
    ];
    ctx.strokeStyle = '#B9A078';
    ctx.lineWidth = 2.5;
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * 22);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * 22, cy);
      ctx.stroke();
    }

    const midX = COVER_W * 0.52;

    ctx.fillStyle = '#B9A078';
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ARCHIVAL MONOGRAPH  //  SELECTED SYSTEMS', midX, 138);

    ctx.save();
    ctx.translate(midX, 396);
    const foilGrad = ctx.createLinearGradient(-90, -90, 90, 90);
    foilGrad.addColorStop(0, '#CBB591');
    foilGrad.addColorStop(0.5, '#B9A078');
    foilGrad.addColorStop(1, '#8A734D');
    ctx.strokeStyle = foilGrad;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, -108);
    ctx.lineTo(108, 0);
    ctx.lineTo(0, 108);
    ctx.lineTo(-108, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.strokeRect(-62, -62, 124, 124);

    if (loadedLogo) {
      ctx.fillStyle = '#111318';
      ctx.fillRect(-58, -58, 116, 116);
      ctx.drawImage(loadedLogo, -52, -52, 104, 104);
    } else {
      ctx.fillStyle = foilGrad;
      ctx.font = 'italic 500 54px "Fraunces", Georgia, serif';
      ctx.fillText('DK', 0, 18);
    }
    ctx.restore();

    ctx.fillStyle = '#F1F1EF';
    ctx.font = '400 74px "Fraunces", Georgia, serif';
    ctx.fillText('DUOKARMA', midX, 622);

    ctx.strokeStyle = 'rgba(185,160,120,0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(midX - 110, 658);
    ctx.lineTo(midX + 110, 658);
    ctx.stroke();

    ctx.fillStyle = '#B9A078';
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText('PROJECT FOLIO', midX, 700);

    ctx.fillStyle = '#AAB4C2';
    ctx.font = '400 22px "Inter", sans-serif';
    ctx.fillText('Your Vision, Engineered.', midX, 748);

    ctx.fillStyle = 'rgba(185,160,120,0.78)';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText('PRODUCTION SYSTEMS  •  SOFTWARE STUDIO', midX, 1030);
  };

  draw();
  repaintWhenFontsReady(draw, tex);

  const logoImg = new Image();
  logoImg.onload = () => {
    loadedLogo = logoImg;
    draw();
    tex.needsUpdate = true;
  };
  logoImg.src = '/duokarma-emblem.png';

  return tex;
}

export function createHardcoverBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = COVER_W;
  canvas.height = COVER_H;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const draw = () => {
    drawBuckramLinen(ctx, COVER_W, COVER_H, '#191C22', '#111318');

    ctx.strokeStyle = 'rgba(185,160,120,0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, COVER_W - 104, COVER_H - 104);

    ctx.fillStyle = '#B9A078';
    ctx.font = '500 19px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DUOKARMA  //  YOUR VISION, ENGINEERED.', COVER_W / 2, COVER_H / 2 - 12);

    ctx.fillStyle = '#AAB4C2';
    ctx.font = '400 17px "IBM Plex Mono", monospace';
    ctx.fillText('SOFTWARE ENGINEERING STUDIO', COVER_W / 2, COVER_H / 2 + 24);
  };

  draw();
  repaintWhenFontsReady(draw, tex);
  return tex;
}

export function createHardcoverSpineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = COVER_H;
  const ctx = canvas.getContext('2d')!;

  drawBuckramLinen(ctx, 128, COVER_H, '#191C22', '#111318');

  ctx.fillStyle = 'rgba(185,160,120,0.55)';
  [140, 152, COVER_H - 152, COVER_H - 140].forEach((y) => {
    ctx.fillRect(10, y, 108, 3);
  });

  ctx.save();
  ctx.translate(64, COVER_H / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#B9A078';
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

  ctx.fillStyle = '#F1F1EF';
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
  const grad = ctx.createLinearGradient(0, 0, TEX_PAGE_W, 0);
  if (isLeft) {
    grad.addColorStop(0, '#F4F4F2');
    grad.addColorStop(0.88, '#F1F2F4');
    grad.addColorStop(0.96, '#E6E8EE');
    grad.addColorStop(1, '#D9DCE3');
  } else {
    grad.addColorStop(0, '#D9DCE3');
    grad.addColorStop(0.04, '#E6E8EE');
    grad.addColorStop(0.12, '#F1F2F4');
    grad.addColorStop(1, '#F4F4F2');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TEX_PAGE_W, TEX_PAGE_H);

  // Subtle deterministic cotton paper fiber texture
  ctx.fillStyle = 'rgba(24,20,14,0.014)';
  for (let i = 0; i < 420; i++) {
    const px = (i * 251) % TEX_PAGE_W;
    const py = (i * 397) % TEX_PAGE_H;
    ctx.fillRect(px, py, 2, 1.5);
  }
}

export function createSpreadLeftTexture(
  project: FolioProject,
  totalCount: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_PAGE_W;
  canvas.height = TEX_PAGE_H;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const draw = () => {
    drawArchivalPaperBase(ctx, true);

    const padLeft = 88;
    const padRight = 108; // extra inner spine gutter clearance
    const contentW = TEX_PAGE_W - padLeft - padRight;

    // 1. Project number & category — crisp uppercase muted gold label (never collides)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8A734D';
    ctx.font = '600 25px "IBM Plex Mono", monospace';
    const headerLabel = `PROJECT ${project.number} / ${String(totalCount).padStart(2, '0')}  ·  ${project.category.toUpperCase()}`;
    let curY = wrapText(ctx, headerLabel, padLeft, 92, contentW, 34);

    // Architectural rule + accent swatch
    curY += 6;
    ctx.strokeStyle = 'rgba(18, 17, 15, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padLeft, curY);
    ctx.lineTo(padLeft + contentW, curY);
    ctx.stroke();

    ctx.fillStyle = '#8A734D';
    ctx.fillRect(padLeft, curY - 2, 96, 5);

    // 2. Large editorial serif heading (auto-fit width or wrap cleanly without clipping)
    curY += 96;
    ctx.fillStyle = '#111318';
    let headingSize = 94;
    ctx.font = `500 ${headingSize}px "Fraunces", Georgia, serif`;
    if (ctx.measureText(project.name).width > contentW) {
      headingSize = 76;
      ctx.font = `500 ${headingSize}px "Fraunces", Georgia, serif`;
      curY = wrapText(ctx, project.name, padLeft, curY - 10, contentW, 88);
    } else {
      ctx.fillText(project.name, padLeft, curY);
      curY += 26;
    }

    // 3. Overview section
    curY += 34;
    ctx.fillStyle = '#8A734D';
    ctx.font = '600 25px "IBM Plex Mono", monospace';
    ctx.fillText('OVERVIEW', padLeft, curY);

    curY += 50;
    ctx.fillStyle = '#191C22';
    ctx.font = '400 39px "Inter", sans-serif';
    curY = wrapText(ctx, project.overview, padLeft, curY, contentW, 57);

    // 4. Verified Capabilities section
    curY += 34;
    ctx.strokeStyle = 'rgba(18, 17, 15, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, curY);
    ctx.lineTo(padLeft + contentW, curY);
    ctx.stroke();

    curY += 56;
    ctx.fillStyle = '#8A734D';
    ctx.font = '600 25px "IBM Plex Mono", monospace';
    ctx.fillText('VERIFIED CAPABILITIES', padLeft, curY);
    curY += 54;

    for (const feat of project.features) {
      ctx.fillStyle = '#8A734D';
      ctx.beginPath();
      ctx.arc(padLeft + 9, curY - 12, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#111318';
      ctx.font = '500 36px "Inter", sans-serif';
      curY = wrapText(ctx, feat, padLeft + 34, curY, contentW - 34, 51);
      curY += 20;
    }

    // 5. Key Technologies tags — natural vertical flow, never floating in dead space
    curY += 24;
    ctx.strokeStyle = 'rgba(18, 17, 15, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, curY);
    ctx.lineTo(padLeft + contentW, curY);
    ctx.stroke();

    curY += 54;
    ctx.fillStyle = '#8A734D';
    ctx.font = '600 25px "IBM Plex Mono", monospace';
    ctx.fillText('KEY TECHNOLOGIES', padLeft, curY);

    let pillX = padLeft;
    let pillY = curY + 28;
    ctx.font = '600 27px "IBM Plex Mono", monospace';
    for (const tech of project.stack) {
      const tw = ctx.measureText(tech).width + 48;
      if (pillX + tw > padLeft + contentW) {
        pillX = padLeft;
        pillY += 72;
      }
      ctx.fillStyle = '#ECEEF2';
      ctx.strokeStyle = '#B9A078';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, tw, 58, 29);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111318';
      ctx.fillText(tech, pillX + 24, pillY + 38);
      pillX += tw + 14;
    }

    // 6. Footer colophon
    ctx.strokeStyle = 'rgba(18, 17, 15, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, TEX_PAGE_H - 98);
    ctx.lineTo(padLeft + contentW, TEX_PAGE_H - 98);
    ctx.stroke();

    ctx.fillStyle = '#36332D';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, '') : 'DUOKARMA ARCHIVE',
      padLeft,
      TEX_PAGE_H - 52
    );
    ctx.textAlign = 'right';
    ctx.fillText(`FOLIO // ${project.number}`, padLeft + contentW, TEX_PAGE_H - 52);
  };

  draw();
  repaintWhenFontsReady(draw, tex);
  return tex;
}

export function createSpreadRightTexture(project: FolioProject): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_PAGE_W;
  canvas.height = TEX_PAGE_H;
  const ctx = canvas.getContext('2d')!;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const loaded: (HTMLImageElement | null)[] = project.screenshots.map(() => null);

  const paintPage = () => {
    drawArchivalPaperBase(ctx, false);

    const padLeft = 108; // extra inner spine gutter clearance
    const padRight = 88;
    const contentW = TEX_PAGE_W - padLeft - padRight;

    // Header
    ctx.fillStyle = '#8A734D';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('INTERFACE & VISUAL SHOWCASE', padLeft, 92);

    ctx.fillStyle = '#2B2823';
    ctx.textAlign = 'right';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.fillText(project.name, padLeft + contentW, 92);

    ctx.strokeStyle = 'rgba(18, 17, 15, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padLeft, 122);
    ctx.lineTo(padLeft + contentW, 122);
    ctx.stroke();

    const imgs = loaded.filter(Boolean) as HTMLImageElement[];
    const bodyTop = 166;
    const bodyBottom = TEX_PAGE_H - 130;
    const bodyH = bodyBottom - bodyTop; // 1304px available showcase zone

    if (project.screenshots.length <= 1) {
      // Single dominant presentation frame (~68-74% of available showcase area)
      const img = imgs[0];
      const frameX = padLeft;
      const frameW = contentW;
      const matPad = 18;
      const topBarH = 48;
      const captionBlockH = 164;
      const maxImgW = frameW - matPad * 2;
      const maxImgH = 820;

      // Exact aspect-ratio preserved size (never stretched or cropped)
      const imgAspect = img ? img.width / img.height : 1280 / 860;
      const scale = img
        ? Math.min(maxImgW / img.width, maxImgH / img.height)
        : Math.min(maxImgW / 1280, maxImgH / 860);
      const drawW = Math.round((img ? img.width : 1280) * scale);
      const drawH = Math.round(drawW / imgAspect);

      const frameH = topBarH + matPad + drawH + matPad + captionBlockH;
      const frameY = bodyTop + Math.max(0, Math.round((bodyH - frameH) * 0.42));

      // Subtle presentation frame drop shadow
      ctx.save();
      ctx.fillStyle = 'rgba(15, 13, 10, 0.11)';
      ctx.beginPath();
      ctx.roundRect(frameX + 6, frameY + 10, frameW, frameH, 16);
      ctx.fill();
      ctx.restore();

      // Presentation frame surface + crisp subtle border
      ctx.fillStyle = '#EFE9DA';
      ctx.strokeStyle = 'rgba(20, 18, 14, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 16);
      ctx.fill();
      ctx.stroke();

      // Clean frame header strip
      ctx.fillStyle = '#E5DEC9';
      ctx.beginPath();
      ctx.roundRect(frameX + 1, frameY + 1, frameW - 2, topBarH, [15, 15, 0, 0]);
      ctx.fill();

      ctx.strokeStyle = 'rgba(20, 18, 14, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(frameX, frameY + topBarH);
      ctx.lineTo(frameX + frameW, frameY + topBarH);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#8A734D';
      ctx.font = '600 20px "IBM Plex Mono", monospace';
      ctx.fillText('LIVE PRODUCT CAPTURE', frameX + 24, frameY + 31);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#36332D';
      ctx.font = '500 20px "IBM Plex Mono", monospace';
      ctx.fillText(`PLATE ${project.number}`, frameX + frameW - 24, frameY + 31);

      // Centered aspect-preserved screenshot
      const imgX = frameX + Math.round((frameW - drawW) / 2);
      const imgY = frameY + topBarH + matPad;

      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(imgX, imgY, drawW, drawH, 8);
        ctx.clip();
        ctx.drawImage(img, imgX, imgY, drawW, drawH);
        ctx.restore();

        // Crisp subtle hairline border around the screenshot itself
        ctx.strokeStyle = 'rgba(20, 18, 14, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(imgX, imgY, drawW, drawH, 8);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#E5DEC9';
        ctx.beginPath();
        ctx.roundRect(imgX, imgY, drawW, drawH, 8);
        ctx.fill();
        ctx.fillStyle = '#36332D';
        ctx.textAlign = 'center';
        ctx.font = '500 24px "IBM Plex Mono", monospace';
        ctx.fillText(`LOADING ${project.name} CAPTURE...`, imgX + drawW / 2, imgY + drawH / 2);
      }

      // Small readable caption directly below the image
      const capY = imgY + drawH + matPad;
      ctx.strokeStyle = 'rgba(20, 18, 14, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(frameX + 24, capY);
      ctx.lineTo(frameX + frameW - 24, capY);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#8A734D';
      ctx.font = '600 20px "IBM Plex Mono", monospace';
      ctx.fillText(`FIG. ${project.number}  ·  ${project.category.toUpperCase()}`, frameX + 24, capY + 42);

      ctx.fillStyle = '#191C22';
      ctx.font = '400 28px "Inter", sans-serif';
      wrapText(
        ctx,
        `${project.name} production interface — engineered with ${project.stack.slice(0, 3).join(', ')}.`,
        frameX + 24,
        capY + 86,
        frameW - 48,
        40
      );
    } else {
      // Two stacked aspect-ratio preserved frames + caption below
      const frameX = padLeft;
      const frameW = contentW;
      const matPad = 14;
      const gapY = 22;
      const captionH = 128;
      const maxSlotImgW = frameW - matPad * 2;
      const maxSlotImgH = Math.floor((bodyH - captionH - gapY - matPad * 4) / 2);

      let curY = bodyTop;
      project.screenshots.slice(0, 2).forEach((_, i) => {
        const img = loaded[i];
        const scale = img
          ? Math.min(maxSlotImgW / img.width, maxSlotImgH / img.height)
          : Math.min(maxSlotImgW / 1280, maxSlotImgH / 860);
        const drawW = Math.round((img ? img.width : 1280) * scale);
        const drawH = Math.round((img ? img.height : 860) * scale);

        const boxW = drawW + matPad * 2;
        const boxH = drawH + matPad * 2;
        const boxX = frameX + Math.round((frameW - boxW) / 2);

        ctx.fillStyle = 'rgba(15, 13, 10, 0.1)';
        ctx.beginPath();
        ctx.roundRect(boxX + 5, curY + 7, boxW, boxH, 12);
        ctx.fill();

        ctx.fillStyle = '#EFE9DA';
        ctx.strokeStyle = 'rgba(20, 18, 14, 0.22)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(boxX, curY, boxW, boxH, 12);
        ctx.fill();
        ctx.stroke();

        const imgX = boxX + matPad;
        const imgY = curY + matPad;

        if (img) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, drawW, drawH, 6);
          ctx.clip();
          ctx.drawImage(img, imgX, imgY, drawW, drawH);
          ctx.restore();

          ctx.strokeStyle = 'rgba(20, 18, 14, 0.2)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, drawW, drawH, 6);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#E5DEC9';
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, drawW, drawH, 6);
          ctx.fill();
          ctx.fillStyle = '#36332D';
          ctx.textAlign = 'center';
          ctx.font = '500 22px "IBM Plex Mono", monospace';
          ctx.fillText(`LOADING VIEW ${i + 1}...`, imgX + drawW / 2, imgY + drawH / 2);
        }

        curY += boxH + gapY;
      });

      // Small caption below stacked images
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8A734D';
      ctx.font = '600 20px "IBM Plex Mono", monospace';
      ctx.fillText(`FIG. ${project.number}  ·  PRIMARY & COMPANION VIEWS`, frameX, curY + 26);

      ctx.fillStyle = '#191C22';
      ctx.font = '400 27px "Inter", sans-serif';
      wrapText(
        ctx,
        `${project.name} — ${project.category}, engineered with ${project.stack.slice(0, 3).join(', ')}.`,
        frameX,
        curY + 66,
        frameW,
        38
      );
    }

    // Footer
    ctx.strokeStyle = 'rgba(18, 17, 15, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, TEX_PAGE_H - 98);
    ctx.lineTo(padLeft + contentW, TEX_PAGE_H - 98);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#36332D';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText('VERIFIED DUOKARMA SYSTEM', padLeft, TEX_PAGE_H - 52);

    ctx.textAlign = 'right';
    ctx.fillText(`PLATE // ${project.number}`, padLeft + contentW, TEX_PAGE_H - 52);
  };

  paintPage();
  repaintWhenFontsReady(paintPage, tex);

  project.screenshots.forEach((src, idx) => {
    const img = new Image();
    img.onload = () => {
      loaded[idx] = img;
      paintPage();
      tex.needsUpdate = true;
    };
    img.src = src;
  });

  return tex;
}

export function createClosingLeftTexture(totalProjects: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_PAGE_W;
  canvas.height = TEX_PAGE_H;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const draw = () => {
    drawNavyEndpaperBase(ctx, true);

    // Restrained double gold archival border
    ctx.strokeStyle = 'rgba(185, 160, 120, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(78, 78, TEX_PAGE_W - 178, TEX_PAGE_H - 156);

    ctx.strokeStyle = 'rgba(185, 160, 120, 0.11)';
    ctx.lineWidth = 1;
    ctx.strokeRect(94, 94, TEX_PAGE_W - 210, TEX_PAGE_H - 188);

    const midX = (TEX_PAGE_W - 22) * 0.5;
    const midY = TEX_PAGE_H * 0.46;

    // Quiet geometric diamond emblem
    ctx.save();
    ctx.translate(midX, midY);
    ctx.strokeStyle = 'rgba(185, 160, 120, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(68, 0);
    ctx.lineTo(0, 68);
    ctx.lineTo(-68, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#B9A078';
    ctx.font = 'italic 500 40px "Fraunces", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DK', 0, 14);
    ctx.restore();

    ctx.fillStyle = 'rgba(215, 188, 140, 0.85)';
    ctx.font = '500 21px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `ARCHIVAL FOLIO  //  01 — ${String(totalProjects).padStart(2, '0')}`,
      midX,
      midY + 132
    );

    ctx.fillStyle = 'rgba(242, 238, 230, 0.72)';
    ctx.font = '400 23px "Inter", sans-serif';
    ctx.fillText('Selected Production Systems', midX, midY + 174);
  };

  draw();
  repaintWhenFontsReady(draw, tex);
  return tex;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Creates the dark navy final closing page texture along with a painter
 * function so the 3D scene can animate staggered typography reveal (0..1)
 * cleanly when the reader arrives at the closing spread.
 */
export function createClosingRightTexture(): {
  texture: THREE.CanvasTexture;
  drawWithProgress: (progress: number) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_PAGE_W;
  canvas.height = TEX_PAGE_H;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const drawWithProgress = (rawProgress: number) => {
    const p = clamp01(rawProgress);
    drawNavyEndpaperBase(ctx, false);

    // Subtle dark navy inset frame
    ctx.strokeStyle = 'rgba(185, 160, 120, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(100, 78, TEX_PAGE_W - 178, TEX_PAGE_H - 156);

    const padLeft = 148;
    const padRight = 128;
    const contentW = TEX_PAGE_W - padLeft - padRight;

    // Stage 1: Eyebrow + Headline
    const s1 = easeOutCubic(clamp01(p / 0.45));
    if (s1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = s1;
      const offsetY = (1 - s1) * 26;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#B9A078';
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.fillText('EPILOGUE  //  CONTINUOUS ENGINEERING', padLeft, 236 + offsetY);

      ctx.fillStyle = '#F1F1EF';
      ctx.font = '400 84px "Fraunces", Georgia, serif';
      wrapText(
        ctx,
        'The next chapter is being engineered.',
        padLeft,
        356 + offsetY,
        contentW,
        104
      );
      ctx.restore();
    }

    // Stage 2: Base gold rule (travelling sheen mesh sits directly along y=640 in 3D)
    const s2 = easeOutCubic(clamp01((p - 0.18) / 0.4));
    if (s2 > 0.01) {
      ctx.save();
      ctx.globalAlpha = s2;
      ctx.strokeStyle = 'rgba(185, 160, 120, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padLeft, 640);
      ctx.lineTo(padLeft + contentW * s2, 640);
      ctx.stroke();
      ctx.restore();
    }

    // Stage 3: Subheading
    const s3 = easeOutCubic(clamp01((p - 0.32) / 0.4));
    if (s3 > 0.01) {
      ctx.save();
      ctx.globalAlpha = s3;
      const offsetY = (1 - s3) * 22;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#CBB591';
      ctx.font = 'italic 400 44px "Fraunces", Georgia, serif';
      wrapText(ctx, "And we're just getting started.", padLeft, 742 + offsetY, contentW, 58);
      ctx.restore();
    }

    // Stage 4: Body
    const s4 = easeOutCubic(clamp01((p - 0.48) / 0.4));
    if (s4 > 0.01) {
      ctx.save();
      ctx.globalAlpha = s4;
      const offsetY = (1 - s4) * 20;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#D5CFC2';
      ctx.font = '400 36px "Inter", sans-serif';
      wrapText(
        ctx,
        'New ideas. New platforms. New possibilities. Our work continues beyond these pages.',
        padLeft,
        858 + offsetY,
        contentW,
        56
      );
      ctx.restore();
    }

    // Stage 5: Footer
    const s5 = easeOutCubic(clamp01((p - 0.65) / 0.35));
    if (s5 > 0.01) {
      ctx.save();
      ctx.globalAlpha = s5;
      const offsetY = (1 - s5) * 14;

      ctx.strokeStyle = 'rgba(185, 160, 120, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padLeft, 1280 + offsetY);
      ctx.lineTo(padLeft + contentW, 1280 + offsetY);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F1F1EF';
      ctx.font = '600 28px "IBM Plex Mono", monospace';
      ctx.fillText('DUOKARMA', padLeft, 1344 + offsetY);

      ctx.fillStyle = '#CBB591';
      ctx.font = '500 23px "IBM Plex Mono", monospace';
      ctx.fillText('YOUR VISION, ENGINEERED.', padLeft, 1390 + offsetY);

      ctx.fillStyle = '#AAB4C2';
      ctx.font = '500 21px "IBM Plex Mono", monospace';
      ctx.fillText('END OF FOLIO · MORE IN DEVELOPMENT', padLeft, 1458 + offsetY);
      ctx.restore();
    }

    texture.needsUpdate = true;
  };

  drawWithProgress(1);
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      drawWithProgress(1);
    });
  }

  return { texture, drawWithProgress };
}
