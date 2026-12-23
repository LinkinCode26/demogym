import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

// POST /api/auth/login  { dni, password }
router.post("/login", async (req, res) => {
  const { dni, password } = req.body || {};
  if (!dni || !password) {
    return res.status(400).json({ message: "DNI y contraseña son obligatorios" });
  }

  const user = await User.findOne({ dni: String(dni).trim() });
  if (!user) return res.status(401).json({ message: "Usuario no encontrado" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Contraseña incorrecta" });

  res.json({
    token: signToken(user),
    user: {
      id: user._id,
      name: user.name,
      dni: user.dni,
      role: user.role,
      avatar: user.avatar,
      plan: user.plan,
      points: user.points,
      membershipStatus: user.membershipStatus,
    },
  });
});

// GET /api/auth/me  (datos frescos del usuario logueado)
router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "Usuario no encontrado" });
  res.json(user);
});

export default router;
