import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Sparkles, Star } from "lucide-react";
import { getKeywords, getRatingVsSentiment } from "../services/api";
import { Card, SectionTitle, EmptyState, chartTooltipStyle, chartGrid, chartCursor, axisProps } from "./ui";

const COLORS = { POSITIVE: "var(--sent-pos)", NEUTRAL: "var(--sent-neu)", NEGATIVE: "var(--sent-neg)" };

function pivotRating(rows) {
  const map = {};
  [1, 2, 3, 4, 5].forEach((r) => {
    map[r] = { rating: `${r}★`, POSITIVE: 0, NEUTRAL: 0, NEGATIVE: 0 };
  });
  rows.forEach(({ rating, label, count }) => {
    const key = Number(rating);
    if (map[key]) map[key][label] = count;
  });
  return Object.values(map);
}

function WordBars({ items, color }) {
  if (!items || items.length === 0) {
    return <p className="text-sm text-slate-500">Nothing here yet.</p>;
  }
  const max = Math.max(...items.map((i) => i.count), 1);
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item.word}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium capitalize text-slate-700">{item.word}</span>
            <span className="tabular-nums text-slate-500">{item.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-700 ${color}`}
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function InsightsPanel({ refreshKey }) {
  const [keywords, setKeywords] = useState({ topComplaints: [], topLikedFeatures: [] });
  const [ratingData, setRatingData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getKeywords(), getRatingVsSentiment()])
      .then(([k, r]) => {
        setKeywords(k.data);
        setRatingData(pivotRating(r.data));
        setError("");
      })
      .catch(() => setError("Could not load insights."));
  }, [refreshKey]);

  const hasRatingData = ratingData.some((r) => r.POSITIVE + r.NEUTRAL + r.NEGATIVE > 0);

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-indigo-600" />
        <h2 className="text-base font-semibold tracking-tight text-slate-900">Insights</h2>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle title="Top complaints" description="Most frequent negative keywords" />
          <WordBars items={keywords.topComplaints} color="bg-rose-500" />
        </Card>

        <Card>
          <SectionTitle title="Most liked features" description="Most frequent positive keywords" />
          <WordBars items={keywords.topLikedFeatures} color="bg-emerald-500" />
        </Card>

        <Card>
          <SectionTitle title="Rating vs sentiment" description="How star ratings match the text" />
          {hasRatingData ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratingData} barSize={22}>
                  <CartesianGrid vertical={false} stroke={chartGrid} strokeDasharray="4 4" />
                  <XAxis dataKey="rating" {...axisProps} />
                  <YAxis allowDecimals={false} {...axisProps} />
                  <Tooltip cursor={chartCursor} contentStyle={chartTooltipStyle} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="POSITIVE" stackId="a" fill={COLORS.POSITIVE} />
                  <Bar dataKey="NEUTRAL" stackId="a" fill={COLORS.NEUTRAL} />
                  <Bar dataKey="NEGATIVE" stackId="a" fill={COLORS.NEGATIVE} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState icon={Star} title="No ratings yet" text="Submit reviews to compare ratings." />
          )}
        </Card>
      </div>
    </section>
  );
}