import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  publicDir: false,
  plugins: [react(), tailwindcss()],
  build: {
    outDir: isSsrBuild ? '.ssr' : 'dist',
    assetsDir: 'assets/gemini',
    target: 'es2022',
  },
}));
