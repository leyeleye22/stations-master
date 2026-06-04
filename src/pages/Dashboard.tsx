import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  MapPin,
  Radio,
  Route,
  Signal,
  Sparkles,
  TrainFront,
  Truck,
  Users,
} from "lucide-react";
import { fetchDashboard, fetchLive, fetchZones } from "../lib/sm";

interface Kpi {
  total_vehicles: number;
  live_vehicles: number;
  total_drivers: number;
  live_drivers: number;
}

interface DashboardZone {
  id: number;
  name: string;
  city: string;
  zone_type: string;
  vehicle_count: number;
}

interface Station {
  id: string;
  name: string;
  station_type: string;
  station_latitude: string;
  station_longitude: string;
}

interface Zone {
  id: number;
  name: string;
  city: string;
  zone_type: string;
  description?: string;
  centroid_lat: number | null;
  centroid_lng: number | null;
  allocated_vehicles: number;
  stations: Station[];
}

interface LivePosition {
  session_id: string;
  driver_id: number;
  driver_name: string;
  vehicle_reg: string;
  lat: number;
  lng: number;
  speed_kph: number | null;
  heading: number | null;
  last_ping_at: string | null;
}

interface DashData {
  kpis: Kpi;
  zones: DashboardZone[];
  station_master: {
    full_name: string;
    region?: { name: string };
    zone_count: number;
  };
}

interface LiveData {
  positions: LivePosition[];
  stats: { active_sessions: number };
}

