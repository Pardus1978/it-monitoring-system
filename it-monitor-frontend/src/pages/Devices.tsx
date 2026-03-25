import { useEffect, useState } from "react";
import {
  Server,
  Monitor,
  Wifi,
  Printer,
  HardDrive,
  Plus,
  Trash2,
  Edit,
  X,
  Search,
  Activity,
} from "lucide-react";
import { listDevices, createDevice, updateDevice, deleteDevice } from "@/api/client";

interface Device {
  id: number;
  name: string;
  device_type: string;
  ip_address: string | null;
  mac_address: string | null;
  os: string | null;
  location: string | null;
  department: string | null;
  description: string | null;
  status: string;
  cpu_usage: number | null;
  memory_usage: number | null;
  disk_usage: number | null;
  uptime_seconds: number | null;
  last_seen: string | null;
  created_at: string;
}

const DEVICE_TYPES = [
  { value: "server", label: "Þjónn", icon: Server },
  { value: "workstation", label: "Vinnustöð", icon: Monitor },
  { value: "network", label: "Netkerfi", icon: Wifi },
  { value: "printer", label: "Prentari", icon: Printer },
  { value: "other", label: "Annað", icon: HardDrive },
];

const STATUS_COLORS: Record<string, string> = {
  online: "bg-emerald-500",
  offline: "bg-red-500",
  warning: "bg-amber-500",
  unknown: "bg-slate-500",
};

const STATUS_LABELS: Record<string, string> = {
  online: "Á netinu",
  offline: "Ótengt",
  warning: "Viðvörun",
  unknown: "Óþekkt",
};

function formatUptime(seconds: number | null): string {
  if (!seconds) return "—";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  if (days > 0) return `${days}d ${hours}klst`;
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}klst ${mins}mín`;
}

function UsageBar({ value, color }: { value: number | null; color: string }) {
  if (value === null || value === undefined) return <span className="text-slate-500 text-xs">—</span>;
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${value > 90 ? "bg-red-500" : value > 70 ? "bg-amber-500" : color}`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="text-xs text-slate-400">{value.toFixed(0)}%</span>
    </div>
  );
}

export default function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editDevice, setEditDevice] = useState<Device | null>(null);
  const [filter, setFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [deviceType, setDeviceType] = useState("server");
  const [ipAddress, setIpAddress] = useState("");
  const [macAddress, setMacAddress] = useState("");
  const [os, setOs] = useState("");
  const [location, setLocation] = useState("");
  const [department, setDepartment] = useState("");
  const [description, setDescription] = useState("");
  const [formStatus, setFormStatus] = useState("unknown");
  const [formError, setFormError] = useState("");

  const fetchDevices = () => {
    setLoading(true);
    listDevices()
      .then(setDevices)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDevices(); }, []);

  const resetForm = () => {
    setName(""); setDeviceType("server"); setIpAddress(""); setMacAddress("");
    setOs(""); setLocation(""); setDepartment(""); setDescription("");
    setFormStatus("unknown"); setFormError(""); setEditDevice(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (d: Device) => {
    setEditDevice(d);
    setName(d.name);
    setDeviceType(d.device_type);
    setIpAddress(d.ip_address || "");
    setMacAddress(d.mac_address || "");
    setOs(d.os || "");
    setLocation(d.location || "");
    setDepartment(d.department || "");
    setDescription(d.description || "");
    setFormStatus(d.status);
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const data = {
      name, device_type: deviceType,
      ip_address: ipAddress || null,
      mac_address: macAddress || null,
      os: os || null,
      location: location || null,
      department: department || null,
      description: description || null,
      status: formStatus,
    };
    try {
      if (editDevice) {
        await updateDevice(editDevice.id, data);
      } else {
        await createDevice(data);
      }
      setShowForm(false);
      resetForm();
      fetchDevices();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Villa");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Ertu viss um að þú viljir eyða þessu tæki?")) return;
    await deleteDevice(id);
    fetchDevices();
  };

  const filtered = devices.filter((d) => {
    if (typeFilter && d.device_type !== typeFilter) return false;
    if (statusFilter && d.status !== statusFilter) return false;
    if (filter && !d.name.toLowerCase().includes(filter.toLowerCase()) && !d.ip_address?.includes(filter)) return false;
    return true;
  });

  const DeviceIcon = (type: string) => {
    const dt = DEVICE_TYPES.find((t) => t.value === type);
    return dt ? dt.icon : HardDrive;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Activity className="w-8 h-8 text-emerald-500 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Tæki</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> Nýtt tæki
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Leita..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 text-white text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-800 text-white text-sm rounded-lg"
        >
          <option value="">Allar tegundir</option>
          {DEVICE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-800 text-white text-sm rounded-lg"
        >
          <option value="">Öll staða</option>
          <option value="online">Á netinu</option>
          <option value="offline">Ótengt</option>
          <option value="warning">Viðvörun</option>
          <option value="unknown">Óþekkt</option>
        </select>
      </div>

      {/* Device grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <Server className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Engin tæki fundust</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((d) => {
            const Icon = DeviceIcon(d.device_type);
            return (
              <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-800">
                      <Icon className="w-5 h-5 text-slate-300" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{d.name}</h3>
                      <p className="text-xs text-slate-400">{d.ip_address || "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[d.status] || STATUS_COLORS.unknown}`} />
                    <span className="text-xs text-slate-400">{STATUS_LABELS[d.status] || d.status}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div>
                    <span className="text-slate-500">Tegund</span>
                    <p className="text-slate-300">{DEVICE_TYPES.find(t => t.value === d.device_type)?.label || d.device_type}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Stýrikerfi</span>
                    <p className="text-slate-300">{d.os || "—"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Staðsetning</span>
                    <p className="text-slate-300">{d.location || "—"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Uptime</span>
                    <p className="text-slate-300">{formatUptime(d.uptime_seconds)}</p>
                  </div>
                </div>
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">CPU</span>
                    <UsageBar value={d.cpu_usage} color="bg-blue-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Minni</span>
                    <UsageBar value={d.memory_usage} color="bg-purple-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Diskur</span>
                    <UsageBar value={d.disk_usage} color="bg-emerald-500" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
                  <button onClick={() => openEdit(d)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(d.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">{editDevice ? "Breyta tæki" : "Nýtt tæki"}</h2>
              <button onClick={() => { setShowForm(false); resetForm(); }} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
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
                  <select value={deviceType} onChange={(e) => setDeviceType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm">
                    {DEVICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Staða</label>
                  <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm">
                    <option value="online">Á netinu</option>
                    <option value="offline">Ótengt</option>
                    <option value="warning">Viðvörun</option>
                    <option value="unknown">Óþekkt</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">IP tala</label>
                  <input value={ipAddress} onChange={(e) => setIpAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">MAC vistfang</label>
                  <input value={macAddress} onChange={(e) => setMacAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Stýrikerfi</label>
                  <input value={os} onChange={(e) => setOs(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Staðsetning</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Deild</label>
                  <input value={department} onChange={(e) => setDepartment(e.target.value)}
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
                  className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">
                  Hætta við
                </button>
                <button type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors">
                  {editDevice ? "Vista breytingar" : "Bæta við"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
