import { useEffect, useState } from "react";
import { Map, MapPin, Truck, Bus } from "lucide-react";
import { fetchZones } from "../lib/sm";

interface Station { id: string; name: string; station_type: string; station_latitude: string; station_longitude: string; }
interface Zone { id: number | string; name: string; city: string; zone_type: string; description?: string; centroid_lat: number | null; centroid_lng: number | null; region?: { code: string; name: string } | null; allocated_vehicles: number; stations: Station[]; }

const ZONE_TYPE_LABELS: Record<string, string> = {
  urban: "Zone urbaine",
  peri_urban: "Zone péri-urbaine",
  rural: "Zone rurale",
  inter_region: "Corridor inter-régional",
};

export default function Zones() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [region, setRegion] = useState<{ code: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Zone | null>(null);

  useEffect(() => {
    fetchZones().then(d => {
      setZones(d.zones || []);
      setRegion(d.region || null);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-5 space-y-4 animate-fade-in">
      <div>
        <h1 className="page-title">Mes zones</h1>
        <p className="text-xs text-muted">{region?.name || "Région non assignée"} · {zones.length} zone{zones.length !== 1 ? "s" : ""}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
        </div>
      ) : zones.length === 0 ? (
        <div className="card p-10 flex flex-col items-center gap-3 text-center">
          <Map className="w-8 h-8 text-muted" />
          <p className="text-sm font-medium text-ink">Aucune zone assignée</p>
          <p className="text-xs text-muted">Le super admin doit vous assigner des zones</p>
        </div>
      ) : (
        <div className="space-y-3">
          {zones.map(z => (
            <div key={z.id} className={`card p-4 cursor-pointer transition-all ${selected?.id === z.id ? "border-ember/40 shadow-card-ember" : "hover:shadow-card-hover"}`}
              onClick={() => setSelected(selected?.id === z.id ? null : z)}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Map className="w-4 h-4 text-ember flex-shrink-0" />
                    <p className="text-sm font-semibold text-ink">{z.name}</p>
                  </div>
                  <p className="text-2xs text-muted mt-0.5 ml-6">{z.city} · {ZONE_TYPE_LABELS[z.zone_type] || z.zone_type}</p>
                  {z.description && <p className="text-2xs text-muted mt-1 ml-6 line-clamp-2">{z.description}</p>}
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <div className="flex items-center gap-1 text-2xs font-medium text-ember">
                    <Truck className="w-3 h-3" /> {z.allocated_vehicles}
                  </div>
                  <span className="badge bg-subtle text-muted">{z.stations.length} arrêts</span>
                </div>
              </div>

              {/* Stations detail */}
              {selected?.id === z.id && z.stations.length > 0 && (
                <div className="mt-4 pt-4 border-t border-border space-y-1.5 animate-fade-in">
                  <p className="kpi-label mb-2">Stations dans cette zone</p>
                  {z.stations.map(s => (
                    <div key={s.id} className="flex items-center gap-2.5 py-1.5">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${s.station_type === "major_hub" ? "bg-ember-100" : "bg-subtle"}`}>
                        {s.station_type === "major_hub" ? <Bus className="w-3.5 h-3.5 text-ember" /> : <MapPin className="w-3.5 h-3.5 text-muted" />}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-ink">{s.name}</p>
                        <p className="text-2xs text-muted">{s.station_type === "major_hub" ? "Lorry park" : "Arrêt"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
