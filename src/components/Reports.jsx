import { useEffect, useState } from "react";
import { FileSpreadsheet, FileText, LoaderCircle, TriangleAlert } from "lucide-react";
import { getProducts, downloadReport } from "../services/api";
import { Card, SectionTitle, inputClass } from "./ui";

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [sentiment, setSentiment] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products. Is the backend running?"));
  }, []);

  const run = async (kind) => {
    setBusy(kind);
    setError("");
    try {
      if (kind === "csv") {
        const res = await downloadReport("/reports/reviews.csv", { productId: productId || undefined, sentiment: sentiment || undefined });
        saveBlob(res.data, "reviews_export.csv");
      } else {
        const res = await downloadReport("/reports/summary.pdf", { productId: productId || undefined });
        saveBlob(res.data, "sentiment_report.pdf");
      }
    } catch {
      setError("Download failed. Check the backend logs.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <Card>
        <SectionTitle title="Export reports" description="Download reviews as CSV, or a full summary as a PDF" />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Product</span>
            <select className={inputClass} value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">All products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Sentiment <span className="font-normal text-slate-400">(CSV only)</span>
            </span>
            <select className={inputClass} value={sentiment} onChange={(e) => setSentiment(e.target.value)}>
              <option value="">All</option>
              <option value="POSITIVE">Positive</option>
              <option value="NEUTRAL">Neutral</option>
              <option value="NEGATIVE">Negative</option>
            </select>
          </label>
        </div>

        {error && (
          <p className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            <TriangleAlert className="h-4 w-4 shrink-0" /> {error}
          </p>
        )}
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <FileSpreadsheet className="h-8 w-8 text-emerald-500" />
          <p className="mt-3 font-semibold text-slate-900">CSV export</p>
          <p className="mt-1 text-sm text-slate-500">
            Har review: product, rating, text, sentiment, score, confidence, keywords. Opens directly in Excel.
          </p>
          <button onClick={() => run("csv")} disabled={!!busy}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-surface px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-60">
            {busy === "csv" && <LoaderCircle className="h-4 w-4 animate-spin" />}
            Download CSV
          </button>
        </Card>

        <Card>
          <FileText className="h-8 w-8 text-indigo-500" />
          <p className="mt-3 font-semibold text-slate-900">PDF report</p>
          <p className="mt-1 text-sm text-slate-500">
            Overview, product-wise table, aspect analysis and recent negative reviews in a print-ready report.
          </p>
          <button onClick={() => run("pdf")} disabled={!!busy}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60">
            {busy === "pdf" && <LoaderCircle className="h-4 w-4 animate-spin" />}
            Download PDF
          </button>
        </Card>
      </div>
    </div>
  );
}