import { useEffect, useRef, useState } from "react";
import { Check, MousePointer2 } from "lucide-react";

export const CURSOR_OPTIONS = [
  { key: "aurora", label: "Aurora", hint: "Glowing ring and comet trail" },
  { key: "spotlight", label: "Spotlight", hint: "A soft light follows you" },
  { key: "sparks", label: "Sparks", hint: "Mint, coral and violet sparks" },
  { key: "off", label: "Off", hint: "Standard cursor" },
];

const PREVIEW = {
  aurora: "border border-indigo-300/70 shadow-[0_0_14px_rgba(112,120,255,0.55)]",
  spotlight: "bg-[radial-gradient(circle,rgba(130,140,255,0.7),transparent_70%)]",
  sparks: "bg-[conic-gradient(from_0deg,#3ddc97,#ff6f8c,#8890ff,#3ddc97)] opacity-80",
  off: "border border-dashed border-slate-400",
};

export default function CursorPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    // Hidden on touch devices, where the custom cursor never runs
    <div ref={wrapRef} className="relative [@media(pointer:coarse)]:hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        title="Cursor style"
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
      >
        <MousePointer2 className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200/70 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-xs font-medium text-slate-500">Cursor style</p>
          {CURSOR_OPTIONS.map((o) => (
            <button
              key={o.key}
              role="menuitemradio"
              aria-checked={value === o.key}
              onClick={() => {
                onChange(o.key);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
                value === o.key ? "bg-indigo-50" : "hover:bg-slate-100"
              }`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-50`}>
                <span className={`h-4 w-4 rounded-full ${PREVIEW[o.key]}`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">{o.label}</span>
                <span className="block truncate text-xs text-slate-500">{o.hint}</span>
              </span>
              {value === o.key && <Check className="h-4 w-4 shrink-0 text-indigo-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}