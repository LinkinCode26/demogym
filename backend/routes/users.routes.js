import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// GET /api/users/search?q=dni-o-nombre  (para que recepción encuentre al socio)
router.get("/search", requireAuth, requireRole("admin"), async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.json([]);
  const regex = new RegExp(q, "i");
  const users = await User.find({
    role: "socio",
    $or: [{ dni: regex }, { name: regex }],
  }).select("name dni points membershipStatus avatar plan");
  res.json(users);
});

// GET /api/users  (listado de socios para el admin)
router.get("/", requireAuth, requireRole("admin"), async (_req, res) => {
  const users = await User.find({ role: "socio" })
    .select("-passwordHash")
    .sort({ name: 1 });
  res.json(users);
});

// POST /api/users  (crear un socio nuevo)
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { name, dni, email, password, plan } = req.body || {};
  if (!name || !dni || !password) {
    return res.status(400).json({ message: "Nombre, DNI y contraseña son obligatorios" });
  }
  const exists = await User.findOne({ dni: String(dni).trim() });
  if (exists) return res.status(409).json({ message: "Ya existe un usuario con ese DNI" });

  const user = await User.create({
    name: name.trim(),
    dni: String(dni).trim(),
    email: email || "",
    plan: plan || "Musculación + Funcional",
    passwordHash: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ id: user._id, name: user.name, dni: user.dni });
});

// GET /api/users/:id  (ficha completa del socio, con rutina)
router.get("/:id", requireAuth, async (req, res) => {
  const user = await User.findById(req.params.id).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "Socio no encontrado" });
  res.json(user);
});

// PUT /api/users/:id  (editar plan, estado de cuota o rutina)
router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const allowed = ["name", "email", "plan", "membershipStatus", "routine", "enrolledClasses", "avatar"];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "Socio no encontrado" });
  res.json(user);
});

// PUT /api/users/:id/routine/exercise  (marcar ejercicio hecho — lo usa el socio)
router.put("/:id/routine/exercise", requireAuth, async (req, res) => {
  const { dayId, exerciseId, done } = req.body || {};
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "Socio no encontrado" });

  const day = user.routine.id(dayId);
  const exercise = day?.exercises.id(exerciseId);
  if (!exercise) return res.status(404).json({ message: "Ejercicio no encontrado" });

  exercise.done = Boolean(done);
  await user.save();
  res.json(user.routine);
});

export default router;
