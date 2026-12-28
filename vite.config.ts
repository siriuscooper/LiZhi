import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * 构建结束时为 dist/sw.js 自动注入唯一版本戳与全部 dist/assets 分包清单，
 * 确保每次发版自动清理旧哈希缓存，并在后台静默预缓存工作台与文书模板实现真·全离线可用
 */
function autoVersionServiceWorker(): Plugin {
  return {
    name: 'lizhi-auto-version-sw',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const assetsDir = path.join(distDir, 'assets');
      const precacheAssets: string[] = [];
      if (fs.existsSync(assetsDir)) {
        for (const name of fs.readdirSync(assetsDir)) {
          if (/\.(js|css)$/i.test(name)) {
            precacheAssets.push(`./assets/${name}`);
          }
        }
      }

      const version = Date.now().toString(36);
      const raw = fs.readFileSync(swPath, 'utf-8');
      const next = raw
        .replace(/__BUILD_VERSION__/g, version)
        .replace(
          '/* __PRECACHE_ASSETS__ */ []',
          JSON.stringify(precacheAssets),
        );
      fs.writeFileSync(swPath, next, 'utf-8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), autoVersionServiceWorker()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('src/generated/knowledge-templates.json')) {
            return 'knowledge-templates';
          }
          if (
            id.includes('src/generated/knowledge-core.json') ||
            id.includes('src/generated/knowledge.json')
          ) {
            return 'knowledge-bundle';
          }
          if (id.includes('node_modules/react')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
        },
      },
    },
  },
});
