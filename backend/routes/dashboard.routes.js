import { Router } from "express";
import User from "../models/User.js";
import Payment from "../models/Payment.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// GET /api/dashboard/stats  (resumen para el panel del dueño — ADMIN)
router.get("/stats", requireAuth, requireRole("admin"), async (_req, res) => {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startWeek = new Date(startToday);
  startWeek.setDate(startWeek.getDate() - startWeek.getDay()); // domingo
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [today, week, month, totalSocios, alDia, morosos, byConcept] = await Promise.all([
    Payment.aggregate([{ $match: { createdAt: { $gte: startToday } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    Payment.aggregate([{ $match: { createdAt: { $gte: startWeek } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    Payment.aggregate([{ $match: { createdAt: { $gte: startMonth } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    User.countDocuments({ role: "socio" }),
    User.countDocuments({ role: "socio", membershipStatus: "al_dia" }),
    User.countDocuments({ role: "socio", membershipStatus: "moroso" }),
    Payment.aggregate([
      { $match: { createdAt: { $gte: startMonth } } },
      { $group: { _id: "$concept", total: { $sum: "$amount" } } },
    ]),
  ]);

  res.json({
    revenue: {
      today: today[0]?.total || 0,
      week: week[0]?.total || 0,
      month: month[0]?.total || 0,
    },
    socios: { total: totalSocios, alDia, morosos },
    monthByConcept: byConcept,
  });
});

export default router;
