export interface UserArticle {
  _id: string;
  title: string;
  article: string;
  img: string;
  category: string;
  rate: number;
  ownerId: string;
  date: string;
}

// Формат відповіді BE-08 (такий самий, як у BE-09)
export interface PaginatedArticles {
  data: UserArticle[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export type ProfileTab = 'saved' | 'own';
