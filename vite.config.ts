/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /<repo>/; the dev server keeps "/".
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/Checkout-Experience-Optimization/' : '/',
  plugins: [react()],
  server: { port: 5112, strictPort: true },
  preview: { port: 5112, strictPort: true },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
}));
