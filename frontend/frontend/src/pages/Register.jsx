import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell, { AuthTabs } from "./AuthShell";
/* ---------- Icons ---------- */
function Icon({ children, size = 20 }) {
    return (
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
}
const I = {
    code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />,
    back: <path d="M19 12H5m6 6-6-6 6-6" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    moon: (
        <path d="M21 12.8A9 9 0 0 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    ),
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </>
    ),
    eye: (
        <>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
    eyeOff: (
        <>
            <path d="M17.9 17.9A10.4 10.4 0 0 1 12 19C5.5 19 2 12 2 12a18 18 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2" />
            <path d="m3 3 18 18M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </>
    ),
    mail: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="m3 7 9 6 9-6" />
        </>
    ),
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
        </>
    ),
    lock: (
        <>
            <rect x="4" y="11" width="16" height="10" rx="3" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    alert: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5m0 3h.01" />
        </>
    ),
    upload: (
        <>
            <path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4" />
        </>
    ),
};
const API = `${API_BASE_URL}/api/auth`;
const decorTokens = ["function()", "const", "<div>", "{ }", "return", "</>", "let", "async"];
/* ---------- Left illustration ---------- */
function RegisterIllustration() {
    return (
        <aside className="rg-story" aria-label="เริ่มต้นเรียนเขียนเว็บกับ CodeLab">
            <div className="rg-story-heading">
                <span className="rg-story-chip">
                    <span /> ทุกการเริ่มต้น เป็นไปได้
                </span>
                <h2>
                    โค้ดบรรทัดแรก
                    <br />
                    สู่สิ่งที่คุณสร้างเอง
                </h2>
                <p>
                    เรียนรู้ ทดลอง และเติบโตไปทีละขั้น
                    <br />
                    เริ่มเส้นทางการเขียนเว็บของคุณกับ CodeLab
                </p>
            </div>
            <div className="rg-laptop" aria-hidden="true">
                <svg viewBox="0 0 720 480" fill="none">
                    <ellipse className="rg-laptop-shadow" cx="360" cy="422" rx="342" ry="48" />
                    <path d="m145 176-60-61m451 48 69-63M160 362l-60 25m435-42 95 25" stroke="#C6CEF4" strokeWidth="2" strokeDasharray="4 7" />
                    <path d="M130 359H565L628 394H82L130 359Z" fill="#DCD9FF" />
                    <rect x="303" y="372" width="114" height="10" rx="5" fill="#ACA9ED" />
                    <rect x="144" y="67" width="388" height="285" rx="21" fill="#1C204A" stroke="#A5A5D1" strokeWidth="2" />
                    <g className="rg-vector-lines" strokeWidth="11" strokeLinecap="round">
                        <path d="M180 108H295" stroke="#A78AFA" />
                        <path d="M208 144H412" stroke="#32BEEE" />
                        <path d="M208 180H335" stroke="#F070BE" />
                        <path d="M180 216H345" stroke="#FFC522" />
                        <path d="M208 252H305" stroke="#2BCF97" />
                    </g>
                    <g className="rg-cube rg-cube-orange"><path d="M30 94 91 55 152 94 91 133Z" fill="#FFC48E"/><path d="M30 94 91 133V209L30 170Z" fill="#FF9539"/><path d="M91 133 152 94V170L91 209Z" fill="#DA7519"/></g>
                    <g className="rg-cube rg-cube-blue"><path d="M550 59 598 30 646 59 598 89Z" fill="#8DDCFC"/><path d="M550 59 598 89V149L550 119Z" fill="#34BCEC"/><path d="M598 89 646 59V119L598 149Z" fill="#1D93CD"/></g>
                    <g className="rg-cube rg-cube-yellow"><path d="M576 321 632 286 688 321 632 357Z" fill="#FFE68A"/><path d="M576 321 632 357V426L576 391Z" fill="#FFC323"/><path d="M632 357 688 321V391L632 426Z" fill="#D99E05"/></g>
                    <g className="rg-cube rg-cube-pink"><path d="M113 350 143 332 173 350 143 369Z" fill="#F9A1D4"/><path d="M113 350 143 369V407L113 388Z" fill="#ED48A6"/><path d="M143 369 173 350V388L143 407Z" fill="#BC1467"/></g>
                </svg>
            </div>
            <div className="rg-language-pills">
                <span><i className="html" /> HTML</span>
                <span><i className="css" /> CSS</span>
                <span><i className="js" /> JavaScript</span>
            </div>
            <p className="rg-story-note">
                ไม่ต้องมีพื้นฐานมาก่อน ค่อย ๆ เรียนรู้ไปด้วยกัน
            </p>
        </aside>
    );
}


