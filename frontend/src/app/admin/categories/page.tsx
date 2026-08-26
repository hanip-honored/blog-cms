"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, type ApiError } from "@/lib/api";
import type { Category } from "@/lib/types";
import { useAuth } from "@/lib/auth";

export default function AdminCategoriesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await api<{ data: Category[] }>("/categories");
    setCategories(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/categories", { method: "POST", body: { name } });
      setName("");
      load();
    } catch (err) {
      setError((err as ApiError)?.message ?? "Gagal menambah");
    }
  }

  async function rename(cat: Category) {
    const next = prompt("Nama kategori baru:", cat.name);
    if (!next || next === cat.name) return;
    try {
      await api(`/categories/${cat.id}`, { method: "PATCH", body: { name: next } });
      load();
    } catch (err) {
      alert((err as ApiError)?.message ?? "Gagal mengubah");
    }
  }

  async function remove(cat: Category) {
    if (!confirm(`Hapus kategori "${cat.name}"?`)) return;
    try {
      await api(`/categories/${cat.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert((err as ApiError)?.message ?? "Gagal menghapus");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kategori</h1>

      <form onSubmit={create} className="flex gap-2 mb-4 max-w-md">
        <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nama kategori baru"
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-md bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700">Tambah</button>
      </form>
      {error && <div className="mb-4 rounded-md bg-red-50 text-red-700 text-sm px-3 py-2 max-w-md">{error}</div>}

      <div className="bg-white rounded-xl shadow overflow-x-auto max-w-2xl">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Jumlah Post</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-gray-600">{c.posts_count ?? 0}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => rename(c)} className="text-blue-600 hover:underline mr-3">Edit</button>
                  {user?.role === "ADMIN" && (
                    <button onClick={() => remove(c)} className="text-red-600 hover:underline">Hapus</button>
                  )}
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-400">Belum ada kategori.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}