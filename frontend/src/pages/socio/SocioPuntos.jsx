import { useEffect, useState } from "react";
import { api, fmtDate, REASONS } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";

/**
 * Puntos y ranking.
 * - Socio: ve su saldo, historial y el ranking.
 * - Admin (adminView=true): ve el ranking completo (pestaña Ranking del panel).
 */
export default function SocioPuntos({ adminView = false }) {
  const { user } = useAuth();
  const [ranking, setRanking] = useState([]);
  const [mine, setMine] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const top = await api("/points/ranking");
        setRanking(top);
        if (!adminView) setMine(await api("/points/mine"));
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [adminView]);

  if (error) return <main className="container"><div className="msg err">{error}</div></main>;

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Puntos y ranking</span>
          <span style={{ marginLeft: 8 }} className="muted">
            Sumá puntos pagando la cuota, comprando o completando desafíos.
          </span>
        </div>
        {!adminView && mine && (
          <span className="chip ok" style={{ fontSize: 14, padding: "8px 16px" }}>
            ⭐ Tenés {mine.points} puntos
          </span>
        )}
      </div>

      {!adminView && mine && (
        <section className="panel-box mb">
          <h3 style={{ fontSize: 22, marginBottom: 14 }}>Mi historial</h3>
          {mine.transactions.length === 0 ? (
            <div className="empty">Todavía no tenés movimientos. ¡Pagá la cuota y sumá tus primeros puntos!</div>
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr><th>Fecha</th><th>Motivo</th><th>Detalle</th><th style={{ textAlign: "right" }}>Puntos</th></tr>
                </thead>
                <tbody>
                  {mine.transactions.map((t) => (
                    <tr key={t._id}>
                      <td>{fmtDate(t.createdAt)}</td>
                      <td>{REASONS[t.reason] || t.reason}</td>
                      <td className="muted">{t.note || "—"}</td>
                      <td style={{ textAlign: "right" }} className={`amount ${t.amount >= 0 ? "plus" : "minus"}`}>
                        {t.amount >= 0 ? `+${t.amount}` : t.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Ranking <span>de socios</span></h2>
          <p>Los 20 socios con más puntos del mes.</p>
        </div>
        {ranking.map((u, i) => (
          <div key={u._id} className="rank-row">
            <div className={`rank-pos${i < 3 ? " top" : ""}`}>{i + 1}</div>
            <div className="rank-avatar">{u.name?.[0] || "💪"}</div>
            <div className="rank-name">
              {u.name}
              {u._id === user.id && <span className="chip ok" style={{ marginLeft: 8 }}>Vos</span>}
            </div>
            <div className="rank-points">{u.points} pts</div>
          </div>
        ))}
      </section>
    </main>
  );
}
