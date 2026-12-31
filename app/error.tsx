
'use client';

import { useEffect } from 'react';
import StatusPage from '@/components/StatusPage/StatusPage';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      title="Щось пішло не так"
      description="Сталася неочікувана помилка. Спробуйте оновити сторінку або повернутися на головну."
      onRetry={reset}
    />
  );
}
