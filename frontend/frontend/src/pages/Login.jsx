import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useRef, useState } from "react";

import AuthShell, { AuthTabs } from "./AuthShell";

import { Link, useLocation, useNavigate } from "react-router-dom";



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

};



const decorTokens = ["function()", "const", "<div>", "{ }", "return", "</>", "let", "async"];



/* ---------- Left illustration ---------- */

function LoginIllustration() {

    return (

        <aside className="lg-story" aria-label="กลับมาเรียนรู้กับ Kodivana">

            <div className="lg-story-heading">

                <span className="lg-story-chip">

                    <span /> กลับมาสร้างสิ่งใหม่ไปด้วยกัน

                </span>



                <h2>

                    ก้าวต่อไปของคุณ

                    <br />

                    เริ่มจากโค้ดอีกบรรทัด

                </h2>



                <p>

                    กลับมาเรียนรู้ ทดลอง และฝึกฝนต่อ

                    <br />

                    ทุกครั้งที่ลงมือทำ คืออีกก้าวของการพัฒนา

                </p>

            </div>



            <div className="lg-laptop" aria-hidden="true">

                <svg viewBox="0 0 720 480" fill="none">

                    <ellipse className="lg-laptop-shadow" cx="360" cy="422" rx="342" ry="48" />

                    <path d="m145 176-60-61m451 48 69-63M160 362l-60 25m435-42 95 25" stroke="#C6CEF4" strokeWidth="2" strokeDasharray="4 7" />

                    <path d="M130 359H565L628 394H82L130 359Z" fill="#DCD9FF" />

                    <rect x="303" y="372" width="114" height="10" rx="5" fill="#ACA9ED" />

                    <rect x="144" y="67" width="388" height="285" rx="21" fill="#1C204A" stroke="#A5A5D1" strokeWidth="2" />

                    <g className="lg-vector-lines" strokeWidth="11" strokeLinecap="round">

                        <path d="M180 108H295" stroke="#A78AFA" />

                        <path d="M208 144H412" stroke="#32BEEE" />

                        <path d="M208 180H335" stroke="#F070BE" />

                        <path d="M180 216H345" stroke="#FFC522" />

                        <path d="M208 252H305" stroke="#2BCF97" />

                    </g>

                    <g className="lg-cube lg-cube-orange"><path d="M30 94 91 55 152 94 91 133Z" fill="#FFC48E"/><path d="M30 94 91 133V209L30 170Z" fill="#FF9539"/><path d="M91 133 152 94V170L91 209Z" fill="#DA7519"/></g>

                    <g className="lg-cube lg-cube-blue"><path d="M550 59 598 30 646 59 598 89Z" fill="#8DDCFC"/><path d="M550 59 598 89V149L550 119Z" fill="#34BCEC"/><path d="M598 89 646 59V119L598 149Z" fill="#1D93CD"/></g>

                    <g className="lg-cube lg-cube-yellow"><path d="M576 321 632 286 688 321 632 357Z" fill="#FFE68A"/><path d="M576 321 632 357V426L576 391Z" fill="#FFC323"/><path d="M632 357 688 321V391L632 426Z" fill="#D99E05"/></g>

                    <g className="lg-cube lg-cube-pink"><path d="M113 350 143 332 173 350 143 369Z" fill="#F9A1D4"/><path d="M113 350 143 369V407L113 388Z" fill="#ED48A6"/><path d="M143 369 173 350V388L143 407Z" fill="#BC1467"/></g>

                </svg>

            </div>

            <div className="lg-language-pills">

                <span><i className="html" /> HTML</span>

                <span><i className="css" /> CSS</span>

                <span><i className="js" /> JavaScript</span>

            </div>



            <p className="lg-story-note">

                เรียนทีละนิด ฝึกอีกสักหน่อย แล้วคุณจะทำได้มากกว่าเดิม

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

        // รองรับการพิมพ์หรือวาง OTP หลายตัว
        for (let i = 0; i < digits.length && index + i < 6; i++) {
            chars[index + i] = digits[i];
        }

        onChange(chars.join("").trimEnd());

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
        <div className="lg-otp-boxes">
            {Array.from({ length: 6 }, (_, index) => (
                <input
                    key={index}
                    ref={(element) => {
                        inputRefs.current[index] = element;
                    }}
                    className="lg-otp-native"
                    type="text"
                    inputMode="numeric"
                    autoComplete={
                        index === 0 ? "one-time-code" : "off"
                    }
                    maxLength={1}
                    value={value[index] || ""}
                    onChange={(event) => updateDigit(index, event)}
                    onPaste={(event) => handlePaste(index, event)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    aria-label={`${label} ช่องที่ ${index + 1}`}
                    disabled={disabled}
                    required
                />
            ))}
        </div>
    );
}



/* ---------- Login ---------- */

function Login() {

    const navigate = useNavigate();

    const { state } = useLocation();

    const [mode, setMode] = useState('login');

    const [email, setEmail] = useState(() =>

    typeof state?.registeredEmail === "string"

        ? state.registeredEmail.trim()

        : ""

);

    const [password, setPassword] = useState('');

    const [code, setCode] = useState('');
    const [challengeId, setChallengeId] = useState(null);

    const [newPassword, setNewPassword] = useState('');

    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);

    const [message, setMessage] = useState('');

    const [error, setError] = useState('');

    const [loading, setLoading] = useState(false);

    const busyRef = useRef(false);

    const [retryAt, setRetryAt] = useState(0);

    const [now, setNow] = useState(Date.now());

    const cooldown = Math.max(0, Math.ceil((retryAt - now) / 1000));

    const API = API_BASE_URL;

    const [theme] = useState(() => {

        try { return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'; }

        catch { return 'light'; }

    });

    const isDark = theme === 'dark';

    useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);

    useEffect(() => {

        if (!retryAt) return;

        const interval = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(interval);

    }, [retryAt]);

    function changeMode(next) {

        if (busyRef.current) return;

        setChallengeId(null);
        setMode(next); setError(''); setMessage(''); setShowPassword(false);

        setPassword(''); setNewPassword(''); setConfirmPassword(''); setCode('');

    }

    async function post(path, body) {

        const response = await fetch(`${API}/api/auth/${path}`, {

            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)

        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) throw new Error(data.message || 'ไม่สามารถดำเนินการได้ กรุณาลองใหม่');

        return data;

    }

    async function requestOtp() {

        const data = await post('forgot-password', { email: email.trim() });

        setCode(''); setMode('reset'); setMessage(data.message);

        setNow(Date.now()); setRetryAt(Date.now() + (data.retryAfter || 60) * 1000);

    }

    async function handleSubmit(event) {

        event.preventDefault();

        if (busyRef.current) return;

        setError(''); setMessage('');

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

            setError('กรุณากรอกอีเมลให้ถูกต้อง'); return;

        }

        if (mode === 'login' && !password) { setError('กรุณากรอกรหัสผ่าน'); return; }

        if (mode === 'request' && cooldown) {

            setError(`กรุณารออีก ${cooldown} วินาทีก่อนขอรหัสใหม่`); return;

        }

        if ((mode === 'reset' || mode === 'admin-otp') && !/^\d{6}$/.test(code)) {
            setError('กรุณากรอก OTP 6 หลัก');
            return;
        }

        if (mode === 'reset') {

            if (newPassword.length < 8 || newPassword.length > 128) {

                setError('รหัสผ่านใหม่ต้องมีความยาว 8–128 ตัวอักษร'); return;

            }

            if (newPassword !== confirmPassword) { setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน'); return; }

        }

        busyRef.current = true; setLoading(true);

        try {

            if (mode === 'request') { await requestOtp(); return; }

            if (mode === 'reset') {

                const data = await post('reset-password', { email: email.trim(), code, newPassword });

                setMode('login'); setPassword(''); setNewPassword(''); setConfirmPassword(''); setCode('');

                setShowPassword(false); setMessage(data.message); return;

            }

            const data = mode === 'admin-otp'
                ? await post('login/admin-otp', { challengeId, code })
                : await post('login', { email: email.trim(), password });

            if (mode === 'login' && data.adminOtpRequired === true && data.challengeId) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setChallengeId(data.challengeId);
                setPassword('');
                setShowPassword(false);
                setCode('');
                setMode('admin-otp');
                return;
            }

            if (!data.token || !data.user) throw new Error('ข้อมูลยืนยันการเข้าสู่ระบบไม่ครบ กรุณาลองใหม่');

            localStorage.setItem('token', data.token);

            localStorage.setItem('user', JSON.stringify(data.user));

            navigate(data.user.role === 'admin' ? '/admin' : '/user-home');

        } catch (err) {

            setError(err.message || 'ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่');

        } finally { busyRef.current = false; setLoading(false); }

    }

    async function resend() {

        if (busyRef.current || cooldown) return;

        busyRef.current = true; setLoading(true); setError(''); setMessage('');

        try { await requestOtp(); }

        catch (err) { setError(err.message || 'ขอรหัสใหม่ไม่สำเร็จ'); }

        finally { busyRef.current = false; setLoading(false); }

    }

    const title = mode === 'login' ? 'ยินดีต้อนรับกลับมา' : mode === 'request' ? 'ลืมรหัสผ่าน?' : mode === 'admin-otp' ? 'ยืนยันการเข้าสู่ระบบผู้ดูแล' : 'ตั้งรหัสผ่านใหม่';

    const subtitle = mode === 'login' ? 'เข้าสู่ระบบเพื่อเรียนรู้และฝึกเขียนโค้ดต่อ'

        : mode === 'request' ? 'กรอกอีเมลที่สมัครไว้ เพื่อรับรหัส OTP'

        : mode === 'admin-otp' ? 'กรอก OTP ที่ส่งไปยังอีเมลบัญชีแอดมิน รหัสมีอายุ 5 นาที'
        : 'กรอก OTP จากอีเมล รหัสมีอายุ 10 นาที แล้วตั้งรหัสผ่านใหม่';

    return (

        <AuthShell isDark={isDark}>

            <div className={`lg lg-v2 lg-glass ${isDark ? 'dark' : ''}`}>

                <style>{css}</style>

                <section className="lg-panel" aria-labelledby="lg-title">

                    <AuthTabs active="login" />

                    <form className="lg-form" onSubmit={handleSubmit} noValidate>

                        <div className="lg-heading"><h1 id="lg-title" className={mode === "login" ? "lg-login-title" : undefined}>

    {title}

</h1><p>{subtitle}</p></div>

                        <div className="lg-field">

                            <label htmlFor="login-email">อีเมล</label>

                            <div className="lg-input">

                                <Icon>{I.mail}</Icon>

    <input

    id="login-email"

    name="email"

    type="email"

    maxLength={254}

    value={email}

    onChange={event => setEmail(event.target.value)}

    placeholder="example@email.com"

    autoComplete="username"

    autoCapitalize="none"

    spellCheck={false}

    disabled={loading}

    readOnly={mode === "reset" || mode === "admin-otp"}

    required

/>

                            </div>

                        </div>

                        {mode === 'login' && (

                            <>

                                <div className="lg-field">

                                    <label htmlFor="login-password">รหัสผ่าน</label>

                                    <div className="lg-input">

                                        <Icon>{I.lock}</Icon>

                                        <input id="login-password" name="password" type={showPassword ? 'text' : 'password'}

                                            value={password} onChange={event => setPassword(event.target.value)}

                                            placeholder="รหัสผ่านของคุณ" autoComplete="current-password" disabled={loading} required />

                                        <button type="button" className="lg-eye" onClick={() => setShowPassword(v => !v)}

                                            disabled={loading} aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'} aria-pressed={showPassword}>

                                            <Icon size={18}>{showPassword ? I.eyeOff : I.eye}</Icon>

                                        </button>

                                    </div>

                                </div>

                                <div className="lg-reset-actions">

                                    <button type="button" className="lg-reset-link" disabled={loading} onClick={() => changeMode('request')}>ลืมรหัสผ่าน?</button>

                                </div>

                            </>

                        )}

                        
                        {mode === 'admin-otp' && (
                        <div className="lg-field">
                        <label htmlFor="admin-otp">OTP 6 หลัก</label>

                    <OtpBoxes
                    id="admin-otp"
                    value={code}
                    onChange={setCode}
                    disabled={loading}
                    label="OTP สำหรับยืนยันการเข้าสู่ระบบผู้ดูแล 6 หลัก"
                    />
                    </div>
                        )}


                        {mode === 'reset' && (

                            <>

                                
                                    <div className="lg-field">
                                    <label htmlFor="reset-otp">OTP 6 หลัก</label>
                                    <OtpBoxes
                                    id="reset-otp"
                                    value={code}
                                    onChange={setCode}
                                    disabled={loading}
                                    label="OTP สำหรับตั้งรหัสผ่านใหม่ 6 หลัก"
                                    />
                                    </div>
    


                                <div className="lg-field">

                                    <label htmlFor="reset-password">รหัสผ่านใหม่</label>

                                    <div className="lg-input">

                                        <Icon>{I.lock}</Icon>

                                        <input id="reset-password" name="newPassword" type={showPassword ? 'text' : 'password'}

                                            autoComplete="new-password" value={newPassword} maxLength={128}

                                            onChange={event => setNewPassword(event.target.value)} placeholder="8–128 ตัวอักษร" disabled={loading} required />

                                        <button type="button" className="lg-eye" disabled={loading} onClick={() => setShowPassword(v => !v)}

                                            aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'} aria-pressed={showPassword}>

                                            <Icon size={18}>{showPassword ? I.eyeOff : I.eye}</Icon>

                                        </button>

                                    </div>

                                </div>

                                <div className="lg-field">

                                    <label htmlFor="reset-confirm">ยืนยันรหัสผ่านใหม่</label>

                                    <div className="lg-input">

                                        <Icon>{I.lock}</Icon>

                                        <input id="reset-confirm" name="confirmPassword" type={showPassword ? 'text' : 'password'}

                                            autoComplete="new-password" value={confirmPassword} maxLength={128}

                                            onChange={event => setConfirmPassword(event.target.value)} placeholder="กรอกรหัสผ่านใหม่อีกครั้ง" disabled={loading} required />

                                    </div>

                                </div>

                                <div className="lg-reset-actions">

                                    <button type="button" className="lg-reset-link" disabled={loading || cooldown > 0} onClick={resend}>

                                        {cooldown > 0 ? `ขอ OTP ใหม่ได้ใน ${cooldown} วินาที` : 'ส่ง OTP ใหม่'}

                                    </button>

                                    <button type="button" className="lg-reset-link" disabled={loading} onClick={() => changeMode('request')}>เปลี่ยนอีเมล</button>

                                </div>

                            </>

                        )}

                        {error && <div className="lg-alert error" role="alert"><Icon size={18}>{I.alert}</Icon><span>{error}</span></div>}

                        {message && <div className="lg-alert ok" role="status"><Icon size={18}>{I.check}</Icon><span>{message}</span></div>}

                        <button type="submit" className="lg-submit" disabled={loading || (mode === 'request' && cooldown > 0)}>

                            {loading ? <><span className="lg-spinner" />กำลังดำเนินการ...</>

                                : mode === 'login' ? 'เข้าสู่ระบบ' : mode === 'request' ? (cooldown > 0 ? `รอ ${cooldown} วินาที` : 'ส่ง OTP ทางอีเมล') : mode === 'admin-otp' ? 'ยืนยัน OTP และเข้าสู่ระบบ' : 'บันทึกรหัสผ่านใหม่'}

                        </button>

                        {mode !== 'login' && <button type="button" className="lg-reset-back" disabled={loading} onClick={() => changeMode('login')}>กลับไปเข้าสู่ระบบ</button>}

                    </form>

                </section>

            </div>

        </AuthShell>

    );

}



