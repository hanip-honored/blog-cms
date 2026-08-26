"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, type ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type UserRow = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "AUTHOR";
  posts_count?: number;
};

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "AUTHOR">("AUTHOR");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await api<{ data: UserRow[] }>("/users");
    setUsers(res.data);
  }

  useEffect(() => {
    if (user?.role === "ADMIN") load();
  }, [user]);

  if (user && user.role !== "ADMIN") {
    return <div className="text-gray-500">Halaman ini khusus admin.</div>;
  }

  async function create(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api("/users", { method: "POST", body: { name, email, password, role } });
      setName(""); setEmail(""); setPassword(""); setRole("AUTHOR");
      load();
    } catch (err) {
      setError((err as ApiError)?.message ?? "Gagal menambah user");
    }
  }

  async function toggleRole(u: UserRow) {
    const next = u.role === "ADMIN" ? "AUTHOR" : "ADMIN";
    try {
      await api(`/users/${u.id}`, { method: "PATCH", body: { name: u.name, email: u.email, role: next } });
      load();
    } catch (err) {
      alert((err as ApiError)?.message ?? "Gagal mengubah role");
    }
  }

  async function remove(u: UserRow) {
    if (!confirm(`Hapus user "${u.name}"? Semua post-nya ikut terhapus.`)) return;
    try {
      await api(`/users/${u.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert((err as ApiError)?.message ?? "Gagal menghapus");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>

      <form onSubmit={create} className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-4 max-w-3xl">
        <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nama"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Email"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="Password"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <select value={role} onChange={(e) => setRole(e.target.value as "ADMIN" | "AUTHOR")}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm">
          <option value="AUTHOR">AUTHOR</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <button type="submit" className="rounded-md bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700">Tambah</button>
      </form>
      {error && <div className="mb-4 rounded-md bg-red-50 text-red-700 text-sm px-3 py-2 max-w-3xl">{error}</div>}

      <div className="bg-white rounded-xl shadow overflow-x-auto max-w-3xl">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Post</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-gray-600">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 text-xs ${u.role === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>{u.role}</span>
                </td>
                <td className="px-4 py-3 text-gray-600">{u.posts_count ?? 0}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {u.id !== user?.id && (
                    <>
                      <button onClick={() => toggleRole(u)} className="text-blue-600 hover:underline mr-3">
                        {u.role === "ADMIN" ? "Jadikan Author" : "Jadikan Admin"}
                      </button>
                      <button onClick={() => remove(u)} className="text-red-600 hover:underline">Hapus</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}