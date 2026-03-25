import { useEffect, useState } from "react";
import {
  Server,
  Globe,
  AlertTriangle,
  CheckCircle,
  AlertOctagon,
  Activity,
  Wifi,
} from "lucide-react";
import { getDashboard } from "@/api/client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface DashboardData {
  total_devices: number;
  online_devices: number;
  offline_devices: number;
  warning_devices: number;
  total_services: number;
  online_services: number;
  offline_services: number;
  active_alerts: number;
  critical_alerts: number;
  devices_by_type: Record<string, number>;
  services_by_type: Record<string, number>;
  recent_alerts: any[];
}

const DEVICE_TYPE_LABELS: Record<string, string> = {
  server: "Þjónar",
  workstation: "Vinnustöðvar",
  network: "Netkerfi",
  printer: "Prentarar",
  other: "Annað",
};

const SERVICE_TYPE_LABELS: Record<string, string> = {
  website: "Vefsíður",
  database: "Gagnagrunnar",
  email: "Tölvupóstur",
  api: "API",
  dns: "DNS",
  other: "Annað",
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: "text-red-400 bg-red-500/10",
  warning: "text-amber-400 bg-amber-500/10",
  info: "text-blue-400 bg-blue-500/10",
};


export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Activity className="w-8 h-8 text-emerald-500 animate-pulse" />
      </div>
    );
  }

  if (!data) return <p className="text-slate-400">Villa við að sækja gögn</p>;

  const deviceStatusData = [
    { name: "Á netinu", value: data.online_devices, color: "#10b981" },
    { name: "Ótengt", value: data.offline_devices, color: "#ef4444" },
    { name: "Viðvörun", value: data.warning_devices, color: "#f59e0b" },
    { name: "Óþekkt", value: Math.max(0, data.total_devices - data.online_devices - data.offline_devices - data.warning_devices), color: "#6b7280" },
  ].filter((d) => d.value > 0);

  const deviceTypeData = Object.entries(data.devices_by_type).map(([key, val]) => ({
    name: DEVICE_TYPE_LABELS[key] || key,
    value: val,
  }));

  const serviceTypeData = Object.entries(data.services_by_type).map(([key, val]) => ({
    name: SERVICE_TYPE_LABELS[key] || key,
    value: val,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Yfirlit</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Server className="w-5 h-5" />}
          label="Tæki samtals"
          value={data.total_devices}
          color="text-blue-400"
          bg="bg-blue-500/10"
        />
        <StatCard
          icon={<Wifi className="w-5 h-5" />}
          label="Tæki á netinu"
          value={data.online_devices}
          color="text-emerald-400"
          bg="bg-emerald-500/10"
          subtext={data.offline_devices > 0 ? `${data.offline_devices} ótengt` : undefined}
          subtextColor="text-red-400"
        />
        <StatCard
          icon={<Globe className="w-5 h-5" />}
          label="Þjónustur"
          value={data.total_services}
          color="text-purple-400"
          bg="bg-purple-500/10"
          subtext={data.offline_services > 0 ? `${data.offline_services} niðri` : `${data.online_services} uppi`}
          subtextColor={data.offline_services > 0 ? "text-red-400" : "text-emerald-400"}
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          label="Virkar viðvaranir"
          value={data.active_alerts}
          color={data.critical_alerts > 0 ? "text-red-400" : "text-amber-400"}
          bg={data.critical_alerts > 0 ? "bg-red-500/10" : "bg-amber-500/10"}
          subtext={data.critical_alerts > 0 ? `${data.critical_alerts} alvarlegar` : undefined}
          subtextColor="text-red-400"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device status pie */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Staða tækja</h3>
          {deviceStatusData.length > 0 ? (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deviceStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    dataKey="value"
                    stroke="none"
                  >
                    {deviceStatusData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#fff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 text-xs text-slate-400">
                {deviceStatusData.map((d) => (
                  <span key={d.name} className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Engin tæki skráð</p>
          )}
        </div>

        {/* Devices by type bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Tæki eftir tegund</h3>
          {deviceTypeData.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deviceTypeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#fff" }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Engin tæki skráð</p>
          )}
        </div>

        {/* Services by type bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Þjónustur eftir tegund</h3>
          {serviceTypeData.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceTypeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#fff" }}
                  />
                  <Bar dataKey="value" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Engar þjónustur skráðar</p>
          )}
        </div>
      </div>

      {/* Recent alerts */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Nýlegar viðvaranir</h3>
        {data.recent_alerts.length > 0 ? (
          <div className="space-y-2">
            {data.recent_alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-800"
              >
                <div className={`p-1.5 rounded-lg ${SEVERITY_COLORS[alert.severity] || "text-slate-400 bg-slate-800"}`}>
                  {alert.severity === "critical" ? (
                    <AlertOctagon className="w-4 h-4" />
                  ) : alert.severity === "warning" ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <Activity className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{alert.title}</p>
                  <p className="text-xs text-slate-400">
                    {alert.device_name || alert.service_name || "—"} · {new Date(alert.created_at).toLocaleString("is-IS")}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${SEVERITY_COLORS[alert.severity] || ""}`}
                >
                  {alert.severity === "critical" ? "Alvarlegt" : alert.severity === "warning" ? "Viðvörun" : "Upplýsingar"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-8 text-slate-500">
            <CheckCircle className="w-10 h-10 mb-2 text-emerald-500" />
            <p className="text-sm">Engar virkar viðvaranir</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
  subtext,
  subtextColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bg: string;
  subtext?: string;
  subtextColor?: string;
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-4">
      <div className={`p-2.5 rounded-lg ${bg} ${color}`}>{icon}</div>
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
        {subtext && <p className={`text-xs mt-0.5 ${subtextColor || "text-slate-400"}`}>{subtext}</p>}
      </div>
    </div>
  );
}
