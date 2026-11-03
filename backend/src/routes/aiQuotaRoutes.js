
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getQuotaStatus } = require("../services/aiQuotaService");

// ดึงโควต้า Tokens ของผู้ใช้ที่เข้าสู่ระบบ
router.get("/", authMiddleware, async (req, res) => {
    try {
        const quota = await getQuotaStatus(req.user.id);

        return res.json(quota);
    } catch (error) {
        console.error("Get AI Quota Error:", error);

        return res.status(500).json({
            message: "ไม่สามารถโหลดข้อมูลโควต้า AI ได้"
        });
    }
});

module.exports = router;
