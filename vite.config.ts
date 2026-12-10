import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isDev = command === 'serve';
  const srcPath = path.resolve(__dirname, './src');
  const aliasReplacement = isDev ? srcPath.replaceAll('$', '$$$$') : srcPath;

  return {
    plugins: [
    react(),
    tailwindcss(),
    {
      name: 'configure-response-headers',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url) {
            const url = new URL(req.url, 'http://localhost');
            if (url.pathname === '/api/ai' && req.method === 'POST') {
              let body = '';
              req.on('data', (chunk) => { body += chunk; });
              req.on('end', async () => {
                try {
                  const dotenv = await import('dotenv');
                  dotenv.config({ path: path.resolve(__dirname, '.env.local') });
                  const mod = await server.ssrLoadModule('/api/ai.ts');
                  const handler = mod.default;

                  const reqMock = {
                    method: 'POST',
                    headers: req.headers,
                    body: JSON.parse(body || '{}'),
                  };

                  const resMock = {
                    statusCode: 200,
                    headers: {} as Record<string, string>,
                    setHeader(name: string, val: string) {
                      this.headers[name] = val;
                      res.setHeader(name, val);
                    },
                    status(code: number) {
                      this.statusCode = code;
                      res.statusCode = code;
                      return this;
                    },
                    json(data: any) {
                      res.statusCode = this.statusCode;
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify(data));
                    },
                    end() {
                      res.end();
                    },
                  };

                  await handler(reqMock, resMock);
                } catch (err: any) {
                  console.error('Vite /api/ai error:', err);
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: err.message || 'Internal dev server error' }));
                }
              });
              return;
            }

            if (url.pathname === '/api/upload') {
              let body = '';
              req.on('data', (chunk) => { body += chunk; });
              req.on('end', async () => {
                try {
                  const dotenv = await import('dotenv');
                  dotenv.config({ path: path.resolve(__dirname, '.env.local') });
                  const mod = await server.ssrLoadModule('/api/upload.ts');
                  const handler = mod.default;

                  const reqMock = {
                    method: req.method,
                    headers: req.headers,
                    body: body ? JSON.parse(body) : {},
                    query: Object.fromEntries(url.searchParams),
                  };

                  const resMock = {
                    statusCode: 200,
                    headers: {} as Record<string, string>,
                    setHeader(name: string, val: string) {
                      this.headers[name] = val;
                      res.setHeader(name, val);
                    },
                    status(code: number) {
                      this.statusCode = code;
                      res.statusCode = code;
                      return this;
                    },
                    json(data: any) {
                      res.statusCode = this.statusCode;
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify(data));
                    },
                    end(data?: any) {
                      if (data) res.end(data);
                      else res.end();
                    },
                  };

                  await handler(reqMock, resMock);
                } catch (err: any) {
                  console.error('Vite /api/upload error:', err);
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: err.message || 'Internal dev server error' }));
                }
              });
              return;
            }
          }
          next();
        });
      }
    },
    // Generates dist/stats.html — open it in a browser after `npm run build`
    // to see the treemap of every module. `open: false` so it doesn't pop up
    // automatically during CI builds.
    visualizer({
      filename: 'dist/stats.html',
      gzipSize: true,
      brotliSize: true,
      open: false,
    }),
  ],
  resolve: {
    alias: [
      {
        find: '@',
        replacement: aliasReplacement,
      },
    ],
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          // ── Heavy graphics stack (three.js, R3F, drei) ─────────────────
          if (id.includes('three') || id.includes('@react-three')) {
            return 'vendor-three';
          }
          // ── Charting (recharts + d3 transitive deps) ───────────────────
          if (id.includes('recharts') || id.includes('d3-')) {
            return 'vendor-charts';
          }
          // ── Framer Motion ──────────────────────────────────────────────
          if (id.includes('framer-motion')) {
            return 'vendor-motion';
          }
          // ── Radix UI primitives ────────────────────────────────────────
          if (id.includes('@radix-ui')) {
            return 'vendor-radix';
          }
          // ── Dashboard-only dependencies ────────────────────────────────
          // These are bundled by the lazy dashboard-shell chunk, but explicit
          // grouping keeps them out of any shared chunk that the marketing
          // page might otherwise pull in.
          if (
            id.includes('@tanstack/react-query') ||
            id.includes('@supabase/supabase-js') ||
            id.includes('react-hook-form') ||
            id.includes('@hookform/resolvers') ||
            id.includes('zod') ||
            id.includes('/node_modules/cmdk/')
          ) {
            return 'vendor-dashboard';
          }
        },
      },
    },
  },
};
});
