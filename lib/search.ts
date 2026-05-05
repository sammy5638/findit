import Fuse from "fuse.js";
import type { ItemMapping, ItemMappingWithAisle, Aisle } from "./database.types";

/** Normalise a search query: lowercase, trim, collapse whitespace */
export function normaliseQuery(q: string): string {
  return q.toLowerCase().trim().replace(/\s+/g, " ");
}

interface SearchableItem {
  mapping: ItemMappingWithAisle;
  searchText: string; // flattened text for fuzzy match
}

/**
 * Build a Fuse.js index from item mappings.
 * Each item exposes item_name + synonyms + category as a single searchText string.
 */
export function buildSearchIndex(mappings: ItemMappingWithAisle[]): SearchableItem[] {
  return mappings.map((m) => ({
    mapping: m,
    searchText: [m.item_name, ...(m.synonyms ?? []), m.category]
      .join(" ")
      .toLowerCase(),
  }));
}

export interface FindResult {
  type: "match";
  item: ItemMappingWithAisle;
  score: number; // 0 = perfect, 1 = worst
}

export interface NoMatchResult {
  type: "no_match";
  suggestedCategories: string[];
}

export type SearchOutput = FindResult | NoMatchResult;

const SCORE_THRESHOLD = 0.45; // Fuse score above this = no useful match

/**
 * Main search function.
 * Returns the best match or a no_match with suggested categories.
 */
export function findItem(
  query: string,
  items: SearchableItem[],
  allMappings: ItemMappingWithAisle[]
): SearchOutput {
  if (!query.trim() || items.length === 0) {
    return {
      type: "no_match",
      suggestedCategories: uniqueCategories(allMappings).slice(0, 5),
    };
  }

  const normalised = normaliseQuery(query);

  // First try exact / starts-with match (fast path)
  const exactMatch = items.find(
    (item) =>
      item.mapping.item_name.toLowerCase() === normalised ||
      (item.mapping.synonyms ?? []).some((s) => s.toLowerCase() === normalised)
  );

  if (exactMatch) {
    return { type: "match", item: exactMatch.mapping, score: 0 };
  }

  // Fuzzy search via Fuse.js
  const fuse = new Fuse(items, {
    keys: ["searchText"],
    threshold: SCORE_THRESHOLD,
    includeScore: true,
    distance: 100,
    minMatchCharLength: 2,
  });

  const results = fuse.search(normalised);

  if (results.length > 0 && results[0].score !== undefined) {
    return {
      type: "match",
      item: results[0].item.mapping,
      score: results[0].score,
    };
  }

  // No match – return category suggestions
  return {
    type: "no_match",
    suggestedCategories: uniqueCategories(allMappings).slice(0, 5),
  };
}

function uniqueCategories(mappings: ItemMappingWithAisle[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const m of mappings) {
    if (!seen.has(m.category)) {
      seen.add(m.category);
      result.push(m.category);
    }
  }
  return result;
}

/** Return related items from an aisle (excluding the matched item itself) */
export function getRelatedItems(
  matched: ItemMappingWithAisle,
  allMappings: ItemMappingWithAisle[]
): ItemMappingWithAisle[] {
  const relatedNames = new Set(
    (matched.related_items ?? []).map((r) => r.toLowerCase())
  );

  if (relatedNames.size > 0) {
    // Use explicitly configured related_items
    return allMappings
      .filter(
        (m) =>
          m.id !== matched.id &&
          (relatedNames.has(m.item_name.toLowerCase()) ||
            (m.synonyms ?? []).some((s) => relatedNames.has(s.toLowerCase())))
      )
      .slice(0, 4);
  }

  // Fallback: same aisle, different item
  return allMappings
    .filter((m) => m.id !== matched.id && m.aisle_id === matched.aisle_id)
    .slice(0, 4);
}
