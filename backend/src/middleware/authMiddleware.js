const jwt = require("jsonwebtoken");

// =========================================================
// Middleware ตรวจสอบ JWT
// =========================================================

const authMiddleware = (req, res, next) => {
    try {
        // อ่าน Authorization Header
        const authHeader = req.headers.authorization;

        // ตรวจสอบรูปแบบ Bearer Token
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication token is required"
            });
        }

        // ดึง Token ออกจาก Header
        const token = authHeader.slice(7);

        if (!token) {
            return res.status(401).json({
                message: "Authentication token is required"
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured");

            return res.status(500).json({
                message: "Server configuration error"
            });
        }

        // ตรวจสอบลายเซ็นและวันหมดอายุ JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        // ตรวจสอบ User ID จาก Token
        if (!Number.isInteger(decoded.userId) || decoded.userId <= 0) {
            return res.status(401).json({
                message: "Invalid authentication token"
            });
        }

        // เก็บข้อมูลผู้ใช้ที่ยืนยันจาก JWT แล้ว
        req.user = {
            id: decoded.userId,
            role: decoded.role,
            adminOtpVerified: decoded.adminOtpVerified === true
        };

        next();

    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired authentication token"
            });
        }

        console.error("Auth Middleware Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

module.exports = authMiddleware;