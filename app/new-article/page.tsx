import type { Metadata } from 'next';
import PageTitle from '@/components/PageTitle/PageTitle';
import CreateArticleForm from '@/components/CreateArticleForm/CreateArticleForm';

export const metadata: Metadata = {
  title: 'Створити нову статтю | Щоденці',
};

export default async function NewArticlePage() {
  // TODO: розкоментувати після реалізації авторизації
  // const cookieStore = await cookies();
  // const token = cookieStore.get('accessToken');
  // if (!token) redirect('/auth/login');

  return (
    <>
      <PageTitle title="Створити нову статтю" />
      <CreateArticleForm />
    </>
  );
}
