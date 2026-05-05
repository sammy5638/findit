import type { Metadata } from "next";
import Link from "next/link";
import { LayoutDashboard, Store, BarChart2 } from "lucide-react";

export const metadata: Metadata = {
  title: "FindIt Admin",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-stone-50">
      {/* Sidebar */}
      <aside className="w-56 bg-stone-900 flex flex-col flex-shrink-0 hidden md:flex">
        <div className="px-5 py-5 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold" style={{ fontFamily: "var(--font-display)" }}>F</span>
            </div>
            <div>
              <p className="text-white text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>FindIt</p>
              <p className="text-stone-500 text-[10px]">Admin</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink href="/admin" icon={<LayoutDashboard size={15} />} label="Dashboard" />
          <NavLink href="/admin/stores" icon={<Store size={15} />} label="Stores" />
        </nav>
        <div className="px-5 py-4 border-t border-stone-800">
          <p className="text-stone-600 text-[10px]">FindIt v1.0</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-stone-900 px-4 py-3 flex items-center gap-3">
        <div className="w-6 h-6 bg-emerald-500 rounded-md flex items-center justify-center">
          <span className="text-white text-xs font-bold">F</span>
        </div>
        <span className="text-white text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>FindIt Admin</span>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/admin" className="text-stone-400 hover:text-white">
            <LayoutDashboard size={16} />
          </Link>
          <Link href="/admin/stores" className="text-stone-400 hover:text-white">
            <Store size={16} />
          </Link>
          <Link href="#" className="text-stone-400 hover:text-white">
            <BarChart2 size={16} />
          </Link>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto pt-0 md:pt-0 mt-12 md:mt-0">
        {children}
      </main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-stone-400 hover:bg-stone-800 hover:text-white transition-colors text-sm"
    >
      {icon}
      {label}
    </Link>
  );
}
