import * as THREE from 'three';
import type { FolioProject } from './folio-projects';

const COVER_W = 960;
const COVER_H = 1154;
export const TEX_PAGE_W = 1325;
export const TEX_PAGE_H = 1600;
const PAGE_CANVAS_SCALE = 2;

function createHiResPageCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(TEX_PAGE_W * PAGE_CANVAS_SCALE);
  canvas.height = Math.round(TEX_PAGE_H * PAGE_CANVAS_SCALE);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(PAGE_CANVAS_SCALE, PAGE_CANVAS_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}

function drawBuckramLinen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseTop: string,
  baseBottom: string
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, baseTop);
  grad.addColorStop(0.55, '#1D1B18');
  grad.addColorStop(1, baseBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.016)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(181,155,116,0.014)';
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
    grad.addColorStop(0, '#25221E');
    grad.addColorStop(0.84, '#201D1A');
    grad.addColorStop(0.95, '#181613');
    grad.addColorStop(1, '#12100E');
  } else {
    grad.addColorStop(0, '#12100E');
    grad.addColorStop(0.05, '#181613');
    grad.addColorStop(0.16, '#201D1A');
    grad.addColorStop(1, '#25221E');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TEX_PAGE_W, TEX_PAGE_H);

  // Subtle warm ambient radial tone
  const glow = ctx.createRadialGradient(
    TEX_PAGE_W * 0.5,
    TEX_PAGE_H * 0.36,
    40,
    TEX_PAGE_W * 0.5,
    TEX_PAGE_H * 0.36,
    TEX_PAGE_W * 0.65
  );
  glow.addColorStop(0, 'rgba(181, 155, 116, 0.065)');
  glow.addColorStop(1, 'rgba(181, 155, 116, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, TEX_PAGE_W, TEX_PAGE_H);

  // Fine subtle linen grain
  ctx.strokeStyle = 'rgba(255,255,255,0.012)';
  ctx.lineWidth = 1;
  for (let y = 0; y < TEX_PAGE_H; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(TEX_PAGE_W, y);
    ctx.stroke();
  }
}

