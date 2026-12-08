import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const BLOCKED_SEGMENT_RE = /(?:^|\/)(?:\.(?!well-known(?:\/|$))[^/]*|backups?|dumps?|db[-_]?backups?|server)(?:\/|$)/i;
const BLOCKED_EXT_RE = /\.(?:env|sql|bak|backup|old|orig|tmp|swp|log|pem|key|crt|p12|zip|tar|gz|tgz|7z|rar)$/i;

function hardenedDevGuard(): Plugin {
  return {
    name: 'rk-hardened-dev-guard',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqMeta = req as { originalUrl?: string; url?: string };
        const rawUrl = (reqMeta.originalUrl || reqMeta.url || '/').split('?')[0];
        let decodedPath = rawUrl;
        try {
          decodedPath = decodeURIComponent(rawUrl);
        } catch {
          res.statusCode = 400;
          res.end('Bad Request');
          return;
        }

        // Allow Vite internal module endpoints (/@vite, /@react-refresh, /src/*, /node_modules/.vite/*)
        const isViteInternal =
          decodedPath.startsWith('/@') ||
          decodedPath.startsWith('/src/') ||
          decodedPath.startsWith('/node_modules/.vite/');

        if (!isViteInternal && (BLOCKED_SEGMENT_RE.test(decodedPath) || BLOCKED_EXT_RE.test(decodedPath))) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Access denied.' }));
          return;
        }

        // Block directory listing style trailing-slash requests to public static folders
        if (/^\/images\/?$/i.test(decodedPath)) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Directory listing is disabled.' }));
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [hardenedDevGuard(), react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        xfwd: true,
      },
    },
  },
});
