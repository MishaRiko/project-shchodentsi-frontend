export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  avatarUrl?: string;
  articlesAmount: number;
  savedArticles: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SessionResponse {
  user: User;
}
