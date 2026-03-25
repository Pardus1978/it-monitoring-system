const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || `Villa: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

// Auth
export const login = (email: string, password: string) =>
  request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const getMe = () => request("/auth/me");

export const listUsers = () => request("/auth/users");

export const createUser = (data: { name: string; email: string; password: string; role: string }) =>
  request("/auth/users", { method: "POST", body: JSON.stringify(data) });

export const deleteUser = (id: number) =>
  request(`/auth/users/${id}`, { method: "DELETE" });

// Dashboard
export const getDashboard = () => request("/dashboard/");

// Devices
export const listDevices = (params?: { device_type?: string; status?: string }) => {
  const q = new URLSearchParams();
  if (params?.device_type) q.set("device_type", params.device_type);
  if (params?.status) q.set("status", params.status);
  const qs = q.toString();
  return request(`/devices/${qs ? `?${qs}` : ""}`);
};

export const getDevice = (id: number) => request(`/devices/${id}`);

export const createDevice = (data: any) =>
  request("/devices/", { method: "POST", body: JSON.stringify(data) });

export const updateDevice = (id: number, data: any) =>
  request(`/devices/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const deleteDevice = (id: number) =>
  request(`/devices/${id}`, { method: "DELETE" });

// Services
export const listServices = (params?: { service_type?: string; status?: string }) => {
  const q = new URLSearchParams();
  if (params?.service_type) q.set("service_type", params.service_type);
  if (params?.status) q.set("status", params.status);
  const qs = q.toString();
  return request(`/services/${qs ? `?${qs}` : ""}`);
};

export const getService = (id: number) => request(`/services/${id}`);

export const createService = (data: any) =>
  request("/services/", { method: "POST", body: JSON.stringify(data) });

export const updateService = (id: number, data: any) =>
  request(`/services/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const deleteService = (id: number) =>
  request(`/services/${id}`, { method: "DELETE" });

// Alerts
export const listAlerts = (params?: { severity?: string; resolved?: boolean; acknowledged?: boolean }) => {
  const q = new URLSearchParams();
  if (params?.severity) q.set("severity", params.severity);
  if (params?.resolved !== undefined) q.set("resolved", String(params.resolved));
  if (params?.acknowledged !== undefined) q.set("acknowledged", String(params.acknowledged));
  const qs = q.toString();
  return request(`/alerts/${qs ? `?${qs}` : ""}`);
};

export const createAlert = (data: any) =>
  request("/alerts/", { method: "POST", body: JSON.stringify(data) });

export const updateAlert = (id: number, data: any) =>
  request(`/alerts/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const deleteAlert = (id: number) =>
  request(`/alerts/${id}`, { method: "DELETE" });
