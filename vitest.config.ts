import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Mirror the path aliases from tsconfig.json
    alias: {
      '@/ui': path.resolve(__dirname, 'components/ui'),
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    globals: true,
    // Default environment for .ts files (API routes, middleware)
    environment: 'node',
    // Override to jsdom for component tests (.tsx)
    environmentMatchGlobs: [['**/*.test.tsx', 'jsdom']],
    setupFiles: ['./vitest.setup.ts'],
  },
});
