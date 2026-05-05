import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StoreSearchClient from "./StoreSearchClient";

interface Props {
  params: Promise<{ storeSlug: string }>;
  searchParams: Promise<{ source?: string }>;
}

export default async function StorePage({ params, searchParams }: Props) {
  const { storeSlug } = await params;
  const { source = "unknown" } = await searchParams;

  const { data: store, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", storeSlug)
    .single();

  if (error || !store) {
    notFound();
  }

  return (
    <StoreSearchClient
      store={store}
      source={source}
    />
  );
}

export async function generateMetadata({ params }: Props) {
  const { storeSlug } = await params;
  const { data: store } = await supabase
    .from("stores")
    .select("name")
    .eq("slug", storeSlug)
    .single();

  return {
    title: store ? `${store.name} – FindIt` : "FindIt",
    description: "Find any item in-store instantly.",
  };
}