function OtpBoxes({ id, value, onChange, disabled, label }) {
    const inputRefs = useRef([]);

    const updateDigit = (index, event) => {
        const digits = event.target.value.replace(/\D/g, "");

        const chars = Array.from(
            { length: 6 },
            (_, i) => value[i] || ""
        );

        if (!digits) {
            chars[index] = "";
            onChange(chars.join("").trimEnd());
            return;
        }

        // รองรับการพิมพ์ตัวเลข
        for (let i = 0; i < digits.length && index + i < 6; i++) {
            chars[index + i] = digits[i];
        }

        onChange(chars.join("").trimEnd());

        // เลื่อนไปช่องถัดไปอัตโนมัติ
        const nextIndex = Math.min(index + digits.length, 5);
        inputRefs.current[nextIndex]?.focus();
    };

    const handlePaste = (index, event) => {
        event.preventDefault();

        const digits = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6 - index);

        if (!digits) return;

        const chars = Array.from(
            { length: 6 },
            (_, i) => value[i] || ""
        );

        for (let i = 0; i < digits.length; i++) {
            chars[index + i] = digits[i];
        }

        onChange(chars.join("").trimEnd());

        const nextIndex = Math.min(index + digits.length, 5);
        inputRefs.current[nextIndex]?.focus();
    };

    const handleKeyDown = (index, event) => {
        if (
            event.key === "Backspace" &&
            !value[index] &&
            index > 0
        ) {
            inputRefs.current[index - 1]?.focus();
        }

        if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault();
            inputRefs.current[index - 1]?.focus();
        }

        if (event.key === "ArrowRight" && index < 5) {
            event.preventDefault();
            inputRefs.current[index + 1]?.focus();
        }
    };

    return (
        <div className="rg-otp-boxes">
            {Array.from({ length: 6 }, (_, index) => (
                <input
                    key={index}
                    ref={(element) => {
                        inputRefs.current[index] = element;
                    }}
                    id={index === 0 ? id : undefined}
                    name={`${id}-${index + 1}`}
                    className="rg-otp-native"
                    type="text"
                    inputMode="numeric"
                    autoComplete={
                        index === 0 ? "one-time-code" : "off"
                    }
                    maxLength={1}
                    value={value[index] || ""}
                    onChange={(event) =>
                        updateDigit(index, event)
                    }
                    onPaste={(event) =>
                        handlePaste(index, event)
                    }
                    onKeyDown={(event) =>
                        handleKeyDown(index, event)
                    }
                    aria-label={`${label} ช่องที่ ${index + 1}`}
                    disabled={disabled}
                    required
                    autoFocus={index === 0}
                />
            ))}
        </div>
    );
}


