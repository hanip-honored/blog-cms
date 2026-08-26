"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/users", label: "Users", adminOnly: true },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Memuat...</div>;
  }

  const items = nav.filter((n) => !n.adminOnly || user.role === "ADMIN");

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-56 bg-white border-r flex flex-col">
        <div className="p-4 font-bold text-lg border-b">Blog CMS</div>
        <nav className="flex-1 p-2 space-y-1">
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`block rounded px-3 py-2 text-sm ${
                pathname === n.href ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t text-sm">
          <div className="mb-2 text-gray-600">
            {user.name} ({user.role})
          </div>
          <button
            onClick={async () => {
              await logout();
              router.replace("/login");
            }}
            className="w-full rounded bg-gray-100 hover:bg-gray-200 py-2 text-gray-700"
          >
            Keluar
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}