import mongoose from "mongoose";

export async function connectDB() {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/linkin-gym";
    await mongoose.connect(uri);
    console.log("✔ MongoDB conectado:", mongoose.connection.name);
  } catch (error) {
    console.error("✖ Error al conectar MongoDB:", error.message);
    process.exit(1);
  }
}
