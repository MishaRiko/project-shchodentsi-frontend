
import StatusPage from '@/components/StatusPage/StatusPage';

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="Сторінку не знайдено"
      description="Такої сторінки або статті не існує. Можливо, її було видалено чи ви помилилися в адресі."
    />
  );
}
