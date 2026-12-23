import jwt from "jsonwebtoken";

/**
 * Verifica el token JWT y adjunta el usuario al request.
 * Espera el header: Authorization: Bearer <token>
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "No autorizado: falta el token" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role, name }
    next();
  } catch (_err) {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
}

/**
 * Restringe el acceso a uno o más roles.
 * Uso: router.get("/", requireAuth, requireRole("admin"), handler)
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acceso denegado para tu rol" });
    }
    next();
  };
}
