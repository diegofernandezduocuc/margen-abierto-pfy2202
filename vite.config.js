import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react({
      babel: mode === 'cobertura'
        ? { plugins: [['istanbul', { include: ['src/**/*.{js,jsx}'], exclude: ['src/main.jsx', 'src/mocks/browser.js'] }]] }
        : undefined,
    }),
    tailwindcss(),
  ],
}));
