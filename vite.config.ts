import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const CESIUM_BUILD_DIR = path.resolve(import.meta.dirname, 'node_modules/cesium/Build/Cesium');
const CESIUM_ASSET_FOLDERS = ['Assets', 'ThirdParty', 'Widgets', 'Workers'] as const;

const MIME_TYPES: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ktx2': 'image/ktx2',
  '.glb': 'model/gltf-binary',
};

export default defineConfig(() => {
  const rawBase = process.env.VITE_BASE_PATH || '/';
  const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cesiumBase = `${basePath === '/' ? '' : basePath.replace(/\/$/, '')}/cesium`;

  return {
    base: basePath,
    define: {
      CESIUM_BASE_URL: JSON.stringify(cesiumBase),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'cesium-static-assets',
        configureServer(server) {
          server.middlewares.use('/cesium', (req, res, next) => {
            const cleanUrl = (req.url || '/').split('?')[0];
            const safeRel = path.normalize(cleanUrl).replace(/^(\.\.(\/|\\|$))+/, '');
            const fullPath = path.join(CESIUM_BUILD_DIR, safeRel);
            if (fullPath.startsWith(CESIUM_BUILD_DIR) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
              const ext = path.extname(fullPath).toLowerCase();
              res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
              fs.createReadStream(fullPath).pipe(res);
              return;
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distCesium = path.resolve(import.meta.dirname, 'dist/cesium');
          if (!fs.existsSync(CESIUM_BUILD_DIR)) return;
          for (const folder of CESIUM_ASSET_FOLDERS) {
            const srcFolder = path.join(CESIUM_BUILD_DIR, folder);
            const destFolder = path.join(distCesium, folder);
            if (fs.existsSync(srcFolder)) {
              fs.cpSync(srcFolder, destFolder, { recursive: true, force: true });
            }
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, plus 404.html SPA fallback for GitHub Pages.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const distIndex = path.join(distDir, 'index.html');
          const dist404 = path.join(distDir, '404.html');
          if (fs.existsSync(distIndex)) {
            fs.copyFileSync(distIndex, dist404);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