/* ---------- Register ---------- */
function Register() {
    const navigate = useNavigate();
    const redirectTimer = useRef(null);
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [profileImage, setProfileImage] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [isVerificationStep, setIsVerificationStep] = useState(false);
    const [otpExpiresAt, setOtpExpiresAt] = useState(null);
    const [otpTimeLeft, setOtpTimeLeft] = useState(0);
    const [resendingOtp, setResendingOtp] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [theme] = useState(() => {
        try {
            return localStorage.getItem("theme") === "dark"
                ? "dark"
                : "light";
        } catch {
            return "light";
        }
    });
    const isDark = theme === "dark";
        useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);
    useEffect(() => {
        return () => window.clearTimeout(redirectTimer.current);
    }, []);
    useEffect(() => {
        if (!isVerificationStep || !otpExpiresAt || isSuccess) return;
        function updateCountdown() {
            const expires = new Date(otpExpiresAt).getTime();
            setOtpTimeLeft(
                Number.isFinite(expires)
                    ? Math.max(0, expires - Date.now())
                    : 0
            );
        }
        updateCountdown();
        const timer = window.setInterval(updateCountdown, 1000);
        return () => window.clearInterval(timer);
    }, [isVerificationStep, otpExpiresAt, isSuccess]);
    function setOtpExpiry(expiresAt) {
        const expires = new Date(expiresAt).getTime();
        setOtpExpiresAt(expiresAt);
        setOtpTimeLeft(
            Number.isFinite(expires)
                ? Math.max(0, expires - Date.now())
                : 0
        );
    }
    function formatOtpTime(milliseconds) {
        const totalSeconds = Math.ceil(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
    const isOtpExpired = otpTimeLeft <= 0;
    const busy = loading || resendingOtp;
    /* ---------- Register request ---------- */
    async function handleRegister(event) {
        event.preventDefault();
        if (loading || isSuccess) return;
        setMessage("");
        setError("");
        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            setError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("กรุณากรอกอีเมลให้ถูกต้อง");
            return;
        }
        if (password.length < 8) {
            setError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");
            return;
        }
        if (password !== confirmPassword) {
            setError("รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน");
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("name", name.trim());
            formData.append("email", email.trim());
            formData.append("password", password);
            if (profileImage) {
                formData.append("profile_image", profileImage);
            }
            const response = await fetch(`${API}/register`, {
                method: "POST",
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message || "การสมัครสมาชิกไม่สำเร็จ");
                return;
            }
            if (data.emailVerificationRequired) {
                setMessage("ส่งรหัส OTP ไปยังอีเมลของคุณแล้ว");
                setOtpExpiry(data.expiresAt);
                setIsVerificationStep(true);
                return;
            }
            setMessage("สมัครสมาชิกเรียบร้อยแล้ว!");
            setIsSuccess(true);
        } catch (err) {
            console.error("Register Error:", err);
            setError("ไม่สามารถเชื่อมต่อ Server ได้ กรุณาลองใหม่อีกครั้ง");
        } finally {
            setLoading(false);
        }
    }
    /* ---------- Verify email ---------- */
    async function handleVerifyEmail(event) {
        event.preventDefault();
        if (busy || isSuccess) return;
        setMessage("");
        setError("");
        if (!verificationCode.trim()) {
            setError("กรุณากรอกรหัส OTP");
            return;
        }
        if (!/^\d{6}$/.test(verificationCode)) {
            setError("กรุณากรอกรหัส OTP 6 หลัก");
            return;
        }
        setLoading(true);
        try {
            const response = await fetch(`${API}/verify-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email.trim(),
                    verificationCode: verificationCode.trim(),
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message || "ยืนยันอีเมลไม่สำเร็จ");
                return;
            }
            setMessage("ยืนยันอีเมลสำเร็จ! กำลังไปหน้าเข้าสู่ระบบ...");
            setIsSuccess(true);
            redirectTimer.current = window.setTimeout(() => {
                navigate("/login", {
                    state: { registeredEmail: email.trim() },
                });
            }, 1500);
        } catch (err) {
            console.error("Verify Email Error:", err);
            setError("ไม่สามารถเชื่อมต่อ Server ได้ กรุณาลองใหม่อีกครั้ง");
        } finally {
            setLoading(false);
        }
    }
    /* ---------- Resend OTP ---------- */
    async function handleResendOtp() {
        if (!isOtpExpired || busy || isSuccess) return;
        setMessage("");
        setError("");
        setResendingOtp(true);
        try {
            const response = await fetch(`${API}/resend-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message || "ไม่สามารถส่ง OTP ใหม่ได้");
                return;
            }
            setMessage("ส่งรหัส OTP ใหม่ไปยังอีเมลของคุณแล้ว");
            setOtpExpiry(data.expiresAt);
            setVerificationCode("");
        } catch (err) {
            console.error("Resend OTP Error:", err);
            setError("ไม่สามารถเชื่อมต่อ Server ได้ กรุณาลองใหม่อีกครั้ง");
        } finally {
            setResendingOtp(false);
        }
    }
    /* ---------- Profile image ---------- */
    function handleProfileImage(event) {
        const file = event.target.files?.[0];
        if (!file) {
            setProfileImage(null);
            return;
        }
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            setError("รองรับเฉพาะไฟล์ JPG, PNG และ WEBP");
            setProfileImage(null);
            event.target.value = "";
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError("รูปโปรไฟล์ต้องมีขนาดไม่เกิน 2 MB");
            setProfileImage(null);
            event.target.value = "";
            return;
        }
        setError("");
        setProfileImage(file);
    }
    const statusBoxes = (
        <>
            {error && (
                <div className="rg-alert error" role="alert">
                    <Icon size={18}>{I.alert}</Icon>
                    <span>{error}</span>
                </div>
            )}
            {message && (
                <div className="rg-alert ok" role="status">
                    <Icon size={18}>{I.check}</Icon>
                    <span>{message}</span>
                </div>
            )}
        </>
    );
        return (
        <AuthShell isDark={isDark}>
            <div className={`rg rg-v2 rg-glass ${isDark ? "dark" : ""}`}>
                <style>{css}</style>
                <section className="rg-panel" aria-labelledby="rg-title">
                    <AuthTabs active="register" />
                    {/* <div className="rg-progress" aria-label="ขั้นตอนสมัครสมาชิก">
                        <span className={!isVerificationStep ? "active" : "done"}>
                            <i>
                                {isVerificationStep
                                    ? <Icon size={12}>{I.check}</Icon>
                                    : "1"}
                            </i>
                            สร้างบัญชี
                        </span>
                        <b />
                        <span className={isVerificationStep ? "active" : ""}>
                            <i>2</i>
                            ยืนยันอีเมล
                        </span>
                    </div> */}
                    {isSuccess ? (
                        <div className="rg-success">
                            <span className="rg-success-icon">
                                <Icon size={32}>{I.check}</Icon>
                            </span>
                            <h1 id="rg-title">
                                {isVerificationStep
                                    ? "ยืนยันอีเมลสำเร็จ"
                                    : "สมัครสมาชิกสำเร็จ"}
                            </h1>
                            <p>
                                พร้อมเริ่มต้นเส้นทางการเรียนรู้ของคุณแล้ว
                            </p>
                            {statusBoxes}
                            <Link className="rg-submit" to="/login">
                                ไปหน้าเข้าสู่ระบบ
                                <Icon size={18}>{I.arrow}</Icon>
                            </Link>
                        </div>
                    ) : !isVerificationStep ? (
                        <form
                            className="rg-form"
                            onSubmit={handleRegister}
                            noValidate
                        >
                            <div className="rg-heading">
                                <span className="rg-eyebrow">START YOUR JOURNEY</span>
                                <h1 id="rg-title">สร้างบัญชีของคุณ</h1>
                                <p>เริ่มเรียนรู้และฝึกเขียนโค้ดไปด้วยกัน</p>
                            </div>
                              <div className="rg-grid">
                            <div className="rg-field">
                                <label htmlFor="name">ชื่อผู้ใช้งาน</label>
                                <div className="rg-input">
                                    <Icon>{I.user}</Icon>
                                    <input
                                        id="name"
                                        autoComplete="nickname"
                                        type="text"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        //placeholder="ชื่อที่ต้องการให้เราเรียก"
                                        
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="rg-field">
                                <label htmlFor="email">อีเมล</label>
                                <div className="rg-input">
                                    <Icon>{I.mail}</Icon>
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        //placeholder="example@email.com"
                                        autoComplete="username"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="rg-field">
                                <label htmlFor="password">รหัสผ่าน</label>
                                <div className="rg-input">
                                    <Icon>{I.lock}</Icon>
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        //placeholder="อย่างน้อย 8 ตัวอักษร"
                                        autoComplete="new-password"
                                        aria-describedby="rg-password-help"
                                        disabled={loading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="rg-eye"
                                        onClick={() =>
                                            setShowPassword((current) => !current)
                                        }
                                        disabled={loading}
                                        aria-label={
                                            showPassword
                                                ? "ซ่อนรหัสผ่าน"
                                                : "แสดงรหัสผ่าน"
                                        }
                                        aria-pressed={showPassword}
                                    >
                                        <Icon size={18}>
                                            {showPassword ? I.eyeOff : I.eye}
                                        </Icon>
                                    </button>
                                </div>
                                <p className="rg-help" id="rg-password-help">
                                    ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษร
                                </p>
                            </div>
                            <div className="rg-field">
                                <label htmlFor="confirmPassword">
                                    ยืนยันรหัสผ่าน
                                </label>
                                <div className="rg-input">
                                    <Icon>{I.lock}</Icon>
                                    <input
                                        id="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        value={confirmPassword}
                                        onChange={(event) =>
                                            setConfirmPassword(event.target.value)
                                        }
                                        //placeholder="กรอกรหัสผ่านอีกครั้ง"
                                        autoComplete="new-password"
                                        disabled={loading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="rg-eye"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (current) => !current
                                            )
                                        }
                                        disabled={loading}
                                        aria-label={
                                            showConfirmPassword
                                                ? "ซ่อนยืนยันรหัสผ่าน"
                                                : "แสดงยืนยันรหัสผ่าน"
                                        }
                                        aria-pressed={showConfirmPassword}
                                    >
                                        <Icon size={18}>
                                            {showConfirmPassword ? I.eyeOff : I.eye}
                                        </Icon>
                                    </button>
                                </div>
                            </div>
                              <div className="rg-field rg-full">
                                <label htmlFor="profileImage">
                                    รูปโปรไฟล์
                                    <span className="rg-optional">**ไม่บังคับ**</span>
                                </label>
                                <div className="rg-upload">
                                    <Icon size={20}>{I.upload}</Icon>
                                    <input
                                        id="profileImage"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleProfileImage}
                                        disabled={loading}
                                        aria-describedby="rg-image-help"
                                    />
                                </div>
                                <p className="rg-help" id="rg-image-help">
                                    JPG, PNG หรือ WEBP ไม่เกิน 2 MB
                                    หากไม่เลือกจะใช้รูปเริ่มต้น
                                </p>
                                {profileImage && (
                                    <p className="rg-selected-file">
                                        ไฟล์ที่เลือก: {profileImage.name}
                                    </p>
                                )}
                            </div>
                              </div>
                            {statusBoxes}
                            <button
                                type="submit"
                                className="rg-submit"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="rg-spinner" />
                                        กำลังลงทะเบียน...
                                    </>
                                ) : (
                                    <>
                                        สมัครสมาชิก
                                    </>
                                )}
                            </button>
                            <p className="rg-form-footer">
                                มีบัญชีอยู่แล้ว?{" "}
                                <Link to="/login">เข้าสู่ระบบ</Link>
                            </p>
                        </form>
                    ) : (
                        <form
                            className="rg-form rg-verify"
                            onSubmit={handleVerifyEmail}
                        >
                            <div className="rg-heading">
                                <span className="rg-mail-icon">
                                    <Icon size={27}>{I.mail}</Icon>
                                </span>
                                <span className="rg-eyebrow">ONE MORE STEP</span>
                                <h1 id="rg-title">ยืนยันอีเมลของคุณ</h1>
                                <p>กรอกรหัส OTP 6 หลักที่ส่งไปยัง</p>
                                <strong className="rg-email">{email}</strong>
                            </div>
                            <div
                                className={`rg-timer ${
                                    isOtpExpired ? "expired" : ""
                                }`}
                            >
                                {isOtpExpired ? (
                                    "รหัส OTP หมดอายุแล้ว"
                                ) : (
                                    <>
                                        รหัส OTP จะหมดอายุใน
                                        <b>{formatOtpTime(otpTimeLeft)}</b>
                                    </>
                                )}
                            </div>
                            
<div className="rg-field">
    <label htmlFor="verificationCode">
        รหัส OTP
    </label>

    <OtpBoxes
        id="verificationCode"
        value={verificationCode}
        onChange={setVerificationCode}
        disabled={busy}
        label="OTP สำหรับยืนยันอีเมล 6 หลัก"
    />
</div>

                            {statusBoxes}
                            <button
                                type="submit"
                                className="rg-submit"
                                disabled={busy}
                            >
                                {loading ? (
                                    <>
                                        <span className="rg-spinner" />
                                        กำลังยืนยัน...
                                    </>
                                ) : (
                                    <>
                                        ยืนยันอีเมล
                                        <Icon size={18}>{I.arrow}</Icon>
                                    </>
                                )}
                            </button>
                            <div className="rg-verify-actions">
                                <button
                                    type="button"
                                    onClick={handleResendOtp}
                                    disabled={!isOtpExpired || busy}
                                >
                                    {resendingOtp
                                        ? "กำลังส่งรหัสใหม่..."
                                        : isOtpExpired
                                          ? "ส่งรหัส OTP อีกครั้ง"
                                          : "ส่งรหัสอีกครั้งได้เมื่อ OTP หมดอายุ"}
                                </button>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => {
                                        setIsVerificationStep(false);
                                        setVerificationCode("");
                                        setOtpExpiresAt(null);
                                        setOtpTimeLeft(0);
                                        setMessage("");
                                        setError("");
                                    }}
                                >
                                    <Icon size={15}>{I.back}</Icon>
                                    กลับไปแก้ข้อมูล
                                </button>
                            </div>
                        </form>
                    )}
                                </section>
            </div>
        </AuthShell>
    );
}
/* ---------- Styles ---------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&display=swap');
body:has(.rg-v2) { margin:0; }
.rg-v2,.rg-v2 * { box-sizing:border-box; font-family:'Prompt',sans-serif; }
.rg-v2 {
 --ink:#19264e; --muted:#59658a; --accent:#335fc6; --card:#f9fbff; --field:#edf2fc; --line:#d5dff0;
 --primary:#254fa7; --primary-ink:#fff; --ease:cubic-bezier(.22,1,.36,1);
 position:relative; isolation:isolate; min-height:100vh; min-height:100svh; padding:30px max(28px,calc((100% - 1610px)/2)) 36px;
 overflow-x:clip; color:var(--ink); font-size:15px; line-height:1.8; color-scheme:light;
 background:radial-gradient(ellipse at 73% 79%,rgba(255,230,186,.78),transparent 25%),radial-gradient(ellipse at 66% 16%,rgba(164,191,239,.5),transparent 18%),linear-gradient(163deg,#1b47a0 0%,#2e69cf 43%,#82a9df 74%,#e2edff 100%);
}
.rg-v2.dark {
 --ink:#f3f2ff; --muted:#b7b8d7; --accent:#c0b2ff; --card:#202044; --field:#29294e; --line:#454568;
 --primary:#c8baf7; --primary-ink:#211e40; color-scheme:dark;
 background:radial-gradient(ellipse at 72% 83%,rgba(176,49,141,.65),transparent 30%),radial-gradient(ellipse at 100% 100%,rgba(86,45,164,.7),transparent 48%),linear-gradient(163deg,#090e29 0%,#101447 41%,#1b2174 68%,#403091 100%);
}
.rg-v2 :where(h1,h2,p) { margin:0; }
.rg-v2 a { color:inherit; text-decoration:none; }
.rg-v2 :where(button,input) { font:inherit; }
.rg-v2 :where(a,button) { -webkit-tap-highlight-color:transparent; }
.rg-v2 svg { flex-shrink:0; }
.rg-v2 :where(a,button,input):focus-visible { outline:3px solid var(--accent); outline-offset:4px; }
.rg-v2 .rg-nav :where(a,button):focus-visible { outline-color:#ffe68a; }
.rg-v2 button:disabled { cursor:not-allowed; opacity:.55; }
.rg-v2 ::selection { background:#8981d844; }
.rg-scenery { position:absolute; inset:0; z-index:-1; pointer-events:none; overflow:hidden; }
.rg-decor-token { position:absolute; white-space:nowrap; color:#c2ddff; opacity:.15; }
.dark .rg-decor-token { color:#b0a1ec; opacity:.12; }
.rg-nav {
 display:flex; align-items:center; justify-content:space-between; gap:20px; padding:12px 14px 12px 26px; min-height:78px;
 border:1px solid #ffffff47; border-radius:32px; background:#ffffff26; color:#fff; backdrop-filter:blur(22px); -webkit-backdrop-filter:blur(22px);
}
.dark .rg-nav { background:#dcdeff2e; }
.rg-brand { display:inline-flex; align-items:center; gap:14px; font-size:24px; font-weight:700; letter-spacing:-.7px; white-space:nowrap; }
.rg-brand-mark { display:grid; place-items:center; width:49px; height:49px; border-radius:17px; color:#2675e5; background:#fff; transition:transform .3s; }
.rg-brand:hover .rg-brand-mark { transform:rotate(-8deg); }
.rg-nav-actions { display:flex; align-items:center; gap:12px; }
.rg-back { display:inline-flex; align-items:center; gap:9px; padding:10px 20px; border-radius:99px; font-size:14px; transition:background .25s; }
.rg-back:hover { background:#ffffff20; }
.rg-theme { display:grid; place-items:center; width:50px; height:50px; padding:0; border:0; border-radius:50%; color:#fff; background:#ffffff33; cursor:pointer; transition:transform .3s,background .3s; }
.rg-theme:hover { transform:rotate(12deg); background:#ffffff44; }
.rg-theme:active { transform:scale(.95); }
.rg-layout { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,500px); align-items:center; gap:clamp(40px,6vw,110px); max-width:1400px; min-height:calc(100svh - 145px); margin:0 auto; padding:52px 20px 12px; }
.rg-story { min-width:0; color:#fff; animation:rg-enter .75s var(--ease) both; }
.rg-story-chip { display:inline-flex; align-items:center; gap:10px; padding:7px 16px; margin-bottom:24px; border:1px solid #ffffff40; border-radius:99px; background:#ffffff13; color:#fff; font-size:13px; }
.rg-story-chip > span { width:7px; height:7px; border-radius:50%; background:#ffc522; }
.rg-story h2 { color:#fff; font-size:clamp(34px,3.3vw,54px); font-weight:700; line-height:1.6; letter-spacing:-.8px; }
.rg-story-heading > p { margin-top:22px; color:#f0f4ff; font-size:16px; line-height:2; }
.rg-laptop { max-width:620px; width:100%; margin:26px 0 20px; }
.rg-laptop > svg { display:block; width:100%; height:auto; overflow:visible; }
.rg-laptop-shadow { fill:#dce3f3; opacity:.45; }
.dark .rg-laptop-shadow { fill:#c9a9df; opacity:.35; }
.rg-cube { animation:rg-float 6s ease-in-out infinite; }
.rg-cube-blue { animation-delay:-2s; } .rg-cube-yellow { animation-delay:-4s; } .rg-cube-pink { animation-delay:-1s; }
.rg-vector-lines path { stroke-dasharray:220; animation:rg-lines 6s ease-in-out infinite; }
.rg-vector-lines path:nth-child(2) { animation-delay:.15s; } .rg-vector-lines path:nth-child(3) { animation-delay:.3s; } .rg-vector-lines path:nth-child(4) { animation-delay:.45s; } .rg-vector-lines path:nth-child(5) { animation-delay:.6s; }
.rg-language-pills { display:inline-flex; flex-wrap:wrap; gap:24px; padding:14px 25px; border-radius:99px; background:#1f3d7373; }
.dark .rg-language-pills { background:#1520648c; }
.rg-language-pills > span { display:inline-flex; align-items:center; gap:10px; font-size:14px; font-weight:600; }
.rg-language-pills i { width:16px; height:16px; border-radius:6px; }
.rg-language-pills .html { background:#ff983d; } .rg-language-pills .css { background:#2fc0ed; } .rg-language-pills .js { background:#ffca27; }
.rg-story .rg-story-note { margin-top:16px; color:#edf2ff; font-size:13px; }
.rg-panel { min-width:0; width:100%; padding:34px 36px; border:1px solid #ffffff99; border-radius:30px; background:var(--card); box-shadow:0 24px 65px #111d5426; animation:rg-enter .75s var(--ease) .1s both; }
.dark .rg-panel { border-color:#ffffff29; box-shadow:0 24px 65px #08082030; }
.rg-progress { display:flex; align-items:center; gap:11px; margin-bottom:28px; color:var(--muted); }
.rg-progress > span { display:inline-flex; align-items:center; gap:8px; font-size:12px; white-space:nowrap; }
.rg-progress i { display:grid; place-items:center; width:27px; height:27px; border:1px solid var(--line); border-radius:50%; font-style:normal; font-size:12px; }
.rg-progress > b { flex:1; height:1px; background:var(--line); }
.rg-progress .active { color:var(--accent); }
.rg-progress .active i { color:var(--primary-ink); background:var(--primary); border-color:transparent; }
.rg-progress .done i { color:#246149; background:#dfefe5; border-color:transparent; }
.dark .rg-progress .done i { color:#b9e6cc; background:#30443f; }
.rg-form { display:flex; flex-direction:column; gap:18px; }
.rg-heading { margin-bottom:7px; }
.rg-eyebrow { display:block; margin-bottom:9px; color:var(--accent); font-size:11px; font-weight:500; letter-spacing:1.7px; }
.rg-heading h1,.rg-success h1 { font-size:30px; font-weight:600; line-height:1.5; }
.rg-heading p { margin-top:8px; color:var(--muted); font-size:14px; }
.rg-field { display:flex; flex-direction:column; gap:8px; min-width:0; }
.rg-field label { font-size:14px; font-weight:500; }
.rg-optional { margin-left:9px; color:red; font-size:14px; font-weight:400; }
.rg-input { display:flex; align-items:center; gap:11px; height:52px; padding:0 9px 0 15px; border:1px solid var(--line); border-radius:15px; color:var(--muted); background:var(--field); transition:border-color .25s,box-shadow .25s; }
.rg-input:focus-within { border-color:var(--accent); box-shadow:0 0 0 3px #7c8ad31a; color:var(--accent); }
.rg-input input { flex:1; min-width:0; width:100%; height:100%; padding:0; border:0; outline:0!important; color:var(--ink); background:transparent; font-size:15px; }
.rg-input input::placeholder { color:var(--muted); opacity:.85; }
.rg-input:has(input:disabled) { opacity:.65; }
.rg-input input:-webkit-autofill { -webkit-text-fill-color:var(--ink); transition:background-color 99999s ease-in-out 0s; }
.rg-eye { display:grid; place-items:center; flex-shrink:0; width:35px; height:35px; padding:0; border:0; border-radius:50%; color:var(--muted); background:transparent; cursor:pointer; }
.rg-eye:hover:not(:disabled) { background:#7d83bc1a; color:var(--accent); }
.rg-help { color:var(--muted); font-size:12px; line-height:1.85; }
.rg-upload { display:flex; align-items:center; gap:10px; padding:12px; border:1px dashed var(--line); border-radius:15px; color:var(--muted); background:var(--field); }
.rg-upload:focus-within { outline:2px solid var(--accent); outline-offset:3px; }
.rg-upload input { width:100%; min-width:0; color:var(--muted); font-size:12px; }
.rg-upload input::file-selector-button { padding:7px 10px; margin-right:10px; border:0; border-radius:9px; color:var(--ink); background:#7d83bc1a; font:inherit; cursor:pointer; }
.rg-selected-file { color:var(--accent); font-size:12px; overflow-wrap:anywhere; }
.rg-submit { display:inline-flex; align-items:center; justify-content:center; gap:10px; width:100%; min-height:54px; padding:13px 20px; border:0; border-radius:99px; color:var(--primary-ink)!important; background:var(--primary); font-size:15px; font-weight:600; cursor:pointer; transition:transform .25s,box-shadow .25s; }
.rg-submit:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 22px #10103b20; }
.rg-submit:active:not(:disabled) { transform:scale(.98); }
.rg-submit svg { transition:transform .25s; } .rg-submit:hover:not(:disabled) svg { transform:translateX(3px); }
.rg-form-footer { color:var(--muted); text-align:center; font-size:14px; }
.rg-form-footer a { margin-left:3px; color:var(--accent); font-weight:500; } .rg-form-footer a:hover { text-decoration:underline; }
.rg-alert { display:flex; align-items:flex-start; gap:9px; padding:12px 14px; border-radius:13px; font-size:13px; line-height:1.85; overflow-wrap:anywhere; }
.rg-alert svg { margin-top:3px; } .rg-alert.error { color:#a12e47; background:#fbe9ee; } .rg-alert.ok { color:#236149; background:#e3f2e9; }
.dark .rg-alert.error { color:#f5b5c4; background:#432c42; } .dark .rg-alert.ok { color:#b9e6cc; background:#2b403d; }
.rg-spinner { width:17px; height:17px; border:2px solid currentColor; border-right-color:transparent; border-radius:50%; animation:rg-spin .8s linear infinite; }
.rg-verify { gap:23px; padding:16px 0; }
.rg-verify .rg-heading { text-align:center; }
.rg-mail-icon,.rg-success-icon { display:grid; place-items:center; width:64px; height:64px; margin:0 auto 24px; border-radius:21px; color:var(--accent); background:var(--field); }
.rg-email { display:block; margin-top:10px; color:var(--accent); font-size:15px; font-weight:500; overflow-wrap:anywhere; }
.rg-timer { padding:13px; border-radius:14px; color:var(--accent); background:var(--field); text-align:center; font-size:14px; }
.rg-timer b { margin-left:8px; font-size:18px; font-weight:500; font-variant-numeric:tabular-nums; }
.rg-timer.expired { color:#a12e47; background:#fbe9ee; } .dark .rg-timer.expired { color:#f5b5c4; background:#432c42; }
.rg-otp { width:100%; height:68px; padding:0 10px; border:1px solid var(--line); border-radius:15px; color:var(--ink); background:var(--field); text-align:center; font-size:28px; letter-spacing:.4em; text-indent:.4em; font-variant-numeric:tabular-nums; }
.rg-otp::placeholder { color:var(--muted); opacity:.6; }
.rg-verify-actions { display:flex; flex-direction:column; align-items:center; gap:10px; }
.rg-verify-actions button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:40px; padding:8px 12px; border:0; border-radius:12px; color:var(--accent); background:transparent; font-size:13px; cursor:pointer; }
.rg-verify-actions button:hover:not(:disabled) { background:var(--field); }
.rg-success { display:flex; flex-direction:column; gap:22px; padding:30px 0; text-align:center; }
.rg-success-icon { margin-bottom:0; color:#357d5b; background:#e3f2e9; }
.dark .rg-success-icon { color:#b9e6cc; background:#2b403d; } .rg-success > p { color:var(--muted); font-size:14px; }
@keyframes rg-enter { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
@keyframes rg-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
@keyframes rg-lines { 0% { stroke-dashoffset:220; } 35%,85% { stroke-dashoffset:0; } 100% { stroke-dashoffset:220; } }
@keyframes rg-spin { to { transform:rotate(360deg); } }
@media(max-width:1100px) { .rg-layout { gap:45px; grid-template-columns:minmax(0,1fr) minmax(0,460px); padding-left:0; padding-right:0; } .rg-panel { padding:30px; } .rg-story h2 { font-size:36px; } .rg-story-heading > p { font-size:14px; } }
@media(max-width:850px) { .rg-v2 { padding:20px 24px 30px; } .rg-nav { min-height:70px; padding:10px 14px 10px 20px; } .rg-layout { grid-template-columns:minmax(0,1fr); gap:0; width:100%; max-width:500px; padding:36px 0 0; } .rg-story { display:none; } .rg-panel { padding:32px; } }
@media(max-width:480px) {
 .rg-v2 { padding:12px 12px 24px; } .rg-nav { min-height:60px; padding:8px 9px 8px 12px; gap:8px; border-radius:24px; }
 .rg-brand { font-size:19px; gap:8px; } .rg-brand-mark { width:35px; height:35px; border-radius:11px; } .rg-nav-actions { gap:5px; }
 .rg-theme { width:36px; height:36px; } .rg-back { font-size:12px; padding:8px; gap:6px; } .rg-back svg { width:14px; }
 .rg-layout { padding-top:24px; min-height:calc(100svh - 100px); } .rg-panel { padding:26px 22px; border-radius:25px; }
 .rg-heading h1,.rg-success h1 { font-size:26px; } .rg-input input { font-size:16px; } .rg-form { gap:17px; }
 .rg-progress { gap:8px; } .rg-progress > span { font-size:11px; } .rg-progress i { width:25px; height:25px; } .rg-heading p { font-size:13px; }
}
@media(max-width:360px) { .rg-back span { display:none; } .rg-panel { padding:24px 18px; } .rg-progress > span { font-size:10px; } }
@media(prefers-reduced-motion:reduce) { .rg-v2 *,.rg-v2 *::before,.rg-v2 *::after { animation:none!important; transition:none!important; } .rg-vector-lines path { stroke-dashoffset:0; } }
.ld-theme-image {
    display: block;
    width: 22px;
    height: 22px;
    object-fit: contain;
}
/* ================= Navbar: Floating Dock ================= */
.rg-dock {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}
.rg-dock-island {
    display: flex;
    align-items: center;
    padding: 6px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,.28);
    color: #fff;
    background: rgba(255,255,255,.16);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
    box-shadow: 0 12px 34px rgba(9,35,88,.14);
    transition: background .4s, border-color .4s, box-shadow .4s;
}
.rg-v2.dark .rg-dock-island {
    background: rgba(14,16,50,.6);
    border-color: rgba(255,255,255,.16);
    box-shadow: 0 12px 34px rgba(0,0,0,.3);
}

