import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' => chạy được ở mọi đường dẫn GitHub Pages (user.github.io/<repo>/) mà không cần sửa config
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
