import { useEffect, useRef, useState } from "react";
import { CircleCheck, Download, FileSpreadsheet, LoaderCircle, TriangleAlert, UploadCloud } from "lucide-react";
import { getProducts, uploadReviewsCsv } from "../services/api";
import { Card, SectionTitle, inputClass } from "./ui";

export default function CsvUpload({ onUploaded }) {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products. Is the backend running?"));
  }, []);

  const pick = (f) => {
    setResult(null);
    setError("");
    if (f && !f.name.toLowerCase().endsWith(".csv")) {
      setError("Only .csv files are allowed");
      return;
    }
    setFile(f || null);
  };

  const downloadTemplate = () => {
    const name = products[0]?.name || "Product Name";
    const csv =
      "product,review_text,rating,reviewer_name\n" +
      `${name},"Battery life is great, but delivery was late",4,Aman\n` +
      `${name},Sound quality is amazing,5,Simran\n`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "reviews_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const submit = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await uploadReviewsCsv(file, productId || undefined);
      setResult(res.data);
      if (res.data.imported > 0) onUploaded?.();
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <Card>
        <SectionTitle title="Bulk upload reviews" description="Import many reviews at once from a CSV file; sentiment is calculated automatically" />

        <div className="mt-5 space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Default product <span className="font-normal text-slate-400">(used when the CSV has no product column)</span>
            </span>
            <select className={inputClass} value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Use "product" column from CSV</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files?.[0]); }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/40"
            }`}
          >
            {file ? (
              <>
                <FileSpreadsheet className="h-9 w-9 text-indigo-500" />
                <p className="text-sm font-medium text-slate-800">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB. Click to choose a different file</p>
              </>
            ) : (
              <>
                <UploadCloud className="h-9 w-9 text-slate-400" />
                <p className="text-sm font-medium text-slate-700">Drag a CSV file here, or click to browse</p>
                <p className="text-xs text-slate-500">Max 1000 reviews, 5 MB</p>
              </>
            )}
            <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden"
              onChange={(e) => pick(e.target.files?.[0])} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button onClick={submit} disabled={!file || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {loading ? "Uploading..." : "Upload & analyze"}
            </button>
            <button onClick={downloadTemplate} type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Download className="h-4 w-4" /> Sample CSV
            </button>
          </div>

          {error && (
            <p className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              <TriangleAlert className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}
        </div>
      </Card>

      {result && (
        <Card>
          <div className="flex items-center gap-3">
            <CircleCheck className="h-6 w-6 text-emerald-500" />
            <div>
              <p className="font-semibold text-slate-900">{result.imported} of {result.total} reviews imported</p>
              <p className="text-sm text-slate-500">
                {result.skipped > 0 ? `${result.skipped} rows skipped` : "No rows skipped"}
              </p>
            </div>
          </div>
          {result.errors?.length > 0 && (
            <ul className="mt-4 space-y-1.5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              {result.errors.map((e, i) => (
                <li key={i}>Line {e.line}: {e.message}</li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <Card>
        <p className="text-sm font-semibold text-slate-900">CSV format</p>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200/60 bg-field p-4 text-xs leading-relaxed text-slate-800">
{`product,review_text,rating,reviewer_name
Wireless Headphones,"Battery life is great, but delivery was late",4,Aman`}
        </pre>
        <p className="mt-3 text-sm text-slate-500">
          Required columns: <b>review_text</b>, <b>rating</b> (1-5). Optional: <b>reviewer_name</b>, <b>product</b> (must match
          the product name exactly as shown under Products). Wrap text that contains commas in double quotes.</p>
      </Card>
    </div>
  );
}