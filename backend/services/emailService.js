// ส่งอีเมล OTP ผ่าน Brevo ด้วย HTTPS
// ใช้ fetch ที่มีอยู่แล้วใน Node.js บน Render
const sendVerificationEmail = async (to, code) => {
    const apiKey = process.env.BREVO_API_KEY?.trim();
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
    const senderName =
        process.env.BREVO_SENDER_NAME?.trim() || "CodeLab";

    // ตรวจสอบการตั้งค่าก่อนส่ง
    if (!apiKey || !senderEmail) {
        throw new Error(
            "กรุณาตั้งค่า BREVO_API_KEY และ BREVO_SENDER_EMAIL"
        );
    }

    const verificationCode = String(code);

    // รหัส OTP ของระบบต้องเป็นตัวเลข 6 หลัก
    if (!/^\d{6}$/.test(verificationCode)) {
        throw new Error("รูปแบบรหัส OTP ไม่ถูกต้อง");
    }

    try {
        const response = await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",
                headers: {
                    accept: "application/json",
                    "content-type": "application/json",
                    "api-key": apiKey,
                },
                // จำกัดเวลารอรวม 15 วินาที
                signal: AbortSignal.timeout(15000),
                body: JSON.stringify({
                    sender: {
                        name: senderName,
                        email: senderEmail,
                    },
                    to: [
                        {
                            email: to,
                        },
                    ],
                    subject: "รหัสยืนยันอีเมล - CodeLab",
                    htmlContent: `
                        <div style="
                            font-family: Arial, sans-serif;
                            max-width: 600px;
                            margin: auto;
                            padding: 30px;
                        ">
                            <h2 style="color: #007DCC;">
                                CodeLab
                            </h2>

                            <p>รหัสยืนยันอีเมลของคุณคือ</p>

                            <div style="
                                font-size: 32px;
                                font-weight: bold;
                                letter-spacing: 8px;
                                text-align: center;
                                margin: 30px 0;
                                color: #007DCC;
                            ">
                                ${verificationCode}
                            </div>

                            <p>
                                กรุณานำรหัสนี้ไปกรอกในหน้า
                                ยืนยันอีเมลของ CodeLab
                            </p>

                            <p style="color: #777;">
                                กรุณาอย่าแชร์รหัสนี้กับผู้อื่น
                            </p>
                        </div>
                    `,
                }),
            }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            // แสดงสาเหตุใน Render Logs โดยไม่บันทึก API Key หรือ OTP
            console.error("Brevo Email Error:", {
                status: response.status,
                code: result.code,
                message: result.message,
            });

            throw new Error(
                `Brevo ไม่รับคำขอส่งอีเมล (HTTP ${response.status})`
            );
        }

        // หมายถึง Brevo รับคำขอแล้ว ยังไม่ใช่การยืนยันว่าเข้ากล่องจดหมาย
        console.log("Brevo รับคำขอส่งอีเมลแล้ว:", result.messageId);

        return result;
    } catch (error) {
        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {
            throw new Error(
                "การส่งอีเมลใช้เวลานานเกินไป กรุณาลองขอรหัสใหม่"
            );
        }

        throw error;
    }
};

// คงชื่อฟังก์ชันเดิม เพื่อให้ระบบสมัครสมาชิกเรียกใช้ต่อได้
module.exports = {
    sendVerificationEmail,
};