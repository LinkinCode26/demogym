import { Router } from "express";
import User from "../models/User.js";
import Payment from "../models/Payment.js";
import PointTransaction from "../models/PointTransaction.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// POST /api/payments  (registrar pago de un socio — ADMIN/recepción)
// Body: { dni | userId, amount, concept, method, period, givePoints, pointsReason }
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { dni, userId, amount, concept = "cuota", method = "efectivo", period, givePoints = true, pointsReason = "pago_cuota" } =
    req.body || {};

  const qty = Number(amount);
  if (!Number.isFinite(qty) || qty <= 0) {
    return res.status(400).json({ message: "El monto debe ser mayor a 0" });
  }

  const query = userId ? { _id: userId } : { dni: String(dni || "").trim() };
  const user = await User.findOne(query);
  if (!user) return res.status(404).json({ message: "Socio no encontrado (verificá el DNI)" });

  const payment = await Payment.create({
    user: user._id,
    amount: qty,
    concept,
    method,
    period: period || new Date().toISOString().slice(0, 7), // "YYYY-MM"
    createdBy: req.user.name,
  });

  // Al pagar la cuota, el socio queda automáticamente al día
  if (concept === "cuota") {
    user.membershipStatus = "al_dia";
    user.lastPaymentAt = new Date();
  }

  // Puntos automáticos por pagar (configurable desde el panel)
  if (givePoints) {
    user.points = (user.points || 0) + 10;
    await PointTransaction.create({
      user: user._id,
      amount: 10,
      reason: pointsReason,
      note: `Pago de ${concept} $${qty}`,
      createdBy: req.user.name,
    });
  }

  await user.save();
  res.status(201).json({ payment, user: { id: user._id, points: user.points, membershipStatus: user.membershipStatus } });
});

// GET /api/payments  (historial — ADMIN)
router.get("/", requireAuth, requireRole("admin"), async (_req, res) => {
  const payments = await Payment.find().populate("user", "name dni").sort({ createdAt: -1 }).limit(200);
  res.json(payments);
});

// GET /api/payments/summary/:dni  (estado de cuenta de un socio — ADMIN)
router.get("/summary/:dni", requireAuth, requireRole("admin"), async (req, res) => {
  const user = await User.findOne({ dni: req.params.dni });
  if (!user) return res.status(404).json({ message: "Socio no encontrado" });
  const payments = await Payment.find({ user: user._id }).sort({ createdAt: -1 });
  res.json({ user: { id: user._id, name: user.name, dni: user.dni, status: user.membershipStatus }, payments });
});

export default router;
