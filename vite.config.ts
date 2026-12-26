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
        const handleDevApiRoute = (
          req: any,
          res: any,
          url: URL,
          modulePath: string,
          includeQuery = false
        ) => {
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => { chunks.push(Buffer.from(chunk)); });
          req.on('end', async () => {
            try {
              const dotenv = await import('dotenv');
              dotenv.config({ path: path.resolve(__dirname, '.env.local') });
              const mod = await server.ssrLoadModule(modulePath);
              const handler = mod.default;
              const rawBody = Buffer.concat(chunks).toString('utf8');

              const reqMock: any = {
                method: req.method,
                headers: req.headers,
                socket: req.socket,
                body: rawBody ? JSON.parse(rawBody) : {},
              };
              if (includeQuery) {
                reqMock.query = Object.fromEntries(url.searchParams);
              }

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
              console.error(`Vite ${url.pathname} error:`, err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Internal dev server error' }));
            }
          });
        };

        server.middlewares.use(async (req, res, next) => {
          if (req.url) {
            const url = new URL(req.url, 'http://localhost');
            if (url.pathname === '/api/chat') {
              handleDevApiRoute(req, res, url, '/api/chat.mjs', true);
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
          // ── Framer Motion ──────────────────────────────────────────────
          if (id.includes('framer-motion')) {
            return 'vendor-motion';
          }
          // ── React core (long-term cacheable across deploys) ────────────
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
};
});
