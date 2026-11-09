// ส่ง OTP ผ่าน Brevo HTTPS โดยใช้การตั้งค่าเดิม
async function sendOtpEmail(to, code, purpose) {
    const apiKey = process.env.BREVO_API_KEY?.trim();
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Kodivana';
    if (!apiKey || !senderEmail) throw new Error('กรุณาตั้งค่า BREVO_API_KEY และ BREVO_SENDER_EMAIL');
    const otp = String(code);
    if (!/^\d{6}$/.test(otp)) throw new Error('รูปแบบรหัส OTP ไม่ถูกต้อง');
    const reset = purpose === 'reset';
    const admin = purpose === 'admin-login';
    try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: { accept: 'application/json', 'content-type': 'application/json', 'api-key': apiKey },
            signal: AbortSignal.timeout(15000),
            body: JSON.stringify({
                sender: { name: senderName, email: senderEmail },
                to: [{ email: to }],
                subject: admin ? 'รหัส OTP เข้าสู่ระบบผู้ดูแล - Kodivana' : reset ? 'รหัส OTP สำหรับตั้งรหัสผ่านใหม่ - Kodivana' : 'รหัสยืนยันอีเมล - Kodivana',
                htmlContent: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px">
                    <h2 style="color:#007DCC">Kodivana</h2>
                    <p>${admin ? 'รหัส OTP สำหรับเข้าสู่ระบบผู้ดูแลของคุณคือ' : reset ? 'รหัส OTP สำหรับตั้งรหัสผ่านใหม่ของคุณคือ' : 'รหัสยืนยันอีเมลของคุณคือ'}</p>
                    <div style="font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;margin:30px 0;color:#007DCC">${otp}</div>
                    <p>${admin ? 'กรอกรหัสนี้ในหน้าเข้าสู่ระบบผู้ดูแล รหัสมีอายุ 5 นาที และใช้ได้ครั้งเดียว' : reset ? 'กรอกรหัสนี้ในหน้าลืมรหัสผ่านของ Kodivana รหัสมีอายุ 10 นาที และใช้ได้ครั้งเดียว' : 'กรุณานำรหัสนี้ไปกรอกในหน้ายืนยันอีเมลของ Kodivana'}</p>
                    ${reset ? '<p>หากคุณไม่ได้ขอเปลี่ยนรหัสผ่าน สามารถละเว้นอีเมลนี้ได้ รหัสผ่านเดิมยังคงใช้งานได้</p>' : ''}
                    <p style="color:#777">กรุณาอย่าแชร์รหัสนี้กับผู้อื่น</p></div>`
            })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            console.error('Brevo Email Error:', { status: response.status, code: result.code, message: result.message });
            throw new Error(`Brevo ไม่รับคำขอส่งอีเมล (HTTP ${response.status})`);
        }
        console.log('Brevo รับคำขอส่งอีเมลแล้ว:', result.messageId);
        return result;
    } catch (error) {
        if (['TimeoutError', 'AbortError'].includes(error.name)) throw new Error('การส่งอีเมลใช้เวลานานเกินไป กรุณาลองขอรหัสใหม่');
        throw error;
    }
}
const sendVerificationEmail = (to, code) => sendOtpEmail(to, code, 'verify');
const sendPasswordResetEmail = (to, code) => sendOtpEmail(to, code, 'reset');
const sendAdminLoginEmail = (to, code) => sendOtpEmail(to, code, 'admin-login');
module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendAdminLoginEmail };
