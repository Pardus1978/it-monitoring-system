import { useEffect, useState } from "react";
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  CheckCircle,
  Eye,
  Trash2,
  Activity,
  Bell,
  BellOff,
} from "lucide-react";
import { listAlerts, updateAlert, deleteAlert } from "@/api/client";

interface Alert {
  id: number;
  device_id: number | null;
  service_id: number | null;
  alert_type: string;
  severity: string;
  title: string;
  message: string | null;
  acknowledged: boolean;
  resolved: boolean;
  created_at: string;
  resolved_at: string | null;
  device_name: string | null;
  service_name: string | null;
}

const SEVERITY_STYLES: Record<string, { bg: string; text: string; icon: any }> = {
  critical: { bg: "bg-red-500/10 border-red-500/30", text: "text-red-400", icon: AlertOctagon },
  warning: { bg: "bg-amber-500/10 border-amber-500/30", text: "text-amber-400", icon: AlertTriangle },
  info: { bg: "bg-blue-500/10 border-blue-500/30", text: "text-blue-400", icon: Info },
};

const SEVERITY_LABELS: Record<string, string> = {
  critical: "Alvarlegt",
  warning: "Viðvörun",
  info: "Upplýsingar",
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showResolved, setShowResolved] = useState(false);
  const [severityFilter, setSeverityFilter] = useState("");

  const fetchAlerts = () => {
    setLoading(true);
    const params: any = {};
    if (!showResolved) params.resolved = false;
    if (severityFilter) params.severity = severityFilter;
    listAlerts(params).then(setAlerts).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAlerts(); }, [showResolved, severityFilter]);

  const handleAcknowledge = async (id: number) => {
    await updateAlert(id, { acknowledged: true });
    fetchAlerts();
  };

  const handleResolve = async (id: number) => {
    await updateAlert(id, { resolved: true });
    fetchAlerts();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Ertu viss um að þú viljir eyða þessari viðvörun?")) return;
    await deleteAlert(id);
    fetchAlerts();
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Activity className="w-8 h-8 text-emerald-500 animate-pulse" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Viðvaranir</h1>
        <div className="flex items-center gap-3">
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-800 text-white text-sm rounded-lg">
            <option value="">Allar</option>
            <option value="critical">Alvarlegar</option>
            <option value="warning">Viðvaranir</option>
            <option value="info">Upplýsingar</option>
          </select>
          <button
            onClick={() => setShowResolved(!showResolved)}
            className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors ${
              showResolved ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-slate-900 border-slate-800 text-slate-400"
            }`}
          >
            {showResolved ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            {showResolved ? "Sýna allar" : "Sýna leystar"}
          </button>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-emerald-500 opacity-60" />
          <p className="text-lg text-slate-400">Engar virkar viðvaranir</p>
          <p className="text-sm text-slate-500 mt-1">Allt virðist vera í lagi</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const style = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.info;
            const Icon = style.icon;
            return (
              <div key={alert.id} className={`border rounded-xl p-4 ${style.bg} ${alert.resolved ? "opacity-50" : ""}`}>
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${style.text}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-white">{alert.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${style.text} ${style.bg}`}>
                        {SEVERITY_LABELS[alert.severity] || alert.severity}
                      </span>
                      {alert.acknowledged && !alert.resolved && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400">Staðfest</span>
                      )}
                      {alert.resolved && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">Leyst</span>
                      )}
                    </div>
                    {alert.message && <p className="text-sm text-slate-400 mt-1">{alert.message}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      {(alert.device_name || alert.service_name) && (
                        <span>{alert.device_name || alert.service_name}</span>
                      )}
                      <span>{new Date(alert.created_at).toLocaleString("is-IS")}</span>
                      {alert.resolved_at && <span>Leyst: {new Date(alert.resolved_at).toLocaleString("is-IS")}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {!alert.acknowledged && !alert.resolved && (
                      <button onClick={() => handleAcknowledge(alert.id)}
                        className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors" title="Staðfesta">
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    {!alert.resolved && (
                      <button onClick={() => handleResolve(alert.id)}
                        className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors" title="Leysa">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => handleDelete(alert.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Eyða">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
