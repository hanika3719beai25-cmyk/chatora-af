import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Set VITE_BASE (e.g. /ChatoraAF/) when deploying to a sub-path such as GitHub Pages.
// On Vercel / Netlify the default "/" is correct.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        // Long-lived vendor chunks are cached by the browser between deployments.
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-redux': ['@reduxjs/toolkit', 'react-redux'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/__tests__/setup.js',
    css: false,
  },
});
