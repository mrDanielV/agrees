import "./globals.css";
import React from 'react'; 
import { Header } from '@/app/components/Header';
import { Bottom } from '@/app/components/Bottom';
import { PopupProvider } from '@/app/components/PopupContext';
import { Providers } from '@/app/Providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-sber-gray">
        <Providers>
          <PopupProvider>
            <Header />
            {children}
          <Bottom />
        </PopupProvider>
        </Providers>
      </body>
    </html>
  );
}

