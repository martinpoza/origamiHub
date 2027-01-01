import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// A fixed port matters: favourites and progress are stored per address.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5757, strictPort: true },
  preview: { port: 5757, strictPort: true },
});
