import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, TrendingUp, AlertTriangle, Search, Smartphone } from "lucide-react";

interface Props {
  params: Promise<{ storeId: string }>;
}

export default async function AnalyticsPage({ params }: Props) {
  const { storeId } = await params;

  const storeRes = await supabase
    .from("stores")
    .select("id, name")
    .eq("id", storeId)
    .single();

  if (!storeRes.data) notFound();

  const store = storeRes.data;

  // Fetch last 30 days of searches
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: searches } = await supabase
    .from("searches")
    .select("*")
    .eq("store_id", storeId)
    .gte("created_at", thirtyDaysAgo.toISOString())
    .order("created_at", { ascending: false });

  const allSearches = searches ?? [];
  const total = allSearches.length;
  const successful = allSearches.filter((s) => s.was_successful).length;
  const failed = total - successful;
  const successRate = total > 0 ? Math.round((successful / total) * 100) : 0;

  // Top searches
  const queryCounts: Record<string, number> = {};
  const failedCounts: Record<string, number> = {};
  const sourceCounts: Record<string, number> = {};

  for (const s of allSearches) {
    queryCounts[s.query] = (queryCounts[s.query] ?? 0) + 1;
    if (!s.was_successful) {
      failedCounts[s.query] = (failedCounts[s.query] ?? 0) + 1;
    }
    const src = s.source ?? "unknown";
    sourceCounts[src] = (sourceCounts[src] ?? 0) + 1;
  }

  const topSearches = Object.entries(queryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const topFailed = Object.entries(failedCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const sourceList = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <Link
          href={`/admin/stores/${storeId}`}
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft size={14} />
          Back to {store.name}
        </Link>
        <h1
          className="text-2xl font-bold text-stone-800"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Analytics – {store.name}
        </h1>
        <p className="text-stone-500 text-sm mt-1">Last 30 days</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <KpiCard icon={<Search size={16} />} label="Total Searches" value={total} color="blue" />
        <KpiCard icon={<TrendingUp size={16} />} label="Success Rate" value={`${successRate}%`} color="emerald" />
        <KpiCard icon={<AlertTriangle size={16} />} label="Failed Searches" value={failed} color="amber" />
        <KpiCard icon={<Smartphone size={16} />} label="Scan Sources" value={sourceList.length} color="purple" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Top searches */}
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-700" style={{ fontFamily: "var(--font-display)" }}>
              Top Searches
            </h2>
          </div>
          {topSearches.length === 0 ? (
            <div className="px-5 py-8 text-center text-stone-400 text-sm">No searches yet.</div>
          ) : (
            <div className="divide-y divide-stone-50">
              {topSearches.map(([q, count], i) => (
                <div key={q} className="px-5 py-3 flex items-center gap-3">
                  <span
                    className="text-xs font-bold text-stone-400 w-5 text-center"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-stone-700 capitalize">{q}</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-1.5 rounded-full bg-emerald-400"
                      style={{ width: `${Math.max(20, (count / topSearches[0][1]) * 80)}px` }}
                    />
                    <span className="text-xs text-stone-400 font-medium w-6 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Failed searches */}
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-500" />
            <h2 className="font-semibold text-stone-700" style={{ fontFamily: "var(--font-display)" }}>
              Suggested Missing Items
            </h2>
          </div>
          <div className="px-5 py-3 bg-amber-50 border-b border-amber-100">
            <p className="text-xs text-amber-700">
              These are items customers searched for but weren&apos;t found. Consider adding them as mappings.
            </p>
          </div>
          {topFailed.length === 0 ? (
            <div className="px-5 py-8 text-center text-stone-400 text-sm">All searches matched! 🎉</div>
          ) : (
            <div className="divide-y divide-stone-50">
              {topFailed.map(([q, count]) => (
                <div key={q} className="px-5 py-3 flex items-center gap-3">
                  <span className="flex-1 text-sm text-stone-700 capitalize">{q}</span>
                  <span className="badge bg-amber-100 text-amber-700">{count}×</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Scan sources */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <h2
          className="font-semibold text-stone-700 mb-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Scan Sources
        </h2>
        {sourceList.length === 0 ? (
          <p className="text-stone-400 text-sm">No source data yet.</p>
        ) : (
          <div className="space-y-3">
            {sourceList.map(([source, count]) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={source} className="flex items-center gap-3">
                  <span className="text-sm text-stone-600 capitalize w-24 flex-shrink-0">{source}</span>
                  <div className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs text-stone-400 w-10 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: "emerald" | "blue" | "amber" | "purple";
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${colors[color]}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-stone-800 mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
        {value}
      </div>
      <div className="text-xs text-stone-500">{label}</div>
    </div>
  );
}
