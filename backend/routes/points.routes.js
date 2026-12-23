import { Router } from "express";
import User from "../models/User.js";
import PointTransaction from "../models/PointTransaction.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// GET /api/points/mine  (mi saldo + historial — vista SOCIO)
router.get("/mine", requireAuth, async (req, res) => {
  const transactions = await PointTransaction.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50);
  const user = await User.findById(req.user.id).select("points name");
  res.json({ points: user?.points || 0, transactions });
});

// GET /api/points/ranking  (tabla de posiciones — vista SOCIO y ADMIN)
router.get("/ranking", requireAuth, async (_req, res) => {
  const top = await User.find({ role: "socio" })
    .select("name avatar points")
    .sort({ points: -1 })
    .limit(20);
  res.json(top);
});

// GET /api/points/transactions  (todo el historial — solo ADMIN/recepción)
router.get("/transactions", requireAuth, requireRole("admin"), async (_req, res) => {
  const transactions = await PointTransaction.find()
    .populate("user", "name dni avatar")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(transactions);
});

// POST /api/points  (cargar o quitar puntos a un socio — ADMIN/recepción)
// Body: { dni | userId, amount, reason, note }
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { dni, userId, amount, reason, note } = req.body || {};
  const qty = Number(amount);

  if (!reason || !Number.isFinite(qty) || qty === 0) {
    return res.status(400).json({ message: "Motivo y cantidad (distinta de 0) son obligatorios" });
  }

  const query = userId ? { _id: userId } : { dni: String(dni || "").trim() };
  const user = await User.findOne(query);
  if (!user) return res.status(404).json({ message: "Socio no encontrado (verificá el DNI)" });

  user.points = Math.max(0, (user.points || 0) + qty);
  await user.save();

  const tx = await PointTransaction.create({
    user: user._id,
    amount: qty,
    reason,
    note: note || "",
    createdBy: req.user.name,
  });

  res.status(201).json({ user: { id: user._id, name: user.name, points: user.points }, transaction: tx });
});

export default router;
