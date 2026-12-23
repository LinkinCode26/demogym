import { useEffect, useState } from "react";
import { api } from "../../api/client.js";

const ROLE_LABELS = { recepcion: "🗂️ Recepción", mantenimiento: "🧰 Mantenimiento", entrenador: "💪 Entrenador" };

/**
 * Equipo del gimnasio: alta y gestión de perfiles de empleados.
 * Ejemplo del seed: Florencia (recepción), Luisa (mantenimiento), Martín (entrenador).
 */
export default function AdminEquipo() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: "", role: "recepcion", phone: "", email: "" });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setEmployees(await api("/employees"));
  }
  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function create(e) {
    e.preventDefault();
    setMsg(null);
    setError("");
    try {
      await api("/employees", { method: "POST", body: form });
      setMsg(`✔ Perfil de ${form.name} creado como ${ROLE_LABELS[form.role]}.`);
      setForm({ name: "", role: "recepcion", phone: "", email: "" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleActive(emp) {
    await api(`/employees/${emp._id}`, { method: "PUT", body: { active: !emp.active } });
    await load();
  }

  async function remove(emp) {
    if (!confirm(`¿Eliminar a ${emp.name} del equipo?`)) return;
    await api(`/employees/${emp._id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Equipo</span>
          <span style={{ marginLeft: 8 }} className="muted">
            Recepción, mantenimiento y entrenadores del gimnasio.
          </span>
        </div>
      </div>

      {msg && <div className="msg ok">{msg}</div>}
      {error && <div className="msg err">{error}</div>}

      <div className="grid grid-2">
        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>➕ Nuevo perfil de empleado</h3>
          <form onSubmit={create}>
            <div className="field">
              <label>Nombre y apellido</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej: Florencia Torres" required />
            </div>
            <div className="field">
              <label>Rol</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="recepcion">🗂️ Recepción (carga puntos y pagos)</option>
                <option value="mantenimiento">🧰 Mantenimiento</option>
                <option value="entrenador">💪 Entrenador (carga rutinas)</option>
              </select>
            </div>
            <div className="row">
              <div className="field" style={{ flex: 1, minWidth: 130 }}>
                <label>Teléfono</label>
                <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="381-…" />
              </div>
              <div className="field" style={{ flex: 1, minWidth: 130 }}>
                <label>Email</label>
                <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>Crear perfil</button>
          </form>
          <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>
            Tip: recepción es el rol clave del sistema — sin la carga de recepción, ni los puntos ni las
            ganancias del dashboard se actualizan en tiempo real.
          </p>
        </section>

        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>🧰 Equipo actual ({employees.length})</h3>
          {employees.map((emp) => (
            <div key={emp._id} className="exercise-item" style={{ cursor: "default" }}>
              <div>
                <div style={{ fontWeight: 700 }}>{emp.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {ROLE_LABELS[emp.role]} {emp.phone && `· ${emp.phone}`} {emp.email && `· ${emp.email}`}
                </div>
              </div>
              <div className="row">
                <span className={`chip ${emp.active ? "ok" : "bad"}`}>{emp.active ? "Activo" : "De baja"}</span>
                <button className="clap-btn" onClick={() => toggleActive(emp)}>{emp.active ? "Dar de baja" : "Reactivar"}</button>
                <button className="clap-btn btn-danger" onClick={() => remove(emp)}>🗑</button>
              </div>
            </div>
          ))}
          {employees.length === 0 && <div className="empty">Todavía no hay empleados cargados.</div>}
        </section>
      </div>
    </main>
  );
}
