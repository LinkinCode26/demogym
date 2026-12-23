import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Login con dos accesos rápidos, como pediste:
 *  - "Soy socio"   → entra al portal del socio
 *  - "Soy admin"   → entra al panel del dueño/a
 * En el demo los datos se precargan; en producción cada uno ingresa su DNI y contraseña.
 */
const DEMO_ACCOUNTS = {
  socio: { dni: "30123456", password: "demo123", hint: "Demo socio · DNI 30123456" },
  admin: { dni: "12345678", password: "admin123", hint: "Demo admin · DNI 12345678" },
};

export default function Login() {
  const [mode, setMode] = useState("socio");
  const [dni, setDni] = useState(DEMO_ACCOUNTS.socio.dni);
  const [password, setPassword] = useState(DEMO_ACCOUNTS.socio.password);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function pickMode(next) {
    setMode(next);
    setDni(DEMO_ACCOUNTS[next].dni);
    setPassword(DEMO_ACCOUNTS[next].password);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { token, user } = await api("/auth/login", { method: "POST", body: { dni, password } });
      login(token, user);
      navigate(user.role === "admin" ? "/admin" : "/socio", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="panel-box login-card">
        <div className="brand" style={{ justifyContent: "center", marginBottom: 18, cursor: "default" }}>
          <div className="brand-logo"><span className="c-part">L</span><span className="g-part">C</span></div>
          <div className="brand-text">
            <strong>Gimnasio LinkinCode</strong>
            <span>Plataforma de socios</span>
          </div>
        </div>

        <div className="row" style={{ marginBottom: 18 }}>
          <button type="button" className={`login-role${mode === "socio" ? " active" : ""}`} onClick={() => pickMode("socio")}>
            💪 Soy socio
          </button>
          <button type="button" className={`login-role${mode === "admin" ? " active" : ""}`} onClick={() => pickMode("admin")}>
            🛠️ Soy admin
          </button>
        </div>

        <p className="muted" style={{ fontSize: 12, marginBottom: 14 }}>
          Acceso demo precargado: <strong style={{ color: "var(--lime)" }}>{DEMO_ACCOUNTS[mode].hint}</strong>
        </p>

        {error && <div className="msg err">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>DNI</label>
            <input className="input" value={dni} onChange={(e) => setDni(e.target.value)} placeholder="Tu DNI" required />
          </div>
          <div className="field">
            <label>Contraseña</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
            {loading ? "Ingresando…" : mode === "socio" ? "Entrar a mi perfil →" : "Entrar al panel →"}
          </button>
        </form>

        <p className="muted" style={{ fontSize: 12, marginTop: 16, textAlign: "center" }}>
          ¿Todavía no sos socio? <a href="/" style={{ color: "var(--lime)", fontWeight: 700 }}>Conocé el gimnasio</a>
        </p>
      </div>
    </div>
  );
}
