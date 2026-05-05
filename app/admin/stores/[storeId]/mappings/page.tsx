import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft } from "lucide-react";
import MappingsClient from "./MappingsClient";

interface Props {
  params: Promise<{ storeId: string }>;
}

export default async function MappingsPage({ params }: Props) {
  const { storeId } = await params;

  const [storeRes, mappingsRes, aislesRes] = await Promise.all([
    supabase.from("stores").select("id, name").eq("id", storeId).single(),
    supabase
      .from("item_mappings")
      .select("*, aisle:aisles(*)")
      .eq("store_id", storeId)
      .order("category"),
    supabase
      .from("aisles")
      .select("*")
      .eq("store_id", storeId)
      .order("aisle_number"),
  ]);

  if (!storeRes.data) notFound();

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <Link
          href={`/admin/stores/${storeId}`}
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4"
        >
          <ArrowLeft size={14} />
          Back to {storeRes.data.name}
        </Link>
        <h1
          className="text-2xl font-bold text-stone-800"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Item Mappings
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          {mappingsRes.data?.length ?? 0} mappings across all aisles
        </p>
      </div>

      <MappingsClient
        storeId={storeId}
        mappings={(mappingsRes.data ?? []) as any}
        aisles={aislesRes.data ?? []}
      />
    </div>
  );
}
