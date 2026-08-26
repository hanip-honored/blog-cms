export type Category = { id: number; name: string; slug: string; posts_count?: number };

export type PostAuthor = { id: number; name: string };

export type Post = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  status: "DRAFT" | "PUBLISHED";
  published_at: string | null;
  created_at: string;
  author: PostAuthor;
  categories: Category[];
};

export type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; total: number; per_page: number };
  links: { next: string | null; prev: string | null };
};