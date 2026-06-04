import { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import api from "../lib/api";

interface Mate { id: number; full_name: string; email: string; phone: string; is_active: boolean; }

export default function Mates() {
  const [mates, setMates] = useState<Mate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    api.get("/api/station-master/mates/").then(d => setMates(d.data.mates || [])).catch(() => setMates([])).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await api.post("/api/station-master/mates/", form);
      setShowForm(false);
      setForm({ full_name: "", email: "", phone: "" });
      load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Erreur.");
    } finally { setSaving(false); }
  };

  return (
    <div className="p-5 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Mates / Conducteurs</h1>
          <p className="text-xs text-muted">{mates.length} mates enregistrés</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-ember">
          <Plus className="w-3.5 h-3.5" /> Ajouter un mate
        </button>
      </div>

      {/* Info banner */}
      <div className="px-4 py-3 rounded-xl bg-ember-50 border border-ember-100 text-xs text-ember">
        <p className="font-medium mb-0.5">Le rôle du mate</p>
        <p className="text-ember/80">Le mate appelle la destination, encaisse les fares et gère les passagers. Il travaille avec un chauffeur sur un véhicule spécifique.</p>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="card p-5 w-full max-w-sm animate-slide-up">
            <h2 className="text-sm font-semibold text-ink mb-4">Nouveau mate</h2>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="kpi-label block mb-1.5">Nom complet *</label>
                <input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  required placeholder="Kofi Acheampong" className="input-field" autoFocus />
              </div>
              <div>
                <label className="kpi-label block mb-1.5">Email *</label>
                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required placeholder="kofi@gmail.com" className="input-field" />
              </div>
              <div>
                <label className="kpi-label block mb-1.5">Téléphone</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+233244..." className="input-field" />
              </div>
              {error && <p className="text-xs text-danger bg-danger-bg rounded-lg px-3 py-2">{error}</p>}
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">Annuler</button>
                <button type="submit" disabled={saving} className="btn-ember flex-1 justify-center">{saving ? "..." : "Créer"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
        </div>
      ) : mates.length === 0 ? (
        <div className="card p-10 flex flex-col items-center gap-3 text-center">
          <Users className="w-8 h-8 text-muted" />
          <p className="text-sm font-medium text-ink">Aucun mate enregistré</p>
          <p className="text-xs text-muted">Ajoutez les conducteurs adjoints de votre station</p>
        </div>
      ) : (
        <div className="space-y-2">
          {mates.map(m => (
            <div key={m.id} className="card p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-subtle flex items-center justify-center text-sm font-bold text-muted flex-shrink-0">
                  {m.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink">{m.full_name}</p>
                  <p className="text-2xs text-muted">{m.phone || m.email}</p>
                </div>
                <span className={m.is_active ? "badge-success" : "badge bg-subtle text-muted"}>
                  {m.is_active ? "Actif" : "Inactif"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