export function createSoftBookShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 128, 24, 256, 128, 240);
  grad.addColorStop(0, 'rgba(42, 36, 28, 0.42)');
  grad.addColorStop(0.5, 'rgba(42, 36, 28, 0.18)');
  grad.addColorStop(1, 'rgba(42, 36, 28, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
    drawBuckramLinen(ctx, COVER_W, COVER_H, '#25231F', '#181614');

    // Realistic spine crease indentation shadow
    const spineGrad = ctx.createLinearGradient(0, 0, 52, 0);
    spineGrad.addColorStop(0, 'rgba(0,0,0,0.55)');
    spineGrad.addColorStop(0.38, 'rgba(181,155,116,0.12)');
    spineGrad.addColorStop(0.66, 'rgba(0,0,0,0.35)');
    spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 52, COVER_H);

    // Single restrained debossed inset rule
    ctx.strokeStyle = 'rgba(181,155,116,0.26)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(76, 68, COVER_W - 134, COVER_H - 136);

    const midX = COVER_W * 0.52;

    ctx.fillStyle = 'rgba(181,155,116,0.85)';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SELECTED WORK', midX, 178);

    // Clean centered emblem without oversized ornamental frames
    if (loadedLogo) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(midX - 44, 340, 88, 88, 12);
      ctx.clip();
      ctx.drawImage(loadedLogo, midX - 44, 340, 88, 88);
      ctx.restore();
    } else {
      ctx.fillStyle = '#B59B74';
      ctx.font = 'italic 500 46px "Fraunces", Georgia, serif';
      ctx.fillText('DK', midX, 400);
    }

    ctx.fillStyle = '#F5F1E8';
    ctx.font = '400 66px "Fraunces", Georgia, serif';
    ctx.fillText('DuoKarma', midX, 558);

    ctx.strokeStyle = 'rgba(181,155,116,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(midX - 56, 600);
    ctx.lineTo(midX + 56, 600);
    ctx.stroke();

    ctx.fillStyle = '#C6BEB0';
    ctx.font = '400 22px "Inter", sans-serif';
    ctx.fillText('Engineering Folio', midX, 652);

    ctx.fillStyle = 'rgba(181,155,116,0.68)';
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText('DUOKARMA STUDIO', midX, 992);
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
    drawBuckramLinen(ctx, COVER_W, COVER_H, '#25231F', '#181614');

    ctx.strokeStyle = 'rgba(181,155,116,0.24)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(56, 56, COVER_W - 112, COVER_H - 112);

    ctx.fillStyle = '#B59B74';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DUOKARMA  ·  YOUR VISION, ENGINEERED.', COVER_W / 2, COVER_H / 2 - 12);

    ctx.fillStyle = '#C6BEB0';
    ctx.font = '400 16px "IBM Plex Mono", monospace';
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

  drawBuckramLinen(ctx, 128, COVER_H, '#25231F', '#181614');

  ctx.fillStyle = 'rgba(181,155,116,0.5)';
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
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.88, '#FBFBF9');
    grad.addColorStop(0.96, '#F2F0EC');
    grad.addColorStop(1, '#E6E3DC');
  } else {
    grad.addColorStop(0, '#E6E3DC');
    grad.addColorStop(0.04, '#F2F0EC');
    grad.addColorStop(0.12, '#FBFBF9');
    grad.addColorStop(1, '#FFFFFF');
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
  const { canvas, ctx } = createHiResPageCanvas();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;

  const draw = () => {
    drawArchivalPaperBase(ctx, true);

    const padX = 96;
    const contentW = TEX_PAGE_W - padX * 2;
    const num = parseInt(project.number, 10) || 1;
    const leftPageNo = String(num * 2 - 1).padStart(2, '0');

    // 1. Aligned top eyebrow header (single-line grid matching right page)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6B5332';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    const eyebrowPrefix = `PROJECT ${project.number} / ${String(totalCount).padStart(2, '0')}`;
    ctx.fillText(eyebrowPrefix, padX, 92);

    const prefixW = ctx.measureText(eyebrowPrefix).width;
    ctx.fillStyle = '#2C2A26';
    ctx.font = '500 25px "IBM Plex Mono", monospace';
    ctx.fillText(`  ·  ${project.category.toUpperCase()}`, padX + prefixW, 92);

    // Aligned header rule (y = 122 on both pages)
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, 122);
    ctx.lineTo(padX + contentW, 122);
    ctx.stroke();

    ctx.fillStyle = '#6B5332';
    ctx.fillRect(padX, 120, 84, 4);

    // 2. Prominent serif heading
    let curY = 212;
    ctx.fillStyle = '#141311';
    let headingSize = 96;
    ctx.font = `600 ${headingSize}px "Fraunces", Georgia, serif`;
    if (ctx.measureText(project.name).width > contentW) {
      headingSize = 78;
      ctx.font = `600 ${headingSize}px "Fraunces", Georgia, serif`;
      curY = wrapText(ctx, project.name, padX, curY - 6, contentW, 90);
      curY += 14;
    } else {
      ctx.fillText(project.name, padX, curY);
      curY += 44;
    }

    // 3. Overview section
    curY += 18;
    ctx.fillStyle = '#6B5332';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText('OVERVIEW', padX, curY);

    curY += 50;
    ctx.fillStyle = '#1A1917';
    ctx.font = '500 41px "Inter", sans-serif';
    curY = wrapText(ctx, project.overview, padX, curY, contentW, 58);

    // 4. Verified Capabilities
    curY += 30;
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, curY);
    ctx.lineTo(padX + contentW, curY);
    ctx.stroke();

    curY += 50;
    ctx.fillStyle = '#6B5332';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText('CAPABILITIES', padX, curY);
    curY += 52;

    for (const feat of project.features) {
      ctx.fillStyle = '#6B5332';
      ctx.beginPath();
      ctx.arc(padX + 9, curY - 12, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#141311';
      ctx.font = '500 38px "Inter", sans-serif';
      curY = wrapText(ctx, feat, padX + 34, curY, contentW - 34, 54);
      curY += 20;
    }

    // 5. Key Technologies aligned tags
    curY += 18;
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, curY);
    ctx.lineTo(padX + contentW, curY);
    ctx.stroke();

    curY += 48;
    ctx.fillStyle = '#6B5332';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText('KEY TECHNOLOGIES', padX, curY);

    let pillX = padX;
    let pillY = curY + 26;
    ctx.font = '600 27px "IBM Plex Mono", monospace';
    for (const tech of project.stack) {
      const tw = ctx.measureText(tech).width + 46;
      if (pillX + tw > padX + contentW) {
        pillX = padX;
        pillY += 68;
      }
      ctx.fillStyle = '#EFE9DC';
      ctx.strokeStyle = 'rgba(107, 83, 50, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, tw, 54, 27);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#141311';
      ctx.textAlign = 'left';
      ctx.fillText(tech, pillX + 23, pillY + 36);
      pillX += tw + 14;
    }

    // 6. Consistent footer & page number (aligned with right page)
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, TEX_PAGE_H - 104);
    ctx.lineTo(padX + contentW, TEX_PAGE_H - 104);
    ctx.stroke();

    ctx.fillStyle = '#24221F';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, '') : 'DUOKARMA ARCHIVE',
      padX,
      TEX_PAGE_H - 56
    );
    ctx.textAlign = 'right';
    ctx.fillText(`PAGE ${leftPageNo}`, padX + contentW, TEX_PAGE_H - 56);
  };

  draw();
  repaintWhenFontsReady(draw, tex);
  return tex;
}

