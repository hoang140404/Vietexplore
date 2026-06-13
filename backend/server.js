import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";

import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import flightRoutes from "./routes/flightRoutes.js";
import hotelRoutes from "./routes/hotelRoutes.js";
import newsRoutes from "./routes/newsRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import tourRoutes from "./routes/tourRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import visaRoutes from "./routes/visaRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://127.0.0.1:3000"
];

app.use(
  cors({
    origin: (origin, callback) => {
      const isLocalNetwork = /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d+$/.test(origin || "");

      if (!origin || allowedOrigins.includes(origin) || isLocalNetwork) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.send("VietExplore API is running");
});

app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({
      success: true,
      message: "Server đang hoạt động",
      data: {
        server: "running",
        database: "connected"
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Không thể kết nối database"
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/tours", tourRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/flights", flightRoutes);
app.use("/api/visas", visaRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/feedbacks", feedbackRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/search", searchRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Không tìm thấy API"
  });
});

app.use((error, req, res, next) => {
  console.error("Server error:", error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Lỗi server"
  });
});

app.listen(PORT, async () => {
  console.log(`VietExplore API is running at http://localhost:${PORT}`);
  try {
    await connectDB();
  } catch (error) {
    console.error("Server started, but database is not connected yet.");
  }
});
