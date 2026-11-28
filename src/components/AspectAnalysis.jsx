import { useEffect, useState } from "react";
import { Layers } from "lucide-react";
import { getAspects } from "../services/api";
import { Card, SectionTitle, EmptyState, SentimentBadge } from "./ui";

function AspectCard({ a }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-surface p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{a.aspect}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {a.mentions} mention{a.mentions === 1 ? "" : "s"}
          </p>
        </div>
        <SentimentBadge label={a.overallSentiment} />
      </div>

      <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="bg-emerald-500 transition-all duration-700" style={{ width: `${a.positivePercent}%` }} />
        <div className="bg-slate-300 transition-all duration-700" style={{ width: `${a.neutralPercent}%` }} />
        <div className="bg-rose-500 transition-all duration-700" style={{ width: `${a.negativePercent}%` }} />
      </div>

      <div className="mt-3 flex justify-between text-xs tabular-nums">
        <span className="text-emerald-700">{a.positivePercent}% positive</span>
        <span className="text-slate-500">{a.neutralPercent}% neutral</span>
        <span className="text-rose-700">{a.negativePercent}% negative</span>
      </div>
    </div>
  );
}

export default function AspectAnalysis({ productId, refreshKey }) {
  const [aspects, setAspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getAspects(productId)
      .then((res) => {
        setAspects(res.data);
        setError("");
      })
      .catch(() => setError("Could not load aspect analysis."))
      .finally(() => setLoading(false));
  }, [productId, refreshKey]);

  return (
    <Card>
      <SectionTitle
        title="Aspect-based analysis"
        description="What customers talk about, and how they feel about each part"
      />

      {error && (
        <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </div>
      )}

      {loading && aspects.length === 0 ? (
        <p className="text-sm text-slate-500">Analyzing aspects…</p>
      ) : aspects.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No aspects found"
          text="Reviews that mention battery, sound, price, delivery and similar aspects will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {aspects.map((a) => (
            <AspectCard key={a.aspect} a={a} />
          ))}
        </div>
      )}
    </Card>
  );
}