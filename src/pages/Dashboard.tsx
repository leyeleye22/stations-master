import { useEffect, useMemo, useState } from "react";
import { BusFront, CircleDot, Layers3, Loader2, MapPin, Radio, RefreshCw, ShieldCheck } from "lucide-react";
import { fetchDashboard, fetchLive, fetchZones } from "../lib/sm";

type Zone = { id: string; name: string; city?: string; centroid_lat?: number | null; centroid_lng?: number | null; stations?: any[] };
type LiveVehicle = { id?: string; lat?: number; lng?: number; latitude?: number; longitude?: number; registration_number?: string; reg?: string };

function fmt(value?: number | null) { return Number(value ?? 0).toLocaleString(); }

export default function Dashboard() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [liveVehicles, setLiveVehicles] = useState<LiveVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [dash, zonePayload, livePayload] = await Promise.allSettled([fetchDashboard(), fetchZones(), fetchLive()]);
      if (dash.status === "fulfilled") setDashboard(dash.value);
      if (zonePayload.status === "fulfilled") setZones(zonePayload.value?.zones ?? []);
      if (livePayload.status === "fulfilled") {
        const raw = livePayload.value?.data ?? livePayload.value?.vehicles ?? (Array.isArray(livePayload.value) ? livePayload.value : []);
        setLiveVehicles(raw);
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const stations = useMemo(() => {
    const fromZones = zones.flatMap((zone) => (zone.stations?.length ? zone.stations : [{ id: zone.id, name: zone.name, latitude: zone.centroid_lat, longitude: zone.centroid_lng, zoneName: zone.name }]));
    return fromZones.slice(0, 12);
  }, [zones]);

  return (
    <main className="relative min-h-full overflow-hidden bg-brand-canvas text-brand-ink">
      <section className="absolute inset-0">
        <div className="h-full w-full bg-brand-soft opacity-50" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,79,163,.15) 1px, transparent 0)", backgroundSize: "34px 34px" }} />
        <svg className="absolute inset-0 h-full w-full opacity-60" viewBox="0 0 1000 700" preserveAspectRatio="none">
          <path d="M130 510 C260 380 360 420 470 300 S710 160 890 230" fill="none" stroke="#FF4FA3" strokeWidth="7" strokeLinecap="round" opacity=".6" />
          <path d="M220 210 C360 270 450 230 580 330 S760 520 920 440" fill="none" stroke="#FFB3D9" strokeWidth="4" strokeLinecap="round" strokeDasharray="12 12" opacity=".5" />
        </svg>
      </section>

      <section className="relative z-10 grid min-h-screen gap-4 p-4 lg:grid-cols-[390px_1fr] lg:p-6">
        <aside className="card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="kpi-label text-brand-rose">Master station control</p>
              <h1 className="mt-2 text-4xl font-black leading-none tracking-tight text-brand-ink">Local mobility room</h1>
              <p className="mt-3 text-sm font-semibold leading-6 text-brand-muted">Manage your assigned hub: stations, trotros, drivers, mates and live movement.</p>
            </div>
            <button onClick={load} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-rose text-white shadow-rose-sm">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCw className="h-5 w-5" />}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-brand-soft p-4 border border-brand-light/30">
              <Layers3 className="h-5 w-5 text-brand-rose" />
              <p className="mt-3 text-3xl font-black text-brand-ink">{fmt(stations.length)}</p>
              <p className="kpi-label mt-1">stations</p>
            </div>
            <div className="rounded-xl bg-success-bg p-4 border border-success/20">
              <Radio className="h-5 w-5 text-route-green" />
              <p className="mt-3 text-3xl font-black text-brand-ink">{fmt(liveVehicles.length)}</p>
              <p className="kpi-label mt-1">live trotros</p>
            </div>
            <div className="rounded-xl bg-brand-canvas p-4 border border-border">
              <BusFront className="h-5 w-5 text-brand-rose" />
              <p className="mt-3 text-3xl font-black text-brand-ink">{fmt(dashboard?.kpis?.total_vehicles)}</p>
              <p className="kpi-label mt-1">fleet</p>
            </div>
            <div className="rounded-xl bg-brand-canvas p-4 border border-border">
              <ShieldCheck className="h-5 w-5 text-brand-rose" />
              <p className="mt-3 text-3xl font-black text-brand-ink">{fmt(dashboard?.kpis?.total_drivers)}</p>
              <p className="kpi-label mt-1">drivers</p>
            </div>
          </div>

          <div className="mt-5 card-dark p-4">
            <p className="kpi-label text-white/45">Ten-second control board</p>
            <h2 className="mt-2 text-2xl font-black leading-tight text-white">Are my stations covered right now?</h2>
            <div className="mt-4 grid gap-2">
              {[
                ["North Star", "departures with fresh GPS signal"],
                ["Funnel", "station → queue → driver live → passenger visible"],
                ["Next decision", "which station needs attention first"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-white/10 p-3">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-brand-light">{label}</p>
                  <p className="mt-1 text-sm font-black text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="kpi-label">Fixed stations</p>
            <div className="mt-3 space-y-2">
              {stations.slice(0, 6).map((station: any, index) => (
                <div key={station.id ?? index} className="flex items-center gap-3 rounded-xl border border-border bg-white p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-rose">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-black text-brand-ink">{station.name}</p>
                    <p className="truncate text-xs font-semibold text-brand-muted">{station.zoneName || station.city || "Assigned station"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="relative min-h-[680px] overflow-hidden rounded-2xl bg-white/50 border border-white/70 shadow-lg backdrop-blur">
          <div className="absolute right-5 top-5 z-20 flex gap-2">
            {["Stations", "Live trotros", "Routes"].map((pill) => (
              <span key={pill} className="rounded-full bg-white px-4 py-2.5 text-xs font-black shadow-md border border-border">{pill}</span>
            ))}
          </div>
          {stations.slice(0, 8).map((station: any, index) => {
            const x = 16 + (index * 23) % 72;
            const y = 22 + (index * 17) % 58;
            return (
              <div key={station.id ?? index} className="absolute z-20" style={{ left: `${x}%`, top: `${y}%` }}>
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-gradient-rose text-sm font-black text-white shadow-xl shadow-rose-sm">S</div>
                <p className="mt-2 max-w-[130px] rounded-full bg-white px-3 py-1 text-xs font-black shadow-md">{station.name}</p>
              </div>
            );
          })}
          {liveVehicles.slice(0, 12).map((vehicle, index) => {
            const x = 20 + (index * 19) % 66;
            const y = 28 + (index * 13) % 52;
            return (
              <div key={vehicle.id ?? index} className="absolute z-30 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-route-green text-white shadow-xl" style={{ left: `${x}%`, top: `${y}%` }}>
                <BusFront className="h-5 w-5" />
              </div>
            );
          })}
          <div className="absolute bottom-5 right-5 z-20 card-dark p-4">
            <p className="kpi-label text-white/45">Operational map</p>
            <p className="mt-1 text-lg font-black text-white">Stations · Trotros · Routes</p>
          </div>
          <div className="absolute bottom-5 left-5 z-20 floating-panel p-4">
            <div className="flex items-center gap-2 text-sm font-black text-brand-ink">
              <CircleDot className="h-4 w-4 text-route-green" /> Local hub signal active
            </div>
            <p className="mt-1 text-xs font-semibold text-brand-muted">This map is scoped to the station master's assigned network.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
