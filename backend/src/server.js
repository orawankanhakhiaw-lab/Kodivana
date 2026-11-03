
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

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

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
// TEST GROQ
// ==========================================

app.get("/api/test-groq", async (req, res) => {
    try {
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content:
                        "Hello Llama! Please introduce yourself in one short sentence."
                }
            ],
            model: "qwen/qwen3.8-27b"
        });

        const message =
            completion.choices[0]?.message?.content || "";

        console.log("Groq Response:");
        console.log(message);

        return res.json({
            success: true,
            message
        });
    } catch (error) {
        console.error("Groq Error:", error);

        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
