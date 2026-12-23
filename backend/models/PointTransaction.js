import mongoose from "mongoose";

/**
 * Cada movimiento de puntos queda registrado acá.
 * Razones sugeridas (configurables desde el frontend):
 *  - pago_cuota, compra, desafio_google, historia_instagram, otro
 */
const pointTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true }, // positivo = suma, negativo = resta
    reason: { type: String, required: true },
    note: { type: String, default: "" },
    createdBy: { type: String, default: "" }, // nombre de quien cargó (recepción/admin)
  },
  { timestamps: true }
);

export default mongoose.model("PointTransaction", pointTransactionSchema);
