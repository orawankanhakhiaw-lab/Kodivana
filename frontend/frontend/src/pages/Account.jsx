import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/* ---------- Icons ---------- */
const Icon = ({ children, size = 24 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const I = {
    back: <path d="M19 12H5M11 18l-6-6 6-6" />,
    moon: <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />,
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
    ),
    edit: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
        </>
    ),
    check: <path d="M5 13l4 4L19 7" />,
    alert: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
        </>
    ),
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
        </>
    ),
    mail: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="M3 7l9 6 9-6" />
        </>
    ),
};

function Account() {
    // ดึงข้อมูลผู้ใช้ที่ Login อยู่จาก localStorage
    const user = JSON.parse(localStorage.getItem("user"));

    // เก็บชื่อที่กำลังแสดงในช่อง
    const [name, setName] = useState(user?.name || "");

    // ตรวจสอบว่ากำลังแก้ไขชื่ออยู่หรือไม่
    const [isEditingName, setIsEditingName] = useState(false);

    // ตรวจสอบว่ากำลังบันทึกข้อมูลอยู่หรือไม่
    const [isSavingName, setIsSavingName] = useState(false);

    // เก็บข้อความแจ้งเตือน
    const [message, setMessage] = useState("");

    // เก็บสถานะข้อความ (สำเร็จ / ผิดพลาด)
    const [messageType, setMessageType] = useState("ok");

    // เก็บอีเมล
    const [email] = useState(user?.email || "");

    const [profileImage, setProfileImage] = useState(
    user?.profile_image || null
);

const [isUploadingImage, setIsUploadingImage] = useState(false);
const [isDeletingImage, setIsDeletingImage] = useState(false);

const fileInputRef = useRef(null);

const API_BASE_URL = "https://codelab-api-b0no.onrender.com";

    /* ================= THEME ================= */
    const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
    const isDark = theme === "dark";

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () =>
        setTheme((prev) => (prev === "light" ? "dark" : "light"));

    const showMessage = (text, type = "ok") => {
        setMessage(text);
        setMessageType(type);
    };

    // =========================================================
    // บันทึกชื่อ
    // =========================================================

    const handleSaveName = async () => {
        // ตรวจสอบว่ามีชื่อหรือไม่
        if (!name.trim()) {
            showMessage("กรุณากรอกชื่อ", "error");
            return;
        }

        try {
            setIsSavingName(true);
            setMessage("");

            // -------------------------------------------------
            // ส่งชื่อใหม่ไป Backend
            // -------------------------------------------------

            const response = await fetch(
                `https://codelab-api-b0no.onrender.com/api/account/${user.id}/name`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        name: name.trim(),
                    }),
                }
            );

            const data = await response.json();

            // -------------------------------------------------
            // ตรวจสอบว่าบันทึกสำเร็จหรือไม่
            // -------------------------------------------------

            if (!response.ok) {
                showMessage(data.message || "ไม่สามารถบันทึกชื่อได้", "error");
                return;
            }

            // -------------------------------------------------
            // อัปเดตข้อมูล User ใน localStorage
            // -------------------------------------------------

            const updatedUser = {
                ...user,
                name: data.user.name,
            };

            localStorage.setItem("user", JSON.stringify(updatedUser));

            // -------------------------------------------------
            // ออกจากโหมดแก้ไข
            // -------------------------------------------------

            setName(data.user.name);
            setIsEditingName(false);
            showMessage("บันทึกชื่อเรียบร้อยแล้ว", "ok");
        } catch (error) {
            console.error("Update Name Error:", error);
            showMessage("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้", "error");
        } finally {
            setIsSavingName(false);
        }
    };

    // =========================================================
// เพิ่มหรือเปลี่ยนรูปโปรไฟล์
// =========================================================

const handleProfileImageChange = async (event) => {
    const file = event.target.files?.[0];

    // เลือกไฟล์เดิมซ้ำได้ในครั้งถัดไป
    event.target.value = "";

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
        showMessage("รองรับเฉพาะไฟล์ JPG, PNG และ WEBP", "error");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showMessage("ขนาดรูปต้องไม่เกิน 2 MB", "error");
        return;
    }

    if (!user?.id) {
        showMessage("ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่", "error");
        return;
    }

    try {
        setIsUploadingImage(true);
        setMessage("");

        const formData = new FormData();
        formData.append("profile_image", file);

        const response = await fetch(
            `${API_BASE_URL}/api/account/${user.id}/profile-image`,
            {
                method: "PUT",
                body: formData,
            }
        );

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                data.message || "ไม่สามารถอัปโหลดรูปได้",
                "error"
            );
            return;
        }

        const updatedUser = {
            ...JSON.parse(localStorage.getItem("user") || "{}"),
            ...data.user,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        setProfileImage(data.user.profile_image);
        showMessage("บันทึกรูปโปรไฟล์เรียบร้อยแล้ว", "ok");

        window.dispatchEvent(new Event("userUpdated"));
    } catch (error) {
        console.error("Upload Profile Image Error:", error);
        showMessage("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้", "error");
    } finally {
        setIsUploadingImage(false);
    }
};

