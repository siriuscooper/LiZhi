import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// React 接管渲染后清理首屏内联骨架样式，保持运行时 DOM 零冗余
document.getElementById('lz-boot-style')?.remove();

// 仅在生产构建中注册纯本地 PWA 离线缓存 Service Worker，避免影响本地热更新开发
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // 忽略不支持或隐私模式限制
    });
  });
}