/* ---------- Styles ---------- */

const css = `

.lg-reset-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:10px 18px; }

.lg-reset-link,.lg-reset-back { padding:2px 0; border:0; background:transparent; color:var(--accent); font:inherit; cursor:pointer; }

.lg-reset-link:hover,.lg-reset-back:hover { text-decoration:underline; }

.lg-reset-link:disabled,.lg-reset-back:disabled { opacity:.55; cursor:default; }

.lg-reset-back { display:block; margin:12px auto 0; text-align:center; }

.lg-reset-link:focus-visible,.lg-reset-back:focus-visible { outline:2px solid var(--accent); outline-offset:4px; border-radius:4px; }



@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&display=swap');

body:has(.lg-v2) { margin:0; }

.lg-v2,.lg-v2 * { box-sizing:border-box; font-family:'Prompt',sans-serif; }

.lg-v2 {

 --ink:#19264e; --muted:#59658a; --accent:#335fc6; --card:#f9fbff; --field:#edf2fc; --line:#d5dff0;

 --primary:#254fa7; --primary-ink:#fff; --ease:cubic-bezier(.22,1,.36,1);

 position:relative; isolation:isolate; min-height:100vh; min-height:100svh; padding:30px max(28px,calc((100% - 1610px)/2)) 36px;

 overflow-x:clip; color:var(--ink); font-size:15px; line-height:1.8; color-scheme:light;

 background:radial-gradient(ellipse at 73% 79%,rgba(255,230,186,.78),transparent 25%),radial-gradient(ellipse at 66% 16%,rgba(164,191,239,.5),transparent 18%),linear-gradient(163deg,#1b47a0 0%,#2e69cf 43%,#82a9df 74%,#e2edff 100%);

}

.lg-v2.dark {

 --ink:#f3f2ff; --muted:#b7b8d7; --accent:#c0b2ff; --card:#202044; --field:#29294e; --line:#454568;

 --primary:#c8baf7; --primary-ink:#211e40; color-scheme:dark;

 background:radial-gradient(ellipse at 72% 83%,rgba(176,49,141,.65),transparent 30%),radial-gradient(ellipse at 100% 100%,rgba(86,45,164,.7),transparent 48%),linear-gradient(163deg,#090e29 0%,#101447 41%,#1b2174 68%,#403091 100%);

}

.lg-v2 :where(h1,h2,p) { margin:0; }

.lg-v2 a { color:inherit; text-decoration:none; }

.lg-v2 :where(button,input) { font:inherit; }

.lg-v2 :where(a,button) { -webkit-tap-highlight-color:transparent; }

.lg-v2 svg { flex-shrink:0; }

.lg-v2 :where(a,button,input):focus-visible { outline:3px solid var(--accent); outline-offset:4px; }

.lg-v2 .lg-nav :where(a,button):focus-visible { outline-color:#ffe68a; }

.lg-v2 button:disabled { cursor:not-allowed; opacity:.55; }

.lg-v2 ::selection { background:#8981d844; }

.lg-scenery { position:absolute; inset:0; z-index:-1; pointer-events:none; overflow:hidden; }

.lg-decor-token { position:absolute; white-space:nowrap; color:#c2ddff; opacity:.15; }

.dark .lg-decor-token { color:#b0a1ec; opacity:.12; }

.lg-nav {

 display:flex; align-items:center; justify-content:space-between; gap:20px; padding:12px 14px 12px 26px; min-height:78px;

 border:1px solid #ffffff47; border-radius:32px; background:#ffffff26; color:#fff; backdrop-filter:blur(22px); -webkit-backdrop-filter:blur(22px);

}

.dark .lg-nav { background:#dcdeff2e; }

.lg-brand { display:inline-flex; align-items:center; gap:14px; font-size:24px; font-weight:700; letter-spacing:-.7px; white-space:nowrap; }

.lg-brand-mark { display:grid; place-items:center; width:49px; height:49px; border-radius:17px; color:#2675e5; background:#fff; transition:transform .3s; }

.lg-brand:hover .lg-brand-mark { transform:rotate(-8deg); }

.lg-nav-actions { display:flex; align-items:center; gap:12px; }

.lg-back { display:inline-flex; align-items:center; gap:9px; padding:10px 20px; border-radius:99px; font-size:14px; transition:background .25s; }

.lg-back:hover { background:#ffffff20; }

.lg-theme { display:grid; place-items:center; width:50px; height:50px; padding:0; border:0; border-radius:50%; color:#fff; background:#ffffff33; cursor:pointer; transition:transform .3s,background .3s; }

.lg-theme:hover { transform:rotate(12deg); background:#ffffff44; }

.lg-theme:active { transform:scale(.95); }

.lg-layout { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,500px); align-items:center; gap:clamp(40px,6vw,110px); max-width:1400px; min-height:calc(100svh - 145px); margin:0 auto; padding:52px 20px 12px; }

.lg-story { min-width:0; color:#fff; animation:lg-enter .75s var(--ease) both; }

.lg-story-chip { display:inline-flex; align-items:center; gap:10px; padding:7px 16px; margin-bottom:24px; border:1px solid #ffffff40; border-radius:99px; background:#ffffff13; color:#fff; font-size:13px; }

.lg-story-chip > span { width:7px; height:7px; border-radius:50%; background:#ffc522; }

.lg-story h2 { color:#fff; font-size:clamp(34px,3.3vw,54px); font-weight:700; line-height:1.6; letter-spacing:-.8px; }

.lg-story-heading > p { margin-top:22px; color:#f0f4ff; font-size:16px; line-height:2; }

.lg-laptop { max-width:620px; width:100%; margin:26px 0 20px; }

.lg-laptop > svg { display:block; width:100%; height:auto; overflow:visible; }

.lg-laptop-shadow { fill:#dce3f3; opacity:.45; }

.dark .lg-laptop-shadow { fill:#c9a9df; opacity:.35; }

.lg-cube { animation:lg-float 6s ease-in-out infinite; }

.lg-cube-blue { animation-delay:-2s; } .lg-cube-yellow { animation-delay:-4s; } .lg-cube-pink { animation-delay:-1s; }

.lg-vector-lines path { stroke-dasharray:220; animation:lg-lines 6s ease-in-out infinite; }

.lg-vector-lines path:nth-child(2) { animation-delay:.15s; } .lg-vector-lines path:nth-child(3) { animation-delay:.3s; } .lg-vector-lines path:nth-child(4) { animation-delay:.45s; } .lg-vector-lines path:nth-child(5) { animation-delay:.6s; }

.lg-language-pills { display:inline-flex; flex-wrap:wrap; gap:24px; padding:14px 25px; border-radius:99px; background:#1f3d7373; }

.dark .lg-language-pills { background:#1520648c; }

.lg-language-pills > span { display:inline-flex; align-items:center; gap:10px; font-size:14px; font-weight:600; }

.lg-language-pills i { width:16px; height:16px; border-radius:6px; }

.lg-language-pills .html { background:#ff983d; } .lg-language-pills .css { background:#2fc0ed; } .lg-language-pills .js { background:#ffca27; }

.lg-story .lg-story-note { margin-top:16px; color:#edf2ff; font-size:13px; }

.lg-panel { min-width:0; width:100%; padding:34px 36px; border:1px solid #ffffff99; border-radius:30px; background:var(--card); box-shadow:0 24px 65px #111d5426; animation:lg-enter .75s var(--ease) .1s both; }

.dark .lg-panel { border-color:#ffffff29; box-shadow:0 24px 65px #08082030; }

.lg-form { display:flex; flex-direction:column; gap:18px; }

.lg-heading { margin-bottom:7px; }

.lg-eyebrow { display:block; margin-bottom:9px; color:var(--accent); font-size:11px; font-weight:500; letter-spacing:1.7px; }

.lg-heading p { margin-top:8px; color:var(--muted); font-size:14px; }

.lg-field { display:flex; flex-direction:column; gap:8px; min-width:0; }

.lg-field label { font-size:14px; font-weight:500; }

.lg-input { display:flex; align-items:center; gap:11px; height:52px; padding:0 9px 0 15px; border:1px solid var(--line); border-radius:15px; color:var(--muted); background:var(--field); transition:border-color .25s,box-shadow .25s; }

.lg-input:focus-within { border-color:var(--accent); box-shadow:0 0 0 3px #7c8ad31a; color:var(--accent); }

.lg-input input { flex:1; min-width:0; width:100%; height:100%; padding:0; border:0; outline:0!important; color:var(--ink); background:transparent; font-size:15px; }

.lg-input input::placeholder { color:var(--muted); opacity:.85; }

.lg-input:has(input:disabled) { opacity:.65; }

.lg-input input:-webkit-autofill { -webkit-text-fill-color:var(--ink); transition:background-color 99999s ease-in-out 0s; }

.lg-eye { display:grid; place-items:center; flex-shrink:0; width:35px; height:35px; padding:0; border:0; border-radius:50%; color:var(--muted); background:transparent; cursor:pointer; }

.lg-eye:hover:not(:disabled) { background:#7d83bc1a; color:var(--accent); }

.lg-submit { display:inline-flex; align-items:center; justify-content:center; gap:10px; width:100%; min-height:54px; padding:13px 20px; border:0; border-radius:99px; color:var(--primary-ink)!important; background:var(--primary); font-size:15px; font-weight:600; cursor:pointer; transition:transform .25s,box-shadow .25s; }

.lg-submit:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 22px #10103b20; }

.lg-submit:active:not(:disabled) { transform:scale(.98); }

.lg-submit svg { transition:transform .25s; } .lg-submit:hover:not(:disabled) svg { transform:translateX(3px); }

.lg-alert { display:flex; align-items:flex-start; gap:9px; padding:12px 14px; border-radius:13px; font-size:13px; line-height:1.85; overflow-wrap:anywhere; }

.lg-alert svg { margin-top:3px; } .lg-alert.error { color:#a12e47; background:#fbe9ee; } .lg-alert.ok { color:#236149; background:#e3f2e9; }

.dark .lg-alert.error { color:#f5b5c4; background:#432c42; } .dark .lg-alert.ok { color:#b9e6cc; background:#2b403d; }

.lg-spinner { width:17px; height:17px; border:2px solid currentColor; border-right-color:transparent; border-radius:50%; animation:lg-spin .8s linear infinite; }

@keyframes lg-enter { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }

@keyframes lg-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }

@keyframes lg-lines { 0% { stroke-dashoffset:220; } 35%,85% { stroke-dashoffset:0; } 100% { stroke-dashoffset:220; } }

@keyframes lg-spin { to { transform:rotate(360deg); } }

@media(max-width:1100px) { .lg-layout { gap:45px; grid-template-columns:minmax(0,1fr) minmax(0,460px); padding-left:0; padding-right:0; } .lg-panel { padding:30px; } .lg-story h2 { font-size:36px; } .lg-story-heading > p { font-size:14px; } }

@media(max-width:850px) { .lg-v2 { padding:20px 24px 30px; } .lg-nav { min-height:70px; padding:10px 14px 10px 20px; } .lg-layout { grid-template-columns:minmax(0,1fr); gap:0; width:100%; max-width:500px; padding:36px 0 0; } .lg-story { display:none; } .lg-panel { padding:32px; } }

@media(max-width:480px) {

 .lg-v2 { padding:12px 12px 24px; } .lg-nav { min-height:60px; padding:8px 9px 8px 12px; gap:8px; border-radius:24px; }

 .lg-brand { font-size:19px; gap:8px; } .lg-brand-mark { width:35px; height:35px; border-radius:11px; } .lg-nav-actions { gap:5px; }

 .lg-theme { width:36px; height:36px; } .lg-back { font-size:12px; padding:8px; gap:6px; } .lg-back svg { width:14px; }

 .lg-layout { padding-top:24px; min-height:calc(100svh - 100px); } .lg-panel { padding:26px 22px; border-radius:25px; }

}

@media(prefers-reduced-motion:reduce) { .lg-v2 *,.lg-v2 *::before,.lg-v2 *::after { animation:none!important; transition:none!important; } .lg-vector-lines path { stroke-dashoffset:0; } }

.ld-theme-image {

    display: block;

    width: 22px;

    height: 22px;

    object-fit: contain;

}

/* Login form follows the latest Register theme. */

.lg-heading h1 { font-size:30px; font-weight:600; line-height:1.5; }

.lg-welcome-mark { display:grid; place-items:center; width:60px; height:60px; margin-bottom:24px; border-radius:19px; color:var(--accent); background:var(--field); }

.lg-form { gap:22px; }

.lg-register { display:flex; align-items:center; justify-content:center; min-height:52px; padding:12px 20px; border:1px solid var(--line); border-radius:99px; color:var(--accent)!important; background:transparent; font-size:15px; font-weight:500; transition:background .25s,transform .25s; }

.lg-register:hover { background:var(--field); }

.lg-register:active { transform:scale(.98); }

@media(max-width:480px) { .lg-heading h1 { font-size:26px; } .lg-heading p { font-size:13px; } .lg-welcome-mark { width:54px; height:54px; margin-bottom:22px; border-radius:17px; } }



@media(max-width:480px) { .lg-input input { font-size:16px; } }

@media(max-width:360px) { .lg-back span { display:none; } .lg-panel { padding:24px 18px; } .lg-heading h1 { font-size:24px; } }



/* ================= Navbar: Floating Dock ================= */

.lg-dock {

    display: flex;

    align-items: center;

    justify-content: space-between;

    gap: 12px;

}

.lg-dock-island {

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

.lg-v2.dark .lg-dock-island {

    background: rgba(14,16,50,.6);

    border-color: rgba(255,255,255,.16);

    box-shadow: 0 12px 34px rgba(0,0,0,.3);

}



/* โลโก้ + ชื่อแบรนด์ (มุมซ้าย) */

.lg-dock-logo {

    gap: 12px;

    padding: 6px 22px 6px 6px;

    font-size: 22px;

    letter-spacing: -.6px;

    white-space: nowrap;

}

.lg-dock-logo b { font-weight: 700; }

.lg-dock-mark {

    display: grid;

    place-items: center;

    width: 46px;

    height: 46px;

    border-radius: 50%;

    color: #fff;

    background: linear-gradient(135deg, #38bdf8, #7c5cff);

    transition: transform .4s var(--ease);

}

.lg-dock-logo:hover .lg-dock-mark { transform: rotate(-10deg); }



/* ปุ่มกลับหน้าแรก (มุมขวา) */

.lg-dock-back {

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

.lg-dock-back svg { transition: transform .3s var(--ease); }

.lg-dock-back:hover { background: rgba(255,255,255,.16); }

.lg-dock-back:hover svg { transform: translateX(-3px); }

.lg-dock-back:active { transform: scale(.96); }

.lg-v2 .lg-dock a:focus-visible { outline-color: #ffe68a; }



@media (max-width: 850px) {

    .lg-dock-logo { font-size: 20px; }

}

@media (max-width: 480px) {

    .lg-dock-island { padding: 5px; }

    .lg-dock-logo { gap: 9px; padding: 5px 16px 5px 5px; font-size: 18px; }

    .lg-dock-mark { width: 40px; height: 40px; }

    .lg-dock-back { min-height: 40px; padding: 0 16px 0 14px; font-size: 12px; }

}

@media (max-width: 360px) {

    .lg-dock-back span { display: none; }

    .lg-dock-back { padding: 0 14px; }

}





/* ===== Glass style (ใช้คู่กับ AuthShell) ===== */

.lg-v2.lg-glass {

    --ink:#fff; --muted:rgba(255,255,255,.78); --accent:#fff;

    --field:rgba(255,255,255,.07); --line:rgba(255,255,255,.24);

    --primary:rgba(255,255,255,.94); --primary-ink:#3a0f5e;

    width:min(100%,420px); min-height:0; padding:0; overflow:visible;

    background:none; color:#fff;

}

.lg-v2.lg-glass .lg-panel {

    padding:22px 28px 20px; border-radius:28px;

    max-height:calc(100svh - 94px); overflow:auto; scrollbar-width:none;

    background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02));

    border:1px solid rgba(255,255,255,.2);

    backdrop-filter:blur(14px) saturate(150%);

    -webkit-backdrop-filter:blur(14px) saturate(150%);

    box-shadow:0 24px 70px rgba(10,2,30,.28),inset 0 1px 0 rgba(255,255,255,.3);

    text-shadow:0 1px 8px rgba(20,5,40,.35);

}

.lg-v2.lg-glass .lg-panel::-webkit-scrollbar { display:none; }

.lg-v2.lg-glass input,

.lg-v2.lg-glass .lg-submit { text-shadow:none; }

.lg-v2.lg-glass .lg-heading h1 { font-size:24px; }

.lg-v2.lg-glass .lg-form { gap:14px; }

.lg-v2.lg-glass .lg-input { height:44px; }

@media(max-width:480px) { .lg-v2.lg-glass .lg-panel { padding:18px; } }

.lg:not(.dark) .lg-login-title {

    color: #ffffff;

}



/* OTP: Six individual input boxes */
.lg-otp-boxes {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 9px;
    width: 100%;
    max-width: 340px;
    margin: 4px auto 0;
}

.lg-otp-native {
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
    caret-color: #ffffff;

    outline: none;
    box-shadow: none;
    cursor: text;

    transition:
        border-color .2s,
        box-shadow .2s;
}

/* เน้นเฉพาะช่องที่กำลังพิมพ์ */
.lg-otp-native:focus {
    border-color: #ffffff;
    outline: none !important;
    box-shadow: 0 0 0 2px rgba(255,255,255,.2);
}

.lg-otp-native:disabled {
    opacity: .55;
    cursor: not-allowed;
}

@media (max-width: 380px) {
    .lg-otp-boxes {
        gap: 6px;
    }

    .lg-otp-native {
        border-radius: 9px;
        font-size: 20px;
    }
}


`;



export default Login;
