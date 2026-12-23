import { Router } from "express";
import Employee from "../models/Employee.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// GET /api/employees  (equipo del gimnasio — visible para admin y socios)
router.get("/", requireAuth, async (_req, res) => {
  const employees = await Employee.find().sort({ role: 1, name: 1 });
  res.json(employees);
});

// POST /api/employees  (crear perfil de empleado — ADMIN)
// Ej: Florencia (recepción), Luisa (mantenimiento), Martín (entrenador)
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { name, role, phone, email, photo } = req.body || {};
  if (!name || !role) {
    return res.status(400).json({ message: "Nombre y rol son obligatorios" });
  }
  const employee = await Employee.create({ name: name.trim(), role, phone, email, photo });
  res.status(201).json(employee);
});

// PUT /api/employees/:id  (editar o dar de baja — ADMIN)
router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const allowed = ["name", "role", "phone", "email", "photo", "active"];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const employee = await Employee.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!employee) return res.status(404).json({ message: "Empleado no encontrado" });
  res.json(employee);
});

// DELETE /api/employees/:id  (eliminar perfil — ADMIN)
router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);
  if (!employee) return res.status(404).json({ message: "Empleado no encontrado" });
  res.json({ ok: true });
});

export default router;
