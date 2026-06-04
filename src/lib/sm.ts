import api from "./api";

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const fetchDashboard = () =>
  api.get("/api/station-master/dashboard/").then((r) => r.data);

// ── Zones ─────────────────────────────────────────────────────────────────────
export const fetchZones = () =>
  api.get("/api/station-master/zones/").then((r) => r.data);

// ── Vehicles ──────────────────────────────────────────────────────────────────
export const fetchVehicles = () =>
  api.get("/api/station-master/vehicles/").then((r) => r.data);

export const fetchVehicle = (id: number) =>
  api.get(`/api/station-master/vehicles/${id}/`).then((r) => r.data);

export const createVehicle = (body: Record<string, unknown>) =>
  api.post("/api/station-master/vehicles/", body).then((r) => r.data);

export const updateVehicle = (id: number, body: Record<string, unknown>) =>
  api.patch(`/api/station-master/vehicles/${id}/`, body).then((r) => r.data);

export const assignDriver = (vehicleId: number, body: Record<string, unknown>) =>
  api.post(`/api/station-master/vehicles/${vehicleId}/drivers/`, body).then((r) => r.data);

export const removeDriver = (vehicleId: number, driverId: number) =>
  api.delete(`/api/station-master/vehicles/${vehicleId}/drivers/${driverId}/`).then((r) => r.data);

export const allocateZone = (vehicleId: number, zoneIds: number[]) =>
  api.post(`/api/station-master/vehicles/${vehicleId}/zones/`, { zone_ids: zoneIds }).then((r) => r.data);

// ── Drivers ───────────────────────────────────────────────────────────────────
export const fetchDrivers = () =>
  api.get("/api/station-master/drivers/").then((r) => r.data);

export const fetchDriver = (id: number) =>
  api.get(`/api/station-master/drivers/${id}/`).then((r) => r.data);

export const createDriver = (body: Record<string, unknown>) =>
  api.post("/api/station-master/drivers/", body).then((r) => r.data);

export const updateDriver = (id: number, body: Record<string, unknown>) =>
  api.patch(`/api/station-master/drivers/${id}/`, body).then((r) => r.data);

// ── Queues ────────────────────────────────────────────────────────────────────
export const fetchQueues = () =>
  api.get("/api/station-master/queues/").then((r) => r.data);

export const createQueue = (body: Record<string, unknown>) =>
  api.post("/api/station-master/queues/", body).then((r) => r.data);

export const updateQueue = (id: number, body: Record<string, unknown>) =>
  api.patch(`/api/station-master/queues/${id}/`, body).then((r) => r.data);

export const deleteQueue = (id: number) =>
  api.delete(`/api/station-master/queues/${id}/`).then((r) => r.data);

// ── Live ──────────────────────────────────────────────────────────────────────
export const fetchLive = () =>
  api.get("/api/v1/fleet/live/").then((r) => r.data);
