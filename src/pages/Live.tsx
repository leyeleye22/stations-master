import { useEffect, useState, useCallback } from "react";
import { Radio, Truck, Navigation, RefreshCw } from "lucide-react";
import { fetchLive } from "../lib/sm";

interface Position { session_id: string; driver_id: number; driver_name: string; vehicle_reg: string; lat: number; lng: number; speed_kph: number | null; heading: number | null; last_ping_at: string | null; }
interface LiveData { positions: Position[]; stats: { active_sessions: number; completed_today: number } }

function timeAgo(iso: string | null): string {
  if (!iso) return "—";
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  return `${Math.floor(diff / 3600)}h`;
}

export default function Live() {
  const [data, setData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const load = useCallback(() => {
    fetchLive().then(d => { setData(d); setLastUpdate(new Date()); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [load]);

  const positions = data?.positions || [];

  return (
    <div className="p-5 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Radio className="w-5 h-5 text-success animate-pulse" />
            En direct
          </h1>
          <p className="text-xs text-muted">{lastUpdate ? `Mis à jour ${timeAgo(lastUpdate.toISOString())}` : "Chargement..."}</p>
        </div>
        <button onClick={load} className="btn-ghost">
          <RefreshCw className="w-3.5 h-3.5" />
          Actualiser
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-success-bg flex items-center justify-center">
            <Radio className="w-4 h-4 text-success" />
          </div>
          <div>
            <p className="kpi-value text-xl">{data?.stats?.active_sessions || 0}</p>
            <p className="kpi-label">Sessions actives</p>
          </div>
        </div>
        <div className="card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-info-bg flex items-center justify-center">
            <Truck className="w-4 h-4 text-info" />
          </div>
          <div>
            <p className="kpi-value text-xl">{data?.stats?.completed_today || 0}</p>
            <p className="kpi-label">Terminées aujourd'hui</p>
          </div>
        </div>
      </div>

      {/* Live vehicles */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
        </div>
      ) : positions.length === 0 ? (
        <div className="card p-10 flex flex-col items-center gap-3 text-center">
          <Radio className="w-8 h-8 text-muted" />
          <p className="text-sm font-medium text-ink">Aucun trotro en service</p>
          <p className="text-xs text-muted">Les positions apparaîtront dès qu'un chauffeur démarrera une session</p>
        </div>
      ) : (
        <div className="space-y-2">
          {positions.map(p => (
            <div key={p.session_id} className="card p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-success-bg flex items-center justify-center flex-shrink-0">
                    <Truck className="w-4 h-4 text-success" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-ink">{p.vehicle_reg}</p>
                      <span className="badge-success flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-dot" />
                        Live
                      </span>
                    </div>
                    <p className="text-2xs text-muted">{p.driver_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-ink">{p.speed_kph != null ? `${Math.round(p.speed_kph)} km/h` : "—"}</p>
                  <p className="text-2xs text-muted">MAJ {timeAgo(p.last_ping_at)}</p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-2xs text-muted">
                <Navigation className="w-3 h-3" />
                <span>{p.lat.toFixed(5)}, {p.lng.toFixed(5)}</span>
                {p.heading != null && <span>· Cap {Math.round(p.heading)}°</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-2xs text-muted text-center">Actualisation automatique toutes les 15 secondes</p>
    </div>
  );
}
