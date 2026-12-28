import type { Metadata } from 'next';
import 'modern-normalize/modern-normalize.css';
import './globals.css';
import { Inter, Manrope } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import AuthProvider from '@/components/AuthProvider/AuthProvider';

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
        <AuthProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
