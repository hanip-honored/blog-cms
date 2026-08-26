import Link from "next/link";
import Navbar from "@/components/Navbar";
import { api } from "@/lib/api";
import type { Category, Paginated, Post } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const params = new URLSearchParams();
  if (sp.category) params.set("category", sp.category);
  if (sp.page) params.set("page", sp.page);

  const [postsRes, catsRes] = await Promise.all([
    api<Paginated<Post>>(`/posts?${params.toString()}`, { auth: false }),
    api<{ data: Category[] }>("/categories", { auth: false }),
  ]);

  const posts = postsRes.data;
  const meta = postsRes.meta;
  const categories = catsRes.data;
  const page = meta.current_page;

  const pageLink = (p: number) => {
    const q = new URLSearchParams();
    if (sp.category) q.set("category", sp.category);
    q.set("page", String(p));
    return `/?${q.toString()}`;
  };

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-12">
        <header className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Tulisan Terbaru</h1>
          <p className="text-slate-500">Artikel dan catatan dari para penulis kami.</p>
        </header>

        <div className="flex flex-wrap gap-2 mb-8">
          <Link href="/" className={`rounded-full border px-3 py-1 text-sm ${!sp.category ? "bg-slate-900 text-white border-slate-900" : "border-slate-300 text-slate-600 hover:border-slate-400"}`}>
            Semua
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/?category=${c.slug}`}
              className={`rounded-full border px-3 py-1 text-sm ${sp.category === c.slug ? "bg-slate-900 text-white border-slate-900" : "border-slate-300 text-slate-600 hover:border-slate-400"}`}>
              {c.name}
            </Link>
          ))}
        </div>

        {posts.length === 0 ? (
          <p className="text-slate-400">Belum ada tulisan.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/posts/${post.slug}`}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-slate-300 hover:shadow-sm transition">
                {post.cover_image && (
                  <img src={post.cover_image} alt={post.title} className="w-full h-40 object-cover" />
                )}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex flex-wrap gap-1 mb-2">
                    {post.categories.map((c) => (
                      <span key={c.id} className="text-xs bg-slate-100 text-slate-600 rounded px-2 py-0.5">{c.name}</span>
                    ))}
                  </div>
                  <h2 className="font-semibold mb-1 group-hover:text-slate-900">{post.title}</h2>
                  <p className="text-sm text-slate-500 line-clamp-2">{post.excerpt}</p>
                  <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">{post.author?.name}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {meta.last_page > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            {page > 1 && <Link href={pageLink(page - 1)} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-white">Sebelumnya</Link>}
            <span className="text-sm text-slate-500">Hal {page} / {meta.last_page}</span>
            {page < meta.last_page && <Link href={pageLink(page + 1)} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-white">Berikutnya</Link>}
          </div>
        )}
      </main>
    </>
  );
}