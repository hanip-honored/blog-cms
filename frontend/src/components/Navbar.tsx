import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold text-lg tracking-tight">Blog CMS</Link>
        <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900">Masuk</Link>
      </div>
    </header>
  );
}