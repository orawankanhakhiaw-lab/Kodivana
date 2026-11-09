import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- Icons ---------- */
const Icon = ({ children, size = 20 }) => (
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
    alert: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
        </>
    ),
    book: (
        <>
            <path d="M2 4h7a3 3 0 013 3v13a2 2 0 00-2-2H2z" />
            <path d="M22 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z" />
        </>
    ),
};

/* สีป้ายของแต่ละหมวด */
const getCategoryTone = (name) => {
    const key = String(name || "").toLowerCase();

    if (key === "html") return { cls: "html", short: "HTML" };
    if (key === "css") return { cls: "css", short: "CSS" };
    if (key === "javascript") return { cls: "js", short: "JS" };

    return { cls: "other", short: "CODE" };
};

function LessonList() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [lessons, setLessons] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /* ================= THEME ================= */
    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "light"
    );
    const isDark = theme === "dark";

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () =>
        setTheme((prev) => (prev === "light" ? "dark" : "light"));

    /* ================= FETCH ================= */
    useEffect(() => {
        const fetchLessons = async () => {
            try {
                setLoading(true);
                setError("");

                // ดึงหมวดหมู่ HTML / CSS / JavaScript
                const categoryResponse = await fetch(
                    `${API_BASE_URL}/api/categories`
                );

                if (!categoryResponse.ok) {
                    throw new Error("ไม่สามารถโหลดหมวดหมู่บทเรียนได้");
                }

                const categoryData = await categoryResponse.json();

                setCategories(categoryData);

                // ดึงบทเรียนของแต่ละหมวดหมู่
                const lessonResults = await Promise.all(
                    categoryData.map(async (category) => {
                        const response = await fetch(
                            `${API_BASE_URL}/api/categories/${category.id}/lessons`
                        );

                        if (!response.ok) {
                            throw new Error(
                                `ไม่สามารถโหลดบทเรียนของ ${category.name} ได้`
                            );
                        }

                        const data = await response.json();

                        return {
                            categoryId: category.id,
                            lessons: Array.isArray(data) ? data : [],
                        };
                    })
                );

                const lessonMap = {};

                lessonResults.forEach((item) => {
                    lessonMap[item.categoryId] = item.lessons;
                });

                setLessons(lessonMap);
            } catch (err) {
                console.error("Lesson List Error:", err);
                setError(
                    err.message || "เกิดข้อผิดพลาดในการโหลดข้อมูลบทเรียน"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchLessons();
    }, []);

    const totalLessons = categories.reduce(
        (sum, category) => sum + (lessons[category.id]?.length || 0),
        0
    );

    return (
        <div className={`hp ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            <div className="hp-in">
                {/* ===== Navbar ===== */}
                <header className="hp-nav">
                    <button
                        type="button"
                        className="hp-btn soft small"
                        onClick={() => navigate(-1)}
                    >
                        กลับ
                    </button>

                    <button
                        type="button"
                        className="hp-iconbtn"
                        onClick={toggleTheme}
                        aria-label="สลับโหมดสว่าง/มืด"
                        title={isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
                    >
                        <Icon>{isDark ? I.sun : I.moon}</Icon>
                    </button>
                </header>

                {/* ===== Header ===== */}
                <section className="hp-card hp-hero">
                    <div>
                        <span className="hp-chip">
                            <i /> Coding Learning
                        </span>
                        <h1>บทเรียนทั้งหมด</h1>
                        <p>ดูภาพรวมบทเรียนทั้งหมดที่มีในระบบ ทั้ง HTML, CSS และ JavaScript</p>
                    </div>

                    {!loading && !error && (
                        <div className="hp-total">
                            <b>{totalLessons}</b>
                            <span>บทเรียน</span>
                        </div>
                    )}
                </section>

                {/* ===== Loading ===== */}
                {loading && (
                    <div className="hp-card hp-state">
                        <div className="hp-spinner" />
                        กำลังโหลดบทเรียน...
                    </div>
                )}

                {/* ===== Error ===== */}
                {!loading && error && (
                    <div className="hp-card hp-error" role="alert">
                        <span className="hp-ico pink">
                            <Icon>{I.alert}</Icon>
                        </span>
                        <div>
                            <strong>ไม่สามารถโหลดบทเรียนได้</strong>
                            <p>{error}</p>
                        </div>
                    </div>
                )}

                {/* ===== Categories ===== */}
                {!loading && !error && (
                    <div className="hp-cats">
                        {categories.map((category) => {
                            const categoryLessons = lessons[category.id] || [];
                            const tone = getCategoryTone(category.name);

                            return (
                                <section className="hp-card hp-cat" key={category.id}>
                                    <div className="hp-cat-head">
                                        <span className={`hp-badge ${tone.cls}`}>
                                            {tone.short}
                                        </span>

                                        <div>
                                            <h2>{category.name}</h2>
                                            <p>{categoryLessons.length} บทเรียน</p>
                                        </div>
                                    </div>

                                    {categoryLessons.length > 0 ? (
                                        <ol className="hp-lessons">
                                            {categoryLessons.map((lesson, index) => {
                                                const number = lesson.order_index ?? index + 1;

                                                return (
                                                    <li key={lesson.id}>
                                                        <span className={`hp-no ${tone.cls}`}>
                                                            {String(number).padStart(2, "0")}
                                                        </span>

                                                        <div>
                                                            <small>บทที่ {number}</small>
                                                            <h3>{lesson.title}</h3>
                                                        </div>
                                                    </li>
                                                );
                                            })}
                                        </ol>
                                    ) : (
                                        <div className="hp-empty">
                                            <Icon size={22}>{I.book}</Icon>
                                            ยังไม่มีบทเรียนในหมวดนี้
                                        </div>
                                    )}
                                </section>
                            );
                        })}
                    </div>
                )}

                {/* ===== Footer note ===== */}
                {!loading && !error && categories.length > 0 && (
                    <p className="hp-note">
                        รายการด้านบนเป็นภาพรวมบทเรียนทั้งหมดในระบบ
                    </p>
                )}
            </div>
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
    --shadow: 0 10px 30px rgba(120,110,200,.12), 0 2px 6px rgba(120,110,200,.06);
    min-height: 100vh;
    padding: 20px 28px 48px;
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
    --shadow: 0 10px 30px rgba(0,0,0,.35);
    background:
        radial-gradient(900px 520px at 90% 0%, #2c2470 0%, transparent 60%),
        radial-gradient(800px 520px at 0% 40%, #14335a 0%, transparent 60%),
        radial-gradient(700px 500px at 100% 90%, #3a1a50 0%, transparent 60%),
        #12132e;
}
.hp, .hp * { box-sizing: border-box; }
.hp h1, .hp h2, .hp h3, .hp p { margin: 0; }
.hp-in { max-width: 1040px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }

/* Buttons */
.hp-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 50px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font: inherit; font-size: 15px; font-weight: 500; transition: transform .15s ease, box-shadow .15s ease;
}
.hp-btn:hover { transform: translateY(-2px); }
.hp-btn.small { height: 42px; padding: 0 20px; font-size: 14px; }
.hp-btn.soft { color: #5b4bc4; background: var(--soft); }
.hp.dark .hp-btn.soft { color: #d8ceff; }
.hp button:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

.hp-iconbtn {
    display: grid; place-items: center; width: 42px; height: 42px; padding: 0; border: 0; border-radius: 50%;
    cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
.hp.dark .hp-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.hp-iconbtn:hover { transform: translateY(-1px); }

/* Nav */
.hp-nav {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 10px 12px; border-radius: 999px; position: sticky; top: 12px; z-index: 30;
    background: var(--card); border: 1px solid var(--cardline);
    box-shadow: var(--shadow); backdrop-filter: blur(14px);
}

/* Cards */
.hp-card {
    background: var(--card); border: 1px solid var(--cardline); border-radius: 28px;
    box-shadow: var(--shadow); backdrop-filter: blur(14px);
}

.hp-hero { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 32px 36px; }
.hp-chip {
    display: inline-flex; align-items: center; gap: 10px; padding: 7px 16px; margin-bottom: 14px;
    border-radius: 999px; font-size: 13px; color: #5b4bc4; background: var(--soft);
}
.hp.dark .hp-chip { color: #c9baff; }
.hp-chip i { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 4px #d9f8ea; }
.hp.dark .hp-chip i { box-shadow: 0 0 0 4px rgba(16,185,129,.25); }
.hp-hero h1 {
    font-size: clamp(30px, 4.4vw, 46px); line-height: 1.25; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hp-hero p { margin-top: 10px; max-width: 560px; font-size: 15.5px; line-height: 1.75; color: var(--muted); }
.hp-total {
    display: flex; flex-direction: column; align-items: center; flex-shrink: 0; padding: 16px 28px; border-radius: 24px;
    background: linear-gradient(145deg, #ede4ff, #d9c8ff); color: #5b3fd0;
}
.hp.dark .hp-total { background: linear-gradient(145deg, #3a3478, #2f2a66); color: #d8ceff; }
.hp-total b { font-size: 38px; line-height: 1.1; font-weight: 700; }
.hp-total span { font-size: 13px; font-weight: 500; }

/* States */
.hp-state { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 48px; color: var(--muted); font-weight: 500; }
.hp-spinner { width: 36px; height: 36px; border: 4px solid var(--track); border-top-color: #8b5cf6; border-radius: 50%; animation: hp-spin .8s linear infinite; }
@keyframes hp-spin { to { transform: rotate(360deg); } }
.hp-error { display: flex; align-items: center; gap: 16px; padding: 22px 26px; }
.hp-error strong { display: block; font-size: 17px; font-weight: 600; color: #be185d; }
.hp.dark .hp-error strong { color: #ffb3d1; }
.hp-error p { margin-top: 2px; font-size: 14px; color: var(--muted); }
.hp-ico { display: grid; place-items: center; width: 46px; height: 46px; flex-shrink: 0; border-radius: 16px; }
.hp-ico.pink { background: linear-gradient(145deg, #ffe1ec, #ffc2d7); color: #ec4899; }

/* Categories */
.hp-cats { display: flex; flex-direction: column; gap: 24px; }
.hp-cat { overflow: hidden; }
.hp-cat-head { display: flex; align-items: center; gap: 16px; padding: 24px 32px; border-bottom: 1px solid var(--track); }
.hp-badge {
    display: grid; place-items: center; width: 56px; height: 56px; flex-shrink: 0; border-radius: 19px;
    color: #fff; font-size: 13px; font-weight: 700; box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 8px 16px rgba(120,110,200,.2);
}
.hp-badge.html { background: linear-gradient(145deg, #fdba74, #f97316); }
.hp-badge.css { background: linear-gradient(145deg, #5fd6fb, #0ea5e9); }
.hp-badge.js { background: linear-gradient(145deg, #fde047, #f59e0b); }
.hp-badge.other { background: linear-gradient(145deg, #c4b5fd, #8b5cf6); }
.hp-cat-head h2 { font-size: 24px; font-weight: 600; line-height: 1.3; }
.hp-cat-head p { margin-top: 2px; font-size: 13.5px; color: var(--muted); }

.hp-lessons { list-style: none; margin: 0; padding: 12px 20px 20px; display: flex; flex-direction: column; gap: 6px; }
.hp-lessons li { display: flex; align-items: center; gap: 16px; padding: 12px 14px; border-radius: 20px; transition: background .15s; }
.hp-lessons li:hover { background: var(--soft); }
.hp-no {
    display: grid; place-items: center; width: 46px; height: 46px; flex-shrink: 0; border-radius: 16px;
    font-size: 15px; font-weight: 600;
}
.hp-no.html { color: #c2410c; background: #ffedd5; }
.hp-no.css { color: #0369a1; background: #d9f3ff; }
.hp-no.js { color: #b45309; background: #fef3c7; }
.hp-no.other { color: #6d4de0; background: #ede4ff; }
.hp.dark .hp-no.html { color: #fdba74; background: rgba(249,115,22,.18); }
.hp.dark .hp-no.css { color: #7dd3fc; background: rgba(14,165,233,.18); }
.hp.dark .hp-no.js { color: #fcd34d; background: rgba(245,158,11,.18); }
.hp.dark .hp-no.other { color: #c9baff; background: rgba(139,92,246,.2); }
.hp-lessons li div { min-width: 0; }
.hp-lessons small { font-size: 12px; color: var(--muted); }
.hp-lessons h3 { margin-top: 1px; font-size: 17px; font-weight: 500; line-height: 1.5; }

.hp-empty { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 36px 20px; color: var(--muted); font-weight: 500; }
.hp-note { text-align: center; font-size: 13.5px; color: var(--muted); }

@media (prefers-reduced-motion: reduce) { .hp *, .hp-spinner { transition: none !important; animation: none !important; } }
@media (max-width: 720px) {
    .hp { padding: 12px 12px 36px; }
    .hp-hero { flex-direction: column; align-items: flex-start; padding: 24px; }
    .hp-cat-head { padding: 20px; }
    .hp-lessons { padding: 8px 10px 14px; }
    .hp-lessons h3 { font-size: 16px; }
}
`;

export default LessonList;