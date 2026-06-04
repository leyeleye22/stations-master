import { useEffect, useState } from "react";
import { Plus, Bus, Trash2, Clock, Users } from "lucide-react";
import { fetchQueues, createQueue, deleteQueue, fetchZones } from "../lib/sm";

interface Queue {
  id: number; name: string; destination_label: string;
  direction: string; platform_number: string;
  operates_24h: boolean; union_section: string;
  queue_status: string; is_active: boolean;
  station: { id: string; name: string };
  current_vehicle_count?: number;
}
interface Zone { id: number; name: string; stations?: { id: string; name: string; station_type: string }[] }

const DIRECTIONS = ["east","west","north","south","central"];
const UNIONS = ["gprtu","protoa","gcta","mixed"];

export default function Queues() {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    station_id: "", name: "", destination_label: "",
    direction: "east", platform_number: "", union_section: "gprtu",
    operates_24h: false, max_vehicles: 10,
  });

  const stations = zones.flatMap(z =>
    (z.stations || []).filter(s => s.station_type === "major_hub")
  );

  const load = () => fetchQueues().then(d => setQueues(d.queues || [])).catch(() => setQueues([])).finally(() => setLoading(false));

  useEffect(() => {
    Promise.all([load(), fetchZones().then(d => setZones(d.zones || []))]);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      await createQueue(form);
      setShowForm(false);
      setForm({ station_id: "", name: "", destination_label: "", direction: "east", platform_number: "", union_section: "gprtu", operates_24h: false, max_vehicles: 10 });
      load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Erreur.");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer cette queue ?")) return;
    await deleteQueue(id);
    load();
  };

  const statusColor = (s: string) => s === "open" ? "badge-success" : s === "full" ? "badge-warning" : "badge-danger";

  return (
    <div className="p-5 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Files d'attente</h1>
          <p className="text-xs text-muted">Queues de chargement dans vos stations</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-ember">
          <Plus className="w-3.5 h-3.5" /> Créer une queue
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4 overflow-y-auto py-8">
          <div className="card p-5 w-full max-w-md animate-slide-up">
            <h2 className="text-sm font-semibold text-ink mb-4">Nouvelle file d'attente</h2>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="kpi-label block mb-1.5">Station (lorry park) *</label>
                <select value={form.station_id} onChange={e => setForm(f => ({ ...f, station_id: e.target.value }))}
                  required className="input-field">
                  <option value="">Sélectionner...</option>
                  {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="kpi-label block mb-1.5">Nom de la queue *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required placeholder="Circle → Madina (Quai Est)" className="input-field" />
              </div>
              <div>
                <label className="kpi-label block mb-1.5">Destination (ce que crie le mate) *</label>
                <input value={form.destination_label} onChange={e => setForm(f => ({ ...f, destination_label: e.target.value }))}
                  required placeholder="Madina! Madina!" className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="kpi-label block mb-1.5">Direction</label>
                  <select value={form.direction} onChange={e => setForm(f => ({ ...f, direction: e.target.value }))}
                    className="input-field">
                    {DIRECTIONS.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="kpi-label block mb-1.5">Numéro de quai</label>
                  <input value={form.platform_number} onChange={e => setForm(f => ({ ...f, platform_number: e.target.value }))}
                    placeholder="E-1" className="input-field" />
                </div>
                <div>
                  <label className="kpi-label block mb-1.5">Syndicat</label>
                  <select value={form.union_section} onChange={e => setForm(f => ({ ...f, union_section: e.target.value }))}
                    className="input-field">
                    {UNIONS.map(u => <option key={u} value={u}>{u.toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className="kpi-label block mb-1.5">Max véhicules</label>
                  <input type="number" value={form.max_vehicles} onChange={e => setForm(f => ({ ...f, max_vehicles: parseInt(e.target.value) }))}
                    min={1} max={50} className="input-field" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.operates_24h} onChange={e => setForm(f => ({ ...f, operates_24h: e.target.checked }))}
                  className="w-4 h-4 rounded accent-ember" />
                <span className="text-xs text-body">Opère 24h/24</span>
              </label>
              {error && <p className="text-xs text-danger bg-danger-bg rounded-lg px-3 py-2">{error}</p>}
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">Annuler</button>
                <button type="submit" disabled={saving} className="btn-ember flex-1 justify-center">
                  {saving ? "..." : "Créer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
        </div>
      ) : queues.length === 0 ? (
        <div className="card p-10 flex flex-col items-center gap-3 text-center">
          <Bus className="w-8 h-8 text-muted" />
          <p className="text-sm font-medium text-ink">Aucune queue</p>
          <p className="text-xs text-muted">Créez les files de chargement de vos stations</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {queues.map(q => (
            <div key={q.id} className="card p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-ink">{q.destination_label}</p>
                    <span className={statusColor(q.queue_status)}>{q.queue_status}</span>
                    {q.operates_24h && <span className="badge bg-info-bg text-info"><Clock className="w-2.5 h-2.5" /> 24h</span>}
                  </div>
                  <p className="text-2xs text-muted mt-0.5">{q.station?.name} · {q.direction} {q.platform_number && `· Quai ${q.platform_number}`}</p>
                </div>
                <button onClick={() => handleDelete(q.id)} className="btn-danger p-1.5">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-2xs text-muted">{q.name}</p>
              <div className="flex items-center justify-between mt-3 text-2xs text-muted">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {q.current_vehicle_count || 0} en attente</span>
                <span>{q.union_section?.toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
