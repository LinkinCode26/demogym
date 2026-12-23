import { useEffect, useState } from "react";
import { api } from "../../api/client.js";

/**
 * Gestión de socios: listado, alta de socio nuevo y cambio de estado de cuota.
 */
export default function AdminClientes() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ name: "", dni: "", password: "", plan: "Musculación + Funcional" });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setClients(await api("/users"));
  }
  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function createClient(e) {
    e.preventDefault();
    setMsg(null);
    setError("");
    try {
      await api("/users", { method: "POST", body: form });
      setMsg(`✔ Socio "${form.name}" creado. Ya puede entrar con su DNI.`);
      setForm({ name: "", dni: "", password: "", plan: "Musculación + Funcional" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(client) {
    const next = client.membershipStatus === "al_dia" ? "moroso" : "al_dia";
    try {
      await api(`/users/${client._id}`, { method: "PUT", body: { membershipStatus: next } });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Clientes socios</span>
          <span style={{ marginLeft: 8 }} className="muted">Alta de socios y control de cuotas.</span>
        </div>
      </div>

      {msg && <div className="msg ok">{msg}</div>}
      {error && <div className="msg err">{error}</div>}

      <div className="grid grid-2">
        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>➕ Nuevo socio</h3>
          <form onSubmit={createClient}>
            <div className="field">
              <label>Nombre y apellido</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="row">
              <div className="field" style={{ flex: 1, minWidth: 130 }}>
                <label>DNI</label>
                <input className="input" value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} required />
              </div>
              <div className="field" style={{ flex: 1, minWidth: 130 }}>
                <label>Contraseña inicial</label>
                <input className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <div className="field">
              <label>Plan</label>
              <select className="input" value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
                <option>Musculación + Funcional</option>
                <option>Musculación</option>
                <option>Funcional</option>
                <option>Combate</option>
                <option>Full</option>
              </select>
            </div>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>Crear socio</button>
          </form>
        </section>

        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>👥 Socios ({clients.length})</h3>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Socio</th><th>DNI</th><th>Puntos</th><th>Estado</th><th></th></tr></thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 700 }}>{c.name}</td>
                    <td className="muted">{c.dni}</td>
                    <td><span className="chip ok">⭐ {c.points}</span></td>
                    <td>
                      <span className={`chip ${c.membershipStatus === "al_dia" ? "ok" : "bad"}`}>
                        {c.membershipStatus === "al_dia" ? "Al día" : "Moroso"}
                      </span>
                    </td>
                    <td>
                      <button className="clap-btn" onClick={() => toggleStatus(c)}>
                        {c.membershipStatus === "al_dia" ? "Marcar moroso" : "Marcar al día"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