/* โลโก้ + ชื่อแบรนด์ (มุมซ้าย) */
.rg-dock-logo {
    gap: 12px;
    padding: 6px 22px 6px 6px;
    font-size: 22px;
    letter-spacing: -.6px;
    white-space: nowrap;
}
.rg-dock-logo b { font-weight: 700; }
.rg-dock-mark {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    color: #fff;
    background: linear-gradient(135deg, #38bdf8, #7c5cff);
    transition: transform .4s var(--ease);
}
.rg-dock-logo:hover .rg-dock-mark { transform: rotate(-10deg); }

/* ปุ่มกลับหน้าแรก (มุมขวา) */
.rg-dock-back {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-height: 46px;
    padding: 0 24px 0 20px;
    border-radius: 999px;
    font-size: 14px;
    white-space: nowrap;
    transition: background .25s, transform .3s var(--ease);
}
.rg-dock-back svg { transition: transform .3s var(--ease); }
.rg-dock-back:hover { background: rgba(255,255,255,.16); }
.rg-dock-back:hover svg { transform: translateX(-3px); }
.rg-dock-back:active { transform: scale(.96); }
.rg-v2 .rg-dock a:focus-visible { outline-color: #ffe68a; }

@media (max-width: 850px) {
    .rg-dock-logo { font-size: 20px; }
}
@media (max-width: 480px) {
    .rg-dock-island { padding: 5px; }
    .rg-dock-logo { gap: 9px; padding: 5px 16px 5px 5px; font-size: 18px; }
    .rg-dock-mark { width: 40px; height: 40px; }
    .rg-dock-back { min-height: 40px; padding: 0 16px 0 14px; font-size: 12px; }
}
@media (max-width: 360px) {
    .rg-dock-back span { display: none; }
    .rg-dock-back { padding: 0 14px; }
}
    
/* ===== Glass style (ใช้คู่กับ AuthShell) ===== */
.rg-v2.rg-glass {
    --ink:#fff; --muted:rgba(255,255,255,.78); --accent:#fff;
    --field:rgba(255,255,255,.07); --line:rgba(255,255,255,.24);
    --primary:rgba(255,255,255,.94); --primary-ink:#3a0f5e;
    width:min(100%,600px); min-height:0; padding:0; overflow:visible;
    background:none; color:#fff;
}
.rg-v2.rg-glass .rg-panel {
    padding:22px 28px 20px; border-radius:28px;
    max-height:calc(100svh - 94px); overflow:auto; scrollbar-width:none;
    background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02));
    border:1px solid rgba(255,255,255,.2);
    backdrop-filter:blur(14px) saturate(150%);
    -webkit-backdrop-filter:blur(14px) saturate(150%);
    box-shadow:0 24px 70px rgba(10,2,30,.28),inset 0 1px 0 rgba(255,255,255,.3);
    text-shadow:0 1px 8px rgba(20,5,40,.35);
}
.rg-v2.rg-glass .rg-panel::-webkit-scrollbar { display:none; }
.rg-v2.rg-glass input,
.rg-v2.rg-glass .rg-submit { text-shadow:none; }

