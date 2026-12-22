import { defineConfig } from '@playwright/test';

/** Tests en vrai navigateur, sur le site construit (`npm run build` d'abord). CHROMIUM_PATH : utiliser un Chromium déjà installé. */
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
