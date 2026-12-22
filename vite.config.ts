import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { execSync } from 'node:child_process';

/** Le commit mis en ligne et sa date, affichés dans le sommaire (vides hors dépôt git). */
const git = (args: string) => { try { return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const revision = process.env.VERCEL_GIT_COMMIT_SHA || git('rev-parse HEAD');
const revisedAt = git(`log -1 --format=%cI ${revision}`.trim());

export default defineConfig({
  plugins: [react()],
  define: { SITE_REVISION: JSON.stringify(revision), SITE_REVISED_AT: JSON.stringify(revisedAt) },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
