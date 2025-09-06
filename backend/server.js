const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path")
const multer = require("multer");

const connectDB = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const searchingRoute = require('./routes/searchingRoute');
const userRoutes = require('./routes/userRoutes');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
connectDB();

app.use("/api/admin", adminRoutes);
app.use("/api/content", require("./routes/contentRoutes"));
app.use('/api/courses', searchingRoute);
app.use('/api/users', userRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use((err, req, res, next) => {
  console.error("Global error:", err);
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ success: false, message: `File too large (max ${process.env.MAX_FILE_SIZE_MB || 50}MB)` });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err.message && err.message.includes("Only PDF")) {
    return res.status(400).json({ success: false, message: err.message });
  }
  return res.status(500).json({ success: false, message: "Server error", error: err.message });
});


const PORT = process.env.PORT || 7000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
