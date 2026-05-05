"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Aisle, ItemMappingWithAisle } from "@/lib/database.types";

interface Props {
  storeId: string;
  mappings: ItemMappingWithAisle[];
  aisles: Aisle[];
}

interface NewMapping {
  item_name: string;
  synonyms: string;
  category: string;
  aisle_id: string;
  hint: string;
  related_items: string;
}

const EMPTY: NewMapping = {
  item_name: "",
  synonyms: "",
  category: "",
  aisle_id: "",
  hint: "",
  related_items: "",
};

export default function MappingsClient({ storeId, mappings, aisles }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<NewMapping>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [csvSuccess, setCsvSuccess] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState("");

  const categories = Array.from(new Set(mappings.map((m) => m.category))).sort();

  const filtered = filterCat
    ? mappings.filter((m) => m.category === filterCat)
    : mappings;

  const handleAdd = async () => {
    if (!form.item_name || !form.aisle_id || !form.category) {
      alert("Item name, category, and aisle are required.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("item_mappings").insert({
      store_id: storeId,
      item_name: form.item_name.trim(),
      synonyms: form.synonyms ? form.synonyms.split(",").map((s) => s.trim()) : [],
      category: form.category.trim(),
      aisle_id: form.aisle_id,
      hint: form.hint || null,
      related_items: form.related_items
        ? form.related_items.split(",").map((s) => s.trim())
        : [],
    });
    setSaving(false);
    if (error) {
      alert(error.message);
    } else {
      setForm(EMPTY);
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this mapping?")) return;
    await supabase.from("item_mappings").delete().eq("id", id);
    router.refresh();
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setCsvError(null);
    setCsvSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split("\n").filter((l) => l.trim());
    // Expected CSV: item_name,synonyms,category,aisle_number,hint,related_items
    const rows = lines.slice(1); // skip header

    const mappingsToInsert = [];
    for (const row of rows) {
      const [item_name, synonyms, category, aisle_number, hint, related_items] =
        row.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));

      if (!item_name || !category || !aisle_number) continue;

      const aisle = aisles.find(
        (a) => String(a.aisle_number) === String(aisle_number)
      );
      if (!aisle) {
        setCsvError(`Aisle ${aisle_number} not found. Skipping "${item_name}".`);
        continue;
      }

      mappingsToInsert.push({
        store_id: storeId,
        item_name,
        synonyms: synonyms ? synonyms.split("|").map((s) => s.trim()) : [],
        category,
        aisle_id: aisle.id,
        hint: hint || null,
        related_items: related_items
          ? related_items.split("|").map((s) => s.trim())
          : [],
      });
    }

    if (mappingsToInsert.length === 0) {
      setCsvError("No valid rows found in CSV.");
      return;
    }

    const { error } = await supabase
      .from("item_mappings")
      .insert(mappingsToInsert);

    if (error) {
      setCsvError(error.message);
    } else {
      setCsvSuccess(`Imported ${mappingsToInsert.length} items successfully.`);
      router.refresh();
    }

    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Add new mapping */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <h2
          className="font-semibold text-stone-700 mb-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <Plus size={14} className="inline mr-1" />
          Add Item Mapping
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <Field
            label="Item name *"
            value={form.item_name}
            onChange={(v) => setForm((f) => ({ ...f, item_name: v }))}
            placeholder="e.g. pasta"
          />
          <Field
            label="Synonyms (comma-separated)"
            value={form.synonyms}
            onChange={(v) => setForm((f) => ({ ...f, synonyms: v }))}
            placeholder="e.g. spaghetti, penne"
          />
          <Field
            label="Category *"
            value={form.category}
            onChange={(v) => setForm((f) => ({ ...f, category: v }))}
            placeholder="e.g. Pasta & Rice"
          />
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
              Aisle *
            </label>
            <select
              value={form.aisle_id}
              onChange={(e) => setForm((f) => ({ ...f, aisle_id: e.target.value }))}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 bg-white"
            >
              <option value="">Select aisle…</option>
              {aisles.map((a) => (
                <option key={a.id} value={a.id}>
                  Aisle {a.aisle_number}: {a.title}
                </option>
              ))}
            </select>
          </div>
          <Field
            label="Hint"
            value={form.hint}
            onChange={(v) => setForm((f) => ({ ...f, hint: v }))}
            placeholder="e.g. middle of aisle, near sauces"
          />
          <Field
            label="Related items (comma-separated)"
            value={form.related_items}
            onChange={(v) => setForm((f) => ({ ...f, related_items: v }))}
            placeholder="e.g. olive oil, parmesan"
          />
        </div>
        <button
          onClick={handleAdd}
          disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg disabled:opacity-50 transition-colors"
        >
          {saving ? "Adding…" : "Add Mapping"}
        </button>
      </div>

      {/* CSV Upload */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <h2
          className="font-semibold text-stone-700 mb-2"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <Upload size={14} className="inline mr-1" />
          Bulk CSV Upload
        </h2>
        <p className="text-xs text-stone-500 mb-3">
          CSV format: <code className="bg-stone-100 px-1 rounded">item_name, synonyms (pipe-separated), category, aisle_number, hint, related_items (pipe-separated)</code>
        </p>
        {csvError && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{csvError}</p>
        )}
        {csvSuccess && (
          <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2 mb-3">
            {csvSuccess}
          </p>
        )}
        <label className="inline-flex items-center gap-2 cursor-pointer bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Upload size={14} />
          Choose CSV file
          <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
        </label>
      </div>

      {/* Mappings table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between flex-wrap gap-3">
          <h2
            className="font-semibold text-stone-700"
            style={{ fontFamily: "var(--font-display)" }}
          >
            All Mappings ({filtered.length})
          </h2>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="border border-stone-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-emerald-400"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        {filtered.length === 0 ? (
          <div className="px-5 py-10 text-center text-stone-500 text-sm">
            No mappings yet. Add one above or upload a CSV.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full admin-table">
              <thead>
                <tr>
                  <th className="text-left">Item</th>
                  <th className="text-left">Synonyms</th>
                  <th className="text-left">Category</th>
                  <th className="text-left">Aisle</th>
                  <th className="text-left">Hint</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td className="font-medium capitalize">{m.item_name}</td>
                    <td className="text-stone-400 text-xs">
                      {m.synonyms?.join(", ") ?? "—"}
                    </td>
                    <td>
                      <span className="badge bg-stone-100 text-stone-600">{m.category}</span>
                    </td>
                    <td className="text-stone-600">
                      Aisle {(m as any).aisle?.aisle_number}
                    </td>
                    <td className="text-stone-400 text-xs">{m.hint ?? "—"}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="text-stone-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400"
      />
    </div>
  );
}
