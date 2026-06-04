import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/auth";
import { Lock, Mail, Eye, EyeOff, Zap, Bus } from "lucide-react";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      nav("/");
    } catch {
      setError("Identifiants invalides ou accès non autorisé.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-ember/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-info/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm animate-fade-in">
        {/* Header */}
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-ember to-ember-light flex items-center justify-center shadow-card-ember">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-ink">TrotroLive</h1>
            <p className="text-xs text-muted mt-0.5">Portail Station Master</p>
          </div>
          {/* Pills */}
          <div className="flex items-center gap-2 mt-1">
            {["Flotte", "Drivers", "Queues"].map((l) => (
              <span key={l} className="flex items-center gap-1 text-2xs text-muted bg-subtle px-2 py-0.5 rounded-full">
                <Bus className="w-2.5 h-2.5" />
                {l}
              </span>
            ))}
          </div>
        </div>

        {/* Card */}
        <div className="card p-6 animate-slide-up">
          <h2 className="text-sm font-semibold text-ink mb-5">Connexion</h2>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="kpi-label block mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-border-strong" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  required placeholder="stationmaster@trotrolive.com"
                  className="input-field pl-9" autoFocus />
              </div>
            </div>
            <div>
              <label className="kpi-label block mb-1.5">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-border-strong" />
                <input type={showPw ? "text" : "password"} value={password}
                  onChange={e => setPassword(e.target.value)}
                  required placeholder="••••••••" className="input-field pl-9 pr-9" />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-border-strong hover:text-muted">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-xs text-danger bg-danger-bg border border-danger/20 rounded-lg px-3 py-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-danger flex-shrink-0" />
                {error}
              </div>
            )}
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-ember to-ember-dark text-white font-semibold py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 shadow-card-ember hover:shadow-lg active:scale-[0.98]">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connexion...
                </span>
              ) : "Se connecter"}
            </button>
          </form>
        </div>
        <p className="text-center text-2xs text-muted mt-4">Accès réservé aux Station Masters · TrotroLive</p>
      </div>
    </div>
  );
}
