import { useSyncExternalStore } from 'react';

export interface RenderDiagnosticsSnapshot {
  webglSupported: boolean | null;
  webglVersion: string | null;
  gpuRenderer: string | null;
  contextLostCount: number;
  lastContextEvent: string | null;
  silkCurtainStatus: 'idle' | 'canvas' | 'css-fallback' | 'completed' | 'error';
  folio3dStatus: 'idle' | 'webgl' | '2d-fallback' | 'context-lost' | 'error';
  crystalStatus: 'idle' | 'webgl' | 'fallback' | 'context-lost' | 'error';
  fps: number;
  errors: string[];
}

const state: RenderDiagnosticsSnapshot = {
  webglSupported: null,
  webglVersion: null,
  gpuRenderer: null,
  contextLostCount: 0,
  lastContextEvent: null,
  silkCurtainStatus: 'idle',
  folio3dStatus: 'idle',
  crystalStatus: 'idle',
  fps: 0,
  errors: [],
};

const listeners = new Set<() => void>();
let snapshot: RenderDiagnosticsSnapshot = { ...state };

function emit() {
  snapshot = { ...state, errors: [...state.errors] };
  listeners.forEach((l) => l());
}

export function updateRenderDiagnostics(partial: Partial<RenderDiagnosticsSnapshot>) {
  if (!import.meta.env.DEV) return;
  Object.assign(state, partial);
  emit();
}

export function recordRenderError(source: string, err: unknown) {
  if (!import.meta.env.DEV) return;
  const msg = err instanceof Error ? err.message : String(err);
  state.errors = [`[${source}] ${msg}`, ...state.errors].slice(0, 8);
  emit();
}

export function recordWebGLContextEvent(source: string, type: 'lost' | 'restored') {
  if (!import.meta.env.DEV) return;
  if (type === 'lost') state.contextLostCount += 1;
  state.lastContextEvent = `${source}: ${type} (${new Date().toLocaleTimeString()})`;
  emit();
}

export function useRenderDiagnostics(): RenderDiagnosticsSnapshot {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => snapshot,
    () => snapshot
  );
}

/**
 * Probes WebGL2/WebGL1 availability without leaking a persistent WebGL context.
 */
export function probeWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    const gl =
      gl2 ||
      (canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      updateRenderDiagnostics({ webglSupported: false, webglVersion: null, gpuRenderer: null });
      return false;
    }

    if (import.meta.env.DEV) {
      let renderer: string | null = null;
      try {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
        }
      } catch {
        // Ignore restricted renderer info
      }
      updateRenderDiagnostics({
        webglSupported: true,
        webglVersion: gl2 ? 'WebGL 2' : 'WebGL 1',
        gpuRenderer: renderer,
      });
    }

    // Release the temporary context immediately so we do not exhaust browser context limits.
    try {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore if extension is unavailable
    }
    return true;
  } catch (err) {
    recordRenderError('WebGLProbe', err);
    updateRenderDiagnostics({ webglSupported: false, webglVersion: null, gpuRenderer: null });
    return false;
  }
}
