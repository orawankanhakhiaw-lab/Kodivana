const { v2: cloudinary } = require("cloudinary");
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");

const CLOUD_FOLDER = "codelab/profiles";
const profilesDir = path.join(__dirname, "../../uploads/profiles");

// อ่านค่าจาก Environment Variables เมื่อเรียกใช้งาน
function configureCloudinary() {
    const {
        CLOUDINARY_CLOUD_NAME,
        CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET,
    } = process.env;

    if (
        !CLOUDINARY_CLOUD_NAME ||
        !CLOUDINARY_API_KEY ||
        !CLOUDINARY_API_SECRET
    ) {
        throw new Error("ยังไม่ได้ตั้งค่าการเชื่อมต่อ Cloudinary");
    }

    cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
        secure: true,
    });
}

// ตรวจชนิดไฟล์จากทั้ง MIME และข้อมูลภายในไฟล์
function isValidImage(file) {
    const buffer = file?.buffer;

    if (!Buffer.isBuffer(buffer)) return false;

    if (
        file.mimetype === "image/jpeg" &&
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return true;
    }

    if (
        file.mimetype === "image/png" &&
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([
                0x89, 0x50, 0x4e, 0x47,
                0x0d, 0x0a, 0x1a, 0x0a,
            ])
        )
    ) {
        return true;
    }

    return (
        file.mimetype === "image/webp" &&
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    );
}

// อัปโหลดแล้วคืน URL แบบ HTTPS สำหรับเก็บใน profile_image
async function saveProfileImage(file) {
    if (!file) return null;

    if (!isValidImage(file)) {
        const error = new Error(
            "รองรับเฉพาะไฟล์ JPG, PNG และ WEBP ที่ถูกต้อง"
        );
        error.statusCode = 400;
        throw error;
    }

    if (file.buffer.length > 2 * 1024 * 1024) {
        const error = new Error("รูปโปรไฟล์ต้องมีขนาดไม่เกิน 2 MB");
        error.statusCode = 400;
        throw error;
    }

    configureCloudinary();

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                resource_type: "image",
                public_id: `${CLOUD_FOLDER}/${crypto.randomUUID()}`,
                overwrite: false,
            },
            (error, result) => {
                if (error) return reject(error);

                if (!result?.secure_url) {
                    return reject(
                        new Error("Cloudinary ไม่ได้ส่ง URL รูปกลับมา")
                    );
                }

                resolve(result.secure_url);
            }
        );

        stream.on("error", reject);
        stream.end(file.buffer);
    });
}

// ลบได้เฉพาะรูปโปรไฟล์ที่ระบบนี้จัดเก็บ
async function deleteProfileImage(imagePath) {
    if (typeof imagePath !== "string" || !imagePath) return;

    try {
        // รองรับรูปเดิมที่เคยเก็บในเครื่อง
        if (imagePath.startsWith("/uploads/profiles/")) {
            const filename = imagePath.slice("/uploads/profiles/".length);

            if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(filename)) {
                return;
            }

            await fs.unlink(path.join(profilesDir, filename));
            return;
        }

        const url = new URL(imagePath);

        if (
            url.protocol !== "https:" ||
            url.hostname !== "res.cloudinary.com"
        ) {
            return;
        }

        const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
        const prefix = `/${cloudName}/image/upload/`;

        if (!cloudName || !url.pathname.startsWith(prefix)) return;

        const publicId = url.pathname
            .slice(prefix.length)
            .replace(/^v\d+\//, "")
            .replace(/\.[^/.]+$/, "");

        const filename = publicId.slice(`${CLOUD_FOLDER}/`.length);

        if (
            !publicId.startsWith(`${CLOUD_FOLDER}/`) ||
            !/^[a-f0-9-]{36}$/i.test(filename)
        ) {
            return;
        }

        configureCloudinary();

        await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
            invalidate: true,
        });
    } catch (error) {
        // การลบรูปเก่าไม่สำเร็จต้องไม่ทำให้การบันทึกรูปใหม่ล้มเหลว
        if (error.code !== "ENOENT") {
            console.error("Delete Profile Image Error:", error.message);
        }
    }
}

module.exports = {
    saveProfileImage,
    deleteProfileImage,
};