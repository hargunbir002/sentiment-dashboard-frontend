import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { Activity, ThumbsUp, ThumbsDown, Minus, TrendingUp, Inbox } from "lucide-react";
import {
  getSummary,
  getSentimentDistribution,
  getTrend,
  getProductSentiment,
} from "../services/api";
import InsightsPanel from "./InsightsPanel";
import {
  Card,
  SectionTitle,
  StatCard,
  EmptyState,
  Skeleton,
  chartTooltipStyle,
  chartGrid,
  chartCursor,
  axisProps,
} from "./ui";

const COLORS = { POSITIVE: "var(--sent-pos)", NEGATIVE: "var(--sent-neg)", NEUTRAL: "var(--sent-neu)" };
const LABELS = { POSITIVE: "Positive", NEUTRAL: "Neutral", NEGATIVE: "Negative" };

function pivotByMonth(rows) {
  const map = {};
  rows.forEach(({ month, label, count }) => {
    if (!map[month]) map[month] = { month };
    map[month][label] = count;
  });
  return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
}

function pivotByProduct(rows) {
  const map = {};
  rows.forEach(({ productId, label, count }) => {
    const key = `Product ${productId}`;
    if (!map[key]) map[key] = { product: key };
    map[key][label] = count;
  });
  return Object.values(map);
}