/* กระชับให้พอดีหน้าจอ */
.rg-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.rg-full { grid-column:1/-1; }
.rg-v2.rg-glass .rg-form { gap:12px; }
.rg-v2.rg-glass .rg-eyebrow { display:none; }
.rg-v2.rg-glass .rg-progress { margin-bottom:12px; }
.rg-v2.rg-glass .rg-heading h1 { font-size:24px; }
.rg-v2.rg-glass .rg-input { height:44px; }
.rg-v2.rg-glass .rg-upload { padding:8px 12px; }
.rg-v2.rg-glass #rg-password-help { display:none; }
@media(max-width:640px) {
    .rg-grid { grid-template-columns:1fr; }
    .rg-v2.rg-glass .rg-panel { padding:18px; }
}
@media(max-height:700px) {
    .rg-v2.rg-glass .rg-panel { padding:16px 22px 14px; }
    .rg-v2.rg-glass .rg-form,.rg-grid { gap:8px; }
    .rg-v2.rg-glass .rg-input { height:40px; }
}
    .rg:not(.dark) .rg-form:not(.rg-verify) .rg-heading h1 {
    color: #ffffff;
}


/* OTP: Six individual input boxes */
.rg-otp-boxes {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 9px;
    width: 100%;
    max-width: 340px;
    margin: 4px auto 0;
}

