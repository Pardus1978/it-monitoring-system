import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  X,
  Shield,
  User as UserIcon,
  Activity,
} from "lucide-react";
import { listUsers, createUser, deleteUser } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

const ROLE_LABELS: Record<string, string> = {
  admin: "Stjórnandi",
  user: "Notandi",
};

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-purple-500/10 text-purple-400",
  user: "bg-slate-700/50 text-slate-300",
};

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [formError, setFormError] = useState("");

  const fetchUsers = () => {
    setLoading(true);
    listUsers().then(setUsers).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const resetForm = () => {
    setName(""); setEmail(""); setPassword(""); setRole("user"); setFormError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    try {
      await createUser({ name, email, password, role });
      setShowForm(false);
      resetForm();
      fetchUsers();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Villa");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Ertu viss um að þú viljir eyða þessum notanda?")) return;
    try {
      await deleteUser(id);
      fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Villa");
    }
  };

  if (currentUser?.role !== "admin") {
    return (
      <div className="text-center py-16 text-slate-500">
        <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>Aðeins stjórnendur hafa aðgang að þessari síðu</p>
      </div>
    );
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Activity className="w-8 h-8 text-emerald-500 animate-pulse" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Notendur</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Nýr notandi
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Nafn</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium hidden sm:table-cell">Netfang</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Hlutverk</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium hidden md:table-cell">Skráður</th>
              <th className="text-right px-4 py-3 text-slate-400 font-medium">Aðgerðir</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                      {u.role === "admin" ? <Shield className="w-4 h-4 text-purple-400" /> : <UserIcon className="w-4 h-4 text-slate-400" />}
                    </div>
                    <span className="text-white font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 hidden sm:table-cell">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[u.role] || ROLE_COLORS.user}`}>
                    {ROLE_LABELS[u.role] || u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs hidden md:table-cell">
                  {new Date(u.created_at).toLocaleDateString("is-IS")}
                </td>
                <td className="px-4 py-3 text-right">
                  {u.id !== currentUser?.id && (
                    <button onClick={() => handleDelete(u.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Nýr notandi</h2>
              <button onClick={() => { setShowForm(false); resetForm(); }} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Nafn *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Netfang *</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Lykilorð *</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Hlutverk</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg text-sm">
                  <option value="user">Notandi</option>
                  <option value="admin">Stjórnandi</option>
                </select>
              </div>
              {formError && <p className="text-sm text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{formError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); resetForm(); }}
                  className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">Hætta við</button>
                <button type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors">Bæta við</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
