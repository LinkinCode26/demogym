import { useEffect, useState } from "react";
import { api, fmtDate, REASONS } from "../../api/client.js";

/**
 * Carga de puntos (recepción/admin):
 * 1) Buscar socio por DNI o nombre.
 * 2) Sumar/restar puntos con motivo (pago, compra, desafío de Google, historia de Instagram…).
 * 3) Ver el historial completo de movimientos.
 */
export default function AdminCargarPuntos() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ amount: "10", reason: "pago_cuota", note: "" });
  const [history, setHistory] = useState([]);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState("");

  async function search() {
    setError("");
    setMsg(null);
    try {
      const data = await api(`/users/search?q=${encodeURIComponent(q)}`);
      setResults(data);
      if (data.length === 0) setError("No se encontró ningún socio con ese DNI o nombre.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadHistory() {
    setHistory(await api("/points/transactions"));
  }
  useEffect(() => {
    loadHistory().catch(() => {});
  }, []);

  async function submitPoints(e) {
    e.preventDefault();
    setMsg(null);
    setError("");
    try {
      const res = await api("/points", {
        method: "POST",
        body: { userId: selected._id, amount: Number(form.amount), reason: form.reason, note: form.note },
      });
      setMsg(`✔ ${res.user.name} ahora tiene ${res.user.points} puntos.`);
      setSelected((prev) => ({ ...prev, points: res.user.points }));
      await loadHistory();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Carga de puntos</span>
          <span style={{ marginLeft: 8 }} className="muted">
            Recepción busca al socio por DNI y carga los puntos al momento.
          </span>
        </div>
      </div>

      {msg && <div className="msg ok">{msg}</div>}
      {error && <div className="msg err">{error}</div>}

      <div className="grid grid-2">
        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>🔎 Buscar socio</h3>
          <div className="row" style={{ marginBottom: 16 }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 180 }}
              placeholder="DNI o nombre…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), search())}
            />
            <button className="btn-primary" onClick={search}>Buscar</button>
          </div>

          {results.map((r) => (
            <div key={r._id} className="exercise-item" style={{ cursor: "pointer" }} onClick={() => setSelected(r)}>
              <div>
                <div style={{ fontWeight: 700 }}>{r.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>DNI {r.dni} · {r.points} pts</div>
              </div>
              <span className="chip">Seleccionar →</span>
            </div>
          ))}

          {selected && (
            <form onSubmit={submitPoints} style={{ marginTop: 18, borderTop: "1px solid var(--border)", paddingTop: 18 }}>
              <h4 style={{ marginBottom: 12, fontSize: 16 }}>
                Cargando puntos a: <span style={{ color: "var(--lime)" }}>{selected.name}</span>
              </h4>
              <div className="row">
                <div className="field" style={{ flex: 1, minWidth: 110 }}>
                  <label>Puntos (usá - para restar)</label>
                  <input className="input" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                </div>
                <div className="field" style={{ flex: 2, minWidth: 180 }}>
                  <label>Motivo</label>
                  <select className="input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}>
                    {Object.entries(REASONS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Nota (opcional)</label>
                <input className="input" placeholder="Ej: dejó 5 estrellas en Google" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>⭐ Cargar puntos</button>
            </form>
          )}
        </section>

        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>🧾 Últimos movimientos</h3>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Fecha</th><th>Socio</th><th>Motivo</th><th style={{ textAlign: "right" }}>Pts</th></tr></thead>
              <tbody>
                {history.map((t) => (
                  <tr key={t._id}>
                    <td>{fmtDate(t.createdAt)}</td>
                    <td style={{ fontWeight: 700 }}>{t.user?.name || "—"}</td>
                    <td className="muted">{REASONS[t.reason] || t.reason}</td>
                    <td style={{ textAlign: "right" }} className={`amount ${t.amount >= 0 ? "plus" : "minus"}`}>
                      {t.amount >= 0 ? `+${t.amount}` : t.amount}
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
