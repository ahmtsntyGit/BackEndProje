const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

// SQLite dosya yolu
const dbPath = path.resolve(__dirname, "..", "dev.db");
process.env.DATABASE_URL = process.env.DATABASE_URL || `file:${dbPath}`;
process.env.JWT_SECRET = process.env.JWT_SECRET || "super_secret_key_change_later";
process.env.PORT = process.env.PORT || "8000";

console.log("ENV DATABASE_URL =", process.env.DATABASE_URL);

const express = require("express");
const cors = require("cors");

// Rotaları Dahil Et
const authRoutes = require("./routes/auth");
const roomsRoutes = require("./routes/rooms");
const bookingsRoutes = require("./routes/bookings");
const usersRoutes = require("./routes/users"); // 👈 YENİ EKLENDİ

const app = express();
app.use(cors({
    origin: '*', // Güvenlik için daha sonra buraya github sitenin linkini yazabilirsin
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

// Rotaları Kullan
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomsRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/users", usersRoutes); // 👈 YENİ EKLENDİ (Bu olmazsa approve çalışmaz)

const PORT = Number(process.env.PORT || 8000);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));