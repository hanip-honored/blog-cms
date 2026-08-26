"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, type ApiError } from "@/lib/api";
import type { Category, Post } from "@/lib/types";

const inputCls = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

function Field({ label, error, children }: { label: string; error?: string[]; children: ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      {children}
      {error && <p className="text-red-600 text-xs mt-1">{error[0]}</p>}
    </div>
  );
}

export default function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [coverImage, setCoverImage] = useState(post?.cover_image ?? "");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">(post?.status ?? "DRAFT");
  const [categoryIds, setCategoryIds] = useState<number[]>(post?.categories.map((c) => c.id) ?? []);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<{ data: Category[] }>("/categories").then((res) => setCategories(res.data));
  }, []);

  function toggleCategory(id: number) {
    setCategoryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrors({});
    setLoading(true);
    const body = {
      title,
      excerpt: excerpt || null,
      content,
      cover_image: coverImage || null,
      status,
      category_ids: categoryIds,
    };
    try {
      if (post) {
        await api(`/posts/${post.slug}`, { method: "PATCH", body });
      } else {
        await api("/posts", { method: "POST", body });
      }
      router.push("/admin/posts");
    } catch (err) {
      const e2 = err as ApiError;
      setError(e2?.message ?? "Gagal menyimpan");
      if (e2?.errors) setErrors(e2.errors);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-4">
      {error && <div className="rounded-md bg-red-50 text-red-700 text-sm px-3 py-2">{error}</div>}

      <Field label="Judul" error={errors.title}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputCls} />
      </Field>

      <Field label="Ringkasan" error={errors.excerpt}>
        <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={inputCls} />
      </Field>

      <Field label="Konten" error={errors.content}>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={10} className={inputCls} />
      </Field>

      <Field label="URL Gambar Sampul" error={errors.cover_image}>
        <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="https://..." className={inputCls} />
      </Field>

      <Field label="Status" error={errors.status}>
        <select value={status} onChange={(e) => setStatus(e.target.value as "DRAFT" | "PUBLISHED")} className={inputCls}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </select>
      </Field>

      <div>
        <label className="block text-sm font-medium mb-1">Kategori</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <label key={c.id} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${categoryIds.includes(c.id) ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600"}`}>
              <input type="checkbox" checked={categoryIds.includes(c.id)} onChange={() => toggleCategory(c.id)} className="hidden" />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="rounded-md bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
        <button type="button" onClick={() => router.push("/admin/posts")} className="rounded-md border px-4 py-2 text-sm">
          Batal
        </button>
      </div>
    </form>
  );
}