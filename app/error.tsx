'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Щось пішло не так</h2>

      {process.env.NODE_ENV === 'development' && (
        <p>{error.message}</p>
      )}

      <button onClick={() => reset()}>
        Спробувати ще раз
      </button>
    </div>
  );
}