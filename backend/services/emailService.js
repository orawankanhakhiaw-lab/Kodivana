const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

const sendVerificationEmail = async (to, code) => {

    await transporter.sendMail({

        from: `"Coding Learning" <${process.env.EMAIL_USER}>`,

        to: to,

        subject: "รหัสยืนยัน Email - Coding Learning",

        text: `
สวัสดี

รหัสยืนยัน Email ของคุณคือ:

${code}

รหัสนี้ใช้สำหรับยืนยัน Email ในระบบ Coding Learning

กรุณาอย่าแชร์รหัสนี้กับผู้อื่น
        `,

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 30px;
            ">

                <h2 style="color: #007DCC;">
                    Coding Learning
                </h2>

                <p>
                    รหัสยืนยัน Email ของคุณคือ
                </p>

                <div style="
                    font-size: 32px;
                    font-weight: bold;
                    letter-spacing: 8px;
                    text-align: center;
                    margin: 30px 0;
                    color: #007DCC;
                ">
                    ${code}
                </div>

                <p>
                    กรุณานำรหัสนี้กลับไปกรอกในหน้า
                    ยืนยัน Email ของ Coding Learning
                </p>

                <p style="color: #777;">
                    กรุณาอย่าแชร์รหัสนี้กับผู้อื่น
                </p>

            </div>
        `
    });
};

module.exports = {
    sendVerificationEmail
};