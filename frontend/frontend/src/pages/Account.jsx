import { API_BASE_URL } from "../utils/apiBase";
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
                `${API_BASE_URL}/api/account/${user.id}/name`,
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

    return (
        <div className={`hp account-page ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            {/* ===== Navbar ===== */}
            <header className="account-nav">
                <Link className="hp-btn soft small" to="/user-home">
                    <Icon size={18}>{I.back}</Icon>
                    ย้อนกลับ
                </Link>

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
            <main className="account-content">
                <div className="hp-sec-head">
                    <p className="account-kicker">บัญชีของฉัน</p>
                    {/* <h1>จัดการบัญชี</h1> */}
                    <p className="account-intro">ดูข้อมูลบัญชี แก้ไขชื่อ และจัดการรูปโปรไฟล์ของคุณ</p>
                </div>
                <div className="hp-layout">
                    {/* Profile summary */}
                    <aside className="hp-card hp-profile">
                        <div className="hp-avatar">
                            {profileImage ? (
                                <img src={/^https?:\/\//i.test(profileImage) ? profileImage : `${API_BASE_URL}/${profileImage.replace(/^\/+/, "")}`} alt="รูปโปรไฟล์" />
                            ) : (
                                <Icon size={58}>{I.user}</Icon>
                            )}
                        </div>
                        <h2>{displayName}</h2>
                        <p>{email || "ไม่มีอีเมล"}</p>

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
                                    : profileImage ? "เปลี่ยนรูป" : "เพิ่มรูปโปรไฟล์"}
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
                    </aside>

                    {/* Form */}
                    <section className="hp-card hp-form" aria-labelledby="account-details-title">
                        <h2 id="account-details-title">ข้อมูลส่วนตัว</h2>

                        {/* ==================== ชื่อ ==================== */}
                        <div className="hp-field">
                            <label htmlFor="account-name">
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
                                อีเมล
                            </label>

                            <div className="hp-field-row">
                                <input
                                    id="account-email"
                                    type="email"
                                    value={email}
                                    disabled
                                />

                            </div>
                        </div>

                        {/* ==================== ข้อความแจ้งเตือน ==================== */}
                        {message && (
                            <div className={`hp-alert ${messageType}`} role="status">
                                <Icon size={18}>{messageType === "ok" ? I.check : I.alert}</Icon>
                                {message}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap');

.account-page {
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
    padding: 36px 28px 48px;
    font-family: 'Prompt', 'Sarabun', sans-serif;
    color: var(--ink);
    background:
        radial-gradient(900px 520px at 90% 0%, #ece3ff 0%, transparent 60%),
        radial-gradient(800px 520px at 0% 40%, #e2f3ff 0%, transparent 60%),
        radial-gradient(700px 500px at 100% 90%, #ffe9f2 0%, transparent 60%),
        #f6f5ff;
    transition: background .3s, color .3s;
}
.account-page.dark {
    --ink: #eeedff;
    --muted: #aaa6d2;
    --card: #1e1b49;
    --cardline: #383368;
    --soft: #2d285f;
    --track: #383368;
    --field: #272255;
    --shadow: none;
    background: #13112e;
}
.account-page, .account-page * { box-sizing: border-box; }
.account-page a { color: inherit; text-decoration: none; }
.account-page h1, .account-page h2, .account-page h3, .account-page p { margin: 0; }

/* Buttons */
.account-page .hp-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 50px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font: inherit; font-size: 15px; font-weight: 500; transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.account-page .hp-btn:hover:not(:disabled) { transform: translateY(-2px); }
.account-page .hp-btn:disabled { opacity: .5; cursor: not-allowed; }
.account-page .hp-btn.small { height: 42px; padding: 0 20px; font-size: 14px; }
.account-page .hp-btn.primary {
    color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 10px 22px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.account-page .hp-btn.soft { color: #5b4bc4; background: var(--soft); }
.account-page.dark .hp-btn.soft { color: #d8ceff; }
.account-page a:focus-visible, .account-page button:focus-visible, .account-page input:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

.account-page .hp-iconbtn {
    display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%;
    flex-shrink: 0; cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
.account-page.dark .hp-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.account-page .hp-iconbtn:hover { transform: translateY(-1px); }

/* Cards */
.account-page .hp-card {
    background: var(--card); border: 1px solid var(--cardline); border-radius: 24px;
    box-shadow: var(--shadow); backdrop-filter: blur(14px);
}

/* Navigation and page layout */
.account-page .account-nav {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    width: min(100%, 1040px); margin: 0 auto;
    background: transparent;
}
.account-page .account-nav .hp-btn.soft, .account-page .account-nav .hp-iconbtn {
    color: var(--ink); background: transparent; box-shadow: none;
    border: 1px solid transparent;
}
.account-page .account-nav .hp-btn.small { padding-inline: 0 10px; }
.account-page .account-nav .hp-btn.soft:hover, .account-page .account-nav .hp-iconbtn:hover {
    background: var(--soft);
}
.account-page .account-content { width: min(100%, 1040px); margin: 20px auto 0; }
.account-page .hp-layout { display: grid; grid-template-columns: minmax(0, 340fr) minmax(0, 668fr); gap: 32px; align-items: start; }

/* Profile */
.account-page .hp-profile { display: flex; flex-direction: column; align-items: center; gap: 0; padding: 28px 24px 32px; text-align: center; min-width: 0; }
.account-page .hp-avatar {
    display: grid; place-items: center; width: 128px; height: 128px; margin-bottom: 18px; border-radius: 50%;
    border: 4px solid #6846f4;
    color: #6652b8; background: #e6ddff;
    overflow: hidden;
    flex-shrink: 0;
}

.account-page.dark .hp-avatar { color: #d5cdff; background: #383279; }

.account-page .hp-avatar img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
}

.account-page .hp-profile-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-top: 20px;
}
.account-page .hp-profile-actions .hp-btn { height: 44px; font-weight: 600; }
.account-page.dark .hp-btn.primary { background: #6343ef; box-shadow: none; }
.account-page .hp-profile h2 { font-size: 24px; line-height: 36px; font-weight: 600; overflow-wrap: anywhere; }
.account-page .hp-profile p { margin-top: 8px; font-size: 15px; line-height: 24px; color: var(--muted); overflow-wrap: anywhere; }

/* Form */
.account-page .hp-form { display: flex; flex-direction: column; gap: 22px; padding: 32px; min-width: 0; }
.account-page .hp-form h2 { font-size: 22px; line-height: 30px; padding-bottom: 19px; border-bottom: 1px solid var(--track); }
.account-page .hp-sec-head { margin-bottom: 32px; }
.account-page .account-kicker { color: #6349b0; font-size: 14px; font-weight: 600; line-height: 24px; margin-bottom: 10px; }
.account-page.dark .account-kicker { color: #cbbaff; }
.account-page .hp-sec-head h1 { font-size: clamp(32px, 5vw, 46px); line-height: 1.25; font-weight: 500; }
.account-page .account-intro { color: var(--muted); margin-top: 12px; font-size: 16px; line-height: 24px; }

.account-page .hp-field { display: flex; flex-direction: column; gap: 8px; }
.account-page .hp-field label { display: flex; align-items: center; gap: 10px; font-size: 15px; line-height: 24px; font-weight: 600; }
.account-page .hp-field-row { display: flex; align-items: center; gap: 12px; }
.account-page .hp-field input {
    flex: 1; min-width: 0; height: 48px; padding: 0 20px; border: 2px solid transparent; border-radius: 999px;
    outline: 0; font: inherit; font-size: 15px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.account-page .hp-field input:disabled { cursor: default; opacity: 1; -webkit-text-fill-color: var(--ink); }
.account-page .hp-field input.editing { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); background: var(--card); }
.account-page .hp-actions { display: flex; flex-wrap: wrap; gap: 10px; }

/* Alert */
.account-page .hp-alert { display: flex; align-items: center; gap: 10px; max-width: 640px; padding: 12px 18px; border-radius: 18px; font-size: 14.5px; font-weight: 500; }
.account-page .hp-alert.ok { color: #047857; background: #d9f8ea; }
.account-page .hp-alert.error { color: #be185d; background: #ffe4ee; }
.account-page.dark .hp-alert.ok { color: #86efc5; background: rgba(16,185,129,.18); }
.account-page.dark .hp-alert.error { color: #ffb3d1; background: rgba(236,72,153,.18); }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .account-page * { transition: none !important; } }
@media (max-width: 720px) {
    .account-page { padding: 12px 16px 32px; }
    .account-page .hp-layout { grid-template-columns: minmax(0, 1fr); }
    .account-page .hp-profile { padding: 26px 18px; }
    .account-page .hp-form { padding: 22px 18px 28px; }
}
`;

export default Account;