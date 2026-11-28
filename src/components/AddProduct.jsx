import { useCallback, useEffect, useState } from "react";
import { CircleCheck, LoaderCircle, Plus, TriangleAlert } from "lucide-react";
import api from "../services/api";
import { Card, SectionTitle, inputClass } from "./ui";

/** Small "Add product" form shown at the top of the Products tab. */
export default function AddProduct({ onAdded }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [existing, setExisting] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  const loadExisting = useCallback(() => {
    api
      .get("/products")
      .then((res) => setExisting(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadExisting();
  }, [loadExisting]);

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setMessage({ type: "error", text: "Enter a product name." });
      return;
    }
    if (existing.some((p) => (p.name || "").trim().toLowerCase() === trimmed.toLowerCase())) {
      setMessage({ type: "error", text: `"${trimmed}" already exists.` });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      await api.post("/products", { name: trimmed, category: category.trim() || null });
      setMessage({ type: "ok", text: `Added "${trimmed}". You can now submit or upload reviews for it.` });
      setName("");
      setCategory("");
      loadExisting();
      onAdded?.();
    } catch {
      setMessage({ type: "error", text: "Could not add the product. Is the backend running?" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <SectionTitle title="Add a product" description="Create a product first, then attach reviews to it" />

      <form onSubmit={submit} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Product name</span>
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Gaming Mouse"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Category <span className="font-normal text-slate-400">(optional)</span>
          </span>
          <input
            className={inputClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Electronics"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add product
        </button>
      </form>

      {message && (
        <p
          role="status"
          className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.type === "ok" ? (
            <CircleCheck className="h-4 w-4 shrink-0" />
          ) : (
            <TriangleAlert className="h-4 w-4 shrink-0" />
          )}
          {message.text}
        </p>
      )}

      {existing.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs text-slate-500">Existing products ({existing.length})</p>
          <div className="flex flex-wrap gap-2">
            {existing.map((p) => (
              <span
                key={p.id}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200/60"
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}