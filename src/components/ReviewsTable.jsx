import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Star,
  Trash2,
  MessageSquare,
  LayoutGrid,
  Rows3,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";
import { getProducts, getReviewDetails, deleteReview } from "../services/api";
import { SENTIMENT_STYLES, SentimentBadge } from "./ui";

const SENTIMENT_FILTERS = [
  { key: "", label: "All" },
  { key: "POSITIVE", label: "Positive" },
  { key: "NEUTRAL", label: "Neutral" },
  { key: "NEGATIVE", label: "Negative" },
];

const SORT_OPTIONS = [
  { key: "date_desc", label: "Newest first" },
  { key: "date_asc", label: "Oldest first" },
  { key: "rating_desc", label: "Highest rated" },
  { key: "rating_asc", label: "Lowest rated" },
];

const PAGE_SIZES = [9, 18, 36];

const AVATAR_GRADIENTS = [
  "from-indigo-500 to-violet-600",
  "from-sky-500 to-indigo-600",
  "from-fuchsia-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
];

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function initials(name) {
  return (name || "Anonymous")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function gradientFor(name) {
  const s = name || "Anonymous";
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
}

function Avatar({ name, size = "h-9 w-9" }) {
  return (
    <div
      className={`grid ${size} shrink-0 place-items-center rounded-full bg-linear-to-br ${gradientFor(name)} text-xs font-semibold text-white shadow-md shadow-black/20 ring-1 ring-white/10`}
    >
      {initials(name)}
    </div>
  );
}

function Stars({ value }) {
  const filled = Number(value) || 0;
  return (
    <div className="flex items-center gap-0.5" aria-label={`${filled} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= filled ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
        />
      ))}
    </div>
  );
}

/** Wraps matches of the search text in <mark> so it is easy to see why a review matched. */
function Highlight({ text, query }) {
  const q = (query || "").trim();
  if (!q) return text;
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = String(text).split(new RegExp(`(${safe})`, "ig"));
  return parts.map((p, i) =>
    p.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="rounded bg-indigo-400/25 px-0.5 text-indigo-700">
        {p}
      </mark>
    ) : (
      p
    )
  );
}

function Confidence({ value, color }) {
  const pct = value == null ? null : Math.round(Number(value) * 100);
  if (!pct) return <span className="text-xs text-slate-400">No clear signal</span>;
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-xs text-slate-500">Confidence</span>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs font-medium tabular-nums text-slate-700">{pct}%</span>
    </div>
  );
}

function SelectBox({ value, onChange, children, label, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        aria-label={label}
        value={value}
        onChange={onChange}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-field py-2.5 pl-3.5 pr-9 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

/** 1 … 4 5 6 … 12 style page list */
function pageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current, current - 1, current + 1]);
  const list = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export default function ReviewsTable({ refreshKey, onChanged }) {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({ total: 0, POSITIVE: 0, NEUTRAL: 0, NEGATIVE: 0 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sentiment, setSentiment] = useState("");
  const [productId, setProductId] = useState("");
  const [sort, setSort] = useState("date_desc");
  const [view, setView] = useState("cards");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // wait for a short pause in typing before searching
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products."));
  }, [refreshKey]);

  // unfiltered counts for the sentiment pills
  useEffect(() => {
    getReviewDetails({ sort: "date_desc" })
      .then((res) => {
        const c = { total: res.data.length, POSITIVE: 0, NEUTRAL: 0, NEGATIVE: 0 };
        res.data.forEach((r) => {
          if (c[r.sentimentLabel] !== undefined) c[r.sentimentLabel] += 1;
        });
        setCounts(c);
      })
      .catch(() => {});
  }, [refreshKey]);

  useEffect(() => {
    setLoading(true);
    getReviewDetails({
      search: search || undefined,
      sentiment: sentiment || undefined,
      productId: productId || undefined,
      sort,
    })
      .then((res) => {
        setReviews(res.data);
        setError("");
      })
      .catch(() => setError("Could not load reviews."))
      .finally(() => setLoading(false));
  }, [search, sentiment, productId, sort, refreshKey]);

  useEffect(() => {
    setPage(1);
  }, [search, sentiment, productId, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(reviews.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = useMemo(() => reviews.slice(start, start + pageSize), [reviews, start, pageSize]);

  const filtersActive = Boolean(search || sentiment || productId);
  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setSentiment("");
    setProductId("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setCounts((c) => ({ ...c, total: Math.max(0, c.total - 1) }));
      if (onChanged) onChanged();
    } catch {
      setError("Delete failed.");
    }
  };

  const keywordsOf = (r) =>
    (r.keywords || "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* ---------------- Toolbar ---------------- */}
      <div className="glass space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-xl border border-slate-200 bg-field py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20"
              placeholder="Search by review text, product or reviewer"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <SelectBox label="Product" value={productId} onChange={(e) => setProductId(e.target.value)} className="lg:w-52">
            <option value="">All products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectBox>

          <SelectBox label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="lg:w-44">
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </SelectBox>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Filter by sentiment">
            {SENTIMENT_FILTERS.map((f) => {
              const active = sentiment === f.key;
              const n = f.key ? counts[f.key] : counts.total;
              const dot = f.key ? SENTIMENT_STYLES[f.key].color : null;
              return (
                <button
                  key={f.key || "all"}
                  onClick={() => setSentiment(f.key)}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-inset transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700 ring-indigo-400/40"
                      : "text-slate-500 ring-slate-200/60 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {dot && <span className="h-2 w-2 rounded-full" style={{ background: dot }} />}
                  {f.label}
                  <span className={`text-xs tabular-nums ${active ? "text-indigo-600" : "text-slate-400"}`}>{n}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {filtersActive && (
              <button onClick={clearFilters} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                Clear filters
              </button>
            )}
            <div className="inline-flex rounded-xl bg-slate-50 p-1 ring-1 ring-inset ring-slate-200/60">
              {[
                ["cards", LayoutGrid, "Cards"],
                ["table", Rows3, "Table"],
              ].map(([key, Icon, label]) => (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  aria-pressed={view === key}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    view === key ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </div>
      )}

      <p className="px-1 text-sm text-slate-500">
        {loading ? (
          "Loading reviews…"
        ) : (
          <>
            <span className="font-medium text-slate-800">{reviews.length}</span> review{reviews.length === 1 ? "" : "s"}
            {filtersActive ? " match your filters" : ""}
          </>
        )}
      </p>

      {/* ---------------- Results ---------------- */}
      {loading && reviews.length === 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-100/70" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="glass flex flex-col items-center gap-2 px-6 py-16 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <MessageSquare className="h-6 w-6" />
          </div>
          <p className="font-semibold text-slate-900">No reviews match these filters</p>
          <p className="max-w-sm text-sm text-slate-500">Try a different search, or clear the filters to see everything.</p>
          {filtersActive && (
            <button
              onClick={clearFilters}
              className="mt-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : view === "table" ? (
        <div key={`t-${safePage}`} className="glass animate-fade-up overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/60 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3.5">Reviewer</th>
                  <th className="px-3 py-3.5">Product</th>
                  <th className="px-3 py-3.5">Review</th>
                  <th className="px-3 py-3.5">Rating</th>
                  <th className="px-3 py-3.5">Sentiment</th>
                  <th className="px-3 py-3.5">Confidence</th>
                  <th className="px-3 py-3.5">Date</th>
                  <th className="px-5 py-3.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/40">
                {pageRows.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.reviewerName} size="h-8 w-8" />
                        <span className="font-medium text-slate-800">{r.reviewerName || "Anonymous"}</span>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-slate-600">{r.productName}</td>
                    <td className="max-w-sm px-3 py-4">
                      <p className="line-clamp-2 text-slate-700">
                        <Highlight text={r.reviewText} query={search} />
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <Stars value={r.rating} />
                    </td>
                    <td className="px-3 py-4">
                      <SentimentBadge label={r.sentimentLabel} />
                    </td>
                    <td className="px-3 py-4">
                      <Confidence value={r.confidence} color={SENTIMENT_STYLES[r.sentimentLabel]?.color || "var(--chart-accent)"} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-slate-500">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div key={`c-${safePage}`} className="animate-fade-up grid auto-rows-fr gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {pageRows.map((r) => {
            const accent = SENTIMENT_STYLES[r.sentimentLabel]?.color || "var(--color-slate-400)";
            const keywords = keywordsOf(r);
            return (
              <article key={r.id} className="glass group relative flex h-full flex-col p-5 pl-6">
                {/* sentiment accent on the left edge */}
                <span
                  className="absolute inset-y-5 left-0 w-[3px] rounded-r-full"
                  style={{ background: accent, boxShadow: `0 0 14px color-mix(in srgb, ${accent} 55%, transparent)` }}
                  aria-hidden="true"
                />

                <header className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={r.reviewerName} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{r.reviewerName || "Anonymous"}</p>
                      <p className="text-xs text-slate-500">{formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <SentimentBadge label={r.sentimentLabel} />
                </header>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium text-indigo-600">{r.productName}</p>
                  <div className="flex shrink-0 items-center gap-2">
                    <Stars value={r.rating} />
                    <span className="text-xs tabular-nums text-slate-500">{r.rating}/5</span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-4 flex-1 text-[15px] leading-relaxed text-slate-800">
                  <Highlight text={r.reviewText} query={search} />
                </p>

                {keywords.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {keywords.map((k) => (
                      <span
                        key={k}
                        className="rounded-md bg-slate-100/80 px-2 py-0.5 text-xs capitalize text-slate-600 ring-1 ring-inset ring-slate-200/50"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                )}

                <footer className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/40 pt-4">
                  <Confidence value={r.confidence} color={accent} />
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="rounded-lg p-2 text-slate-400 opacity-60 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 group-hover:opacity-100"
                    aria-label="Delete review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* ---------------- Pagination ---------------- */}
      {!loading && reviews.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span>
              Showing{" "}
              <span className="font-medium text-slate-800">
                {start + 1}-{Math.min(start + pageSize, reviews.length)}
              </span>{" "}
              of <span className="font-medium text-slate-800">{reviews.length}</span>
            </span>
            <SelectBox label="Reviews per page" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </SelectBox>
          </div>

          <nav className="flex items-center gap-1.5" aria-label="Pagination">
            <button
              onClick={() => setPage(safePage - 1)}
              disabled={safePage === 1}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers(safePage, totalPages).map((n, i) =>
              n === "…" ? (
                <span key={`gap-${i}`} className="px-1 text-slate-400">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  aria-current={n === safePage ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-lg px-2 text-sm font-medium tabular-nums transition ${
                    n === safePage
                      ? "bg-brand text-white shadow-md shadow-indigo-500/30"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {n}
                </button>
              )
            )}
            <button
              onClick={() => setPage(safePage + 1)}
              disabled={safePage === totalPages}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}