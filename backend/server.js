import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/users.routes.js";
import pointRoutes from "./routes/points.routes.js";
import postRoutes from "./routes/posts.routes.js";
import employeeRoutes from "./routes/employees.routes.js";
import paymentRoutes from "./routes/payments.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

dotenv.config();

const app = express();

// Middlewares globales
app.use(
  cors({
    origin: process.env.FRONTEND_URL?.split(",") || "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));

// Ruta de salud (para Render / monitoreo)
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "linkin-gym-api", time: new Date().toISOString() });
});

// Rutas de la API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/points", pointRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Manejo de rutas no encontradas
app.use((_req, res) => res.status(404).json({ message: "Ruta no encontrada" }));

// Manejo centralizado de errores
app.use((err, _req, res, _next) => {
  console.error("ERROR:", err.message);
  res.status(err.status || 500).json({ message: err.message || "Error interno del servidor" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`✔ API LinkinGym corriendo en http://localhost:${PORT}`)
  );
});
