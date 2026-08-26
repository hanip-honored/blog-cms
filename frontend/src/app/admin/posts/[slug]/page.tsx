import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import { api, type ApiError } from "@/lib/api";
import type { Post } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let post: Post;
  try {
    const res = await api<{ data: Post }>(`/posts/${slug}`, { auth: false });
    post = res.data;
  } catch (err) {
    if ((err as ApiError)?.status === 404) notFound();
    throw err;
  }

  return (
    <>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-900">&larr; Kembali ke beranda</Link>

        <div className="flex flex-wrap gap-1 mt-6 mb-3">
          {post.categories.map((c) => (
            <span key={c.id} className="text-xs bg-slate-100 text-slate-600 rounded px-2 py-0.5">{c.name}</span>
          ))}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{post.title}</h1>
        <p className="text-sm text-slate-400 mb-8">
          Oleh {post.author?.name}
          {post.published_at && ` · ${new Date(post.published_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`}
        </p>

        {post.cover_image && (
          <img src={post.cover_image} alt={post.title} className="w-full rounded-xl border border-slate-200 mb-8" />
        )}

        <article className="whitespace-pre-line text-slate-700 leading-relaxed text-[15px]">{post.content}</article>
      </main>
    </>
  );
}