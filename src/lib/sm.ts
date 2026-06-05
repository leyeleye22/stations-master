import api from "./api";

// ── Base URL prefix ───────────────────────────────────────────────────────────
const F  = "/api/v2/fleet";
const I  = "/api/v2/infrastructure";
const T  = "/api/v2/tracking";

// ── Dashboard (built from fleet + tracking) ───────────────────────────────────
export const fetchDashboard = async () => {
  const [trotros, drivers, live] = await Promise.allSettled([
    api.get(`${F}/trotros/`),
    api.get(`${F}/drivers/`),
    api.get(`${T}/live/`),
  ]);

  const trotroData = trotros.status === "fulfilled" ? trotros.value.data : {};
  const driverData = drivers.status === "fulfilled" ? drivers.value.data : {};
  const liveData   = live.status === "fulfilled"    ? live.value.data   : {};

  const totalVehicles = (trotroData as any)?.count ?? (Array.isArray(trotroData) ? trotroData.length : 0);
  const totalDrivers  = (driverData as any)?.count ?? (Array.isArray(driverData) ? driverData.length : 0);
  const liveList: any[] = (liveData as any)?.data ?? (Array.isArray(liveData) ? liveData : []);

  return {
    kpis: {
      total_vehicles: totalVehicles,
      live_vehicles:  liveList.length,
      total_drivers:  totalDrivers,
      live_drivers:   liveList.filter((v: any) => v.driver_id).length,
    },
    zones: [],
    station_master: {
      full_name:   "",
      zone_count:  0,
    },
  };
};

// ── Zones / Hubs ──────────────────────────────────────────────────────────────
export const fetchZones = async () => {
  const res = await api.get(`${I}/hubs/`);
  const raw: any[] = (res.data as any)?.data ?? (Array.isArray(res.data) ? res.data : []);
  return {
    zones: raw.map((hub: any) => ({
      id:             hub.id,
      name:           hub.name,
      city:           hub.city?.name ?? hub.city ?? "",
      zone_type:      "hub",
      description:    hub.description ?? "Master station control zone",
      region:         hub.city?.region ?? null,
      vehicle_count:  hub.active_trotros_count ?? 0,
      allocated_vehicles: hub.total_trotros ?? 0,
      stations:       hub.stations ?? [],
      centroid_lat:   hub.latitude ? parseFloat(hub.latitude) : null,
      centroid_lng:   hub.longitude ? parseFloat(hub.longitude) : null,
    })),
    region: raw[0]?.city?.region ?? null,
  };
};

// ── Vehicles (Trotros) ────────────────────────────────────────────────────────
export const fetchVehicles = () =>
  api.get(`${F}/trotros/`).then((r) => r.data);

export const fetchVehicle = (id: string) =>
  api.get(`${F}/trotros/${id}/`).then((r) => r.data);

export const createVehicle = (body: Record<string, unknown>) =>
  api.post(`${F}/trotros/`, body).then((r) => r.data);

export const updateVehicle = (id: string, body: Record<string, unknown>) =>
  api.patch(`${F}/trotros/${id}/`, body).then((r) => r.data);

export const updateVehicleStatus = (id: string, status: string) =>
  api.patch(`${F}/trotros/${id}/status/`, { status }).then((r) => r.data);

export const assignDriver = (vehicleId: string, body: Record<string, unknown>) =>
  api.post(`${F}/drivers/${body.driver_id}/assign-trotro/`, { trotro_id: vehicleId }).then((r) => r.data);

export const removeDriver = (_vehicleId: string, driverId: string) =>
  api.post(`${F}/drivers/${driverId}/assign-trotro/`, { trotro_id: null }).then((r) => r.data);

export const allocateZone = (_vehicleId: string, _zoneIds: string[]) =>
  Promise.resolve({ detail: "Zone allocation managed at hub level." });

// ── Drivers ───────────────────────────────────────────────────────────────────
export const fetchDrivers = () =>
  api.get(`${F}/drivers/`).then((r) => r.data);

export const fetchDriver = (id: string) =>
  api.get(`${F}/drivers/${id}/`).then((r) => r.data);

export const createDriver = (body: Record<string, unknown>) =>
  api.post(`${F}/drivers/`, body).then((r) => r.data);

export const updateDriver = (id: string, body: Record<string, unknown>) =>
  api.patch(`${F}/drivers/${id}/`, body).then((r) => r.data);

// ── Mates ─────────────────────────────────────────────────────────────────────
export const fetchMates = () =>
  api.get(`${F}/mates/`).then((r) => r.data);

export const fetchMate = (id: string) =>
  api.get(`${F}/mates/${id}/`).then((r) => r.data);

export const createMate = (body: Record<string, unknown>) =>
  api.post(`${F}/mates/`, body).then((r) => r.data);

export const updateMate = (id: string, body: Record<string, unknown>) =>
  api.patch(`${F}/mates/${id}/`, body).then((r) => r.data);

// ── Queues ────────────────────────────────────────────────────────────────────
export const fetchQueues = () =>
  api.get(`${I}/queues/`).then((r) => r.data);
export const createQueue = (body: Record<string, unknown>) =>
  api.post(`${I}/queues/`, body).then((r) => r.data);
export const updateQueue = (id: string | number, body: Record<string, unknown>) =>
  api.patch(`${I}/queues/${id}/`, body).then((r) => r.data);
export const deleteQueue = (id: string | number) =>
  api.delete(`${I}/queues/${id}/`).then((r) => r.data);

// ── Live tracking ─────────────────────────────────────────────────────────────
export const fetchLive = () =>
  api.get(`${T}/live/`).then((r) => r.data);
