import type { Metadata } from 'next';
import ProfilePage from '@/components/ProfilePage/ProfilePage';

export const metadata: Metadata = {
  title: 'Мій профіль — Щоденці',
};

export default function Page() {
  return <ProfilePage />;
}
