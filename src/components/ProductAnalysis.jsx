import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Activity, Check, Minus, Star, ThumbsDown, ThumbsUp, TrendingUp } from "lucide-react";
import { getProducts, getProductSummary, compareProducts } from "../services/api";
import AspectAnalysis from "./AspectAnalysis";
import { Card, SectionTitle, StatCard, SentimentBadge, EmptyState, chartTooltipStyle, chartGrid, chartCursor, axisProps } from "./ui";

const COLORS = { POSITIVE: "var(--sent-pos)", NEGATIVE: "var(--sent-neg)", NEUTRAL: "var(--sent-neu)" };

const overallLabel = (s) =>
  s === "NO_DATA" ? "No data" : s.charAt(0) + s.slice(1).toLowerCase();

export default function ProductAnalysis({ refreshKey }) {
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [summary, setSummary] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareData, setCompareData] = useState([]);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products."));
  }, [refreshKey]);

  useEffect(() => {
    if (!selectedId) {
      setSummary(null);
      return;
    }
    getProductSummary(selectedId)
      .then((res) => setSummary(res.data))
      .catch(() => setError("Could not load product summary."));
  }, [selectedId, refreshKey]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const runCompare = () => {
    if (compareIds.length < 2) {
      setError("Select at least 2 products to compare.");
      return;
    }
    setError("");
    setComparing(true);
    compareProducts(compareIds)
      .then((res) => setCompareData(res.data))
      .catch(() => setError("Comparison failed."))
      .finally(() => setComparing(false));
  };

  const chartData = compareData.map((p) => ({
    name: p.productName,
    POSITIVE: p.positivePercent,
    NEGATIVE: p.negativePercent,
    NEUTRAL: p.neutralPercent,
  }));

  return (
    <div className="space-y-7">
      {error && (
        <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </div>
      )}

      {/* Individual product */}
      <Card>
        <SectionTitle title="Product sentiment" description="Pick a product to see its breakdown" />

        {products.length === 0 ? (
          <EmptyState icon={Star} title="No products yet" text="Products will appear here once they exist." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {products.map((p) => {
              const on = selectedId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    on
                      ? "border-transparent bg-brand text-white shadow-md shadow-indigo-500/30"
                      : "border-slate-200 bg-surface text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        )}

        {summary && (
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Reviews" value={summary.totalReviews} icon={Activity} tone="indigo" />
            <StatCard label="Positive" value={`${summary.positivePercent}%`} icon={ThumbsUp} tone="emerald" />
            <StatCard label="Negative" value={`${summary.negativePercent}%`} icon={ThumbsDown} tone="rose" />
            <StatCard label="Neutral" value={`${summary.neutralPercent}%`} icon={Minus} tone="slate" />
            <StatCard
              label="Average rating"
              value={summary.averageRating ? `${summary.averageRating}/5` : "—"}
              icon={Star}
              tone="amber"
            />
            <StatCard
              label="Overall"
              value={overallLabel(summary.overallSentiment)}
              icon={TrendingUp}
              tone="violet"
            />
          </div>
        )}
      </Card>

      <AspectAnalysis productId={selectedId ?? undefined} refreshKey={refreshKey} />

      {/* Compare */}
      <Card>
        <SectionTitle
          title="Compare products"
          description="Select two or more products, then compare their sentiment side by side"
          action={
            <button
              onClick={runCompare}
              disabled={comparing}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              Compare ({compareIds.length})
            </button>
          }
        />

        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const on = compareIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggleCompare(p.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  on
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-surface text-slate-600 hover:border-slate-300"
                }`}
              >
                {on && <Check className="h-3.5 w-3.5" />}
                {p.name}
              </button>
            );
          })}
        </div>

        {compareData.length > 0 && (
          <div className="mt-8 space-y-8">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Reviews</th>
                    <th className="px-4 py-3">Positive</th>
                    <th className="px-4 py-3">Negative</th>
                    <th className="px-4 py-3">Avg rating</th>
                    <th className="px-4 py-3">Overall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-surface">
                  {compareData.map((p) => (
                    <tr key={p.productId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-900">{p.productName}</td>
                      <td className="px-4 py-3 tabular-nums text-slate-600">{p.totalReviews}</td>
                      <td className="px-4 py-3 tabular-nums text-emerald-700">{p.positivePercent}%</td>
                      <td className="px-4 py-3 tabular-nums text-rose-700">{p.negativePercent}%</td>
                      <td className="px-4 py-3 tabular-nums text-slate-600">
                        {p.averageRating ? `${p.averageRating}/5` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <SentimentBadge
                          label={p.overallSentiment === "NO_DATA" ? null : p.overallSentiment}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={6}>
                  <CartesianGrid vertical={false} stroke={chartGrid} strokeDasharray="4 4" />
                  <XAxis dataKey="name" {...axisProps} />
                  <YAxis unit="%" domain={[0, 100]} {...axisProps} />
                  <Tooltip cursor={chartCursor} contentStyle={chartTooltipStyle} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="POSITIVE" fill={COLORS.POSITIVE} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="NEGATIVE" fill={COLORS.NEGATIVE} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="NEUTRAL" fill={COLORS.NEUTRAL} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}