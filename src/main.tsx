import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation, MotionConfig } from 'framer-motion'
import './index.css'
import App, { preloadRouteChunk } from './App.tsx'
// Reload once if a dynamically imported chunk fails after a new deploy; otherwise let RouteErrorBoundary render
window.addEventListener('vite:preloadError', (event) => {
  try {
    const key = 'dk_preload_reloaded';
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.reload();
      return;
    }
  } catch {
    // Ignore storage errors and let RouteErrorBoundary handle it
  }
  event.preventDefault();
});

preloadRouteChunk(window.location.pathname)
  .catch(() => {})
  .finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </LazyMotion>
    </StrictMode>,
  )
});
