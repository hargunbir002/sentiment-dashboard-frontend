import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";

// `attr` is the value written to <html data-theme="...">
export const THEME_OPTIONS = [
  {
    key: "midnight",
    attr: "dark",
    label: "Midnight",
    hint: "Dark, glowing, the default",
    swatch: "linear-gradient(135deg,#0a0d1c 0%,#1b2142 60%,#5456f0 100%)",
  },
  {
    key: "daylight",
    attr: "light",
    label: "Daylight",
    hint: "Clean white with indigo accents",
    swatch: "linear-gradient(135deg,#ffffff 0%,#eef2ff 55%,#4f46e5 100%)",
  },
  {
    key: "executive",
    attr: "formal",
    label: "Executive",
    hint: "Formal: ivory, navy and gold",
    swatch: "linear-gradient(135deg,#f3f1ec 0%,#e9e3d3 50%,#1b365d 82%,#b8902f 100%)",
  },
];

export default function ThemePicker({ value, onChange }) {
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
    <div ref={wrapRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        title="Theme"
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
      >
        <Palette className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-slate-200/70 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-xs font-medium text-slate-500">Theme</p>
          {THEME_OPTIONS.map((o) => (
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
              <span
                className="h-9 w-12 shrink-0 rounded-lg ring-1 ring-inset ring-black/10"
                style={{ background: o.swatch }}
                aria-hidden="true"
              />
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