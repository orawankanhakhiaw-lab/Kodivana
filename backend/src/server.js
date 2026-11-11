const express = require("express");
const path = require("path");
const cors = require("cors");
require("dotenv").config();
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const categoryRoutes = require("./routes/categoryRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const lessonDetailRoutes = require("./routes/lessonDetailRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");

const adminLessonRoutes = require("./routes/admin/adminLessonRoutes");
const adminExerciseRoutes = require("./routes/admin/adminExerciseRoutes");
const adminTestCaseRoutes = require("./routes/admin/adminTestCaseRoutes");
const adminDashboardRoutes = require("./routes/admin/adminDashboardRoutes");

const submitRoutes = require("./routes/submitRoutes");
const authRoutes = require("./routes/auth/authRoutes");
const accountRoutes = require("./routes/account/accountRoutes");
const progressRoutes = require("./routes/progressRoutes");
const adminAiUsageRoutes = require("./routes/adminAiUsageRoutes");

// API โควต้า Tokens ของผู้เรียน
const aiQuotaRoutes = require("./routes/aiQuotaRoutes");

const app = express();
const pool = require("./config/db");
const authMiddleware = require("./middleware/authMiddleware");

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

app.use("/api/admin", authMiddleware, async (req, res, next) => {
    try {
        const result = await pool.query("SELECT role FROM users WHERE id = $1", [req.user.id]);
        if (result.rows[0]?.role !== "admin") {
            return res.status(403).json({ message: "ไม่มีสิทธิ์เข้าถึงส่วนผู้ดูแลระบบ" });
        }
        if (!req.user.adminOtpVerified) {
            return res.status(401).json({ message: "กรุณาเข้าสู่ระบบและยืนยัน OTP ใหม่" });
        }
        return next();
    } catch (error) {
        console.error("Admin authorization error:", error);
        return res.status(503).json({ message: "ไม่สามารถตรวจสอบสิทธิ์ได้ในขณะนี้" });
    }
});

app.get("/api/admin/session", (_req, res) => {
    res.set("Cache-Control", "no-store");
    return res.sendStatus(204);
});

// ==========================================
// USER ROUTES
// ==========================================

app.use("/api/categories", categoryRoutes);

app.use("/api", lessonRoutes);
app.use("/api", lessonDetailRoutes);
app.use("/api", exerciseRoutes);

app.use("/api/submit", submitRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/account", accountRoutes);

// API สำหรับดูโควต้า AI
app.use("/api/ai/quota", aiQuotaRoutes);

// ==========================================
// ADMIN ROUTES
// ==========================================

app.use("/api/admin/publication", require("./routes/admin/publicationRoutes"));
app.use("/api/admin/lessons", adminLessonRoutes);
app.use("/api/admin/exercises", adminExerciseRoutes);
app.use("/api/admin/testcases", adminTestCaseRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin", adminDashboardRoutes);
app.use("/api/admin/ai-usage", adminAiUsageRoutes);

// ==========================================
// STATIC FILES
// ==========================================

app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "../uploads")
    )
);

// ==========================================
// ROOT
// ==========================================

app.get("/", (req, res) => {
    res.send("Coding Learning API");
});



// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
