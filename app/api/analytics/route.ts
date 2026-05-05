import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("storeId");

  if (!storeId) {
    return NextResponse.json({ error: "storeId required" }, { status: 400 });
  }

  // Fetch all searches for this store
  const { data: searches, error } = await supabase
    .from("searches")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Top searches
  const queryCounts: Record<string, number> = {};
  const failedCounts: Record<string, number> = {};
  const sourceCounts: Record<string, number> = {};

  for (const s of searches ?? []) {
    queryCounts[s.query] = (queryCounts[s.query] ?? 0) + 1;
    if (!s.was_successful) {
      failedCounts[s.query] = (failedCounts[s.query] ?? 0) + 1;
    }
    const src = s.source ?? "unknown";
    sourceCounts[src] = (sourceCounts[src] ?? 0) + 1;
  }

  const topSearches = Object.entries(queryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([query, count]) => ({ query, count }));

  const failedSearches = Object.entries(failedCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([query, count]) => ({ query, count }));

  const sourceBreakdown = Object.entries(sourceCounts).map(([source, count]) => ({
    source,
    count,
  }));

  const totalSearches = searches?.length ?? 0;
  const successfulSearches = searches?.filter((s) => s.was_successful).length ?? 0;

  return NextResponse.json({
    totalSearches,
    successfulSearches,
    successRate: totalSearches > 0 ? Math.round((successfulSearches / totalSearches) * 100) : 0,
    topSearches,
    failedSearches,
    sourceBreakdown,
  });
}
