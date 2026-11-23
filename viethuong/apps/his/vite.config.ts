import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  envPrefix: ['MEDPLUM_', 'VIETHUONG_'],
  // keep prefixes for core URL + Medplum
  plugins: [react()],
  resolve: {
    alias: {
      '@viethuong/i18n': path.resolve(import.meta.dirname, '../../packages/i18n/src'),
      '@viethuong/connect': path.resolve(import.meta.dirname, '../../packages/connect/src'),
      '@viethuong/bhyt-calc': path.resolve(import.meta.dirname, '../../packages/bhyt-calc/src'),
      '@viethuong/xml130': path.resolve(import.meta.dirname, '../../packages/xml130/src'),
      '@viethuong/lien-thong': path.resolve(import.meta.dirname, '../../packages/lien-thong/src'),
      '@viethuong/print-templates': path.resolve(
        import.meta.dirname,
        '../../packages/print-templates/src'
      ),
    },
  },
  server: {
    host: 'localhost',
    port: 3010,
  },
});