export default function Dashboard({ refreshKey }) {
  const [summary, setSummary] = useState(null);
  const [distribution, setDistribution] = useState([]);
  const [trend, setTrend] = useState([]);
  const [productSentiment, setProductSentiment] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getSummary(),
      getSentimentDistribution(),
      getTrend(),
      getProductSentiment(),
    ])
      .then(([s, d, t, p]) => {
        setSummary(s.data);
        setDistribution(d.data);
        setTrend(pivotByMonth(t.data));
        setProductSentiment(pivotByProduct(p.data));
        setError("");
      })
      .catch(() => setError("Could not load analytics. Is the backend running?"));
  }, [refreshKey]);

  if (error) {
    return (
      <div className="rounded-2xl bg-rose-50 px-5 py-4 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
        {error}
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="space-y-7">
        <div className="grid gap-7 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-5" />
          <div className="grid gap-7 sm:grid-cols-2 lg:col-span-7">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44" />
            ))}
          </div>
        </div>
        <div className="grid gap-7 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-8" />
          <Skeleton className="h-96 lg:col-span-4" />
        </div>
      </div>
    );
  }

  const total = summary.totalReviews || 0;
  const breakdown = summary.sentimentBreakdown || {};
  const pos = breakdown.POSITIVE || 0;
  const neg = breakdown.NEGATIVE || 0;
  const neu = breakdown.NEUTRAL || 0;
  const hasData = total > 0;

  const pct = (n) => (total ? Math.round((n * 100) / total) : 0);

  let overall = "No data";
  let overallPct = 0;
  if (hasData) {
    if (pos >= neg && pos >= neu) {
      overall = "Positive";
      overallPct = pct(pos);
    } else if (neg >= neu) {
      overall = "Negative";
      overallPct = pct(neg);
    } else {
      overall = "Neutral";
      overallPct = pct(neu);
    }
  }

  const comparisonData = [
    { name: "POSITIVE", count: pos },
    { name: "NEGATIVE", count: neg },
    { name: "NEUTRAL", count: neu },
  ];

  return (
    <div className="space-y-7">
      <div className="grid gap-7 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <SectionTitle title="Sentiment pulse" description="How customers feel overall" />
          {hasData ? (
            <>
              <div
                className="relative mx-auto h-60 w-60"
                style={{ filter: "drop-shadow(0 0 22px rgba(var(--glow-rgb), 0.22))" }}
              >
                <div className="ring-spin h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="count"
                      nameKey="label"
                      innerRadius={78}
                      outerRadius={112}
                      paddingAngle={4}
                      cornerRadius={6}
                      stroke="none"
                    >
                      {distribution.map((entry) => (
                        <Cell key={entry.label} fill={COLORS[entry.label] || "var(--chart-accent)"} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                </div>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="font-display text-5xl font-semibold tracking-tight text-slate-900 tabular-nums">
                      {overallPct}%
                    </p>
                    <p className="mt-1 text-sm text-slate-500">mostly {overall.toLowerCase()}</p>
                  </div>
                </div>
              </div>
              <ul className="mt-7 grid grid-cols-3 gap-3">
                {["POSITIVE", "NEUTRAL", "NEGATIVE"].map((k) => {
                  const n = k === "POSITIVE" ? pos : k === "NEUTRAL" ? neu : neg;
                  return (
                    <li key={k} className="rounded-xl bg-slate-50/70 px-3 py-2.5">
                      <p className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="h-2 w-2 rounded-full" style={{ background: COLORS[k] }} />
                        {LABELS[k]}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                        {n} <span className="font-normal text-slate-500">({pct(n)}%)</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <EmptyState title="No reviews yet" text="Submit a review or upload a CSV to see the pulse." />
          )}
        </Card>

        <div className="grid gap-7 sm:grid-cols-2 lg:col-span-7 lg:auto-rows-fr">
          <StatCard label="Total reviews" value={total} hint="Across all products" icon={Activity} tone="indigo" />
          <StatCard label="Positive" value={pos} hint={`${pct(pos)}% of reviews`} icon={ThumbsUp} tone="emerald" />
          <StatCard label="Negative" value={neg} hint={`${pct(neg)}% of reviews`} icon={ThumbsDown} tone="rose" />
          <StatCard label="Neutral" value={neu} hint={`${pct(neu)}% of reviews`} icon={Minus} tone="slate" />
        </div>
      </div>

      <div className="grid gap-7 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <SectionTitle title="Sentiment trend" description="Monthly review sentiment over time" />
          {trend.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid vertical={false} stroke={chartGrid} strokeDasharray="4 4" />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis allowDecimals={false} {...axisProps} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  {["POSITIVE", "NEGATIVE", "NEUTRAL"].map((k) => (
                    <Line
                      key={k}
                      type="monotone"
                      dataKey={k}
                      stroke={COLORS[k]}
                      strokeWidth={2.5}
                      dot={{ r: 3, strokeWidth: 0, fill: COLORS[k] }}
                      activeDot={{ r: 6 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No trend yet" text="Monthly trends need dated reviews." />
          )}
        </Card>

        <Card className="lg:col-span-4">
          <SectionTitle title="Positive vs negative" description="Review counts per sentiment" />
          {hasData ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} barSize={34}>
                  <CartesianGrid vertical={false} stroke={chartGrid} strokeDasharray="4 4" />
                  <XAxis dataKey="name" tickFormatter={(v) => LABELS[v]} {...axisProps} />
                  <YAxis allowDecimals={false} {...axisProps} />
                  <Tooltip cursor={chartCursor} contentStyle={chartTooltipStyle} />
                  <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                    {comparisonData.map((entry) => (
                      <Cell key={entry.name} fill={COLORS[entry.name]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState icon={Inbox} title="No data" text="Counts appear once reviews are added." />
          )}
        </Card>
      </div>

      <Card>
        <SectionTitle title="Product-wise sentiment" description="Stacked sentiment counts per product" />
        {productSentiment.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productSentiment} barSize={44}>
                <CartesianGrid vertical={false} stroke={chartGrid} strokeDasharray="4 4" />
                <XAxis dataKey="product" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip cursor={chartCursor} contentStyle={chartTooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="POSITIVE" stackId="a" fill={COLORS.POSITIVE} />
                <Bar dataKey="NEGATIVE" stackId="a" fill={COLORS.NEGATIVE} />
                <Bar dataKey="NEUTRAL" stackId="a" fill={COLORS.NEUTRAL} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState title="No product data" text="Products appear once they have reviews." />
        )}
      </Card>

      <InsightsPanel refreshKey={refreshKey} />
    </div>
  );
}