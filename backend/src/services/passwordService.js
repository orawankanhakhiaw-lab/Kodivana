const { scrypt, randomBytes, timingSafeEqual } = require('crypto');
const { promisify } = require('util');
const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const key = await derive(password, salt, 64, options);
    return `codelab-scrypt-v1$${salt}$${key.toString('hex')}`;
}
async function verifyPassword(password, stored) {
    if (typeof password !== 'string' || typeof stored !== 'string') return false;
    if (!stored.startsWith('codelab-scrypt-v1$')) {
        // รองรับบัญชีเดิมที่ยังเก็บรหัสผ่านเป็นข้อความ จะแฮชหลังล็อกอินสำเร็จ
        const a = Buffer.from(password), b = Buffer.from(stored);
        return a.length === b.length && timingSafeEqual(a, b);
    }
    const parts = stored.split('$');
    if (parts.length !== 3 || !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{128}$/.test(parts[2])) return false;
    const actual = await derive(password, parts[1], 64, options);
    return timingSafeEqual(actual, Buffer.from(parts[2], 'hex'));
}
module.exports = { hashPassword, verifyPassword };