function timeAgo(iso: string | null): string {
  if (!iso) return "no ping";
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  sub: string;
  icon: React.FC<{ className?: string }>;
  tone: "ember" | "success" | "info" | "warning";
}) {
  const tones = {
    ember: "from-ember/15 to-ember/5 text-ember border-ember/15",
    success: "from-success/15 to-success/5 text-success border-success/15",
    info: "from-info/15 to-info/5 text-info border-info/15",
    warning: "from-warning/15 to-warning/5 text-warning border-warning/15",
  };

  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${tones[tone]} p-4 shadow-card hover:-translate-y-0.5 transition-all`}>
      <div className="flex items-center justify-between mb-4">
        <span className="kpi-label">{label}</span>
        <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center shadow-sm">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="kpi-value">{value}</p>
      <p className="text-xs text-muted mt-1">{sub}</p>
    </div>
  );
}

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "AIzaSyCG4LfpiOSBJirtRXakf2rB9XExAABVW_Q";
let googleMapsPromise: Promise<void> | null = null;

function loadGoogleMaps() {
  const win = window as typeof window & { google?: { maps?: unknown } };
  if (win.google?.maps) return Promise.resolve();
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    if (!GOOGLE_MAPS_KEY) {
      reject(new Error("Missing VITE_GOOGLE_MAPS_API_KEY"));
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-trotrolive-google-maps="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.dataset.trotroliveGoogleMaps = "true";
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_KEY}&language=en&region=GH`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

function OperationsMap({ zones, livePositions }: { zones: Zone[]; livePositions: LivePosition[] }) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const [mapError, setMapError] = useState("");

  const { stations, vehicles, center } = useMemo(() => {
    const rawStations = zones
      .flatMap((zone) =>
        (zone.stations || []).map((station) => ({
          id: station.id,
          name: station.name,
          zoneName: zone.name,
          stationType: station.station_type,
          lat: Number(station.station_latitude),
          lng: Number(station.station_longitude),
        }))
      )
      .filter((station) => Number.isFinite(station.lat) && Number.isFinite(station.lng));

    const rawVehicles = livePositions
      .map((position) => ({
        id: position.session_id,
        reg: position.vehicle_reg,
        driver: position.driver_name,
        speed: position.speed_kph,
        lat: Number(position.lat),
        lng: Number(position.lng),
      }))
      .filter((vehicle) => Number.isFinite(vehicle.lat) && Number.isFinite(vehicle.lng));

    const allPoints = [...rawStations, ...rawVehicles];
    const fallbackLat = zones.find((zone) => zone.centroid_lat)?.centroid_lat || 5.6037;
    const fallbackLng = zones.find((zone) => zone.centroid_lng)?.centroid_lng || -0.187;
    const centerPoint = allPoints.length
      ? {
          lat: allPoints.reduce((sum, point) => sum + point.lat, 0) / allPoints.length,
          lng: allPoints.reduce((sum, point) => sum + point.lng, 0) / allPoints.length,
        }
      : { lat: fallbackLat, lng: fallbackLng };

    return {
      stations: rawStations,
      vehicles: rawVehicles,
      center: centerPoint,
    };
  }, [zones, livePositions]);

  const sortedStations = useMemo(
    () => [...stations].sort((a, b) => a.lng - b.lng || a.lat - b.lat),
    [stations]
  );
  const centerLabel = zones[0]?.city || zones[0]?.name || "assigned zone";

  useEffect(() => {
    let cancelled = false;

    loadGoogleMaps()
      .then(() => {
        if (cancelled || !mapElRef.current) return;
        const maps = (window as any).google.maps;

        if (!mapRef.current) {
          mapRef.current = new maps.Map(mapElRef.current, {
            center,
            zoom: 13,
            mapTypeId: "hybrid",
            clickableIcons: true,
            fullscreenControl: true,
            mapTypeControl: true,
            streetViewControl: false,
            gestureHandling: "greedy",
            styles: [
              { featureType: "transit", elementType: "geometry", stylers: [{ color: "#f7d6e8" }] },
              { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#fff0f7" }] },
              { featureType: "poi.business", stylers: [{ visibility: "off" }] },
            ],
          });
        }

        overlaysRef.current.forEach((overlay) => overlay.setMap?.(null));
        overlaysRef.current = [];

        const bounds = new maps.LatLngBounds();
        const infoWindow = new maps.InfoWindow();
        const hasPoints = stations.length > 0 || vehicles.length > 0;

        sortedStations.forEach((station) => {
          const position = { lat: station.lat, lng: station.lng };
          bounds.extend(position);
          const isMajor = station.stationType === "major_hub";
          const marker = new maps.Marker({
            map: mapRef.current,
            position,
            title: station.name,
            label: { text: isMajor ? "H" : "S", color: isMajor ? "#ffffff" : "#be185d", fontWeight: "900" },
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: isMajor ? 13 : 10,
              fillColor: isMajor ? "#be185d" : "#ffffff",
              fillOpacity: 1,
              strokeColor: "#be185d",
              strokeWeight: isMajor ? 3 : 2,
            },
          });
          marker.addListener("click", () => {
            infoWindow.setContent(`<strong>${station.name}</strong><br/><span>${station.zoneName}</span>`);
            infoWindow.open({ anchor: marker, map: mapRef.current });
          });
          overlaysRef.current.push(marker);
        });

        vehicles.forEach((vehicle) => {
          const position = { lat: vehicle.lat, lng: vehicle.lng };
          bounds.extend(position);
          const marker = new maps.Marker({
            map: mapRef.current,
            position,
            title: vehicle.reg,
            label: { text: "T", color: "#ffffff", fontWeight: "900" },
            icon: {
              path: maps.SymbolPath.FORWARD_CLOSED_ARROW,
              scale: 6,
              fillColor: "#16a34a",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
              rotation: 90,
            },
          });
          marker.addListener("click", () => {
            infoWindow.setContent(
              `<strong>${vehicle.reg}</strong><br/><span>${vehicle.driver}</span><br/><span>${vehicle.speed != null ? `${Math.round(vehicle.speed)} km/h` : "GPS live"}</span>`
            );
            infoWindow.open({ anchor: marker, map: mapRef.current });
          });
          overlaysRef.current.push(marker);
        });

        if (sortedStations.length > 1) {
          const polyline = new maps.Polyline({
            map: mapRef.current,
            path: sortedStations.map((station) => ({ lat: station.lat, lng: station.lng })),
            geodesic: true,
            strokeColor: "#db2777",
            strokeOpacity: 0.88,
            strokeWeight: 4,
          });
          overlaysRef.current.push(polyline);
        }

        if (hasPoints) {
          mapRef.current.fitBounds(bounds, 72);
        } else {
          mapRef.current.setCenter(center);
          mapRef.current.setZoom(13);
        }
      })
      .catch((error) => {
        setMapError(error instanceof Error ? error.message : "Google Maps unavailable");
      });

    return () => {
      cancelled = true;
    };
  }, [center, sortedStations, stations, vehicles]);

  return (
    <section className="relative min-h-[620px] overflow-hidden rounded-3xl border border-border bg-black shadow-card">
      <div ref={mapElRef} className="absolute inset-0" />

      <div className="absolute left-4 top-4 z-10 w-[min(400px,calc(100%-32px))] rounded-3xl bg-white/95 shadow-2xl border border-white/70 backdrop-blur">
        <div className="p-4 flex items-start justify-between gap-4 border-b border-border">
        <div>
          <p className="kpi-label">Operations map</p>
          <h2 className="text-xl font-black text-ink tracking-tight">Zone control room</h2>
          <p className="text-xs text-muted mt-1">
            Centrée sur {centerLabel}: stations fixes, corridors, et trotros live du station master.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-success-bg border border-success/20 px-3 py-1.5 text-xs font-semibold text-success">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse-dot" />
          {vehicles.length} live
        </div>
      </div>

        <div className="grid grid-cols-3 gap-2 p-4">
          <div className="rounded-2xl bg-ember-100 border border-ember/15 p-3">
            <p className="text-2xl font-black text-ember">{stations.length}</p>
            <p className="kpi-label">stations</p>
          </div>
          <div className="rounded-2xl bg-success-bg border border-success/20 p-3">
            <p className="text-2xl font-black text-success">{vehicles.length}</p>
            <p className="kpi-label">live cars</p>
          </div>
          <div className="rounded-2xl bg-subtle border border-border p-3">
            <p className="text-2xl font-black text-ink">{Math.max(stations.length - 1, 0)}</p>
            <p className="kpi-label">links</p>
          </div>
        </div>

        <div className="max-h-[330px] overflow-y-auto border-t border-border p-4 space-y-2">
          {vehicles.length > 0 ? vehicles.slice(0, 5).map((vehicle) => (
            <div key={vehicle.id} className="flex items-center gap-3 rounded-2xl bg-subtle p-3">
              <div className="w-9 h-9 rounded-xl bg-success-bg text-success flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink truncate">{vehicle.reg}</p>
                <p className="text-2xs text-muted truncate">{vehicle.driver}</p>
              </div>
              <p className="text-xs font-black text-success">{vehicle.speed != null ? `${Math.round(vehicle.speed)} km/h` : "GPS"}</p>
            </div>
          )) : (
            <div className="rounded-2xl bg-subtle p-4 text-sm text-muted">No live trotro in this zone yet.</div>
          )}

          <div className="pt-2">
            <p className="kpi-label mb-2">Fixed stations</p>
            {stations.slice(0, 8).map((station) => (
              <div key={station.id} className="mb-2 flex items-center gap-3 rounded-2xl border border-border bg-white p-3">
                <MapPin className="w-4 h-4 text-ember" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{station.name}</p>
                  <p className="text-2xs text-muted truncate">{station.zoneName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

        {stations.length === 0 && vehicles.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-center px-8 z-10">
            <div className="max-w-sm">
              <MapPin className="w-9 h-9 text-muted mx-auto mb-3" />
              <p className="text-sm font-bold text-ink">No station coordinates yet</p>
              <p className="text-xs text-muted mt-1">Assign stations with coordinates to this station master to activate the control-room map.</p>
            </div>
          </div>
        )}

        {mapError && (
          <div className="absolute left-4 right-4 bottom-4 z-10 rounded-2xl border border-amber-200 bg-white/95 p-3 text-xs font-semibold text-amber-700 shadow-card">
            Google Maps unavailable: {mapError}
          </div>
        )}

      <div className="absolute right-4 top-4 z-10 hidden lg:flex flex-wrap justify-end gap-2 max-w-[calc(100%-460px)]">
        {["Stations", "Live trotros", "Queues", "Transit"].map((label) => (
          <span key={label} className="rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-ink shadow-card border border-white/70">
            {label}
          </span>
        ))}
      </div>

      <div className="absolute bottom-4 right-4 z-10 rounded-2xl bg-black/70 px-4 py-3 text-white backdrop-blur">
        <p className="text-xs font-bold uppercase tracking-widest text-white/60">Google Maps</p>
        <p className="text-sm font-black">Satellite hybrid · {centerLabel}</p>
      </div>
    </section>
  );
}

function LiveRail({ positions }: { positions: LivePosition[] }) {
  return (
    <section className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="kpi-label">Live fleet</p>
          <h2 className="text-sm font-bold text-ink">Trotros in motion</h2>
        </div>
        <Radio className="w-4 h-4 text-success animate-pulse" />
      </div>

      {positions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-subtle p-5 text-center">
          <Signal className="w-8 h-8 text-muted mx-auto mb-2" />
          <p className="text-sm font-bold text-ink">No live trotro yet</p>
          <p className="text-xs text-muted mt-1">When drivers tap Go Live, they appear here and on the map.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {positions.slice(0, 5).map((position) => (
            <div key={position.session_id} className="flex items-center justify-between gap-3 rounded-2xl bg-subtle p-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-success-bg text-success flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{position.vehicle_reg}</p>
                  <p className="text-2xs text-muted truncate">{position.driver_name}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs font-bold text-ink">{position.speed_kph != null ? `${Math.round(position.speed_kph)} km/h` : "GPS"}</p>
                <p className="text-2xs text-muted">{timeAgo(position.last_ping_at)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashData | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [live, setLive] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchDashboard(), fetchZones(), fetchLive()])
      .then(([dash, zoneData, liveData]) => {
        setData(dash);
        setZones(zoneData.zones || []);
        setLive(liveData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis;
  const sm = data?.station_master;
  const livePositions = live?.positions || [];
  const stationCount = zones.reduce((count, zone) => count + (zone.stations?.length || 0), 0);
  const cityNames = Array.from(new Set(zones.map((zone) => zone.city).filter(Boolean)));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-ember/30 border-t-ember rounded-full animate-spin" />
      </div>
    );
  }

  if (!data || !kpis) {
    return (
      <div className="p-5">
        <div className="card p-8 flex flex-col items-center text-center gap-3">
          <AlertCircle className="w-8 h-8 text-muted" />
          <div>
            <p className="text-sm font-medium text-ink">Profil non configuré</p>
            <p className="text-xs text-muted mt-1">Votre profil Station Master n'est pas encore configuré par le super admin.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-5 animate-fade-in">
      <section className="rounded-3xl border border-ember/15 bg-gradient-to-br from-white via-[#fff7fb] to-ember/10 p-5 shadow-card overflow-hidden relative">
        <div className="absolute -right-12 -top-16 w-48 h-48 rounded-full bg-ember/10 blur-2xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-ember/15 px-3 py-1 text-2xs font-bold uppercase tracking-widest text-ember mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Master station brain
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-ink">
              Control room, {sm?.full_name?.split(" ")[0] || "Station Master"}
            </h1>
            <p className="text-sm text-muted mt-2 max-w-2xl">
              Gérez la redistribution humaine de {cityNames.join(", ") || sm?.region?.name || "votre zone"}: stations, files de chargement,
              trotros live et corridors opérationnels.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 min-w-[280px]">
            <div className="rounded-2xl bg-white/85 border border-border p-3">
              <p className="text-xl font-black text-ink">{stationCount}</p>
              <p className="kpi-label">stations</p>
            </div>
            <div className="rounded-2xl bg-white/85 border border-border p-3">
              <p className="text-xl font-black text-ink">{kpis.total_vehicles}</p>
              <p className="kpi-label">trotros</p>
            </div>
            <div className="rounded-2xl bg-success-bg border border-success/20 p-3">
              <p className="text-xl font-black text-success">{livePositions.length}</p>
              <p className="kpi-label">live</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <KpiCard label="Trotros assignés" value={kpis.total_vehicles} sub={`${kpis.live_vehicles} en signal live`} icon={Truck} tone="ember" />
        <KpiCard label="Signaux actifs" value={kpis.live_vehicles} sub="Positions GPS chauffeur" icon={Radio} tone="success" />
        <KpiCard label="Chauffeurs" value={kpis.total_drivers} sub={`${kpis.live_drivers} disponibles`} icon={Users} tone="info" />
        <KpiCard label="Zones" value={sm?.zone_count || 0} sub={`${stationCount} stations fixes`} icon={Route} tone="warning" />
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-5">
        <OperationsMap zones={zones} livePositions={livePositions} />

        <div className="space-y-5">
          <LiveRail positions={livePositions} />

          <section className="card p-4">
            <div className="flex items-center gap-2 mb-4">
              <TrainFront className="w-4 h-4 text-ember" />
              <div>
                <p className="kpi-label">Corridors</p>
                <h2 className="text-sm font-bold text-ink">Stations under control</h2>
              </div>
            </div>
            <div className="space-y-2">
              {zones.length === 0 ? (
                <p className="text-xs text-muted">No assigned zone yet.</p>
              ) : (
                zones.map((zone) => (
                  <div key={zone.id} className="rounded-2xl border border-border bg-white p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-ink">{zone.name}</p>
                        <p className="text-2xs text-muted mt-0.5">{zone.city} · {zone.zone_type}</p>
                      </div>
                      <span className="rounded-full bg-ember-100 px-2 py-1 text-2xs font-bold text-ember">
                        {zone.allocated_vehicles} cars
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-2xs text-muted">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{zone.stations?.length || 0} fixed stations</span>
                      <Activity className="w-3.5 h-3.5 ml-2" />
                      <span>flow node</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
