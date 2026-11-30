import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { pwaManifest, pwaWorkbox } from './src/lib/pwa-config';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      // Rejestracjąc service worker ręcznie przez `virtual:pwa-register`, nie dokładujemy
      // własnego skryptu rejestrującego — inaczej powstałyby dwa niezależne workery.
      injectRegister: null,
      manifest: pwaManifest,
      workbox: pwaWorkbox,
      devOptions: { enabled: false },
    }),
  ],
  server: { host: '127.0.0.1' },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
