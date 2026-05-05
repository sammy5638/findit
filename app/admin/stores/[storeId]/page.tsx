import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, QrCode, BarChart2 } from "lucide-react";

interface Props {
  params: Promise<{ storeId: string }>;
}

export default async function StoreDetailPage({ params }: Props) {
  const { storeId } = await params;

  const [storeRes, aislesRes, mappingsRes] = await Promise.all([
    supabase.from("stores").select("*").eq("id", storeId).single(),
    supabase.from("aisles").select("*").eq("store_id", storeId).order("aisle_number"),
    supabase.from("item_mappings").select("*", { count: "exact" }).eq("store_id", storeId),
  ]);

  if (!storeRes.data) notFound();

  const store = storeRes.data;
  const aisles = aislesRes.data ?? [];
  const mappingCount = mappingsRes.count ?? 0;

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://your-app.vercel.app";

  const qrUrls = [
    { label: "Entrance QR", url: `${baseUrl}/s/${store.slug}?source=entrance` },
    { label: "Trolley QR", url: `${baseUrl}/s/${store.slug}?source=trolley` },
    { label: "Aisle-end QR", url: `${baseUrl}/s/${store.slug}?source=aisle-end` },
    { label: "Basket QR", url: `${baseUrl}/s/${store.slug}?source=basket` },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link
          href="/admin/stores"
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft size={14} />
          Back to Stores
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1
              className="text-2xl font-bold text-stone-800"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {store.name}
            </h1>
            <p className="text-stone-500 text-sm mt-1">
              {store.address ?? "No address set"} · Slug:{" "}
              <span className="font-mono">{store.slug}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/stores/${storeId}/analytics`}
              className="inline-flex items-center gap-1.5 text-sm bg-blue-50 text-blue-700 border border-blue-200 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <BarChart2 size={14} />
              Analytics
            </Link>
            <Link
              href={`/s/${store.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-sm bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
            >
              Preview Store ↗
            </Link>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatPill label="Aisles" value={aisles.length} />
        <StatPill label="Item Mappings" value={mappingCount} />
        <StatPill label="Brand Colour" value={store.brand_colour ?? "Default"} colour={store.brand_colour} />
      </div>

      {/* QR URLs */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <QrCode size={16} className="text-stone-500" />
          <h2 className="font-semibold text-stone-700" style={{ fontFamily: "var(--font-display)" }}>
            QR Code URLs
          </h2>
        </div>
        <p className="text-xs text-stone-500 mb-4">
          Generate QR codes from these URLs using any QR generator (e.g. qr-code-generator.com).
          Place them at the relevant store locations.
        </p>
        <div className="space-y-2">
          {qrUrls.map((qr) => (
            <div key={qr.label} className="flex items-center gap-3 bg-stone-50 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-stone-500 w-24 flex-shrink-0">{qr.label}</span>
              <code className="text-xs text-stone-700 flex-1 break-all">{qr.url}</code>
              <button
                onClick={undefined}
                className="text-xs text-emerald-600 hover:underline flex-shrink-0"
              >
                Copy
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Aisles */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-semibold text-stone-700" style={{ fontFamily: "var(--font-display)" }}>
            Aisles ({aisles.length})
          </h2>
        </div>
        {aisles.length === 0 ? (
          <div className="px-5 py-8 text-center text-stone-500 text-sm">
            No aisles yet. Run the seed SQL to add demo aisles.
          </div>
        ) : (
          <table className="w-full admin-table">
            <thead>
              <tr>
                <th className="text-left">Aisle #</th>
                <th className="text-left">Title</th>
                <th className="text-left">Description</th>
              </tr>
            </thead>
            <tbody>
              {aisles.map((aisle) => (
                <tr key={aisle.id}>
                  <td>
                    <div
                      className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {aisle.aisle_number}
                    </div>
                  </td>
                  <td className="font-medium">{aisle.title}</td>
                  <td className="text-stone-400">{aisle.description ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mappings link */}
      <Link
        href={`/admin/stores/${storeId}/mappings`}
        className="block bg-stone-900 text-white text-center font-semibold py-3 rounded-xl hover:bg-stone-800 transition-colors"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Manage Item Mappings →
      </Link>
    </div>
  );
}

function StatPill({
  label,
  value,
  colour,
}: {
  label: string;
  value: number | string;
  colour?: string | null;
}) {
  return (
    <div className="bg-white rounded-xl border border-stone-200 px-4 py-3">
      <p className="text-xs text-stone-400 mb-1">{label}</p>
      <div className="flex items-center gap-2">
        {colour && (
          <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: colour }} />
        )}
        <p
          className="text-lg font-bold text-stone-800"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
