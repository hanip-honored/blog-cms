"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Paginated, Post } from "@/lib/types";

export default function AdminPostsPage() {
  const [data, setData] = useState<Paginated<Post> | null>(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    params.set("page", String(page));
    const res = await api<Paginated<Post>>(`/posts?${params.toString()}`);
    setData(res);
  }, [status, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(post: Post) {
    if (!confirm(`Hapus post "${post.title}"?`)) return;
    await api(`/posts/${post.slug}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Posts</h1>
        <Link href="/admin/posts/new" className="rounded-md bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700">
          + Post Baru
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          value={q}
          onChange={(e) => { setPage(1); setQ(e.target.value); }}
          placeholder="Cari judul..."
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(e) => { setPage(1); setStatus(e.target.value); }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Semua status</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">Judul</th>
              <th className="px-4 py-3">Penulis</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {data?.data.map((post) => (
              <tr key={post.id} className="border-t">
                <td className="px-4 py-3 font-medium">{post.title}</td>
                <td className="px-4 py-3 text-gray-600">{post.author?.name}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 text-xs ${post.status === "PUBLISHED" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {post.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{post.categories.map((c) => c.name).join(", ")}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link href={`/admin/posts/${post.slug}/edit`} className="text-blue-600 hover:underline mr-3">Edit</Link>
                  <button onClick={() => remove(post)} className="text-red-600 hover:underline">Hapus</button>
                </td>
              </tr>
            ))}
            {data && data.data.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Belum ada post.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {data && data.meta.last_page > 1 && (
        <div className="flex items-center gap-2 mt-4">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border px-3 py-1 text-sm disabled:opacity-40">Sebelumnya</button>
          <span className="text-sm text-gray-500">Hal {data.meta.current_page} / {data.meta.last_page}</span>
          <button disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1 text-sm disabled:opacity-40">Berikutnya</button>
        </div>
      )}
    </div>
  );
}