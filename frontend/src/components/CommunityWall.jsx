import { useEffect, useState } from "react";
import { api, fmtDate } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Muro de comunidad. Lo usan SOCIO y ADMIN.
 * - allowGymPosts: el admin puede publicar "a nombre del gimnasio".
 */
export default function CommunityWall({ allowGymPosts = false }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [asGym, setAsGym] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setPosts(await api("/posts"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function publish(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/posts", { method: "POST", body: { content, asGym: allowGymPosts && asGym } });
      setContent("");
      setAsGym(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function clap(id) {
    try {
      const { claps } = await api(`/posts/${id}/clap`, { method: "POST" });
      setPosts((prev) => prev.map((p) => (p._id === id ? { ...p, claps } : p)));
    } catch {
      /* ya aplaudió o error de red: no rompemos la vista */
    }
  }

  async function remove(id) {
    if (!confirm("¿Borrar esta publicación?")) return;
    try {
      await api(`/posts/${id}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <div className="module-context">
        <div>
          <span className="module-pill">Comunidad</span>
          <span style={{ marginLeft: 8 }} className="muted">
            Progresos, novedades y avisos del gimnasio.
          </span>
        </div>
      </div>

      {error && <div className="msg err">{error}</div>}

      <div className="grid grid-2">
        <section className="panel-box">
          <h3 style={{ fontSize: 22, marginBottom: 12 }}>Publicar</h3>
          <form className="wall-form" onSubmit={publish}>
            <textarea
              className="input"
              rows={3}
              maxLength={500}
              placeholder="¿Qué entrenaste hoy? ¿Lograste un nuevo récord?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
            {allowGymPosts && (
              <label className="row" style={{ fontSize: 13, cursor: "pointer" }}>
                <input type="checkbox" checked={asGym} onChange={(e) => setAsGym(e.target.checked)} />
                Publicar a nombre del gimnasio 🏢
              </label>
            )}
            <button className="btn-primary">📣 Publicar</button>
          </form>
          <p className="muted" style={{ fontSize: 12 }}>
            Tip: los puntos y el ranking se cargan desde la pestaña 🏆 Puntos.
          </p>
        </section>

        <section className="wall-feed">
          {posts.length === 0 && <div className="panel-box empty">Todavía no hay publicaciones. ¡Sé el primero! 💪</div>}
          {posts.map((p) => (
            <article key={p._id} className="wall-post">
              <div className="wall-post-head">
                <div>
                  <strong>
                    {p.authorName} {p.asGym && <span className="chip cyan">🏢 Gimnasio</span>}
                  </strong>
                  <span className="muted"> · {fmtDate(p.createdAt)}</span>
                </div>
                {(p.author === user.id || user.role === "admin") && (
                  <button className="clap-btn btn-danger" onClick={() => remove(p._id)}>🗑 Borrar</button>
                )}
              </div>
              <p>{p.content}</p>
              <button className="clap-btn" onClick={() => clap(p._id)}>👏 {p.claps} aplausos</button>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
