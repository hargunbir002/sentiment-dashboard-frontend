import { useState } from "react";
import { ChartColumn, LoaderCircle, Lock, Mail, User } from "lucide-react";
import { login, register, setAuth } from "../services/auth";
import { inputClass } from "./ui";

export default function AuthPage({ onAuthed }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await login(form.username, form.password)
          : await register(form.username, form.email, form.password);
      setAuth(res.data);
      onAuthed(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server");
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface px-4">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

      <div className="animate-fade-up relative w-full max-w-md rounded-2xl border border-slate-200/70 bg-surface/80 p-8 shadow-xl shadow-indigo-500/5 backdrop-blur-xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
            <ChartColumn className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Sentiment Dashboard</h1>
            <p className="text-sm text-slate-500">
              {isLogin ? "Sign in to your account" : "Create your account"}
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Field icon={User} label="Username">
            <input className={inputClass + " pl-10"} value={form.username} onChange={set("username")}
              required autoFocus placeholder="username" />
          </Field>

          {!isLogin && (
            <Field icon={Mail} label="Email">
              <input type="email" className={inputClass + " pl-10"} value={form.email}
                onChange={set("email")} required placeholder="you@example.com" />
            </Field>
          )}

          <Field icon={Lock} label="Password">
            <input type="password" className={inputClass + " pl-10"} value={form.password}
              onChange={set("password")} required minLength={isLogin ? undefined : 6}
              placeholder={isLogin ? "Password" : "Min 6 characters"} />
          </Field>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60">
            {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          {isLogin ? "New here?" : "Already have an account?"}{" "}
          <button type="button" className="font-medium text-indigo-600 hover:underline"
            onClick={() => { setMode(isLogin ? "register" : "login"); setError(""); }}>
            {isLogin ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        {children}
      </div>
    </label>
  );
}