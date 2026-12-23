import { useEffect, useState } from "react";
import { api, fmtARS, fmtDate } from "../../api/client.js";

/**
 * Resumen del dueño/a: ganancias del día/semana/mes + registro rápido de pagos.
 * Depende de que RECEPCIÓN cargue los pagos al momento para que estos números sean reales.
 */
export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [form, setForm] = useState({ dni: "", amount: "", concept: "cuota", method: "efectivo", givePoints: true });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const [s, p] = await Promise.all([api("/dashboard/stats"), api("/payments")]);
    setStats(s);
    setRecent(p.slice(0, 8));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function registerPayment(e) {
    e.preventDefault();
    setMsg(null);
    setError("");
    try {
      const res = await api("/payments", {
        method: "POST",
        body: { ...form, amount: Number(form.amount) },
      });
      setMsg(`✔ Pago registrado a ${res.user ? "socio" : "cliente"}. Puntos actuales: ${res.user?.points ?? 0}`);
      setForm({ dni: "", amount: "", concept: "cuota", method: "efectivo", givePoints: true });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!stats) return <main className="container"><div className="empty">Cargando el resumen…</div></main>;

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Panel del dueño</span>
          <span style={{ marginLeft: 8 }} className="muted">
            Ganancias y estado de los socios en tiempo real.
          </span>
        </div>
      </div>

      {msg && <div className="msg ok">{msg}</div>}
      {error && <div className="msg err">{error}</div>}

      <div className="grid grid-4 mb">
        <div className="stat-card"><span>Hoy</span><strong>{fmtARS(stats.revenue.today)}</strong></div>
        <div className="stat-card cyan"><span>Esta semana</span><strong>{fmtARS(stats.revenue.week)}</strong></div>
        <div className="stat-card gold"><span>Este mes</span><strong>{fmtARS(stats.revenue.month)}</strong></div>
        <div className="stat-card"><span>Socios</span><strong>{stats.socios.total}</strong>
          <span>{stats.socios.alDia} al día · {stats.socios.morosos} morosos</span>
        </div>
      </div>

      <div className="grid grid-2">
        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>💵 Registrar pago (recepción)</h3>
          <form onSubmit={registerPayment}>
            <div className="field">
              <label>DNI del socio</label>
              <input className="input" value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} placeholder="Ej: 30123456" required />
            </div>
            <div className="row">
              <div className="field" style={{ flex: 1, minWidth: 120 }}>
                <label>Monto ($)</label>
                <input className="input" type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div className="field" style={{ flex: 1, minWidth: 120 }}>
                <label>Concepto</label>
                <select className="input" value={form.concept} onChange={(e) => setForm({ ...form, concept: e.target.value })}>
                  <option value="cuota">Cuota</option>
                  <option value="clase">Clase</option>
                  <option value="producto">Producto</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div className="field" style={{ flex: 1, minWidth: 120 }}>
                <label>Método</label>
                <select className="input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="tarjeta">Tarjeta</option>
                </select>
              </div>
            </div>
            <label className="row" style={{ fontSize: 13, cursor: "pointer", marginBottom: 14 }}>
              <input type="checkbox" checked={form.givePoints} onChange={(e) => setForm({ ...form, givePoints: e.target.checked })} />
              Sumar 10 puntos automáticamente
            </label>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>✔ Confirmar pago</button>
          </form>
        </section>

        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>🧾 Últimos pagos</h3>
          {recent.length === 0 ? (
            <div className="empty">Sin pagos registrados todavía.</div>
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Fecha</th><th>Socio</th><th>Concepto</th><th style={{ textAlign: "right" }}>Monto</th></tr></thead>
                <tbody>
                  {recent.map((p) => (
                    <tr key={p._id}>
                      <td>{fmtDate(p.createdAt)}</td>
                      <td>{p.user?.name || "—"}</td>
                      <td><span className="chip">{p.concept}</span></td>
                      <td style={{ textAlign: "right" }}>{fmtARS(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