// =========================================================
// ลบรูปโปรไฟล์
// =========================================================

const handleDeleteProfileImage = async () => {
    if (!user?.id || !profileImage) return;

    const confirmed = window.confirm(
        "ต้องการลบรูปโปรไฟล์และกลับไปใช้รูป Default หรือไม่?"
    );

    if (!confirmed) return;

    try {
        setIsDeletingImage(true);
        setMessage("");

        const response = await fetch(
            `${API_BASE_URL}/api/account/${user.id}/profile-image`,
            {
                method: "DELETE",
            }
        );

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                data.message || "ไม่สามารถลบรูปโปรไฟล์ได้",
                "error"
            );
            return;
        }

        const updatedUser = {
            ...JSON.parse(localStorage.getItem("user") || "{}"),
            ...data.user,
            profile_image: null,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        setProfileImage(null);
        showMessage("ลบรูปโปรไฟล์เรียบร้อยแล้ว", "ok");

        window.dispatchEvent(new Event("userUpdated"));
    } catch (error) {
        console.error("Delete Profile Image Error:", error);
        showMessage("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้", "error");
    } finally {
        setIsDeletingImage(false);
    }
};

    const displayName = user?.name || "ผู้ใช้งาน";
    const initial = displayName.trim().charAt(0).toUpperCase() || "U";

    return (
        <div className={`hp ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            {/* ===== Navbar ===== */}
            <header className="hp-nav">
                <Link className="hp-btn soft small" to="/user-home">
                    ย้อนกลับ
                </Link>

                <span className="hp-nav-title">จัดการบัญชี</span>

                <button
                    type="button"
                    className="hp-iconbtn"
                    onClick={toggleTheme}
                    aria-label="สลับโหมดสว่าง/มืด"
                    title={isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
                >
                    <Icon size={20}>{isDark ? I.sun : I.moon}</Icon>
                </button>
            </header>

            {/* ===== Layout ===== */}
            <section className="hp-layout">
                {/* Profile summary */}
                <aside className="hp-card hp-profile">
                    <div className="hp-avatar">
    {profileImage ? (
        <img
            src={`${API_BASE_URL}${profileImage}`}
            alt="รูปโปรไฟล์"
        />
    ) : (
        initial
    )}
</div>

<input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleProfileImageChange}
    hidden
/>

<div className="hp-profile-actions">
    <button
        type="button"
        className="hp-btn primary small"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploadingImage || isDeletingImage}
    >
        {isUploadingImage
            ? "กำลังบันทึก..."
            : profileImage
                ? "เปลี่ยนรูป"
                : "เพิ่มรูปโปรไฟล์"}
    </button>

    {profileImage && (
        <button
            type="button"
            className="hp-btn soft small"
            onClick={handleDeleteProfileImage}
            disabled={isUploadingImage || isDeletingImage}
        >
            {isDeletingImage ? "กำลังลบ..." : "ลบรูป"}
        </button>
    )}
</div>
                    <h2>{displayName}</h2>
                    <p>{email || "ไม่มีอีเมล"}</p>
                </aside>

                {/* Form */}
                <main className="hp-card hp-form">
                    <div className="hp-sec-head">
                        <span className="hp-chip">
                            <i /> ข้อมูลส่วนตัว
                        </span>
                        <h1>จัดการบัญชี</h1>
                    </div>

                    {/* ==================== ชื่อ ==================== */}
                    <div className="hp-field">
                        <label htmlFor="account-name">
                            <span className="hp-ico violet">
                                <Icon size={16}>{I.user}</Icon>
                            </span>
                            ชื่อ
                        </label>

                        <div className="hp-field-row">
                            <input
                                id="account-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={!isEditingName}
                                className={isEditingName ? "editing" : ""}
                            />

                            {/* ปุ่มแก้ไขชื่อ */}
                            {!isEditingName && (
                                <button
                                    type="button"
                                    className="hp-iconbtn"
                                    onClick={() => {
                                        setIsEditingName(true);
                                        setMessage("");
                                    }}
                                    title="แก้ไขชื่อ"
                                    aria-label="แก้ไขชื่อ"
                                >
                                    <Icon size={18}>{I.edit}</Icon>
                                </button>
                            )}
                        </div>

                        {/* ==================== ปุ่มบันทึก ==================== */}
                        {isEditingName && (
                            <div className="hp-actions">
                                <button
                                    type="button"
                                    className="hp-btn primary small"
                                    onClick={handleSaveName}
                                    disabled={isSavingName}
                                >
                                    <Icon size={16}>{I.check}</Icon>
                                    {isSavingName ? "กำลังบันทึก..." : "บันทึก"}
                                </button>

                                <button
                                    type="button"
                                    className="hp-btn soft small"
                                    onClick={() => {
                                        setName(user?.name || "");
                                        setIsEditingName(false);
                                        setMessage("");
                                    }}
                                    disabled={isSavingName}
                                >
                                    ยกเลิก
                                </button>
                            </div>
                        )}
                    </div>

                    {/* ==================== อีเมล ==================== */}
                    <div className="hp-field">
                        <label htmlFor="account-email">
                            <span className="hp-ico blue">
                                <Icon size={16}>{I.mail}</Icon>
                            </span>
                            อีเมล
                        </label>

                        <div className="hp-field-row">
                            <input
                                id="account-email"
                                type="email"
                                value={email}
                                disabled
                            />

                            {/* ปุ่มแก้ไขอีเมล */}
                            <button
                                type="button"
                                className="hp-iconbtn"
                                title="แก้ไขอีเมล"
                                aria-label="แก้ไขอีเมล"
                            >
                                <Icon size={18}>{I.edit}</Icon>
                            </button>
                        </div>
                    </div>

                    {/* ==================== ข้อความแจ้งเตือน ==================== */}
                    {message && (
                        <div className={`hp-alert ${messageType}`} role="status">
                            <Icon size={18}>{messageType === "ok" ? I.check : I.alert}</Icon>
                            {message}
                        </div>
                    )}
                </main>
            </section>
        </div>
    );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap');

.hp {
    --ink: #2a2d6b;
    --muted: #7d82aa;
    --card: rgba(255,255,255,.8);
    --cardline: #fff;
    --soft: #f1efff;
    --track: #ebe8fb;
    --field: #f3f1ff;
    --shadow: 0 10px 30px rgba(120,110,200,.12), 0 2px 6px rgba(120,110,200,.06);
    width: 100%;
    min-height: 100vh;
    padding: 20px 28px 40px;
    font-family: 'Prompt', 'Sarabun', sans-serif;
    color: var(--ink);
    background:
        radial-gradient(900px 520px at 90% 0%, #ece3ff 0%, transparent 60%),
        radial-gradient(800px 520px at 0% 40%, #e2f3ff 0%, transparent 60%),
        radial-gradient(700px 500px at 100% 90%, #ffe9f2 0%, transparent 60%),
        #f6f5ff;
    transition: background .3s, color .3s;
}
.hp.dark {
    --ink: #eceeff;
    --muted: #a5aad4;
    --card: rgba(34,36,82,.72);
    --cardline: rgba(255,255,255,.08);
    --soft: #2b2e66;
    --track: #2b2e66;
    --field: #262a5c;
    --shadow: 0 10px 30px rgba(0,0,0,.35);
    background:
        radial-gradient(900px 520px at 90% 0%, #2c2470 0%, transparent 60%),
        radial-gradient(800px 520px at 0% 40%, #14335a 0%, transparent 60%),
        #12132e;
}
.hp, .hp * { box-sizing: border-box; }
.hp a { color: inherit; text-decoration: none; }
.hp h1, .hp h2, .hp h3, .hp p { margin: 0; }

/* Buttons */
.hp-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 50px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font: inherit; font-size: 15px; font-weight: 500; transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.hp-btn:hover:not(:disabled) { transform: translateY(-2px); }
.hp-btn:disabled { opacity: .5; cursor: not-allowed; }
.hp-btn.small { height: 42px; padding: 0 20px; font-size: 14px; }
.hp-btn.primary {
    color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 10px 22px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.hp-btn.soft { color: #5b4bc4; background: var(--soft); }
.hp.dark .hp-btn.soft { color: #d8ceff; }
.hp a:focus-visible, .hp button:focus-visible, .hp input:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

.hp-iconbtn {
    display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%;
    flex-shrink: 0; cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
.hp.dark .hp-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.hp-iconbtn:hover { transform: translateY(-1px); }

/* Cards */
.hp-card {
    background: var(--card); border: 1px solid var(--cardline); border-radius: 26px;
    box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.hp-ico { display: grid; place-items: center; width: 32px; height: 32px; flex-shrink: 0; border-radius: 11px; box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12); }
.hp-ico.violet { background: linear-gradient(145deg, #ede4ff, #d9c8ff); color: #8b5cf6; }
.hp-ico.blue { background: linear-gradient(145deg, #d9f3ff, #b5e5fb); color: #0ea5e9; }

/* Nav */
.hp-nav {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 10px 12px; border-radius: 999px; position: sticky; top: 12px; z-index: 30; margin-bottom: 24px;
    background: var(--card); border: 1px solid var(--cardline);
    box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.hp-nav-title { flex: 1; min-width: 0; text-align: center; font-size: 15px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Layout : เต็มความกว้างจอ */
.hp-layout { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 24px; align-items: start; width: 100%; }

/* Profile */
.hp-profile { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 34px 28px; text-align: center; position: sticky; top: 90px; }
.hp-avatar {
    display: grid; place-items: center; width: 108px; height: 108px; margin-bottom: 10px; border-radius: 50%;
    font-size: 44px; font-weight: 700; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #ec4899);
    box-shadow: 0 12px 26px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
    .hp-avatar {
    overflow: hidden;
    flex-shrink: 0;
}

.hp-avatar img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
}

.hp-profile-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 8px;
}
.hp-profile h2 { font-size: 21px; font-weight: 600; overflow-wrap: anywhere; }
.hp-profile p { font-size: 14px; color: var(--muted); overflow-wrap: anywhere; }

/* Form */
.hp-form { display: flex; flex-direction: column; gap: 26px; padding: 34px 40px 40px; min-height: calc(100vh - 110px); }
.hp-sec-head { padding-bottom: 22px; border-bottom: 1px solid var(--track); }
.hp-chip {
    display: inline-flex; align-items: center; gap: 10px; padding: 6px 14px; margin-bottom: 12px;
    border-radius: 999px; font-size: 12.5px; color: #5b4bc4; background: var(--soft);
}
.hp.dark .hp-chip { color: #c9baff; }
.hp-chip i { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 4px #d9f8ea; }
.hp.dark .hp-chip i { box-shadow: 0 0 0 4px rgba(16,185,129,.25); }
.hp-sec-head h1 {
    font-size: clamp(26px, 3.6vw, 36px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}

.hp-field { display: flex; flex-direction: column; gap: 10px; max-width: 640px; }
.hp-field label { display: flex; align-items: center; gap: 10px; font-size: 14.5px; font-weight: 600; }
.hp-field-row { display: flex; align-items: center; gap: 12px; }
.hp-field input {
    flex: 1; min-width: 0; height: 50px; padding: 0 20px; border: 2px solid transparent; border-radius: 999px;
    outline: 0; font: inherit; font-size: 15px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.hp-field input:disabled { cursor: default; opacity: .8; -webkit-text-fill-color: var(--ink); }
.hp-field input.editing { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); background: var(--card); }
.hp-actions { display: flex; flex-wrap: wrap; gap: 10px; }

/* Alert */
.hp-alert { display: flex; align-items: center; gap: 10px; max-width: 640px; padding: 12px 18px; border-radius: 18px; font-size: 14.5px; font-weight: 500; }
.hp-alert.ok { color: #047857; background: #d9f8ea; }
.hp-alert.error { color: #be185d; background: #ffe4ee; }
.hp.dark .hp-alert.ok { color: #86efc5; background: rgba(16,185,129,.18); }
.hp.dark .hp-alert.error { color: #ffb3d1; background: rgba(236,72,153,.18); }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .hp * { transition: none !important; } }
@media (max-width: 1000px) {
    .hp-layout { grid-template-columns: minmax(0, 1fr); }
    .hp-profile { position: static; }
    .hp-form { min-height: 0; }
}
@media (max-width: 720px) {
    .hp { padding: 12px 12px 32px; }
    .hp-form { padding: 22px 18px 28px; }
    .hp-nav-title { display: none; }
}
`;

export default Account;