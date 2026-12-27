import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * 构建结束时为 dist/sw.js 自动注入唯一版本戳，确保每次发版自动清理旧哈希缓存
 */
function autoVersionServiceWorker(): Plugin {
  return {
    name: 'lizhi-auto-version-sw',
    apply: 'build',
    closeBundle() {
      const swPath = path.resolve(process.cwd(), 'dist', 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const version = Date.now().toString(36);
      const raw = fs.readFileSync(swPath, 'utf-8');
      fs.writeFileSync(
        swPath,
        raw.replace(/__BUILD_VERSION__/g, version),
        'utf-8',
      );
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
