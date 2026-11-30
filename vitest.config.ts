import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom', // <-- имитация браузера
    globals: true,        // <-- чтобы не импортировать describe/it/expect
    setupFiles: './app/setupTests.ts',
    include: ['**/*.test.{ts,tsx}'], // <-- искать тесты везде
  },
});