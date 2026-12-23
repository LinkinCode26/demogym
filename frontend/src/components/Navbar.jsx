import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Navbar dinámica según el rol:
 *  - SOCIO: Inicio (perfil+rutina), Puntos, Comunidad
 *  - ADMIN: Resumen, Clientes, Cargar puntos, Ranking, Comunidad, Equipo
 */
const TABS = {
  socio: [
    { to: "/socio", label: "💪 Mi Perfil", end: true },
    { to: "/socio/puntos", label: "🏆 Puntos" },
    { to: "/socio/comunidad", label: "🤝 Comunidad" },
  ],
  admin: [
    { to: "/admin", label: "📊 Resumen", end: true },
    { to: "/admin/clientes", label: "👥 Clientes" },
    { to: "/admin/cargar-puntos", label: "⭐ Cargar puntos" },
    { to: "/admin/ranking", label: "🏆 Ranking" },
    { to: "/admin/comunidad", label: "🤝 Comunidad" },
    { to: "/admin/equipo", label: "🧰 Equipo" },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const tabs = TABS[user?.role] || [];

  return (
    <header className="navbar">
      <div className="nav-inner">
        <NavLink to="/" className="brand">
          <div className="brand-logo">
            <span className="c-part">L</span>
            <span className="g-part">C</span>
          </div>
          <div className="brand-text">
            <strong>Gimnasio LinkinCode</strong>
            <span>{user?.role === "admin" ? "Panel de administración" : user?.plan || "Tu lugar para entrenar"}</span>
          </div>
        </NavLink>

        {user && (
          <>
            <nav className="nav-tabs">
              {tabs.map((t) => (
                <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `nav-btn${isActive ? " active" : ""}`}>
                  {t.label}
                </NavLink>
              ))}
            </nav>
            <div className="row">
              <span className="demo-tag">
                <span className="demo-dot"></span> {user.name}
              </span>
              <button
                className="btn-outline"
                style={{ padding: "8px 14px", fontSize: "12px" }}
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Salir
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
