// Shared UI building blocks used across the dashboard.
import { Inbox } from "lucide-react";

export function Card({ children, className = "" }) {
  return <div className={`glass p-6 sm:p-7 ${className}`}>{children}</div>;
}

export function SectionTitle({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const STAT_TONES = {
  indigo: "bg-indigo-50 text-indigo-600 ring-indigo-600/15",
  amber: "bg-amber-50 text-amber-600 ring-amber-600/15",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-600/15",
  rose: "bg-rose-50 text-rose-600 ring-rose-600/15",
  slate: "bg-slate-100 text-slate-500 ring-slate-500/15",
  violet: "bg-violet-50 text-violet-600 ring-violet-600/15",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "indigo", className = "" }) {
  return (
    <div className={`glass flex flex-col justify-between p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon && (
          <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${STAT_TONES[tone]}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <div className="mt-6">
        <p className="font-display text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
        {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Icon className="h-6 w-6" />
      </div>
      <p className="font-medium text-slate-900">{title}</p>
      {text && <p className="max-w-sm text-sm text-slate-500">{text}</p>}
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-100 ${className}`} />;
}

export const SENTIMENT_STYLES = {
  POSITIVE: {
    label: "Positive",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    ring: "ring-emerald-600/20",
    dot: "bg-emerald-500",
    color: "var(--sent-pos)",
  },
  NEGATIVE: {
    label: "Negative",
    text: "text-rose-700",
    bg: "bg-rose-50",
    ring: "ring-rose-600/20",
    dot: "bg-rose-500",
    color: "var(--sent-neg)",
  },
  NEUTRAL: {
    label: "Neutral",
    text: "text-slate-600",
    bg: "bg-slate-100",
    ring: "ring-slate-500/20",
    dot: "bg-slate-400",
    color: "var(--sent-neu)",
  },
};

export function SentimentBadge({ label }) {
  const s = SENTIMENT_STYLES[label];
  if (!s) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-400 ring-1 ring-inset ring-slate-400/20">
        N/A
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s.bg} ${s.text} ${s.ring}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export const chartTooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--tip-border)",
  background: "var(--tip-bg)",
  backdropFilter: "blur(10px)",
  boxShadow: "var(--tip-shadow)",
  color: "var(--tip-text)",
  fontSize: 13,
};

export const chartGrid = "var(--chart-grid)";
export const chartCursor = { fill: "var(--chart-cursor)" };

export const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--chart-axis)", fontSize: 12 },
};

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-field px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20";