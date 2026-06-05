import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, Zap } from "lucide-react";
import { login } from "../lib/auth";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch {
      setError("Invalid credentials or insufficient permissions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-white text-brand-ink lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-brand-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-rose/25 blur-3xl" />
        <div className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white/60">
          <span className="live-dot" /> Staff console
        </div>
        <div className="relative max-w-2xl">
          <h1 className="text-7xl font-black leading-[0.9] tracking-tight">Run your master station control room.</h1>
          <p className="mt-6 text-xl font-semibold leading-9 text-white/55">Monitor live movement, station coverage, driver GPS, passenger demand and fare quality from one secure control room.</p>
        </div>
        <div className="relative grid grid-cols-3 gap-4">
          {["Real-time GPS", "Stations graph", "Fare intelligence"].map((label) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-white/10 p-5 text-sm font-black text-white/80">{label}</div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center bg-brand-canvas p-5">
        <div className="w-full max-w-xl card p-6 md:p-8">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-rose text-white shadow-rose-sm"><Zap className="h-7 w-7" /></span>
            <div><p className="text-2xl font-black text-brand-ink">TrotroLive</p><p className="kpi-label text-brand-rose">Station Master</p></div>
          </div>
          <h2 className="mt-8 text-5xl font-black tracking-tight text-brand-ink">Welcome back</h2>
          <p className="mt-3 text-base font-semibold text-brand-muted">Email/password is reserved for super admins and station masters. Drivers and passengers use phone OTP.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="kpi-label">Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="input-field mt-2 h-14 text-base" placeholder="you@station.com" />
            </label>
            <label className="block">
              <span className="kpi-label">Password</span>
              <div className="relative mt-2">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field h-14 pr-12 text-base" placeholder="Enter password" />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-muted">{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
              </div>
            </label>
            {error && <div className="rounded-xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm font-bold text-danger">{error}</div>}
            <button disabled={loading} className="btn-rose h-14 w-full text-base">{loading ? "Signing in..." : "Sign in"}</button>
          </form>
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-brand-canvas p-4 border border-border">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-rose" />
            <p className="text-sm font-semibold leading-6 text-brand-muted">
              <span className="font-black text-brand-ink">Staff access only.</span> This console controls sensitive fleet, station and passenger analytics.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
