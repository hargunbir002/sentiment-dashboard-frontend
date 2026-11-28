import { useState, useEffect } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { getProducts, createReview } from "../services/api";
import { Card, SectionTitle, SENTIMENT_STYLES, SentimentBadge, inputClass } from "./ui";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function ResultCard({ result }) {
  const s = SENTIMENT_STYLES[result.sentimentLabel];
  const confPct = result.confidence == null ? null : Math.round(Number(result.confidence) * 100);
  const keywords = (result.keywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return (
    <Card className={`${s ? s.bg : "bg-slate-50"} border-transparent`}>
      <p className="text-sm font-medium text-slate-600">Detected sentiment</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className={`text-3xl font-semibold tracking-tight ${s ? s.text : "text-slate-700"}`}>
          {s ? s.label : result.sentimentLabel}
        </p>
        <SentimentBadge label={result.sentimentLabel} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-surface/80 p-4">
          <p className="text-xs font-medium text-slate-500">Score</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">{result.sentimentScore}</p>
        </div>
        <div className="rounded-xl bg-surface/80 p-4">
          <p className="text-xs font-medium text-slate-500">Confidence</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
            {confPct !== null ? `${confPct}%` : "—"}
          </p>
        </div>
      </div>

      {confPct !== null && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface/80">
          <div className="h-full rounded-full bg-indigo-500 transition-all duration-700" style={{ width: `${confPct}%` }} />
        </div>
      )}

      {keywords.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-xs font-medium text-slate-500">Matched keywords</p>
          <div className="flex flex-wrap gap-1.5">
            {keywords.map((k) => (
              <span key={k} className="rounded-md bg-surface/90 px-2 py-0.5 text-xs capitalize text-slate-700 shadow-sm">
                {k}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

export default function ReviewForm({ onReviewAdded }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    productId: "",
    reviewerName: "",
    reviewText: "",
    rating: 5,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products. Is the backend running?"));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!form.productId || !form.reviewText.trim()) {
      setError("Please select a product and enter review text.");
      return;
    }

    setLoading(true);
    try {
      const res = await createReview({
        productId: Number(form.productId),
        reviewerName: form.reviewerName || "Anonymous",
        reviewText: form.reviewText,
        rating: Number(form.rating),
      });
      setResult(res.data);
      setForm({ productId: form.productId, reviewerName: "", reviewText: "", rating: 5 });
      if (onReviewAdded) onReviewAdded();
    } catch {
      setError("Failed to submit review. Check backend logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <SectionTitle
          title="Write a review"
          description="Sentiment is detected automatically when you submit."
        />

        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Product">
            <select name="productId" className={inputClass} value={form.productId} onChange={handleChange}>
              <option value="">Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name">
              <input
                type="text"
                name="reviewerName"
                className={inputClass}
                value={form.reviewerName}
                onChange={handleChange}
                placeholder="Anonymous"
              />
            </Field>

            <Field label="Rating">
              <select name="rating" className={inputClass} value={form.rating} onChange={handleChange}>
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} star{r > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Review">
            <textarea
              name="reviewText"
              rows={5}
              className={`${inputClass} resize-y`}
              value={form.reviewText}
              onChange={handleChange}
              placeholder="Tell us what you think about this product…"
            />
          </Field>

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40 disabled:opacity-60"
          >
            {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {loading ? "Analyzing…" : "Submit review"}
          </button>
        </form>
      </Card>

      <div className="lg:col-span-2">
        {result ? (
          <ResultCard result={result} />
        ) : (
          <Card className="flex h-full flex-col items-center justify-center text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Sparkles className="h-6 w-6" />
            </div>
            <p className="mt-4 font-medium text-slate-900">Your result appears here</p>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              After you submit, you will see the detected sentiment, score, confidence and matched keywords.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}