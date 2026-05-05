"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, MapPin, Package, ChevronRight, X, AlertCircle } from "lucide-react";
import type { Store, ItemMappingWithAisle } from "@/lib/database.types";

interface SearchResponse {
  type: "match";
  item: ItemMappingWithAisle;
  related: ItemMappingWithAisle[];
  score: number;
}

interface NoMatchResponse {
  type: "no_match";
  suggestedCategories: string[];
}

type ApiResponse = SearchResponse | NoMatchResponse;

interface Props {
  store: Store;
  source: string;
}

const SOURCE_LABELS: Record<string, string> = {
  entrance: "📍 Entrance",
  trolley: "🛒 Trolley",
  "aisle-end": "🪧 Aisle End",
  basket: "🧺 Basket",
};

export default function StoreSearchClient({ store, source }: Props) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Apply brand colour if set
  useEffect(() => {
    if (store.brand_colour) {
      // Very basic brand colour – tint the accent
      document.documentElement.style.setProperty("--brand-500", store.brand_colour);
      document.documentElement.style.setProperty("--brand-600", store.brand_colour);
    }
  }, [store.brand_colour]);

  const doSearch = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setResult(null);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(q)}&storeId=${store.id}&source=${source}`
        );
        if (!res.ok) throw new Error("Search failed");
        const data: ApiResponse = await res.json();
        setResult(data);
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [store.id, source]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, doSearch]);

  const clearSearch = () => {
    setQuery("");
    setResult(null);
    inputRef.current?.focus();
  };

  const sourceLabel = SOURCE_LABELS[source];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #f8fafc 0%, #f1f5f9 100%)" }}>
      {/* Header */}
      <header className="pt-10 pb-6 px-5">
        <div className="max-w-md mx-auto">
          {sourceLabel && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 bg-white/70 border border-stone-200 rounded-full px-3 py-1 mb-5">
              {sourceLabel}
            </div>
          )}
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
              style={{ background: store.brand_colour ?? "var(--brand-600)" }}
            >
              {store.name.charAt(0)}
            </div>
            <div>
              <h1
                className="text-xl font-bold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {store.name}
              </h1>
            </div>
          </div>
          <p className="text-stone-500 text-sm mt-2 ml-12">
            Find any item instantly 🛒
          </p>
        </div>
      </header>

      {/* Search Section */}
      <div className="px-5 pb-4">
        <div className="max-w-md mx-auto">
          <div
            className={`relative flex items-center rounded-2xl bg-white shadow-lg border transition-all duration-200 ${
              query ? "border-emerald-400 shadow-emerald-100/60 shadow-xl" : "border-stone-200"
            }`}
          >
            <Search
              className="absolute left-4 text-stone-400 flex-shrink-0"
              size={20}
            />
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for pasta, milk, batteries…"
              className="w-full py-4 pl-12 pr-12 bg-transparent text-stone-800 text-[17px] placeholder:text-stone-400 focus:outline-none rounded-2xl"
            />
            {query && (
              <button
                onClick={clearSearch}
                className="absolute right-4 text-stone-400 hover:text-stone-600 p-1"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Hint chips */}
          {!query && !result && (
            <div className="mt-4 fade-in">
              <p className="text-xs text-stone-400 font-medium uppercase tracking-wide mb-2">
                Try searching for
              </p>
              <div className="flex flex-wrap gap-2">
                {["Pasta", "Milk", "Batteries", "Bread", "Eggs"].map((hint) => (
                  <button
                    key={hint}
                    onClick={() => setQuery(hint)}
                    className="text-sm px-3 py-1.5 rounded-full bg-white border border-stone-200 text-stone-600 hover:border-emerald-400 hover:text-emerald-700 transition-colors"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 px-5 pb-10">
        <div className="max-w-md mx-auto">
          {/* Loading state */}
          {loading && (
            <div className="flex justify-center py-10 fade-in">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                    style={{ animationDelay: `${i * 120}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="flex items-center gap-3 text-red-600 bg-red-50 rounded-2xl p-4 slide-up">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Match result */}
          {!loading && result?.type === "match" && (
            <div className="stagger-children">
              {/* Main aisle card */}
              <div className="bg-white rounded-2xl shadow-md border border-stone-100 overflow-hidden mb-3">
                <div
                  className="px-5 py-4 flex items-center gap-4"
                  style={{ background: "linear-gradient(135deg, #f0fdf4, #dcfce7)" }}
                >
                  <div
                    className="w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0"
                    style={{ background: store.brand_colour ?? "#16a34a" }}
                  >
                    <span className="text-[10px] font-semibold opacity-80 uppercase tracking-wider">Aisle</span>
                    <span className="text-2xl font-bold leading-none" style={{ fontFamily: "var(--font-display)" }}>
                      {result.item.aisle?.aisle_number}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-0.5">
                      Found it!
                    </p>
                    <h2
                      className="text-lg font-bold text-stone-800 capitalize leading-tight"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {result.item.item_name}
                    </h2>
                    <p className="text-sm text-stone-600 truncate">
                      {result.item.aisle?.title}
                    </p>
                  </div>
                </div>
                {result.item.hint && (
                  <div className="px-5 py-3 border-t border-stone-100 flex items-center gap-2">
                    <MapPin size={14} className="text-emerald-600 flex-shrink-0" />
                    <p className="text-sm text-stone-600">{result.item.hint}</p>
                  </div>
                )}
              </div>

              {/* Related items */}
              {result.related.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-4">
                  <p
                    className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-3"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Nearby in store
                  </p>
                  <div className="space-y-2">
                    {result.related.map((rel) => (
                      <button
                        key={rel.id}
                        onClick={() => setQuery(rel.item_name)}
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-stone-50 transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center">
                            <Package size={14} className="text-stone-500" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium text-stone-700 capitalize">
                              {rel.item_name}
                            </p>
                            <p className="text-xs text-stone-400">Aisle {rel.aisle?.aisle_number}</p>
                          </div>
                        </div>
                        <ChevronRight
                          size={14}
                          className="text-stone-300 group-hover:text-stone-500 transition-colors"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* No match result */}
          {!loading && result?.type === "no_match" && (
            <div className="stagger-children">
              {/* Not found card */}
              <div className="bg-white rounded-2xl border border-amber-200 shadow-sm p-5 mb-3 text-center">
                <div className="text-3xl mb-2">🤔</div>
                <h3
                  className="font-bold text-stone-700 mb-1"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  We couldn&apos;t find &ldquo;{query}&rdquo;
                </h3>
                <p className="text-sm text-stone-500">
                  Try a different spelling, or ask a team member.
                </p>
              </div>

              {/* Suggested categories */}
              {result.suggestedCategories.length > 0 && (
                <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-4 mb-3">
                  <p
                    className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-3"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Browse by category
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestedCategories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setQuery(cat)}
                        className="text-sm px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-600 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Staff fallback */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
                <span className="text-2xl">👋</span>
                <div>
                  <p className="text-sm font-semibold text-amber-800">Ask a team member</p>
                  <p className="text-xs text-amber-700">Our staff will be happy to help you find it.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="px-5 py-4 text-center">
        <p className="text-xs text-stone-400">
          Powered by{" "}
          <span className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>
            FindIt
          </span>
        </p>
      </footer>
    </div>
  );
}
