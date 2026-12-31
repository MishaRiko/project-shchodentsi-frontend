import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm/LoginForm';

export const metadata: Metadata = {
  title: 'Вхід | Щоденці',
};

export default function LoginPage() {
  return <LoginForm />;
}
