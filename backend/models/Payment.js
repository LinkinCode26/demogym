import mongoose from "mongoose";

/**
 * Registro de cuotas / pagos de los socios.
 * Es la base del dashboard de ganancias (diario / semanal / mensual)
 * y del control de "al día" vs "moroso".
 */
const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    concept: {
      type: String,
      enum: ["cuota", "clase", "producto", "otro"],
      default: "cuota",
    },
    method: { type: String, default: "efectivo" }, // efectivo | transferencia | tarjeta | otro
    period: { type: String, default: "" }, // Ej: "2026-12" (mes abonado)
    createdBy: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
