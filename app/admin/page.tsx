import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Store, Search, TrendingUp, AlertTriangle } from "lucide-react";

export default async function AdminDashboard() {
  // Fetch summary stats
  const [storesRes, searchesRes] = await Promise.all([
    supabase.from("stores").select("id, name, slug", { count: "exact" }),
    supabase.from("searches").select("was_successful", { count: "exact" }),
  ]);

  const storeCount = storesRes.count ?? 0;
  const totalSearches = searchesRes.count ?? 0;
  const successfulSearches =
    searchesRes.data?.filter((s) => s.was_successful).length ?? 0;

  const successRate =
    totalSearches > 0 ? Math.round((successfulSearches / totalSearches) * 100) : 0;

  const stores = storesRes.data ?? [];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: "var(--font-display)" }}>
          Dashboard
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          Overview of your FindIt deployment
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Store size={18} />} label="Stores" value={storeCount} color="blue" />
        <StatCard icon={<Search size={18} />} label="Total Searches" value={totalSearches} color="emerald" />
        <StatCard icon={<TrendingUp size={18} />} label="Success Rate" value={`${successRate}%`} color="emerald" />
        <StatCard
          icon={<AlertTriangle size={18} />}
          label="Failed Searches"
          value={totalSearches - successfulSearches}
          color="amber"
        />
      </div>

      {/* Stores list */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-semibold text-stone-700" style={{ fontFamily: "var(--font-display)" }}>
            Stores
          </h2>
          <Link
            href="/admin/stores"
            className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
          >
            Manage all →
          </Link>
        </div>
        {stores.length === 0 ? (
          <div className="px-5 py-10 text-center text-stone-500 text-sm">
            No stores yet.{" "}
            <Link href="/admin/stores" className="text-emerald-600 hover:underline">
              Create your first store
            </Link>
          </div>
        ) : (
          <table className="w-full admin-table">
            <thead>
              <tr>
                <th className="text-left">Store</th>
                <th className="text-left">Slug</th>
                <th className="text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td className="font-medium">{store.name}</td>
                  <td className="text-stone-400">{store.slug}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/stores/${store.id}`}
                        className="text-xs text-emerald-600 hover:underline"
                      >
                        Manage
                      </Link>
                      <Link
                        href={`/admin/stores/${store.id}/analytics`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Analytics
                      </Link>
                      <Link
                        href={`/s/${store.slug}`}
                        target="_blank"
                        className="text-xs text-stone-400 hover:underline"
                      >
                        Preview ↗
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: "emerald" | "blue" | "amber" | "red";
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${colors[color]}`}>
        {icon}
      </div>
      <div
        className="text-2xl font-bold text-stone-800 mb-0.5"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {value}
      </div>
      <div className="text-xs text-stone-500">{label}</div>
    </div>
  );
}