.rg-otp-native {
    display: block;
    width: 100%;
    min-width: 0;
    aspect-ratio: 1 / 1;
    box-sizing: border-box;

    padding: 0;
    border: 1.5px solid var(--line);
    border-radius: 12px;

    background: var(--field);
    color: #ffffff;
    -webkit-text-fill-color: #ffffff;

    font-family: inherit;
    font-size: 23px;
    font-weight: 600;
    text-align: center;
    font-variant-numeric: tabular-nums;

    /* เคอร์เซอร์อยู่ภายในช่อง OTP */
    caret-color: #ffffff;

    outline: none !important;
    outline-offset: 0;
    box-shadow: none;
    cursor: text;

    transition:
        border-color .2s,
        box-shadow .2s;
}

/* ป้องกันกรอบ Focus สี่เหลี่ยมจาก CSS ส่วนกลาง */
.rg-v2 .rg-otp-native:focus,
.rg-v2 .rg-otp-native:focus-visible {
    outline: none !important;
    outline-offset: 0;
    border-color: #ffffff;
    box-shadow: 0 0 0 2px rgba(255,255,255,.2);
}

.rg-otp-native:disabled {
    opacity: .55;
    cursor: not-allowed;
}

@media (max-width: 380px) {
    .rg-otp-boxes {
        gap: 6px;
    }

    .rg-otp-native {
        border-radius: 9px;
        font-size: 20px;
    }
}


`;

export default Register;
