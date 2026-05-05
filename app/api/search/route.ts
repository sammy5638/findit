import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import {
  normaliseQuery,
  buildSearchIndex,
  findItem,
  getRelatedItems,
} from "@/lib/search";
import type { ItemMappingWithAisle } from "@/lib/database.types";

export const runtime = "edge"; // Fast edge execution

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const storeId = searchParams.get("storeId") ?? "";
  const source = searchParams.get("source") ?? "unknown";

  if (!storeId) {
    return NextResponse.json({ error: "storeId required" }, { status: 400 });
  }

  const normalised = normaliseQuery(query);

  // Fetch all item mappings for this store (with joined aisle data)
  const { data: mappings, error } = await supabase
    .from("item_mappings")
    .select(`*, aisle:aisles(*)`)
    .eq("store_id", storeId);

  if (error) {
    console.error("Supabase error:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const items = mappings as ItemMappingWithAisle[];
  const index = buildSearchIndex(items);
  const result = findItem(normalised, index, items);

  // Log search – fire and forget (do not await)
  void supabase.from("searches").insert({
    store_id: storeId,
    query: normalised,
    matched_item_id: result.type === "match" ? result.item.id : null,
    source,
    was_successful: result.type === "match",
  });

  if (result.type === "match") {
    const related = getRelatedItems(result.item, items);
    return NextResponse.json({
      type: "match",
      item: result.item,
      related,
      score: result.score,
    });
  }

  return NextResponse.json({
    type: "no_match",
    suggestedCategories: result.suggestedCategories,
  });
}
