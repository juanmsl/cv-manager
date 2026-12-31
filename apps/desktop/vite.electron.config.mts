// Proceso principal y preload: electron/*.ts → dist-electron/*.cjs.
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist-electron',
    ssr: true,
    target: 'node24',
    minify: false,
    rollupOptions: {
      input: { main: 'electron/main.ts', preload: 'electron/preload.ts' },
      external: ['electron'],
      output: { format: 'cjs', entryFileNames: '[name].cjs' },
    },
  },
});
