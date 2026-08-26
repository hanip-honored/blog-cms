"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Stats = {
  posts: number;
  published: number;
  draft: number;
  categories: number;
  users: number | null;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function load() {
      const [all, pub, drf, cats] = await Promise.all([
        api<{ meta: { total: number } }>("/posts"),
        api<{ meta: { total: number } }>("/posts?status=PUBLISHED"),
        api<{ meta: { total: number } }>("/posts?status=DRAFT"),
        api<{ data: unknown[] }>("/categories"),
      ]);

      let users: number | null = null;
      if (user?.role === "ADMIN") {
        const u = await api<{ data: unknown[] }>("/users");
        users = u.data.length;
      }

      setStats({
        posts: all.meta.total,
        published: pub.meta.total,
        draft: drf.meta.total,
        categories: cats.data.length,
        users,
      });
    }
    load();
  }, [user]);

  if (!stats) return <div className="text-gray-500">Memuat...</div>;

  const cards = [
    { label: "Total Post", value: stats.posts },
    { label: "Published", value: stats.published },
    { label: "Draft", value: stats.draft },
    { label: "Kategori", value: stats.categories },
    ...(stats.users !== null ? [{ label: "User", value: stats.users }] : []),
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl shadow p-5">
            <div className="text-3xl font-bold">{c.value}</div>
            <div className="text-sm text-gray-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}