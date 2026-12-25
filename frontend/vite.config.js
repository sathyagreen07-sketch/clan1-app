import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, transformWithOxc } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envDir = fs.existsSync(path.join(__dirname, '.env')) ? __dirname : path.resolve(__dirname, '..');

function jsxInJsPlugin() {
  return {
    name: 'jsx-in-js',
    enforce: 'pre',
    async transform(code, id) {
      if (!id.includes('/src/') && !id.includes('\\src\\')) return null;
      if (!id.endsWith('.js')) return null;
      return transformWithOxc(code, id, {
        lang: 'jsx',
        jsx: { runtime: 'automatic' },
        tsconfig: false,
      });
    },
  };
}

export default defineConfig({
  root: __dirname,
  envDir,
  plugins: [jsxInJsPlugin(), react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  oxc: {
    tsconfig: false,
  },
  optimizeDeps: {
    entries: ['index.html'],
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },
});
