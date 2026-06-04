import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, User, Search, Radio, Truck, Smartphone } from "lucide-react";
import { fetchDrivers, createDriver } from "../lib/sm";

interface Vehicle {
  vehicle_id: number;
  registration_number: string;
  is_primary: boolean;
}

interface Driver {
  id: number;
  full_name: string;
  phone: string;
  is_live: boolean;
  is_active: boolean;
  vehicles: Vehicle[];
}

export default function Drivers() {
  const nav = useNavigate();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    fetchDrivers()
      .then((data) => setDrivers(data.drivers || []))
      .catch(() => setDrivers([]))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const filtered = drivers.filter((driver) => {
    const query = search.toLowerCase();
    return driver.full_name.toLowerCase().includes(query) || (driver.phone || "").includes(search);
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createDriver(form);
      setShowForm(false);
      setForm({ full_name: "", phone: "" });
      load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Erreur.");
    } finally {
      setSaving(false);
    }
  };

  const live = drivers.filter((driver) => driver.is_live).length;

  return (
    <div className="p-5 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Chauffeurs</h1>
          <p className="text-xs text-muted">
            {drivers.length} chauffeurs · {live} en service · connexion par téléphone
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-ember">
          <Plus className="w-3.5 h-3.5" /> Ajouter
        </button>
      </div>

      <div className="px-4 py-3 rounded-xl bg-info-bg border border-info/20 text-xs text-info">
        <p className="font-semibold mb-0.5">Phone-first</p>
        <p className="text-info/80">
          Les chauffeurs n'ont pas de compte email. Leur accès driver se fait avec leur numéro de téléphone et OTP.
        </p>
      </div>

      {live > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success-bg border border-success/20 text-xs text-success">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span className="font-medium">
            {live} chauffeur{live > 1 ? "s" : ""} en service
          </span>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="card p-5 w-full max-w-sm animate-slide-up">
            <h2 className="text-sm font-semibold text-ink mb-1">Nouveau chauffeur</h2>
            <p className="text-2xs text-muted mb-4">Nom + téléphone seulement. Pas d'email chauffeur.</p>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="kpi-label block mb-1.5">Nom complet *</label>
                <input
                  value={form.full_name}
                  onChange={(event) => setForm((current) => ({ ...current, full_name: event.target.value }))}
                  required
                  placeholder="Kwame Mensah"
                  className="input-field"
                  autoFocus
                />
              </div>
              <div>
                <label className="kpi-label block mb-1.5">Téléphone *</label>
                <input
                  value={form.phone}
                  onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                  required
                  placeholder="+233244000001"
                  className="input-field"
                />
              </div>
              {error && <p className="text-xs text-danger bg-danger-bg rounded-lg px-3 py-2">{error}</p>}
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="btn-ember flex-1 justify-center">
                  {saving ? "..." : "Créer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-border-strong" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher par nom ou téléphone..."
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 flex flex-col items-center gap-3 text-center">
          <User className="w-8 h-8 text-muted" />
          <p className="text-sm font-medium text-ink">Aucun chauffeur</p>
          <p className="text-xs text-muted">Ajoutez vos chauffeurs par numéro de téléphone.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((driver) => (
            <div
              key={driver.id}
              onClick={() => nav(`/drivers/${driver.id}`)}
              className="card p-4 cursor-pointer hover:shadow-card-hover hover:-translate-y-px transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      driver.is_live ? "bg-success-bg text-success" : "bg-subtle text-muted"
                    }`}
                  >
                    {driver.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-ink">{driver.full_name}</p>
                      {driver.is_live && (
                        <span className="badge-success flex items-center gap-1">
                          <Radio className="w-2.5 h-2.5" /> Live
                        </span>
                      )}
                    </div>
                    <p className="text-2xs text-muted flex items-center gap-1">
                      <Smartphone className="w-3 h-3" />
                      {driver.phone || "Téléphone non renseigné"}
                    </p>
                  </div>
                </div>
                {driver.vehicles.length > 0 && (
                  <div className="flex items-center gap-1 text-2xs text-muted">
                    <Truck className="w-3 h-3" />
                    <span>{driver.vehicles[0].registration_number}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
