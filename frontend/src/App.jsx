import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Landing from "./pages/Landing.jsx";
import SocioHome from "./pages/socio/SocioHome.jsx";
import SocioPuntos from "./pages/socio/SocioPuntos.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminClientes from "./pages/admin/AdminClientes.jsx";
import AdminCargarPuntos from "./pages/admin/AdminCargarPuntos.jsx";
import AdminEquipo from "./pages/admin/AdminEquipo.jsx";
import CommunityWall from "./components/CommunityWall.jsx";

function Guard({ role, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="container empty">Cargando…</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/socio"} replace />;
  }
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* ----- Portal del SOCIO ----- */}
        <Route path="/socio" element={<Guard role="socio"><SocioHome /></Guard>} />
        <Route path="/socio/puntos" element={<Guard role="socio"><SocioPuntos /></Guard>} />
        <Route path="/socio/comunidad" element={<Guard role="socio"><CommunityWall /></Guard>} />

        {/* ----- Panel del ADMIN ----- */}
        <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
        <Route path="/admin/clientes" element={<Guard role="admin"><AdminClientes /></Guard>} />
        <Route path="/admin/cargar-puntos" element={<Guard role="admin"><AdminCargarPuntos /></Guard>} />
        <Route path="/admin/ranking" element={<Guard role="admin"><SocioPuntos adminView /></Guard>} />
        <Route path="/admin/comunidad" element={<Guard role="admin"><CommunityWall allowGymPosts /></Guard>} />
        <Route path="/admin/equipo" element={<Guard role="admin"><AdminEquipo /></Guard>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
