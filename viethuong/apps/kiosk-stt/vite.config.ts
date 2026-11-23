import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  envPrefix: ['MEDPLUM_', 'VIETHUONG_'],
  plugins: [react()],
  resolve: {
    alias: {
      '@viethuong/i18n': path.resolve(import.meta.dirname, '../../packages/i18n/src'),
      '@his': path.resolve(import.meta.dirname, '../his/src'),
    },
  },
  server: { host: 'localhost', port: 3011 },
});
