import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import { Toaster } from 'react-hot-toast';

import 'modern-normalize/modern-normalize.css';
import './globals.css';

import PageShell from '@/components/PageShell/PageShell';
import AuthProvider from '@/components/AuthProvider/AuthProvider';
import QueryProvider from '@/components/QueryProvider/QueryProvider';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  weight: ['700'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Щоденці',
  description: 'Маленькі кроки — великі зміни',
  applicationName: 'Щоденці',
  keywords: ['Щоденці', 'читання', 'автори', 'статті', 'щоденники'],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="uk" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <QueryProvider>
          <AuthProvider>
            <PageShell>{children}</PageShell>
            <Toaster />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}