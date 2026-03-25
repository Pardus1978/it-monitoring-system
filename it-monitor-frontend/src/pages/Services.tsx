import { useEffect, useState } from "react";
import {
  Globe,
  Database,
  Mail,
  Code,
  HardDrive,
  Plus,
  Trash2,
  Edit,
  X,
  Search,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { listServices, createService, updateService, deleteService } from "@/api/client";

interface Service {
  id: number;
  name: string;
  service_type: string;
  url: string | null;
  port: number | null;
  host: string | null;
  description: string | null;
  status: string;
  response_time_ms: number | null;
  last_checked: string | null;
  check_interval_seconds: number;
  created_at: string;
}

const SERVICE_TYPES = [
  { value: "website", label: "Vefsíða", icon: Globe },
  { value: "database", label: "Gagnagrunnur", icon: Database },
  { value: "email", label: "Tölvupóstur", icon: Mail },
  { value: "api", label: "API", icon: Code },
  { value: "dns", label: "DNS", icon: Globe },
  { value: "other", label: "Annað", icon: HardDrive },
];

const STATUS_LABELS: Record<string, string> = {
  online: "Uppi",
  offline: "Niðri",
  warning: "Viðvörun",
  unknown: "Óþekkt",
};

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editSvc, setEditSvc] = useState<Service | null>(null);
  const [filter, setFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [name, setName] = useState("");
  const [serviceType, setServiceType] = useState("website");
  const [url, setUrl] = useState("");
  const [port, setPort] = useState("");
  const [host, setHost] = useState("");
  const [description, setDescription] = useState("");
  const [formStatus, setFormStatus] = useState("unknown");
  const [responseTime, setResponseTime] = useState("");
  const [formError, setFormError] = useState("");

  const fetchServices = () => {
    setLoading(true);
    listServices().then(setServices).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchServices(); }, []);

  const resetForm = () => {
    setName(""); setServiceType("website"); setUrl(""); setPort("");
    setHost(""); setDescription(""); setFormStatus("unknown");
    setResponseTime(""); setFormError(""); setEditSvc(null);
  };

  const openCreate = () => { resetForm(); setShowForm(true); };

  const openEdit = (s: Service) => {
    setEditSvc(s);
    setName(s.name); setServiceType(s.service_type);
    setUrl(s.url || ""); setPort(s.port?.toString() || "");
    setHost(s.host || ""); setDescription(s.description || "");
    setFormStatus(s.status); setResponseTime(s.response_time_ms?.toString() || "");
    setFormError(""); setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const data: any = {
      name, service_type: serviceType,
      url: url || null, port: port ? parseInt(port) : null,
      host: host || null, description: description || null,
      status: formStatus,
    };
    if (responseTime) data.response_time_ms = parseFloat(responseTime);
    try {
      if (editSvc) { await updateService(editSvc.id, data); }
      else { await createService(data); }
      setShowForm(false); resetForm(); fetchServices();
    } catch (err) { setFormError(err instanceof Error ? err.message : "Villa"); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Ertu viss um að þú viljir eyða þessari þjónustu?")) return;
    await deleteService(id); fetchServices();
  };

  const filtered = services.filter((s) => {
    if (typeFilter && s.service_type !== typeFilter) return false;
    if (filter && !s.name.toLowerCase().includes(filter.toLowerCase()) && !s.url?.toLowerCase().includes(filter.toLowerCase())) return false;
    return true;
  });

  const SvcIcon = (type: string) => SERVICE_TYPES.find(t => t.value === type)?.icon || HardDrive;

  if (loading) return <div className="flex items-center justify-center py-20"><Activity className="w-8 h-8 text-emerald-500 animate-pulse" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Þjónustur</h1>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Ný þjónusta
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Leita..." value={filter} onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 text-white text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-800 text-white text-sm rounded-lg">
          <option value="">Allar tegundir</option>
          {SERVICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <Globe className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Engar þjónustur fundust</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Þjónusta</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium hidden sm:table-cell">Tegund</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Staða</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium hidden md:table-cell">Svartími</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">URL / Host</th>
                <th className="text-right px-4 py-3 text-slate-400 font-medium">Aðgerðir</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const Icon = SvcIcon(s.service_type);
                return (
                  <tr key={s.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-slate-400" />
                        <span className="text-white font-medium">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 hidden sm:table-cell">
                      {SERVICE_TYPES.find(t => t.value === s.service_type)?.label || s.service_type}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {s.status === "online" ? <CheckCircle className="w-4 h-4 text-emerald-400" /> :
                         s.status === "offline" ? <XCircle className="w-4 h-4 text-red-400" /> :
                         <Clock className="w-4 h-4 text-amber-400" />}
                        <span className={s.status === "online" ? "text-emerald-400" : s.status === "offline" ? "text-red-400" : "text-amber-400"}>
                          {STATUS_LABELS[s.status] || s.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 hidden md:table-cell">
                      {s.response_time_ms !== null ? `${s.response_time_ms.toFixed(0)}ms` : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-400 hidden lg:table-cell truncate max-w-48">
                      {s.url || s.host || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(s)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(s.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">{editSvc ? "Breyta þjónustu" : "Ný þjónusta"}</h2>
              <button onClick={() => { setShowForm(false); resetForm(); }} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Heiti *</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} required
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Tegund</label>
                  <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm">
                    {SERVICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Staða</label>
                  <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm">
                    <option value="online">Uppi</option>
                    <option value="offline">Niðri</option>
                    <option value="warning">Viðvörun</option>
                    <option value="unknown">Óþekkt</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">URL</label>
                  <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..."
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Host</label>
                  <input value={host} onChange={(e) => setHost(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Port</label>
                  <input type="number" value={port} onChange={(e) => setPort(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Svartími (ms)</label>
                  <input type="number" value={responseTime} onChange={(e) => setResponseTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Lýsing</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm resize-none" />
                </div>
              </div>
              {formError && <p className="text-sm text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{formError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); resetForm(); }}
                  className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">Hætta við</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors">
                  {editSvc ? "Vista breytingar" : "Bæta við"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
