import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    series: { type: String, default: "3" },
    reps: { type: String, default: "12" },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const routineDaySchema = new mongoose.Schema(
  {
    day: { type: String, required: true }, // Ej: "Lunes", "Día 1 - Pecho"
    exercises: [exerciseSchema],
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dni: { type: String, required: true, unique: true, trim: true },
    email: { type: String, default: "", trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["socio", "admin"], default: "socio" },
    avatar: { type: String, default: "" },
    plan: { type: String, default: "Musculación + Funcional" },
    // "al_dia" | "moroso" — lo gestiona recepción al cargar pagos
    membershipStatus: { type: String, enum: ["al_dia", "moroso"], default: "al_dia" },
    // Cache del total de puntos (se recalcula con cada transacción)
    points: { type: Number, default: 0 },
    routine: [routineDaySchema],
    enrolledClasses: [{ type: String }],
    lastPaymentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
