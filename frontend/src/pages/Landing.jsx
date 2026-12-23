import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Página principal pública (reemplaza al "Inicio" del demo).
 * El socio/admin entra por /login; el resto ve esta landing.
 */
export default function Landing() {
  const { user } = useAuth();

  return (
    <>
      <header className="navbar">
        <div className="nav-inner">
          <div className="brand">
            <div className="brand-logo"><span className="c-part">L</span><span className="g-part">C</span></div>
            <div className="brand-text">
              <strong>Gimnasio LinkinCode</strong>
              <span>Tu lugar para entrenar</span>
            </div>
          </div>
          <div className="row">
            <span className="demo-tag"><span className="demo-dot"></span> Sistema de socios activo</span>
            <Link to={user ? (user.role === "admin" ? "/admin" : "/socio") : "/login"} className="btn-primary">
              {user ? "Ir a mi panel →" : "👤 Ingresar"}
            </Link>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero-gym">
          <img
            className="hero-bg-img"
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80"
            alt="Instalaciones del gimnasio"
          />
          <div className="hero-overlay"></div>
          <div>
            <div className="hero-eyebrow">📍 Tu dirección aquí · Ciudad</div>
            <h1>COMENZÁ AHORA<span>EL CAMBIO</span></h1>
            <p>
              Musculación con instructores incluidos todo el día, clases de funcional y deportes de combate.
              Entrená, acumulá puntos, canjeá premios y formá parte de la comunidad.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn-primary">💪 Quiero ser socio</Link>
              <Link to="/login" className="btn-outline">🏆 Ver sistema de puntos</Link>
            </div>
          </div>
          <div className="hours-card">
            <h3>🕒 Horarios corridos</h3>
            <div className="hour-row"><span>Lunes a Viernes</span><strong>06:00 a 00:00 hs</strong></div>
            <div className="hour-row"><span>Sábados</span><strong>08:00 a 20:00 hs</strong></div>
            <div className="hour-row"><span>Domingos</span><strong>Cerrado</strong></div>
            <div className="location-pill">📍 Dirección del gimnasio · WhatsApp directo</div>
          </div>
        </section>

        <div className="section-head">
          <h2>Todo en <span>una plataforma</span></h2>
          <p>Lo que cada socio puede hacer desde su celular:</p>
        </div>

        <div className="grid grid-3" style={{ marginBottom: 42 }}>
          <div className="feature-card">
            <div className="icon-badge">💪</div>
            <h3>Mi rutina</h3>
            <p>Tu rutina semanal cargada por tu entrenador, con seguimiento de ejercicios completados.</p>
          </div>
          <div className="feature-card">
            <div className="icon-badge">🏆</div>
            <h3>Puntos y premios</h3>
            <p>Ganá puntos por pagar la cuota, comprar, dejar reseñas o subir historias. Competí en el ranking.</p>
          </div>
          <div className="feature-card">
            <div className="icon-badge">🤝</div>
            <h3>Comunidad</h3>
            <p>Publicá tus progresos, apoyá a otros socios y enterate de las novedades del gimnasio.</p>
          </div>
        </div>
      </main>
    </>
  );
}
