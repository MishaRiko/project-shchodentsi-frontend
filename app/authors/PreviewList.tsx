import AuthorCard from '@/components/AuthorCard/AuthorCard';
import type { Author } from '@/types/author';
import s from './authors.module.css';

type Props = {
  authors: Author[];
};

export default function PreviewList({ authors }: Props) {
  return (
    <ul className={s.list}>
      {authors.map((author, index) => (
        <AuthorCard key={author._id} author={author} eager={index === 0} />
      ))}
    </ul>
  );
}