export function createSpreadRightTexture(project: FolioProject): THREE.CanvasTexture {
  const { canvas, ctx } = createHiResPageCanvas();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;

  const loaded: (HTMLImageElement | null)[] = project.screenshots.map(() => null);

  const paintPage = () => {
    drawArchivalPaperBase(ctx, false);

    const padX = 88;
    const contentW = TEX_PAGE_W - padX * 2;
    const num = parseInt(project.number, 10) || 1;
    const rightPageNo = String(num * 2).padStart(2, '0');

    // Aligned top header matching left page (baseline y = 92, rule y = 122)
    ctx.fillStyle = '#6B5332';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('INTERFACE & VISUAL SHOWCASE', padX, 92);

    ctx.fillStyle = '#141311';
    ctx.textAlign = 'right';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText(`${project.number} · ${project.name}`, padX + contentW, 92);

    ctx.strokeStyle = 'rgba(26, 25, 23, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, 122);
    ctx.lineTo(padX + contentW, 122);
    ctx.stroke();

    ctx.fillStyle = '#6B5332';
    ctx.fillRect(padX, 120, 84, 4);

    const imgs = loaded.filter(Boolean) as HTMLImageElement[];
    const bodyTop = 160;
    const bodyBottom = TEX_PAGE_H - 132;
    const bodyH = bodyBottom - bodyTop;

    if (project.screenshots.length <= 1) {
      const img = imgs[0];
      const frameX = padX;
      const frameW = contentW;
      const matPad = 14;
      const captionBlockH = 126;
      const maxImgW = frameW - matPad * 2;
      const maxImgH = 980;

      const imgAspect = img ? img.width / img.height : 1280 / 860;
      const scale = img
        ? Math.min(maxImgW / img.width, maxImgH / img.height)
        : Math.min(maxImgW / 1280, maxImgH / 860);
      const drawW = Math.round((img ? img.width : 1280) * scale);
      const drawH = Math.round(drawW / imgAspect);

      const frameH = matPad + drawH + matPad + captionBlockH;
      const frameY = bodyTop + Math.max(0, Math.round((bodyH - frameH) * 0.38));

      // Soft natural frame shadow
      ctx.save();
      ctx.fillStyle = 'rgba(26, 25, 23, 0.08)';
      ctx.beginPath();
      ctx.roundRect(frameX + 4, frameY + 8, frameW, frameH, 14);
      ctx.fill();
      ctx.restore();

      // Clean warm archival frame
      ctx.fillStyle = '#F3EDE0';
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 14);
      ctx.fill();
      ctx.stroke();

      // Aspect-preserved screenshot
      const imgX = frameX + Math.round((frameW - drawW) / 2);
      const imgY = frameY + matPad;

      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(imgX, imgY, drawW, drawH, 8);
        ctx.clip();
        ctx.drawImage(img, imgX, imgY, drawW, drawH);
        ctx.restore();

        ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(imgX, imgY, drawW, drawH, 8);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#EAE2D2';
        ctx.beginPath();
        ctx.roundRect(imgX, imgY, drawW, drawH, 8);
        ctx.fill();
        ctx.fillStyle = '#2C2A26';
        ctx.textAlign = 'center';
        ctx.font = '500 22px "IBM Plex Mono", monospace';
        ctx.fillText(`LOADING ${project.name} CAPTURE...`, imgX + drawW / 2, imgY + drawH / 2);
      }

      // Clean caption below screenshot
      const capY = imgY + drawH + matPad;
      ctx.strokeStyle = 'rgba(26, 25, 23, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(frameX + matPad, capY);
      ctx.lineTo(frameX + frameW - matPad, capY);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6B5332';
      ctx.font = '600 24px "IBM Plex Mono", monospace';
      ctx.fillText(`FIG. ${project.number}  ·  ${project.category.toUpperCase()}`, frameX + matPad, capY + 42);

      ctx.fillStyle = '#1A1917';
      ctx.font = '500 32px "Inter", sans-serif';
      wrapText(
        ctx,
        `${project.name} production interface — engineered with ${project.stack.slice(0, 3).join(', ')}.`,
        frameX + matPad,
        capY + 86,
        frameW - matPad * 2,
        44
      );
    } else {
      const frameX = padX;
      const frameW = contentW;
      const matPad = 12;
      const gapY = 20;
      const captionH = 114;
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

        ctx.fillStyle = 'rgba(26, 25, 23, 0.08)';
        ctx.beginPath();
        ctx.roundRect(boxX + 4, curY + 6, boxW, boxH, 12);
        ctx.fill();

        ctx.fillStyle = '#F3EDE0';
        ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
        ctx.lineWidth = 1.5;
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

          ctx.strokeStyle = 'rgba(26, 25, 23, 0.16)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, drawW, drawH, 6);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#EAE2D2';
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, drawW, drawH, 6);
          ctx.fill();
          ctx.fillStyle = '#2C2A26';
          ctx.textAlign = 'center';
          ctx.font = '500 22px "IBM Plex Mono", monospace';
          ctx.fillText(`LOADING VIEW ${i + 1}...`, imgX + drawW / 2, imgY + drawH / 2);
        }

        curY += boxH + gapY;
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6B5332';
      ctx.font = '600 24px "IBM Plex Mono", monospace';
      ctx.fillText(`FIG. ${project.number}  ·  PRIMARY & COMPANION VIEWS`, frameX, curY + 24);

      ctx.fillStyle = '#1A1917';
      ctx.font = '500 30px "Inter", sans-serif';
      wrapText(
        ctx,
        `${project.name} — ${project.category}, engineered with ${project.stack.slice(0, 3).join(', ')}.`,
        frameX,
        curY + 66,
        frameW,
        42
      );
    }

    // Aligned Footer & page number
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, TEX_PAGE_H - 104);
    ctx.lineTo(padX + contentW, TEX_PAGE_H - 104);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#24221F';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.fillText('DUOKARMA ENGINEERING FOLIO', padX, TEX_PAGE_H - 56);

    ctx.textAlign = 'right';
    ctx.fillText(`PAGE ${rightPageNo}`, padX + contentW, TEX_PAGE_H - 56);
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
  const { canvas, ctx } = createHiResPageCanvas();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;

  let loadedLogo: HTMLImageElement | null = null;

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

    if (loadedLogo) {
      const boxSize = 148;
      const boxX = midX - boxSize / 2;
      const boxY = midY - boxSize / 2 - 4;
      const zoom = 1.12;
      const drawSize = boxSize * zoom;
      const offset = (drawSize - boxSize) / 2;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxSize, boxSize, 18);
      ctx.clip();
      ctx.drawImage(loadedLogo, boxX - offset, boxY - offset, drawSize, drawSize);
      ctx.restore();

      ctx.strokeStyle = 'rgba(185, 160, 120, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxSize, boxSize, 18);
      ctx.stroke();
    } else {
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
    }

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

  const logoImg = new Image();
  logoImg.onload = () => {
    loadedLogo = logoImg;
    draw();
    tex.needsUpdate = true;
  };
  logoImg.src = '/duokarma-emblem.png';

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
  const { canvas, ctx } = createHiResPageCanvas();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;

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
