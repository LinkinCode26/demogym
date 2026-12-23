import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";

/**
 * Portal del SOCIO: perfil, estadísticas y rutina interactiva.
 */
export default function SocioHome() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await api(`/users/${user.id}`);
        setProfile(data);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [user.id]);

  const day = profile?.routine?.[activeDay];
  const percent = useMemo(() => {
    if (!day?.exercises?.length) return 0;
    const done = day.exercises.filter((e) => e.done).length;
    return Math.round((done / day.exercises.length) * 100);
  }, [day]);

  async function toggleExercise(exerciseId) {
    const exercise = day.exercises.find((e) => e._id === exerciseId);
    try {
      const routine = await api(`/users/${user.id}/routine/exercise`, {
        method: "PUT",
        body: { dayId: day._id, exerciseId, done: !exercise.done },
      });
      setProfile((prev) => ({ ...prev, routine }));
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <main className="container"><div className="msg err">{error}</div></main>;
  if (!profile) return <main className="container"><div className="empty">Cargando tu perfil…</div></main>;

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Portal de socio</span>
          <span style={{ marginLeft: 8 }} className="muted">
            Tu perfil, rutina y progreso en un solo lugar.
          </span>
        </div>
        <span className={`chip ${profile.membershipStatus === "al_dia" ? "ok" : "bad"}`}>
          {profile.membershipStatus === "al_dia" ? "✔ Cuota al día" : "⚠ Cuota pendiente"}
        </span>
      </div>

      <div className="socio-layout">
        {/* Columna perfil */}
        <aside className="panel-box">
          <div className="profile-header">
            <div className="avatar-lg">{profile.name?.[0] || "💪"}</div>
            <h3>{profile.name}</h3>
            <p>DNI {profile.dni} · {profile.plan}</p>
          </div>
          <div className="mini-stats">
            <div className="mini-stat"><strong>{profile.points}</strong><span>puntos acumulados</span></div>
            <div className="mini-stat"><strong>{profile.routine?.length || 0}</strong><span>días de rutina</span></div>
            <div className="mini-stat">
              <strong>{profile.routine?.reduce((acc, d) => acc + d.exercises.filter((e) => e.done).length, 0) || 0}</strong>
              <span>ejercicios hechos</span>
            </div>
            <div className="mini-stat">
              <strong>{profile.enrolledClasses?.length || 0}</strong><span>clases anotadas</span>
            </div>
          </div>
          {profile.enrolledClasses?.length > 0 && (
            <>
              <h4 style={{ margin: "4px 0 10px", fontSize: 14 }}>Mis clases</h4>
              {profile.enrolledClasses.map((c) => (
                <div key={c} className="chip ok" style={{ display: "block", marginBottom: 6 }}>📅 {c}</div>
              ))}
            </>
          )}
        </aside>

        {/* Columna rutina */}
        <section className="panel-box">
          <div className="spread">
            <h3 style={{ fontSize: 24 }}>Mi rutina 🏋️</h3>
            <span className="chip">{percent}% completado hoy</span>
          </div>
          <div className="progress-wrap"><div className="progress-bar" style={{ width: `${percent}%` }}></div></div>

          {profile.routine?.length ? (
            <>
              <div className="row" style={{ margin: "14px 0 18px" }}>
                {profile.routine.map((d, i) => (
                  <button key={d._id} className={`routine-tab${i === activeDay ? " active" : ""}`} onClick={() => setActiveDay(i)}>
                    {d.day.split("·")[0].trim()}
                  </button>
                ))}
              </div>
              <h4 style={{ marginBottom: 12, fontSize: 16 }}>{day.day}</h4>
              {day.exercises.map((ex) => (
                <div key={ex._id} className={`exercise-item${ex.done ? " done" : ""}`} onClick={() => toggleExercise(ex._id)}>
                  <div>
                    <div className="ex-name" style={{ fontWeight: 700, fontSize: 14 }}>{ex.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{ex.series} series × {ex.reps} reps</div>
                  </div>
                  <div className="check-box">{ex.done ? "✓" : ""}</div>
                </div>
              ))}
            </>
          ) : (
            <div className="empty">Tu entrenador todavía no te cargó una rutina. ¡Consultá en recepción!</div>
          )}
        </section>
      </div>
    </main>
  );
}
