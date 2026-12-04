'use client';

import { useEffect } from 'react';

// Флаг переживает повторные монтирования / StrictMode / HMR:
// worker.start() должен выполниться ровно один раз, иначе MSW v3 падает
// с "cannot configure an already enabled network".
let mswStarted = false;

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // MSW включаем только в dev: моки перехватывают /api/* и не должны попадать в прод.
    // require (а не import()) внутри проверки window — чтобы msw/browser не резолвился
    // статически в серверном/edge-графе. В MSW v3 exports["./browser"].node === null,
    // поэтому статический анализ под node-условием падает с "Can't resolve 'msw/browser'".
    if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined') {
      return;
    }
    if (mswStarted) {
      return;
    }
    mswStarted = true;

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { worker } = require('./mocks/browser');
    worker.start({ onUnhandledRequest: 'bypass' }).catch((err: unknown) => {
      // Повторный/параллельный старт — не даём улететь в unhandledRejection.
      console.error('[MSW] failed to start', err);
    });
  }, []);

  return <>{children}</>;
}
