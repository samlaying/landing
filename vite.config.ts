import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 2301,
    strictPort: true,
    host: true,
  },
});
