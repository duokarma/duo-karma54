import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig(() => {
  const aliasReplacement = path.resolve(__dirname, './src');

  const realViteClientPath = path.resolve(__dirname, 'node_modules/vite/dist/client/client.mjs').replaceAll('\\', '/');
  const realViteEnvPath = path.resolve(__dirname, 'node_modules/vite/dist/client/env.mjs').replaceAll('\\', '/');
  let clientInjectTransform: ((this: any, code: string, id: string, options?: any) => any) | null = null;

  return {
    plugins: [
    {
      name: 'vite-dollar-path-fix',
      apply: 'serve',
      configResolved(config) {
        const plugin = config.plugins.find((p) => p.name === 'vite:client-inject');
        const hook = plugin?.transform;
        clientInjectTransform = typeof hook === 'function' ? hook : hook?.handler ?? null;
      },
      async load(id) {
        // Vite's built-in RegExp aliases (/@vite/client, /@vite/env) collapse `$$$` -> `$$`
        // when the workspace path contains `$` (e.g. C:\$$$\...). Supply the real file when collapsed.
        const cleanId = id.split('?')[0];
        if (cleanId.endsWith('/node_modules/vite/dist/client/client.mjs') && !fs.existsSync(cleanId)) {
          return await fs.promises.readFile(realViteClientPath, 'utf8');
        }
        if (cleanId.endsWith('/node_modules/vite/dist/client/env.mjs') && !fs.existsSync(cleanId)) {
          return await fs.promises.readFile(realViteEnvPath, 'utf8');
        }
      },
      transform(code, id, options) {
        const cleanId = id.split('?')[0];
        if (!clientInjectTransform) return null;
        if (cleanId.endsWith('/node_modules/vite/dist/client/client.mjs') && !fs.existsSync(cleanId)) {
          return clientInjectTransform.call(this, code, realViteClientPath, options);
        }
        if (cleanId.endsWith('/node_modules/vite/dist/client/env.mjs') && !fs.existsSync(cleanId)) {
          return clientInjectTransform.call(this, code, realViteEnvPath, options);
        }
        return null;
      },
    },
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
