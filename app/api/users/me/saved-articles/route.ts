import { proxyUserArticles } from '@/lib/proxyUserArticles';

export async function GET(req: Request) {
  return proxyUserArticles(req, 'saved-articles');
}
