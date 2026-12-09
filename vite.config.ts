import path from 'path';
import { defineConfig } from 'vite';

import react from '@vitejs/plugin-react';


// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: '.dist'
  },
  resolve: {
    alias: {
      "@api": path.join(__dirname, './src/api/'),
      "@store": path.join(__dirname, './src/store/'),
      "@themes": path.join(__dirname, './src/themes/index.tsx'),
      "@assets": path.join(__dirname, './src/assets/'),
      "@icons": path.join(__dirname, './src/icons/'),
      "@pages": path.join(__dirname, './src/pages/'),
      "@components": path.join(__dirname, './src/components/'),
      "@layouts": path.join(__dirname, './src/layouts/'),
      "@hooks": path.join(__dirname, './src/hooks/'),
      "@src": path.join(__dirname, './src/'),
    }
  }
})
