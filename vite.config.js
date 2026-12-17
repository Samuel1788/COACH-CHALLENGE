import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base path: the same `dist` build works on Netlify, Vercel,
// Cloudflare Pages or a GitHub Pages sub-folder without changes.
export default defineConfig({
  plugins: [react()],
  base: './',
});
