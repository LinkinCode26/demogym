import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["recepcion", "mantenimiento", "entrenador"],
      required: true,
    },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    photo: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Employee", employeeSchema);
