import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Truck, Search, Radio, MapPin, User } from "lucide-react";
import { fetchVehicles } from "../lib/sm";

interface Driver { id: number; full_name: string; is_primary: boolean; }
interface Zone { id: number; name: string; }
interface Vehicle {
  id: number; registration_number: string; make: string; model: string;
  year: number; capacity: number; union_affiliation: string;
  home_station: { name: string } | null;
  drivers: Driver[]; zones: Zone[]; is_live: boolean;
}

function StatusBadge({ live }: { live: boolean }) {
  return live
    ? <span className="badge-success">En service</span>
    : <span className="badge bg-subtle text-muted">Au dépôt</span>;
}

export default function Vehicles() {
  const nav = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles().then((d) => setVehicles(d.vehicles || [])).finally(() => setLoading(false));
  }, []);

  const filtered = vehicles.filter(v =>
    v.registration_number.toLowerCase().includes(search.toLowerCase()) ||
    v.make.toLowerCase().includes(search.toLowerCase()) ||
    v.model.toLowerCase().includes(search.toLowerCase())
  );

  const live = vehicles.filter(v => v.is_live).length;

  return (
    <div className="p-5 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Véhicules</h1>
          <p className="text-xs text-muted mt-0.5">{vehicles.length} véhicules · {live} en service</p>
        </div>
        <button onClick={() => nav("/vehicles/new")} className="btn-ember">
          <Plus className="w-3.5 h-3.5" /> Ajouter
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-border-strong" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Rechercher un véhicule..." className="input-field pl-9" />
      </div>

      {/* Live banner */}
      {live > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success-bg border border-success/20 text-xs text-success">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span className="font-medium">{live} trotro en circulation actuellement</span>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 flex flex-col items-center gap-3 text-center">
          <Truck className="w-8 h-8 text-muted" />
          <div>
            <p className="text-sm font-medium text-ink">Aucun véhicule</p>
            <p className="text-xs text-muted">Ajoutez votre premier trotro pour commencer</p>
          </div>
          <button onClick={() => nav("/vehicles/new")} className="btn-ember">
            <Plus className="w-3.5 h-3.5" /> Ajouter un trotro
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((v) => {
            const primary = v.drivers.find(d => d.is_primary);
            return (
              <div key={v.id}
                onClick={() => nav(`/vehicles/${v.id}`)}
                className="card p-4 cursor-pointer hover:shadow-card-hover hover:-translate-y-px transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${v.is_live ? "bg-success-bg" : "bg-subtle"}`}>
                      <Truck className={`w-5 h-5 ${v.is_live ? "text-success" : "text-muted"}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-ink">{v.registration_number}</p>
                        <StatusBadge live={v.is_live} />
                      </div>
                      <p className="text-xs text-muted">{v.make} {v.model} · {v.year} · {v.capacity} places</p>
                    </div>
                  </div>
                  <span className="badge-ember">{v.union_affiliation.toUpperCase()}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-2xs text-muted">
                  {v.home_station && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {v.home_station.name}
                    </span>
                  )}
                  {primary && (
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> {primary.full_name}
                    </span>
                  )}
                  {v.zones.length > 0 && (
                    <span>{v.zones.map(z => z.name).join(", ")}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
