import { createClient, SupabaseClient } from "@supabase/supabase-js";

// ─── Environment variables ────────────────────────────────────────────────────
// Add these to your .env.local file:
//   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
//   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
//   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  (admin APIs only)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = SupabaseClient<any>;

/** Browser / Edge-compatible client – uses anon key */
export const supabase: AnyClient = createClient(supabaseUrl, supabaseAnonKey);

/** Server-side admin client – uses service role key (never exposed to browser) */
export function getAdminClient(): AnyClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
}
