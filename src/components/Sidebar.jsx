import { LayoutDashboard, MessageSquare, Package, FileDown, PenLine, Sparkles, UploadCloud, X } from "lucide-react";

export const NAV_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    subtitle: "Sentiment overview across all reviews",
    icon: LayoutDashboard,
  },
  {
    key: "reviews",
    label: "Reviews",
    subtitle: "Search, filter and manage customer reviews",
    icon: MessageSquare,
  },
  {
    key: "products",
    label: "Products",
    subtitle: "Per-product sentiment and side-by-side comparison",
    icon: Package,
  },
  {
    key: "submit",
    label: "Submit review",
    subtitle: "Add a review and see its sentiment instantly",
    icon: PenLine,
  },
  {
    key: "upload",
    label: "Upload CSV",
    subtitle: "Bulk import reviews from a CSV file",
    icon: UploadCloud,
  },
  {
    key: "reports",
    label: "Reports",
    subtitle: "Export reviews as CSV or a PDF summary report",
    icon: FileDown,
  },
];

export default function Sidebar({ active, onSelect, open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/50 bg-surface/70 backdrop-blur-2xl transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-lg shadow-indigo-500/40">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-base font-semibold tracking-tight text-slate-900">Sentiment</p>
              <p className="text-xs text-slate-500">Review analytics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 pt-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onSelect(item.key)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-500/5"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] ${
                    isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
                {item.label}
                {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />}
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-2xl border border-indigo-100 bg-linear-to-br from-indigo-50 to-violet-50 p-4">
          <p className="text-sm font-semibold text-indigo-900">Lexicon engine</p>
          <p className="mt-1 text-xs leading-relaxed text-indigo-700/80">
            Sentiment runs in Spring Boot with negation handling and a confidence score.
          </p>
        </div>
      </aside>
    </>
  );
}