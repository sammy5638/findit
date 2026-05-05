import Link from "next/link";
import { supabase } from "@/lib/supabase";
import CreateStoreForm from "./CreateStoreForm";

export default async function StoresPage() {
  const { data: stores } = await supabase
    .from("stores")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: "var(--font-display)" }}>
            Stores
          </h1>
          <p className="text-stone-500 text-sm mt-1">Create and manage retail locations</p>
        </div>
      </div>

      {/* Create form */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 mb-6">
        <h2 className="font-semibold text-stone-700 mb-4" style={{ fontFamily: "var(--font-display)" }}>
          Create a new store
        </h2>
        <CreateStoreForm />
      </div>

      {/* Stores list */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-700" style={{ fontFamily: "var(--font-display)" }}>
            All Stores ({stores?.length ?? 0})
          </h2>
        </div>
        {!stores || stores.length === 0 ? (
          <div className="px-5 py-10 text-center text-stone-500 text-sm">
            No stores created yet. Create one above.
          </div>
        ) : (
          <table className="w-full admin-table">
            <thead>
              <tr>
                <th className="text-left">Name</th>
                <th className="text-left">Slug</th>
                <th className="text-left">Address</th>
                <th className="text-left">Created</th>
                <th className="text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      {store.brand_colour && (
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ background: store.brand_colour }}
                        />
                      )}
                      <span className="font-medium">{store.name}</span>
                    </div>
                  </td>
                  <td className="text-stone-400 font-mono text-xs">{store.slug}</td>
                  <td className="text-stone-500 text-xs">{store.address ?? "—"}</td>
                  <td className="text-stone-400 text-xs">
                    {new Date(store.created_at).toLocaleDateString("en-GB")}
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/stores/${store.id}`}
                        className="text-xs text-emerald-600 hover:underline font-medium"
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
