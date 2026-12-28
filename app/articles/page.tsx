import type { Metadata } from 'next';
import ArticlesPageClient from './ArticlesPageClient';

export const metadata: Metadata = {
  title: 'Статті | Щоденці',
  description: 'Корисні статті про звички та особистий розвиток',
};

export default function ArticlesPage() {
  return <ArticlesPageClient />;
}