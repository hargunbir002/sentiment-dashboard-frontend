import { useLayoutEffect, useState } from "react";
import Sidebar, { NAV_ITEMS } from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import ReviewsTable from "./components/ReviewsTable";
import ProductAnalysis from "./components/ProductAnalysis";
import AddProduct from "./components/AddProduct";
import ReviewForm from "./components/ReviewForm";
import CsvUpload from "./components/CsvUpload";
import Reports from "./components/Reports";
import AuthPage from "./components/AuthPage";
import LiveCursor from "./components/LiveCursor";
import { CURSOR_OPTIONS } from "./components/CursorPicker";
import { THEME_OPTIONS } from "./components/ThemePicker";
import { getAuth, clearAuth } from "./services/auth";

const CURSOR_KEY = "sd_cursor";
const THEME_KEY = "sd_theme";

function loadTheme() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return THEME_OPTIONS.some((o) => o.key === v) ? v : "midnight";
  } catch {
    return "midnight";
  }
}

function loadCursorStyle() {
  try {
    const v = localStorage.getItem(CURSOR_KEY);
    return CURSOR_OPTIONS.some((o) => o.key === v) ? v : "aurora";
  } catch {
    return "aurora";
  }
}

export default function App() {
  const [auth, setAuthState] = useState(getAuth());
  const [cursorStyle, setCursorStyle] = useState(loadCursorStyle);
  const [theme, setTheme] = useState(loadTheme);

  // Writes the theme to <html data-theme="..."> before the browser paints
  useLayoutEffect(() => {
    const attr = THEME_OPTIONS.find((o) => o.key === theme)?.attr || "dark";
    document.documentElement.setAttribute("data-theme", attr);
  }, [theme]);

  const changeTheme = (key) => {
    setTheme(key);
    try {
      localStorage.setItem(THEME_KEY, key);
    } catch {
      /* private mode: the choice just won't persist */
    }
  };

  const changeCursorStyle = (key) => {
    setCursorStyle(key);
    try {
      localStorage.setItem(CURSOR_KEY, key);
    } catch {
      /* private mode: the choice just won't persist */
    }
  };
  const [tab, setTab] = useState("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const refresh = () => setRefreshKey((k) => k + 1);
  const current = NAV_ITEMS.find((n) => n.key === tab);

  const selectTab = (key) => {
    setTab(key);
    setMobileOpen(false);
  };

  const logout = () => {
    clearAuth();
    setAuthState(null);
  };

  if (!auth) {
    return (
      <>
        {cursorStyle !== "off" && <LiveCursor variant={cursorStyle} theme={theme} />}
        <AuthPage onAuthed={setAuthState} />
      </>
    );
  }

  return (
    <div className="min-h-screen text-slate-900">
      {cursorStyle !== "off" && <LiveCursor variant={cursorStyle} theme={theme} />}

      <Sidebar
        active={tab}
        onSelect={selectTab}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="lg:pl-64">
        <Navbar
          title={current.label}
          subtitle={current.subtitle}
          onMenu={() => setMobileOpen(true)}
          username={auth.username}
          onLogout={logout}
          cursorStyle={cursorStyle}
          onCursorStyle={changeCursorStyle}
          theme={theme}
          onTheme={changeTheme}
        />

        <main key={tab} className="animate-fade-up mx-auto max-w-[1360px] px-4 py-10 sm:px-8 lg:px-12">
          {tab === "dashboard" && <Dashboard refreshKey={refreshKey} />}
          {tab === "reviews" && <ReviewsTable refreshKey={refreshKey} onChanged={refresh} />}
          {tab === "products" && (
            <div className="space-y-7">
              <AddProduct onAdded={refresh} />
              <ProductAnalysis refreshKey={refreshKey} />
            </div>
          )}
          {tab === "submit" && <ReviewForm onReviewAdded={refresh} />}
          {tab === "upload" && <CsvUpload onUploaded={refresh} />}
          {tab === "reports" && <Reports />}
        </main>
      </div>
    </div>
  );
}