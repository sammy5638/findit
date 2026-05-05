// Auto-generated types – reflect your Supabase schema.
// Re-generate with: npx supabase gen types typescript --project-id YOUR_PROJECT_ID

export interface Database {
  public: {
    Tables: {
      stores: {
        Row: Store;
        Insert: Omit<Store, "id" | "created_at">;
        Update: Partial<Omit<Store, "id" | "created_at">>;
      };
      aisles: {
        Row: Aisle;
        Insert: Omit<Aisle, "id">;
        Update: Partial<Omit<Aisle, "id">>;
      };
      item_mappings: {
        Row: ItemMapping;
        Insert: Omit<ItemMapping, "id">;
        Update: Partial<Omit<ItemMapping, "id">>;
      };
      searches: {
        Row: SearchLog;
        Insert: Omit<SearchLog, "id" | "created_at">;
        Update: never;
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  brand_colour: string | null;
  created_at: string;
}

export interface Aisle {
  id: string;
  store_id: string;
  aisle_number: number;
  title: string;
  description: string | null;
}

export interface ItemMapping {
  id: string;
  store_id: string;
  item_name: string;
  synonyms: string[] | null;
  category: string;
  aisle_id: string;
  hint: string | null;
  related_items: string[] | null;
}

export interface SearchLog {
  id: string;
  store_id: string;
  query: string;
  matched_item_id: string | null;
  source: string | null;
  created_at: string;
  was_successful: boolean;
}

// ─── Enriched types (joins) ────────────────────────────────────────────────────
export interface ItemMappingWithAisle extends ItemMapping {
  aisle: Aisle;
}

export interface SearchResult {
  item: ItemMappingWithAisle;
  score: number;
}
