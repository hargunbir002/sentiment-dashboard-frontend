import { LogOut, Menu } from "lucide-react";
import CursorPicker from "./CursorPicker";
import ThemePicker from "./ThemePicker";

export default function Navbar({ title, subtitle, onMenu, username, onLogout, cursorStyle, onCursorStyle, theme, onTheme }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-surface/70 backdrop-blur-xl">
      <div className="flex items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <button
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="hidden truncate text-sm text-slate-500 sm:block">{subtitle}</p>
        </div>

        <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live
        </span>

        <div className="flex items-center gap-1.5">
          {onTheme && <ThemePicker value={theme} onChange={onTheme} />}
          {onCursorStyle && <CursorPicker value={cursorStyle} onChange={onCursorStyle} />}
          <div className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold uppercase text-white">
            {username?.[0] || "U"}
          </div>
          <span className="hidden text-sm font-medium text-slate-700 sm:block">{username}</span>
          <button
            onClick={onLogout}
            title="Logout"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}