import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Дублирует paths из tsconfig: "@/*" -> корень проекта.
      // Vitest не читает tsconfig paths сам, поэтому алиас нужен здесь.
      '@': fileURLToPath(new URL('./', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom', // <-- имитация браузера
    globals: true,        // <-- чтобы не импортировать describe/it/expect
    setupFiles: './app/setupTests.ts',
    include: ['**/*.test.{ts,tsx}'], // <-- искать тесты везде
  },
});