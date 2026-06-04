import api from "./api";

export interface SMUser {
  id: number;
  email: string;
  full_name: string;
  is_station_master: boolean;
  is_staff?: boolean;
  region?: { code: string; name: string };
  zones?: { id: number; name: string }[];
}

export async function login(email: string, password: string): Promise<SMUser> {
  const { data } = await api.post("/accounts/api/auth/backoffice-login/", { email, password });
  localStorage.setItem("sm_access", data.access);
  localStorage.setItem("sm_refresh", data.refresh);
  const me = await getMe();
  if (!me.is_station_master && !me.is_staff) {
    logout();
    throw new Error("Not a station master account.");
  }
  return me;
}

export async function getMe(): Promise<SMUser> {
  const { data } = await api.get("/api/auth/me/");
  return data.user ?? data;
}

export function logout() {
  localStorage.removeItem("sm_access");
  localStorage.removeItem("sm_refresh");
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem("sm_access");
}
