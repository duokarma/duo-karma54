import { useEffect, useState } from 'react';
import { updateRenderDiagnostics, useRenderDiagnostics } from '@/lib/render-diagnostics';

/**
 * Development-only diagnostics overlay for inspecting WebGL, GPU context,
 * FPS, active fallbacks, and rendering errors. Excluded in production builds.
 */
export function RenderDiagnosticsOverlay() {
  const diag = useRenderDiagnostics();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!import.meta.env.DEV || !open) return;
    let rafId = 0;
    let frames = 0;
    let lastSample = performance.now();

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= 500) {
        updateRenderDiagnostics({ fps: Math.round((frames * 1000) / elapsed) });
        frames = 0;
        lastSample = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[9998] font-mono text-[11px] select-text">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-2.5 py-1 rounded-full bg-[#111318]/90 text-[#E6D2AF] border border-[#B9A078]/40 shadow-lg cursor-pointer hover:bg-[#191C22]"
        >
          GPU Diag {diag.errors.length > 0 ? `(${diag.errors.length} err)` : ''}
        </button>
      ) : (
        <div className="w-[310px] rounded-xl bg-[#111318]/95 text-[#F1F1EF] border border-[#B9A078]/35 p-3 shadow-2xl space-y-1.5">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1">
            <span className="text-[#E6D2AF] font-semibold">Render Diagnostics (DEV)</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-white/60 hover:text-white cursor-pointer px-1"
            >
              ×
            </button>
          </div>
          <div>WebGL: {diag.webglSupported === null ? 'unprobed' : diag.webglSupported ? diag.webglVersion : 'unavailable'}</div>
          {diag.gpuRenderer && <div className="truncate text-white/75" title={diag.gpuRenderer}>GPU: {diag.gpuRenderer}</div>}
          <div>FPS: {diag.fps || '—'}</div>
          <div>Curtain: {diag.silkCurtainStatus}</div>
          <div>Folio 3D: {diag.folio3dStatus}</div>
          <div>Crystal: {diag.crystalStatus}</div>
          <div>Context Lost: {diag.contextLostCount} {diag.lastContextEvent ? `(${diag.lastContextEvent})` : ''}</div>
          {diag.errors.length > 0 && (
            <div className="pt-1 border-t border-white/10 text-[#FDA4AF] space-y-0.5 max-h-24 overflow-y-auto">
              {diag.errors.map((e, i) => (
                <div key={i} className="break-words">{e}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
