/**
 * Seed de datos de prueba.
 * Uso:  npm run seed
 * Crea: admin, 3 socios, empleados de ejemplo, puntos, pagos y publicaciones.
 */
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import PointTransaction from "../models/PointTransaction.js";
import Post from "../models/Post.js";
import Payment from "../models/Payment.js";

dotenv.config();

const routineDemo = [
  {
    day: "Lunes · Pecho y tríceps",
    exercises: [
      { name: "Press banca plano", series: "4", reps: "10", done: true },
      { name: "Press inclinado con mancuernas", series: "3", reps: "12", done: true },
      { name: "Aperturas en máquina", series: "3", reps: "15", done: false },
      { name: "Fondos en paralelas", series: "3", reps: "10", done: false },
    ],
  },
  {
    day: "Miércoles · Espalda y bíceps",
    exercises: [
      { name: "Dominadas", series: "4", reps: "8", done: false },
      { name: "Remo con barra", series: "4", reps: "10", done: false },
      { name: "Curl de bíceps con mancuernas", series: "3", reps: "12", done: false },
    ],
  },
  {
    day: "Viernes · Piernas y hombros",
    exercises: [
      { name: "Sentadillas", series: "4", reps: "10", done: false },
      { name: "Prensa de piernas", series: "4", reps: "12", done: false },
      { name: "Press militar", series: "3", reps: "10", done: false },
    ],
  },
];

async function run() {
  await connectDB();

  console.log("Limpiando colecciones...");
  await Promise.all([
    User.deleteMany({}),
    Employee.deleteMany({}),
    PointTransaction.deleteMany({}),
    Post.deleteMany({}),
    Payment.deleteMany({}),
  ]);

  const password = await bcrypt.hash("demo123", 10);

  // ----- Admin (dueño/a del gimnasio) -----
  const admin = await User.create({
    name: "Dueña LinkinCode",
    dni: "12345678",
    email: "admin@linkincode.com.ar",
    passwordHash: await bcrypt.hash("admin123", 10),
    role: "admin",
    plan: "Administración",
  });

  // ----- Socios -----
  const socios = await User.create([
    {
      name: "Santiago Gutiérrez",
      dni: "30123456",
      email: "santi@example.com",
      passwordHash: password,
      points: 120,
      plan: "Musculación + Funcional",
      routine: routineDemo,
      enrolledClasses: ["Funcional 18:00", "Combate 20:00"],
    },
    {
      name: "Florencia Ramírez",
      dni: "30222333",
      email: "flor@example.com",
      passwordHash: password,
      points: 85,
      plan: "Funcional",
      routine: routineDemo,
      enrolledClasses: ["Funcional 19:00"],
      membershipStatus: "moroso",
    },
    {
      name: "Martín López",
      dni: "33444555",
      email: "martin@example.com",
      passwordHash: password,
      points: 150,
      plan: "Musculación + Combate",
      routine: routineDemo,
      enrolledClasses: ["Combate 20:00"],
    },
  ]);

  // ----- Empleados -----
  await Employee.create([
    { name: "Florencia Torres", role: "recepcion", phone: "381-4567890", email: "flor.torres@gym.com" },
    { name: "Luisa Fernández", role: "mantenimiento", phone: "381-5551234" },
    { name: "Martín Sosa", role: "entrenador", phone: "381-9998877", email: "martin.sosa@gym.com" },
  ]);

  // ----- Movimientos de puntos -----
  await PointTransaction.create([
    { user: socios[0]._id, amount: 10, reason: "pago_cuota", note: "Cuota diciembre", createdBy: admin.name },
    { user: socios[0]._id, amount: 20, reason: "desafio_google", note: "Dejó 5 estrellas en Google", createdBy: admin.name },
    { user: socios[0]._id, amount: 15, reason: "historia_instagram", note: "Subió historia y nos etiquetó", createdBy: admin.name },
    { user: socios[1]._id, amount: 10, reason: "pago_cuota", note: "Cuota noviembre", createdBy: admin.name },
    { user: socios[2]._id, amount: 50, reason: "compra", note: "Compró shaker + guantes", createdBy: admin.name },
  ]);

  // ----- Pagos -----
  const now = new Date();
  await Payment.create([
    { user: socios[0]._id, amount: 25000, concept: "cuota", method: "transferencia", period: "2026-12", createdBy: admin.name, createdAt: now },
    { user: socios[1]._id, amount: 25000, concept: "cuota", method: "efectivo", period: "2026-11", createdBy: admin.name, createdAt: new Date(now.getFullYear(), now.getMonth() - 1, 5) },
    { user: socios[2]._id, amount: 25000, concept: "cuota", method: "tarjeta", period: "2026-12", createdBy: admin.name, createdAt: now },
    { user: socios[2]._id, amount: 18000, concept: "producto", method: "efectivo", createdBy: admin.name, createdAt: now },
  ]);

  // ----- Publicaciones de comunidad -----
  await Post.create([
    { author: admin._id, authorName: "Gimnasio LinkinCode", asGym: true, content: "¡Bienvenidos al desafío de diciembre! Acumulá puntos y canjeá premios. 💪", claps: 12 },
    { author: socios[0]._id, authorName: socios[0].name, content: "Hoy completé mi rutina de pecho. ¡Se siente el progreso!", claps: 5 },
    { author: socios[2]._id, authorName: socios[2].name, content: "¿Quién se suma a la clase de funcional de las 19?", claps: 3 },
  ]);

  console.log("✔ Seed completado.");
  console.log("  ADMIN  → DNI 12345678 · pass admin123");
  console.log("  SOCIO  → DNI 30123456 · pass demo123");
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("✖ Error en seed:", err);
  process.exit(1);
});
