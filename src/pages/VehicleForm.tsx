import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Truck } from "lucide-react";
import { createVehicle, fetchZones } from "../lib/sm";

interface Zone { id: number; name: string; city: string; }

const UNIONS = [
  { value: "gprtu",   label: "GPRTU" },
  { value: "protoa",  label: "PROTOA" },
  { value: "gcta",    label: "GCTA" },
  { value: "private", label: "Sans syndicat" },
  { value: "unknown", label: "Non renseigné" },
];

export default function VehicleForm() {
  const nav = useNavigate();
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    registration_number: "", make: "", model: "", year: new Date().getFullYear(),
    capacity: 18, union_affiliation: "unknown", zone_ids: [] as number[],
    driver_full_name: "", driver_phone: "",
  });

  useEffect(() => {
    fetchZones().then((d) => setZones(d.zones || []));
  }, []);

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const toggleZone = (id: number) => {
    setForm(f => ({
      ...f,
      zone_ids: f.zone_ids.includes(id) ? f.zone_ids.filter(z => z !== id) : [...f.zone_ids, id],
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const body: Record<string, unknown> = { ...form };
      if (form.driver_phone) {
        body.driver_full_name = form.driver_full_name;
        body.driver_phone = form.driver_phone;
      }
      await createVehicle(body);
      nav("/vehicles");
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Erreur lors de la création.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => nav(-1)} className="btn-ghost"><ArrowLeft className="w-3.5 h-3.5" /></button>
        <div>
          <h1 className="page-title">Nouveau véhicule</h1>
          <p className="text-xs text-muted">Enregistrer un trotro dans votre flotte</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {/* Vehicle info */}
        <div className="card p-4 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Truck className="w-4 h-4 text-ember" />
            <h2 className="text-sm font-semibold text-ink">Infos véhicule</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="kpi-label block mb-1.5">Immatriculation *</label>
              <input value={form.registration_number} onChange={e => set("registration_number", e.target.value.toUpperCase())}
                required placeholder="GR-4101-24" className="input-field" />
            </div>
            <div>
              <label className="kpi-label block mb-1.5">Marque *</label>
              <input value={form.make} onChange={e => set("make", e.target.value)}
                required placeholder="Nissan" className="input-field" />
            </div>
            <div>
              <label className="kpi-label block mb-1.5">Modèle *</label>
              <input value={form.model} onChange={e => set("model", e.target.value)}
                required placeholder="Urvan" className="input-field" />
            </div>
            <div>
              <label className="kpi-label block mb-1.5">Année</label>
              <input type="number" value={form.year} onChange={e => set("year", parseInt(e.target.value))}
                min={1990} max={2030} className="input-field" />
            </div>
            <div>
              <label className="kpi-label block mb-1.5">Capacité (places)</label>
              <input type="number" value={form.capacity} onChange={e => set("capacity", parseInt(e.target.value))}
                min={8} max={30} className="input-field" />
            </div>
            <div className="col-span-2">
              <label className="kpi-label block mb-1.5">Syndicat</label>
              <select value={form.union_affiliation} onChange={e => set("union_affiliation", e.target.value)}
                className="input-field">
                {UNIONS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Zones */}
        {zones.length > 0 && (
          <div className="card p-4">
            <h2 className="text-sm font-semibold text-ink mb-3">Zones d'opération</h2>
            <div className="flex flex-wrap gap-2">
              {zones.map(z => (
                <button key={z.id} type="button" onClick={() => toggleZone(z.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${form.zone_ids.includes(z.id)
                    ? "bg-ember text-white border-ember shadow-card-ember"
                    : "bg-subtle text-muted border-border hover:border-ember/40"}`}>
                  {z.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary driver (optional) */}
        <div className="card p-4 space-y-3">
          <h2 className="text-sm font-semibold text-ink">Chauffeur principal (optionnel)</h2>
          <p className="text-2xs text-muted">Vous pouvez l'ajouter maintenant ou plus tard. Pas d'email chauffeur.</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="kpi-label block mb-1.5">Nom complet</label>
              <input value={form.driver_full_name} onChange={e => set("driver_full_name", e.target.value)}
                placeholder="Kwame Mensah" className="input-field" />
            </div>
            <div className="col-span-2">
              <label className="kpi-label block mb-1.5">Téléphone</label>
              <input value={form.driver_phone} onChange={e => set("driver_phone", e.target.value)}
                placeholder="+233244000001" className="input-field" />
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs text-danger bg-danger-bg border border-danger/20 rounded-lg px-3 py-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-danger flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => nav(-1)} className="btn-ghost flex-1 justify-center">Annuler</button>
          <button type="submit" disabled={loading} className="btn-ember flex-1 justify-center">
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Enregistrement...
              </span>
            ) : <><Save className="w-3.5 h-3.5" /> Enregistrer</>}
          </button>
        </div>
      </form>
    </div>
  );
}
