
import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = API_BASE_URL;

/* ---------- Icons ---------- */
function Icon({ children, size = 22 }) {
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

const icons = {
    code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />,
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
    play: <path d="m9 5 10 7-10 7V5Z" />,
    check: <path d="m5 12 4 4L19 6" />,
        home: <path d="M3 11 12 3l9 8M5 10v10h14V10" />,
    book: <path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8" />,
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
        </>
    ),
};

const defaultCategories = [
    {
        id: 1,
        name: "HTML",
        description:
            "เริ่มต้นสร้างโครงสร้างหน้าเว็บ เรียนรู้การใช้แท็ก ข้อความ รูปภาพ และลิงก์",
    },
    {
        id: 2,
        name: "CSS",
        description:
            "เติมสีสันและออกแบบเว็บไซต์ ฝึกจัดวางองค์ประกอบ ปรับฟอนต์ และตกแต่งหน้าเว็บ",
    },
    {
        id: 3,
        name: "JavaScript",
        description:
            "เพิ่มการโต้ตอบให้เว็บไซต์ เรียนรู้พื้นฐานการเขียนโปรแกรมและฝึกใช้งานจริง",
    },
];

const steps = [
    {
        title: "สมัครสมาชิกฟรี",
        description: "สร้างบัญชีเพื่อเริ่มต้นเส้นทางการเรียนรู้",
    },
    {
        title: "เลือกภาษาที่สนใจ",
        description: "เริ่มเรียน HTML, CSS หรือ JavaScript",
    },
    {
        title: "เรียนรู้ทีละขั้น",
        description: "อ่านบทเรียนและทำความเข้าใจตัวอย่างโค้ด",
    },
    {
        title: "ลงมือเขียนโค้ด",
        description: "ฝึกทำแบบฝึกหัด Basic และ Challenge",
    },
];

const navItems = [
    { id: "home", label: "หน้าแรก", icon: icons.home },
    { id: "courses", label: "หลักสูตร", icon: icons.book },
    { id: "how-it-works", label: "วิธีเรียน", icon: icons.play },
];

const demoLines = [
    { text: "<h1>", type: "tag" },
    { text: "  สวัสดี Coder!", type: "text" },
    { text: "</h1>", type: "tag" },
    { text: "<button>เริ่มเลย</button>", type: "tag" },
];

const demoCode = demoLines.map((line) => line.text).join("\n");

/* ---------- Decorative code and vector laptop ---------- */
const backgroundTokens = ["function()", "const", "let", "<div>", "</div>", "{ }", "async", "return", "<p>", "();", "import", "#id", ".class", "&&", "=>", "<h1>"];
function Landscape() {
    return <div className="hp-code-atmosphere" aria-hidden="true">
        {Array.from({ length: 58 }, (_, i) => <span key={i} style={{left: `${1 + ((i * 37) % 95)}%`, top: `${15 + ((i * 23) % 81)}%`, fontSize: `${12 + (i % 4) * 3}px`, opacity: .08 + (i % 4) * .035}}>{backgroundTokens[i % backgroundTokens.length]}</span>)}
    </div>;
}
function LaptopIllustration() {
    return <div className="hp-laptop">
        <svg className="hp-laptop-art" viewBox="0 0 720 480" fill="none" aria-hidden="true">
            <ellipse className="hp-laptop-shadow" cx="360" cy="422" rx="342" ry="54" />
            <path d="M145 176 85 115M536 163 605 100M160 362 100 387M535 345 630 370" stroke="#C6CEF4" strokeWidth="2" strokeDasharray="4 7" />
            <path d="M130 359H565L628 394H82L130 359Z" fill="#DCD9FF" />
            <rect x="303" y="372" width="114" height="10" rx="5" fill="#ACA9ED" />
            <g className="hp-cube hp-cube-orange"><path d="M30 94 91 55 152 94 91 133Z" fill="#FFC48E"/><path d="M30 94 91 133V209L30 170Z" fill="#FF9539"/><path d="M91 133 152 94V170L91 209Z" fill="#DA7519"/></g>
            <g className="hp-cube hp-cube-blue"><path d="M550 59 598 30 646 59 598 89Z" fill="#8DDCFC"/><path d="M550 59 598 89V149L550 119Z" fill="#34BCEC"/><path d="M598 89 646 59V119L598 149Z" fill="#1D93CD"/></g>
            <g className="hp-cube hp-cube-yellow"><path d="M576 321 632 286 688 321 632 357Z" fill="#FFE68A"/><path d="M576 321 632 357V426L576 391Z" fill="#FFC323"/><path d="M632 357 688 321V391L632 426Z" fill="#D99E05"/></g>
            <g className="hp-cube hp-cube-pink"><path d="M113 350 143 332 173 350 143 369Z" fill="#F9A1D4"/><path d="M113 350 143 369V407L113 388Z" fill="#ED48A6"/><path d="M143 369 173 350V388L143 407Z" fill="#BC1467"/></g>
        </svg>
        <div className="hp-laptop-screen"><CodePreview /></div>
    </div>;
}

/* ---------- Animated code / result ---------- */
function CodePreview() {
    const [charIndex, setCharIndex] = useState(0);
    const [scene, setScene] = useState("code");
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const media = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const update = () => setReducedMotion(media.matches);
        update();

        media.addEventListener("change", update);
        return () => media.removeEventListener("change", update);
    }, []);

    useEffect(() => {
        if (reducedMotion) return;

        let timer;

        if (scene === "result") {
            // แสดงผลลัพธ์ 3 วินาที แล้วกลับไปเริ่มพิมพ์ใหม่
            timer = window.setTimeout(() => {
                setCharIndex(0);
                setScene("code");
            }, 3000);
        } else if (charIndex < demoCode.length) {
            timer = window.setTimeout(
                () => setCharIndex((current) => current + 1),
                charIndex === 0 ? 450 : 55
            );
        } else {
            // พิมพ์เสร็จ พักเล็กน้อยก่อนเปลี่ยนฉาก
            timer = window.setTimeout(() => {
                setScene("result");
            }, 650);
        }

        return () => window.clearTimeout(timer);
    }, [charIndex, scene, reducedMotion]);

    const showResult = !reducedMotion && scene === "result";
    const visibleCode = reducedMotion
        ? demoCode
        : demoCode.slice(0, charIndex);

    const visibleLines = visibleCode.split("\n");

    return (
        <div
            className={`hp-editor ${showResult ? "is-result" : ""}`}
            role="img"
            aria-label="ตัวอย่างการเขียน HTML แสดงข้อความ สวัสดี Coder! และปุ่ม เริ่มเลย"
        >
            <div className="hp-editor-bar" aria-hidden="true">
                <div className="hp-editor-dots">
                    <i />
                    <i />
                    <i />
                </div>

                <span className="hp-editor-label">
                    {showResult ? "ผลลัพธ์บนหน้าเว็บ" : "practice.html"}
                </span>

                <span className="hp-editor-status">
                    <Icon size={12}>
                        {showResult ? icons.check : icons.code}
                    </Icon>
                    {showResult ? "Preview" : "HTML"}
                </span>
            </div>

            <div className="hp-editor-stage" aria-hidden="true">
                <div
                    className={`hp-editor-scene hp-code-scene ${
                        !showResult ? "is-active" : ""
                    }`}
                >
                    <div className="hp-illustrated-code">
                        {[.40, .69, .44, .55, .33].map((width, index) => (
                            <span key={index} style={{ width: `${width * 100}%`, transform: `scaleX(${reducedMotion ? 1 : Math.max(0, Math.min(1, (charIndex / demoCode.length) * 5 - index))})` }} />
                        ))}
                    </div>
                    <pre>
                        <code>
                            {demoLines.map((line, index) => (
                                <span className="hp-code-line" key={index}>
                                    <span className="hp-line-number">
                                        {index + 1}
                                    </span>

                                    <span
                                        className={
                                            line.type === "tag"
                                                ? "hp-code-tag"
                                                : "hp-code-text"
                                        }
                                    >
                                        {visibleLines[index] || ""}
                                        {!reducedMotion &&
                                            index ===
                                                visibleLines.length - 1 && (
                                                <span className="hp-caret" />
                                            )}
                                    </span>
                                </span>
                            ))}
                        </code>
                    </pre>
                </div>

                <div
                    className={`hp-editor-scene hp-result-scene ${
                        showResult ? "is-active" : ""
                    }`}
                >
                    <div className="hp-result-page">
                        <span className="hp-result-mark" aria-hidden="true">{"</>"}</span>
                        <span className="hp-result-heading">
                            สวัสดี <strong>Coder!</strong>
                        </span>
                        <span className="hp-result-button">เริ่มเลย</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* Animated navigation: each button owns its animation and cleanup. */
function AnimatedStart({ children, className = "", to = "/register" }) {
    const navigate = useNavigate();
    const [running, setRunning] = useState(false);
    const runningRef = useRef(false);
    const timerRef = useRef(null);
    useEffect(() => () => window.clearTimeout(timerRef.current), []);
    function start(event) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (runningRef.current) return;
        runningRef.current = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            navigate(to);
            return;
        }
        setRunning(true);
        timerRef.current = window.setTimeout(() => navigate(to), 2900);
    }
    return <Link to={to} onClick={start} className={`hp-start-animation ${className} ${running ? "is-running" : ""}`} aria-label={typeof children === "string" ? children : undefined} aria-busy={running}>
        <span className="hp-start-surface" aria-hidden="true" />
        <span className="hp-start-label">{children}<Icon size={20}>{icons.arrow}</Icon></span>
        <span className="hp-start-progress" aria-hidden="true" />
        <svg className="hp-start-check" viewBox="0 0 32 32" aria-hidden="true"><path d="m8 16 5 5 11-12" pathLength="1" /></svg>
        <span className="hp-start-status" role="status">{running ? "กำลังไปหน้าสมัครสมาชิก" : ""}</span>
    </Link>;
}

/* ---------- Home ---------- */
function CoursePreview({ category, onDismiss }) {
    const dialogRef = useRef(null);
    const [result, setResult] = useState({ status: "loading", lessons: [] });
    const [attempt, setAttempt] = useState(0);
    const categoryId = category.id;

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function loadLessons() {
            try {
                const response = await fetch(
                    `${API_BASE}/api/categories/preview/${encodeURIComponent(categoryId)}/lessons`,
                    { signal: controller.signal }
                );
                if (!response.ok) throw new Error("Unable to load lessons");
                const lessons = await response.json();
                if (!Array.isArray(lessons)) throw new Error("Unexpected lesson response");
                if (!controller.signal.aborted) {
                    setResult({ status: "ready", lessons });
                }
            } catch {
                if (!controller.signal.aborted) {
                    setResult({ status: "error", lessons: [] });
                }
            }
        }

        loadLessons();
        return () => controller.abort();
    }, [categoryId, attempt]);

    function dismiss() {
        dialogRef.current.close();
        onDismiss();
    }

    return (
        <dialog
            ref={dialogRef}
            className="hp-course-dialog"
            aria-labelledby="hp-course-dialog-title"
            onCancel={(event) => {
                event.preventDefault();
                dismiss();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) dismiss();
            }}
        >
            <div className="hp-course-dialog-inner">
                <header className="hp-course-dialog-head">
                    <div>
                        <span className="hp-course-dialog-kicker">หลักสูตร Kodivana</span>
                        <h2 id="hp-course-dialog-title">บทเรียน {category.name}</h2>
                    </div>
                    <button type="button" className="hp-course-dialog-close" aria-label="ปิดรายการบทเรียน" onClick={dismiss}>×</button>
                </header>

                <div className="hp-course-dialog-body">
                    {result.status === "loading" && <p role="status">กำลังโหลดหัวข้อบทเรียน…</p>}
                    {result.status === "error" && (
                        <div>
                            <p role="alert">โหลดหัวข้อบทเรียนไม่สำเร็จ</p>
                            <button
                                type="button"
                                className="hp-course-retry"
                                onClick={() => {
                                    setResult({ status: "loading", lessons: [] });
                                    setAttempt((previous) => previous + 1);
                                }}
                            >
                                ลองอีกครั้ง
                            </button>
                        </div>
                    )}
                    {result.status === "ready" && (result.lessons.length ? (
                        <ol className="hp-course-lesson-list">
                            {result.lessons.map((lesson, index) => (
                                <li key={lesson.id}>
                                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                                    {lesson.title}
                                </li>
                            ))}
                        </ol>
                    ) : <p role="status">ยังไม่มีหัวข้อบทเรียนในหลักสูตรนี้</p>)}
                </div>

                <footer className="hp-course-dialog-footer">
                    {category.is_published ? (
                        <>
                            <p>เข้าสู่ระบบเพื่ออ่านบทเรียนและทำแบบฝึกหัด</p>
                            <Link className="hp-course-preview-button" to="/login">เข้าเรียน</Link>
                        </>
                    ) : (
                        <p>หลักสูตรนี้เปิดให้ดูหัวข้อบทเรียน ขณะนี้ยังปิดการเข้าเรียน</p>
                    )}
                </footer>
            </div>
        </dialog>
    );
}

function Home() {
    const pageRef = useRef(null);
    const coursesRef = useRef(null);

    const [categories, setCategories] = useState([]);
    const [previewCategory, setPreviewCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("home");
    const [scrolled, setScrolled] = useState(false);

    const [theme, setTheme] = useState(() => {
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

        try {
            localStorage.setItem("theme", theme);
        } catch {
            // สลับโหมดได้แม้ไม่สามารถบันทึกลง localStorage
        }
    }, [theme]);

    useEffect(() => {
        const controller = new AbortController();

        async function loadCategories() {
            try {
                const response = await fetch(
                    `${API_BASE}/api/categories/preview`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("ไม่สามารถโหลดข้อมูลภาษาได้");
                }

                const data = await response.json();
                setCategories(Array.isArray(data) ? data : []);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Error fetching categories:", error);
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        loadCategories();
        return () => controller.abort();
    }, []);

    /* Navbar + zoom ตามตำแหน่งการเลื่อน */
    useEffect(() => {
        const media = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        let frameId = null;

        function updateScroll() {
            frameId = null;

            const page = pageRef.current;
            if (!page) return;

            setScrolled(window.scrollY > 32);

            let nextSection = "home";

            ["courses", "how-it-works"].forEach((id) => {
                const section = page.querySelector(`#${id}`);

                if (
                    section &&
                    section.getBoundingClientRect().top <=
                        window.innerHeight * 0.4
                ) {
                    nextSection = id;
                }
            });

            setActiveSection((current) =>
                current === nextSection ? current : nextSection
            );

            const courses = coursesRef.current;
            if (!courses) return;

            const rect = courses.getBoundingClientRect();
            const viewportHeight = window.innerHeight;

            // ซูมเต็มเมื่อศูนย์กลางหลักสูตรเข้าใกล้กลางจอ
            // และย่อกลับเมื่อเลื่อนออกไปด้านบนหรือด้านล่าง
            const distance = Math.abs(
                rect.top + rect.height / 2 - viewportHeight / 2
            );

            const range = (viewportHeight + rect.height) / 2;
            const progress = Math.max(
                0,
                Math.min(1, 1 - distance / range)
            );

            const scale = media.matches ? 1 : 0.955 + progress * 0.045;

            courses.style.setProperty("--course-scale", scale.toFixed(4));
        }

        function scheduleUpdate() {
            if (frameId !== null) return;
            frameId = window.requestAnimationFrame(updateScroll);
        }

        updateScroll();

        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        media.addEventListener("change", scheduleUpdate);

        return () => {
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            media.removeEventListener("change", scheduleUpdate);

            if (frameId !== null) {
                window.cancelAnimationFrame(frameId);
            }
        };
    }, [loading]);

    /* Reveal: รองรับการ์ดที่โหลดจาก API ภายหลัง */
    useEffect(() => {
        const page = pageRef.current;
        if (!page) return;

        const media = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const targets = page.querySelectorAll(
            ".hp-section-heading, .hp-course-entry, .hp-step-entry, .hp-bottom-cta"
        );

        let observer;

        function setup() {
            observer?.disconnect();

            if (
                media.matches ||
                !("IntersectionObserver" in window)
            ) {
                targets.forEach((element) =>
                    element.classList.add("hp-visible")
                );
                return;
            }

            observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;

                        entry.target.classList.add("hp-visible");
                        observer.unobserve(entry.target);
                    });
                },
                { threshold: 0.1 }
            );

            targets.forEach((element) => {
                if (!element.classList.contains("hp-visible")) {
                    element.classList.add("hp-reveal");
                    observer.observe(element);
                }
            });
        }

        setup();
        media.addEventListener("change", setup);

        return () => {
            observer?.disconnect();
            media.removeEventListener("change", setup);
        };
    }, [loading]);

    const displayCategories =
        categories;

    return (
        <div
            ref={pageRef}
            className={`hp hp-home-v2 ${isDark ? "dark" : ""} ${
                scrolled ? "hp-scrolled" : ""
            }`}
        >
            <style>{css}</style>

            <header className="hp-dock">
    <Link
        className="hp-dock-island hp-dock-logo"
        to="/"
        aria-label="Kodivana หน้าหลัก"
    >
        <span className="hp-dock-mark">
            <img
            className="hp-dock-logo-image"
            src="/assets/logo/logo.png"
            alt=""
        />
        </span>
        <b>Kodivana</b>
    </Link>

    <nav className="hp-dock-island hp-dock-menu" aria-label="เมนูหลัก">
        {navItems.map(({ id, label, icon }) => (
            <a
                key={id}
                href={`#${id}`}
                className={`hp-dock-item ${
                    activeSection === id ? "is-active" : ""
                }`}
                aria-label={label}
                title={label}
                aria-current={activeSection === id ? "location" : undefined}
            >
                <Icon size={20}>{icon}</Icon>
                <span>{label}</span>
            </a>
        ))}
        <Link
            to="/login"
            className="hp-dock-item"
            aria-label="เข้าสู่ระบบ"
            title="เข้าสู่ระบบ"
        >
            <Icon size={20}>{icons.user}</Icon>
            <span>เข้าสู่ระบบ</span>
        </Link>
    </nav>

    <div className="hp-dock-right">
        <div className="hp-dock-island hp-dock-theme-island">
            <button
                className="hp-dock-theme"
                type="button"
                onClick={() =>
                    setTheme((current) =>
                        current === "dark" ? "light" : "dark"
                    )
                }
                aria-label={
                    isDark
                        ? "เปลี่ยนเป็นโหมดกลางวัน"
                        : "เปลี่ยนเป็นโหมดกลางคืน"
                }
                title={
                    isDark
                        ? "เปลี่ยนเป็นโหมดกลางวัน"
                        : "เปลี่ยนเป็นโหมดกลางคืน"
                }
            >
                <img
                    className="ld-theme-image"
                    src={
                        isDark
                            ? "/assets/icon/home-page/sun.png"
                            : "/assets/icon/home-page/moon.png"
                    }
                    alt=""
                />
            </button>
        </div>

        <div className="hp-dock-glow">
            <Link className="hp-dock-cta" to="/register">
                เริ่มเรียนฟรี
            </Link>
        </div>
    </div>
</header>

            <main>
                <section
                    className="hp-landing"
                    id="home"
                    aria-labelledby="hp-title"
                >
                    <Landscape />

                    <div className="hp-hero">
                        <div className="hp-hero-copy">
                            <h1 id="hp-title">
                                เรียนเขียนเว็บ
                                <br />
                                ด้วยการลงมือทำจริง
                            </h1>

                            <p>
                                ฝึกเขียน HTML, CSS และ JavaScript
                                ผ่านบทเรียนสั้น ๆ
                                <br className="hp-desktop-break" />
                                พร้อมเห็นผลลัพธ์ทันทีบนหน้าจอ
                            </p>

                            <AnimatedStart className="hp-start-hero">เริ่มฝึกเขียนโค้ดฟรี</AnimatedStart>
                        </div>

                        <div className="hp-hero-preview">
                            <LaptopIllustration />
                        </div>
                    </div>

                    <div className="hp-landing-bottom">
                        <div className="hp-language-strip">
                            <span className="hp-strip-label">
                                ครอบคลุม 3 ภาษา
                            </span>
                            <span><i className="hp-dot-html" />HTML</span>
                            <span><i className="hp-dot-css" />CSS</span>
                            <span><i className="hp-dot-js" />JavaScript</span>
                        </div>


                    </div>
                </section>

                {/* ธีมต่อเนื่องจากท้องฟ้า */}
                <div className="hp-learning-world">
                    <div className="hp-world-glow" aria-hidden="true" />

                    <section
                        ref={coursesRef}
                        className="hp-section hp-courses"
                        id="courses"
                        aria-labelledby="hp-courses-title"
                    >
                        <div className="hp-course-zoom">
                            <div className="hp-section-inner">
                                <div className="hp-section-heading">
                                    
                                    <h2 id="hp-courses-title">
                                        เลือกภาษาที่อยากเรียน
                                    </h2>
                                    <p>
                                        เริ่มจากพื้นฐาน แล้วค่อย ๆ
                                        พัฒนาทักษะไปด้วยกัน
                                    </p>
                                </div>

                                {loading ? (
                                    <div className="hp-loading" role="status">
                                        <span className="hp-spinner" />
                                        กำลังโหลดข้อมูล...
                                    </div>
                                ) : (
                                    <div className="hp-course-grid">
                                        {displayCategories.map((item, index) => {
                                            const fallback =
                                                defaultCategories.find(
                                                    (category) =>
                                                        category.name.toLowerCase() ===
                                                        String(item.name).toLowerCase()
                                                );

                                            const languageClass =
                                                fallback?.id === 1
                                                    ? "html"
                                                    : fallback?.id === 2
                                                      ? "css"
                                                      : fallback?.id === 3
                                                        ? "js"
                                                        : "other";

                                            return (
                                                <div
                                                    className="hp-course-entry"
                                                    key={item.id}
                                                    style={{
                                                        "--reveal-delay": `${index * 90}ms`,
                                                    }}
                                                >
                                                    <div
                                                        className={`hp-course ${languageClass}`}
                                                    >
                                                        <div className="hp-course-top">
                                                            <span className="hp-course-icon">
    <img
        src={
            languageClass === "html"
                ? "/assets/icon/home-page/html.png"
                : languageClass === "css"
                  ? "/assets/icon/home-page/css.png"
                  : "/assets/icon/home-page/js.png"
        }
        alt=""
        loading="lazy"
    />
</span>
                                                            <span className="hp-course-badge">
                                                                สำหรับผู้เริ่มต้น
                                                            </span>
                                                        </div>

                                                        <h3>{item.name}</h3>
                                                        <p>
                                                            {item.description ||
                                                                fallback?.description ||
                                                                `เรียนรู้และฝึกเขียน ${item.name}`}
                                                        </p>

                                                        <div className="hp-course-bottom">
                                                            <button
                                                                type="button"
                                                                className="hp-course-preview-button"
                                                                aria-haspopup="dialog"
                                                                onClick={() => setPreviewCategory(item)}
                                                            >
                                                                ดูหัวข้อ {item.name} 
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    <section
                        className="hp-section hp-how"
                        id="how-it-works"
                        aria-labelledby="hp-how-title"
                    >
                        <div className="hp-section-inner">
                            <div className="hp-section-heading">
                                
                                <h2 id="hp-how-title">
                                    เริ่มต้นง่าย ๆ ใน 4 ขั้นตอน
                                </h2>
                                <p>ไม่มีพื้นฐานมาก่อน ก็เริ่มเรียนรู้ได้</p>
                            </div>

                            <ol className="hp-steps">
                                {steps.map((step, index) => (
                                    <li
                                        className="hp-step-entry"
                                        key={step.title}
                                        style={{
                                            "--reveal-delay": `${index * 90}ms`,
                                        }}
                                    >
                                        <div className="hp-step-card">
                                            <span className="hp-step-number">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                            <h3>{step.title}</h3>
                                            <p>{step.description}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>

                            <div className="hp-bottom-cta">
                                <div className="hp-cta-orbit" aria-hidden="true" />
                                <span className="hp-eyebrow">
                                    LET’S START CODING
                                </span>
                                <h2>ก้าวแรกของการเขียนเว็บ เริ่มได้วันนี้</h2>
                                <p>
                                    จากโค้ดบรรทัดแรก
                                    สู่เว็บไซต์ที่คุณสร้างด้วยตัวเอง
                                </p>

                                <Link className="hp-main-cta" to="/register">
                                    <span>สมัครสมาชิกฟรี</span>
                                    <span className="hp-cta-arrow">
                                        <Icon>{icons.arrow}</Icon>
                                    </span>
                                </Link>
                            </div>
                        </div>
                    </section>

                    <footer className="hp-footer">
                        <Link className="hp-footer-logo" to="/">Kodivana</Link>
                        <p>
                            แพลตฟอร์มฝึกเขียนโค้ด HTML, CSS และ JavaScript
                        </p>
                        <Link to="/login">เข้าสู่ระบบ</Link>
                    </footer>
                </div>
            </main>
            {previewCategory && (
                <CoursePreview
                    key={previewCategory.id}
                    category={previewCategory}
                    onDismiss={() => setPreviewCategory(null)}
                />
            )}
        </div>
    );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&display=swap');

body:has(.hp) { margin: 0; }
html:has(.hp) { scroll-behavior: smooth; }

.hp, .hp * { box-sizing: border-box; }

.hp {
    --ink: #15365b;
    --muted: #536f8d;
    --accent: #276cca;
    --surface: rgba(255,255,255,.7);
    --border: rgba(255,255,255,.8);
    --shadow: 0 18px 50px rgba(32,94,145,.09);
    --ease: cubic-bezier(.22,1,.36,1);
    --community-bg: #fff;
    --community-ink: #171735;
    --community-muted: #555c91;
    min-height: 100vh;
    width: 100%;
    overflow-x: clip;
    font-family: 'Prompt', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.7;
    color: var(--ink);
    background: #e8f3fc;
}

.hp.dark {
    --ink: #f1f4ff;
    --muted: #b3c0df;
    --accent: #b3b7ff;
    --surface: rgba(255,255,255,.055);
    --border: rgba(255,255,255,.13);
    --shadow: 0 18px 50px rgba(0,0,0,.13);
    --community-bg: #1c2157;
    --community-ink: #fff;
    --community-muted: #c1c6e8;
    background: #0c1128;
}

.hp a { color: inherit; text-decoration: none; }
.hp button, .hp pre, .hp code { font-family: inherit; }
.hp h1, .hp h2, .hp h3, .hp p { margin: 0; }
.hp h1 { font-weight: 600; }
.hp h2, .hp h3 { font-weight: 500; }
.hp a, .hp button { -webkit-tap-highlight-color: transparent; }
.hp svg { flex-shrink: 0; }
.hp a:focus-visible, .hp button:focus-visible {
    outline: 3px solid #ffce54;
    outline-offset: 5px;
}
.hp ::selection { background: rgba(81,158,241,.3); }

/* ---------- Navbar ---------- */
.hp-nav {
    position: fixed;
    top: 24px;
    left: max(28px, calc((100% - 1184px) / 2));
    right: max(28px, calc((100% - 1184px) / 2));
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    min-height: 62px;
    padding: 8px 10px 8px 18px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,.28);
    color: #fff;
    background: rgba(255,255,255,.15);
    backdrop-filter: blur(22px) saturate(140%);
    -webkit-backdrop-filter: blur(22px) saturate(140%);
    box-shadow: 0 8px 28px rgba(9,35,88,.06);
    transition: top .4s var(--ease), background .4s,
        color .3s, box-shadow .4s;
}
.hp-scrolled .hp-nav {
    top: 14px;
    color: #263758;
    background: rgba(243,249,255,.92);
    box-shadow: 0 12px 36px rgba(20,48,94,.12);
}
.hp.dark .hp-nav { background: rgba(255,255,255,.1); }
.hp.dark.hp-scrolled .hp-nav {
    color: #f1f3ff;
    background: rgba(19,25,57,.93);
    box-shadow: 0 12px 36px rgba(0,0,0,.23);
}
.hp-logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 23px;
    font-weight: 600;
    letter-spacing: -.7px;
    white-space: nowrap;
}
.hp-logo-mark {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 13px;
    color: #2675e5;
    background: #fff;
    transition: transform .4s var(--ease);
}
.hp-logo:hover .hp-logo-mark { transform: rotate(-8deg); }
.hp-links { display: flex; align-items: center; gap: 5px; }
.hp-links a {
    display: inline-flex;
    align-items: center;
    min-height: 39px;
    padding: 0 18px;
    border-radius: 999px;
    font-size: 13px;
    white-space: nowrap;
    transition: background .25s, color .25s, transform .3s var(--ease);
}
.hp-links a:hover {
    background: rgba(255,255,255,.13);
    transform: translateY(-1px);
}
.hp-links a.hp-nav-active { color: #24314f; background: #fff; }
.hp-scrolled .hp-links a:hover { background: rgba(40,107,213,.07); }
.hp-scrolled .hp-links a.hp-nav-active {
    color: #2463bd;
    background: #e2edfc;
}
.hp.dark.hp-scrolled .hp-links a:hover {
    background: rgba(255,255,255,.08);
}
.hp.dark.hp-scrolled .hp-links a.hp-nav-active {
    color: #fff;
    background: rgba(137,128,255,.23);
}
.hp-nav-actions { display: flex; align-items: center; gap: 10px; }
.hp-theme-button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: #fff;
    background: rgba(255,255,255,.2);
    cursor: pointer;
    transition: transform .4s var(--ease), background .25s, color .25s;
}
.hp-theme-icon { display: grid; animation: hp-icon-enter .35s var(--ease); }
.hp-theme-button:hover { transform: rotate(12deg); }
.hp-scrolled .hp-theme-button { color: #3464ac; background: #e3ecfa; }
.hp.dark.hp-scrolled .hp-theme-button {
    color: #e4dfff;
    background: rgba(255,255,255,.1);
}
.hp-nav-start {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0 23px;
    border-radius: 30px;
    color: #171735 !important;
    background: #fff;
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
}
.hp-scrolled .hp-nav-start { color: #fff !important; background: #286bd5; }
.hp.dark.hp-scrolled .hp-nav-start { background: #796cf4; }

/* ---------- Hero and landscape ---------- */
.hp-landing {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-height: 720px;
    min-height: max(720px, 100svh);
    padding: 86px max(28px, calc((100% - 1184px) / 2)) 36px;
    color: #fff;
    background:
        radial-gradient(ellipse at 75% 88%, #cce8fc, transparent 49%),
        linear-gradient(155deg,#184a9c 0%,#246fce 47%,#77baf0 77%,#d1e7f5);
}
.hp.dark .hp-landing {
    background:
        radial-gradient(ellipse at 76% 100%,rgba(95,105,184,.6),transparent 54%),
        linear-gradient(170deg,#05071b,#0c1240 42%,#222f79 76%,#49548e);
}
.hp-landscape {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
}
.hp-hills {
    position: absolute;
    bottom: -1px;
    left: 0;
    width: 100%;
    height: 34%;
    min-height: 245px;
}
.hp-hill-back-top { stop-color: #7bd160; }
.hp-hill-back-bottom { stop-color: #3aa34c; }
.hp-hill-front-top { stop-color: #48b44e; }
.hp-hill-front-bottom { stop-color: #208039; }
.hp.dark .hp-hill-back-top { stop-color: #2c7a67; }
.hp.dark .hp-hill-back-bottom { stop-color: #164b44; }
.hp.dark .hp-hill-front-top { stop-color: #1c5a4f; }
.hp.dark .hp-hill-front-bottom { stop-color: #0a2c2e; }
.hp-stars { position: absolute; inset: 0; opacity: 0; transition: opacity .6s; }
.hp.dark .hp-stars { opacity: 1; }
.hp-stars span { position: absolute; border-radius: 50%; background: #fff; }
.hp-moon {
    position: absolute;
    top: 120px;
    right: 6%;
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: #fff5d4;
    box-shadow: 0 0 55px 18px rgba(255,245,212,.18);
    opacity: 0;
    transform: translateY(15px);
    transition: opacity .6s, transform .8s var(--ease);
}
.hp.dark .hp-moon { opacity: 1; transform: translateY(0); }
.hp-hero {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    align-items: start;
    gap: 40px;
    padding: 44px 40px 34px;
}
.hp-hero-copy { padding-top: 35px; min-width: 0; }
.hp-hero h1 {
    font-size: clamp(38px,4.7vw,62px);
    line-height: 1.4;
    letter-spacing: -1.2px;
    animation: hp-enter .85s var(--ease) both;
}
.hp-hero-copy > p {
    margin-top: 23px;
    color: #eef4ff;
    font-size: clamp(15px,1.5vw,19px);
    line-height: 1.8;
    animation: hp-enter .85s var(--ease) .12s both;
}
.hp-main-cta {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 17px;
    min-height: 56px;
    margin-top: 29px;
    padding: 7px 8px 7px 26px;
    border-radius: 40px;
    color: #171735 !important;
    background: #fff;
    font-size: 16px;
    font-weight: 500;
}
.hp-main-cta, .hp-nav-start {
    transition: transform .3s var(--ease), box-shadow .3s,
        background .3s, color .3s;
}
.hp-main-cta:hover, .hp-nav-start:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px rgba(12,34,74,.16);
}
.hp-main-cta:active, .hp-nav-start:active, .hp-theme-button:active {
    transform: scale(.96);
    transition-duration: .1s;
}
.hp-hero-copy > .hp-main-cta {
    animation: hp-enter .85s var(--ease) .24s backwards;
}
.hp-cta-arrow {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: #fff;
    background: #171735;
    transition: transform .35s var(--ease);
}
.hp.dark .hp-cta-arrow { background: #6b61fa; }
.hp-cta-arrow svg { transition: transform .35s var(--ease); }
.hp-main-cta:hover .hp-cta-arrow { transform: rotate(-8deg); }
.hp-main-cta:hover .hp-cta-arrow svg { transform: translateX(3px); }
.hp-hero-preview {
    min-width: 0;
    animation: hp-enter 1s var(--ease) .18s both;
}

/* ---------- One window, two scenes ---------- */
.hp-editor {
    overflow: hidden;
    border: 1px solid rgba(255,255,255,.46);
    border-radius: 28px;
    background: rgba(255,255,255,.22);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    animation: hp-editor-float 7s ease-in-out 1s infinite;
}
.hp.dark .hp-editor {
    background: rgba(204,208,237,.2);
    box-shadow: 0 0 75px rgba(112,117,255,.17);
}
.hp-editor-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 50px;
    padding: 0 19px;
    border-bottom: 1px solid rgba(255,255,255,.15);
}
.hp-editor-dots { display: flex; gap: 6px; }
.hp-editor-dots i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ffb4d0;
}
.hp-editor-dots i:nth-child(2) { background: #ffe18d; }
.hp-editor-dots i:nth-child(3) { background: #a7efd6; }
.hp-editor-label { color: #edf4ff; font-size: 11px; }
.hp-editor-status {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #edf4ff;
    font-size: 10px;
}
.hp-editor-stage { position: relative; height: 205px; }
.hp-editor-scene {
    position: absolute;
    inset: 0;
    opacity: 0;
    transform: translateY(14px) scale(.98);
    pointer-events: none;
    transition: opacity .45s ease, transform .55s var(--ease);
}
.hp-editor-scene.is-active {
    opacity: 1;
    transform: translateY(0) scale(1);
}
.hp-code-scene { padding: 23px 20px; }
.hp-code-scene pre {
    margin: 0;
    font-size: 15px;
    line-height: 2.3;
    white-space: pre;
}
.hp-code-line { display: flex; min-height: 34px; }
.hp-line-number {
    width: 24px;
    margin-right: 12px;
    flex-shrink: 0;
    color: rgba(238,244,255,.55);
    font-size: 11px;
    text-align: right;
}
.hp-code-tag { color: #d6e9ff; }
.hp-code-text { color: #fff; }
.hp-caret {
    display: inline-block;
    width: 2px;
    height: 1.1em;
    margin-left: 2px;
    background: #fff0b3;
    vertical-align: middle;
    animation: hp-blink .8s steps(1) infinite;
}
.hp-result-scene { padding: 16px; }
.hp-result-page {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 18px;
    width: 100%;
    height: 100%;
    padding: 24px;
    border-radius: 13px;
    color: #111;
    background: #fff;
    box-shadow: 0 5px 18px rgba(10,30,70,.06);
}
.hp-result-heading { font-size: 27px; font-weight: 600; line-height: 1.4; }
.hp-result-button {
    display: inline-block;
    padding: 3px 12px;
    border: 1px solid #999;
    border-radius: 3px;
    color: #111;
    background: #efefef;
    font-size: 13px;
    line-height: 1.5;
}

/* ---------- Hero bottom ---------- */
.hp-landing-bottom {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 28px;
    margin-top: auto;
    padding: 17px 0 0 40px;
    animation: hp-enter 1s var(--ease) .35s both;
}
.hp-language-strip {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 17px;
    min-height: 48px;
    padding: 12px 22px;
    margin-bottom: 8px;
    border-radius: 35px;
    color: #fff;
    background: rgba(8,79,67,.57);
}
.hp.dark .hp-language-strip { background: rgba(5,27,43,.8); }
.hp-language-strip > span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
}
.hp-language-strip .hp-strip-label {
    margin-right: 4px;
    color: #e2eff1;
    font-size: 12px;
    font-weight: 400;
}
.hp-language-strip i { width: 14px; height: 14px; border-radius: 5px; }
.hp-dot-html { background: #ff983d; }
.hp-dot-css { background: #2fc0ed; }
.hp-dot-js { background: #ffca27; }
.hp-community {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 410px;
    max-width: 100%;
    min-height: 130px;
    padding: 13px 14px 13px 12px;
    border-radius: 21px;
    color: var(--community-ink);
    background: var(--community-bg);
    box-shadow: 0 14px 32px rgba(14,34,57,.12);
}
.hp-mini-code {
    flex: 0 0 124px;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 14px 12px;
    border-radius: 15px;
    background: #1e1e30;
    overflow: hidden;
}
.hp-mini-code span { height: 7px; flex-shrink: 0; border-radius: 5px; }
.hp-mini-code span:nth-child(1) { width: 60px; background: #a68afa; }
.hp-mini-code span:nth-child(2) { width: 85px; background: #30beef; }
.hp-mini-code span:nth-child(3) { width: 45px; background: #f16db9; }
.hp-mini-code span:nth-child(4) { width: 70px; background: #ffc52a; }
.hp-community-content { min-width: 0; }
.hp-avatars { display: flex; margin-bottom: 8px; }
.hp-avatars span {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    margin-left: -8px;
    border: 2px solid var(--community-bg);
    border-radius: 50%;
    color: #fff;
    background: #9279f6;
    font-size: 14px;
}
.hp-avatars span:first-child { margin-left: 0; }
.hp-avatars span:nth-child(2) { background: #ee50ad; }
.hp-avatars span:nth-child(3) { background: #1cafe6; }
.hp-community h2 { font-size: 13px; line-height: 1.6; }
.hp-community p {
    margin-top: 3px;
    color: var(--community-muted);
    font-size: 11.5px;
    line-height: 1.6;
}

/* ---------- Shared sky theme ---------- */
.hp-learning-world {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    background:
        radial-gradient(ellipse at 0% 18%,rgba(116,191,245,.28),transparent 45%),
        radial-gradient(ellipse at 100% 55%,rgba(122,205,192,.17),transparent 42%),
        linear-gradient(180deg,#e0effb,#edf7ff 47%,#dfedf9);
}
.hp.dark .hp-learning-world {
    background:
        radial-gradient(ellipse at 0% 12%,rgba(61,87,177,.25),transparent 43%),
        radial-gradient(ellipse at 100% 52%,rgba(36,122,132,.13),transparent 40%),
        linear-gradient(180deg,#121b40,#0c1128 52%,#111b37);
}
.hp-world-glow {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background-image: radial-gradient(rgba(77,133,184,.17) 1px,transparent 1px);
    background-size: 38px 38px;
    mask-image: linear-gradient(transparent,#000 20%,#000 75%,transparent);
    -webkit-mask-image: linear-gradient(transparent,#000 20%,#000 75%,transparent);
}
.hp.dark .hp-world-glow {
    background-image: radial-gradient(rgba(206,222,255,.13) 1px,transparent 1px);
}
.hp-section { padding: 96px 28px; scroll-margin-top: 95px; }
.hp-section-inner { max-width: 1104px; margin: 0 auto; }
.hp-section-heading { text-align: center; margin-bottom: 42px; }
.hp-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 15px;
    color: var(--accent);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 2px;
}
.hp-eyebrow > span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #45aa9a;
    box-shadow: 0 0 0 5px rgba(69,170,154,.12);
}
.hp-section-heading h2 { font-size: clamp(25px,3vw,36px); line-height: 1.5; }
.hp-section-heading p { margin-top: 12px; color: var(--muted); line-height: 1.8; }

/* ---------- Scroll zoom ---------- */
.hp-course-zoom {
    transform: scale(var(--course-scale, .955));
    transform-origin: center center;
    transition: transform .18s ease-out;
}

/* ---------- Course cards ---------- */
.hp-course-grid {
    display: grid;
    grid-template-columns: repeat(3,minmax(0,1fr));
    gap: 24px;
}
.hp-course-entry { min-width: 0; }
.hp-course {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    padding: 30px;
    border: 1px solid var(--border);
    border-radius: 28px;
    background: var(--surface);
    box-shadow: var(--shadow);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    transition: transform .45s var(--ease),box-shadow .35s,border-color .35s;
}
.hp-course::before {
    content: "";
    position: absolute;
    top: -90px;
    right: -70px;
    width: 210px;
    height: 210px;
    border-radius: 50%;
    background: var(--course-glow);
    filter: blur(35px);
    opacity: .45;
    pointer-events: none;
    transition: opacity .4s;
}
.hp-course.html { --course-glow: rgba(255,171,104,.3); }
.hp-course.css { --course-glow: rgba(64,187,239,.3); }
.hp-course.js { --course-glow: rgba(246,204,85,.3); }
.hp-course-top {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 30px;
}
.hp-course-icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 58px;
    height: 58px;
    border-radius: 18px;
    color: #6860dc;
    background: #edf1ff;
    font-size: 24px;
    font-weight: 600;
    transition: transform .4s var(--ease);
}
.hp-course.html .hp-course-icon { color: #bf5816; background: #ffeddf; }
.hp-course.css .hp-course-icon { color: #0876a7; background: #def3ff; }
.hp-course.js .hp-course-icon { color: #926500; background: #fff3c8; }
.hp-course-badge {
    padding: 5px 9px;
    border: 1px solid var(--border);
    border-radius: 99px;
    color: var(--muted);
    font-size: 10px;
    white-space: nowrap;
}
.hp-course h3 { position: relative; margin-bottom: 13px; font-size: 27px; }
.hp-course p { position: relative; color: var(--muted); font-size: 14px; line-height: 1.9; }
.hp-course-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 28px;
    color: var(--accent);
    font-size: 14px;
}
.hp-course-arrow {
    display: grid;
    place-items: center;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    background: rgba(62,128,208,.08);
    transition: transform .35s var(--ease),background .35s;
}
.hp.dark .hp-course-arrow { background: rgba(166,160,255,.1); }

/* ---------- Steps ---------- */
.hp-how { padding-top: 30px; }
.hp-steps {
    display: grid;
    grid-template-columns: repeat(4,minmax(0,1fr));
    gap: 20px;
    margin: 0;
    padding: 0;
    list-style: none;
}
.hp-step-card {
    height: 100%;
    padding: 27px 22px;
    border: 1px solid var(--border);
    border-radius: 24px;
    background: var(--surface);
    box-shadow: var(--shadow);
    transition: transform .4s var(--ease),border-color .3s;
}
.hp-step-number {
    display: grid;
    place-items: center;
    width: 47px;
    height: 47px;
    margin-bottom: 24px;
    border-radius: 16px;
    color: #fff;
    background: linear-gradient(145deg,#5d9ce9,#2b68bc);
    box-shadow: 0 8px 20px rgba(45,109,190,.15);
    font-size: 17px;
    font-weight: 500;
}
.hp.dark .hp-step-number {
    background: linear-gradient(145deg,#7785d6,#424f9f);
}
.hp-step-card h3 { margin-bottom: 9px; font-size: 16px; }
.hp-step-card p { color: var(--muted); font-size: 13px; line-height: 1.9; }

/* ---------- Final CTA ---------- */
.hp-bottom-cta {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-top: 70px;
    padding: 58px 24px;
    border: 1px solid rgba(255,255,255,.3);
    border-radius: 32px;
    color: #fff;
    background:
        radial-gradient(ellipse at 100% 100%,rgba(112,205,210,.5),transparent 65%),
        linear-gradient(125deg,#20549f,#317ace);
    text-align: center;
    box-shadow: 0 20px 50px rgba(35,89,155,.15);
}
.hp.dark .hp-bottom-cta {
    background:
        radial-gradient(ellipse at 100% 100%,rgba(45,126,130,.23),transparent 65%),
        linear-gradient(125deg,#1b2656,#293b79);
    border-color: rgba(255,255,255,.12);
}
.hp-bottom-cta .hp-eyebrow { color: #d6eaff; }
.hp-bottom-cta h2 { font-size: clamp(22px,3vw,32px); }
.hp-bottom-cta p { margin-top: 13px; color: #e0edff; font-size: 14px; }
.hp-bottom-cta .hp-main-cta { margin-top: 25px; }
.hp-cta-orbit {
    position: absolute;
    z-index: -1;
    right: -65px;
    bottom: -170px;
    width: 380px;
    height: 380px;
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 50%;
    box-shadow: 0 0 0 40px rgba(255,255,255,.03),0 0 0 80px rgba(255,255,255,.02);
}

/* ---------- Reveal / feedback ---------- */
.hp-reveal {
    opacity: 0;
    transform: translateY(25px);
    transition: opacity .75s var(--ease),transform .75s var(--ease);
    transition-delay: var(--reveal-delay,0ms);
}
.hp-reveal.hp-visible { opacity: 1; transform: translateY(0); }

@media (hover:hover) and (pointer:fine) {
    .hp-course:hover {
        transform: translateY(-7px) scale(1.015);
        border-color: rgba(90,153,222,.5);
        box-shadow: 0 25px 55px rgba(32,94,145,.16);
    }
    .hp.dark .hp-course:hover {
        border-color: rgba(157,164,255,.4);
        box-shadow: 0 25px 55px rgba(0,0,0,.23);
    }
    .hp-course:hover::before { opacity: .9; }
    .hp-course:hover .hp-course-icon { transform: rotate(-5deg) translateY(-3px); }
    .hp-course:hover .hp-course-arrow { transform: translateX(3px); }
    .hp-step-card:hover { transform: translateY(-5px); border-color: rgba(90,153,222,.4); }
}
.hp-course:active { transform: scale(.98); transition-duration: .12s; }

.hp-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 180px;
    color: var(--muted);
}
.hp-spinner {
    width: 23px;
    height: 23px;
    border: 3px solid rgba(100,150,200,.2);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: hp-spin .8s linear infinite;
}
.hp-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    max-width: 1104px;
    margin: 0 auto;
    padding: 26px 0 36px;
    border-top: 1px solid rgba(110,155,199,.22);
    color: var(--muted);
    font-size: 12px;
}
.hp-footer-logo { color: var(--ink) !important; font-size: 20px; font-weight: 600; }

/* ---------- Keyframes ---------- */
@keyframes hp-enter {
    from { opacity: 0; transform: translateY(22px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes hp-editor-float {
    0%,100% { transform: translateY(0); }
    50% { transform: translateY(-7px); }
}
@keyframes hp-icon-enter {
    from { opacity: 0; transform: rotate(-35deg) scale(.75); }
    to { opacity: 1; transform: rotate(0) scale(1); }
}
@keyframes hp-blink { 50% { opacity: 0; } }
@keyframes hp-spin { to { transform: rotate(360deg); } }

/* ---------- Responsive ---------- */
@media (min-width:1450px) {
    .hp-hero { padding-top: 75px; }
}
@media (max-width:1100px) {
    .hp-links a { padding: 0 12px; }
    .hp-hero { padding-left: 20px; padding-right: 20px; gap: 26px; }
    .hp-hero h1 { font-size: clamp(38px,4.7vw,53px); }
    .hp-code-scene { padding-left: 12px; padding-right: 12px; }
    .hp-code-scene pre { font-size: 13px; }
    .hp-landing-bottom { padding-left: 20px; gap: 18px; }
    .hp-language-strip { gap: 12px; padding-left: 16px; padding-right: 16px; }
    .hp-language-strip .hp-strip-label { flex-basis: 100%; }
    .hp-community { width: 375px; }
    .hp-course { padding: 25px 22px; }
    .hp-course-badge { font-size: 9px; }
    .hp-footer { margin-left: 28px; margin-right: 28px; }
}
@media (max-width:850px) {
    .hp-landing { min-height: 950px; padding: 82px 24px 28px; }
    .hp-nav { top: 20px; left: 24px; right: 24px; }
    .hp-scrolled .hp-nav { top: 12px; }
    .hp-links { display: none; }
    .hp-hero { grid-template-columns: 1fr; gap: 30px; padding: 36px 16px; }
    .hp-hero-copy { padding-top: 0; }
    .hp-hero h1 { font-size: clamp(38px,6.5vw,56px); }
    .hp-hero-preview { width: min(100%,440px); justify-self: end; }
    .hp-code-scene pre { font-size: 15px; }
    .hp-moon { top: 370px; }
    .hp-landing-bottom { padding-left: 16px; gap: 20px; }
    .hp-language-strip { max-width: 230px; border-radius: 22px; }
    .hp-community { width: 355px; }
    .hp-mini-code { flex-basis: 100px; }
    .hp-course-grid { grid-template-columns: 1fr; gap: 20px; }
    .hp-course { padding: 28px; }
    .hp-course-top { margin-bottom: 20px; }
    .hp-course-badge { font-size: 11px; }
    .hp-steps { grid-template-columns: repeat(2,minmax(0,1fr)); }
    .hp-section { padding-top: 70px; padding-bottom: 70px; }
    .hp-how { padding-top: 15px; }
}
@media (max-width:600px) {
    .hp-landing { min-height: 100svh; padding: 74px 16px 25px; }
    .hp-nav { top: 14px; left: 16px; right: 16px; gap: 10px; padding: 8px 9px 8px 12px; border-radius: 24px; min-height: 60px; }
    .hp-scrolled .hp-nav { top: 10px; }
    .hp-logo { gap: 7px; font-size: 20px; }
    .hp-logo-mark { width: 32px; height: 32px; border-radius: 10px; }
    .hp-nav-actions { gap: 6px; }
    .hp-theme-button { width: 36px; height: 36px; }
    .hp-nav-start { min-height: 37px; padding: 0 13px; font-size: 12px; }
    .hp-hero { gap: 34px; padding: 42px 6px 30px; }
    .hp-hero h1 { font-size: clamp(30px,7.7vw,44px); line-height: 1.5; letter-spacing: -.8px; }
    .hp-hero-copy > p { margin-top: 18px; font-size: 14px; line-height: 1.9; }
    .hp-desktop-break { display: none; }
    .hp-main-cta { margin-top: 23px; padding-left: 21px; font-size: 14px; }
    .hp-hero-preview { width: 100%; }
    .hp-editor { border-radius: 23px; }
    .hp-editor-bar { padding: 0 13px; gap: 9px; }
    .hp-editor-label { font-size: 10px; }
    .hp-editor-stage { height: 195px; }
    .hp-code-scene { padding: 23px 10px; }
    .hp-code-scene pre { font-size: clamp(11px,3.2vw,14px); }
    .hp-line-number { width: 16px; margin-right: 9px; }
    .hp-result-heading { font-size: 25px; }
    .hp-moon { top: 390px; right: -15px; width: 70px; height: 70px; }
    .hp-hills { height: 40%; min-height: 300px; }
    .hp-landing-bottom { flex-direction: column; align-items: stretch; gap: 20px; padding: 5px 6px 0; }
    .hp-language-strip { align-self: flex-start; max-width: 100%; gap: 12px; margin: 0; padding: 12px 16px; border-radius: 22px; }
    .hp-language-strip > span { font-size: 12px; }
    .hp-language-strip .hp-strip-label { flex-basis: auto; font-size: 10px; }
    .hp-language-strip i { width: 11px; height: 11px; border-radius: 4px; }
    .hp-community { width: 100%; min-height: 125px; }
    .hp-community h2 { font-size: 12px; }
    .hp-community p { font-size: 11px; }
    .hp-section { padding: 60px 22px; }
    .hp-section-heading { margin-bottom: 30px; }
    .hp-section-heading p { font-size: 13px; }
    .hp-how { padding-top: 12px; }
    .hp-steps { gap: 14px; }
    .hp-step-card { padding: 22px 16px; }
    .hp-step-card h3 { font-size: 14px; }
    .hp-step-card p { font-size: 12px; }
    .hp-bottom-cta { margin-top: 40px; padding: 38px 20px; }
    .hp-bottom-cta p { font-size: 12px; }
    .hp-footer { justify-content: center; margin: 0 22px; text-align: center; }
    .hp-footer p { flex-basis: 100%; }
}
@media (max-width:360px) {
    .hp-logo { font-size: 18px; }
    .hp-nav-start { padding: 0 10px; font-size: 11px; }
    .hp-language-strip .hp-strip-label { flex-basis: 100%; }
    .hp-mini-code { flex-basis: 80px; }
    .hp-steps { grid-template-columns: 1fr; }
}

/* ---------- Accessibility ---------- */
@media (prefers-reduced-motion:reduce) {
    html:has(.hp) { scroll-behavior: auto; }
    .hp *, .hp *::before, .hp *::after {
        animation: none !important;
        transition: none !important;
    }
    .hp .hp-reveal { opacity: 1; transform: none; }
    .hp-course-zoom { transform: none; }
}
    /* ให้ทุกองค์ประกอบในหน้า Home ใช้ฟอนต์เดียวกัน */
.hp,
.hp * {
    font-family: 'Prompt', sans-serif !important;
}

/* ===== Home v2: blue daylight / indigo and purple night ===== */
.hp-home-v2 { --ink:#19264e; --muted:#56658a; --accent:#335fc6; background:#e0eaff; }
.hp-home-v2.dark { --ink:#f3f2ff; --muted:#b7b8d7; --accent:#c0b2ff; background:#13133c; }
.hp-home-v2 .hp-landing {
    min-height:max(780px,100svh); padding:145px max(40px,calc((100% - 1504px)/2)) 50px;
    background:radial-gradient(ellipse at 73% 79%,rgba(255,230,186,.78),transparent 25%),radial-gradient(ellipse at 66% 16%,rgba(164,191,239,.5),transparent 18%),linear-gradient(163deg,#1b47a0 0%,#2e69cf 43%,#82a9df 74%,#e2edff 100%);
}
.hp-home-v2.dark .hp-landing {
    background:radial-gradient(ellipse at 72% 83%,rgba(176,49,141,.65),transparent 30%),radial-gradient(ellipse at 100% 100%,rgba(86,45,164,.7),transparent 48%),linear-gradient(163deg,#090e29 0%,#101447 41%,#1b2174 68%,#403091 100%);
}
.hp-home-v2 .hp-nav { top:30px; left:max(28px,calc((100% - 1610px)/2)); right:max(28px,calc((100% - 1610px)/2)); min-height:78px; padding:10px 12px 10px 26px; border-radius:32px; background:rgba(255,255,255,.15); box-shadow:none; }
.hp-home-v2.dark .hp-nav { background:rgba(220,222,255,.18); }
.hp-home-v2.hp-scrolled .hp-nav { top:12px; background:rgba(237,244,255,.95); }
.hp-home-v2.dark.hp-scrolled .hp-nav { background:rgba(26,27,65,.95); }
.hp-home-v2 .hp-logo { font-size:24px; font-weight:700; gap:14px; }
.hp-home-v2 .hp-logo-mark { width:49px; height:49px; border-radius:17px; }
.hp-home-v2 .hp-links { gap:12px; }
.hp-home-v2 .hp-links a { min-height:46px; justify-content:center; padding:0 30px; }
.hp-home-v2 .hp-theme-button { width:54px; height:54px; }
.hp-home-v2 .hp-nav-start { min-height:56px; padding:0 42px; font-weight:600; }
.hp-home-v2 .hp-hero { flex:1; grid-template-columns:1.1fr 1fr; align-items:center; padding:35px 0 50px; gap:30px; min-height:560px; }
.hp-home-v2 .hp-hero-copy { padding:0; z-index:1; }
.hp-home-v2 .hp-hero h1 { font-size:clamp(38px,3.9vw,68px); line-height:1.65; font-weight:700; letter-spacing:-1.5px; }
.hp-home-v2 .hp-hero-copy > p { margin-top:42px; font-size:clamp(15px,1.15vw,20px); line-height:2.15; }
.hp-home-v2 .hp-main-cta { display:inline-flex; align-items:center; justify-content:space-between; min-width:320px; min-height:72px; margin-top:45px; padding:10px 11px 10px 34px; gap:38px; background:#fff; color:#161638; border-radius:999px; font-weight:600; }
.hp-home-v2 .hp-cta-arrow { background:#161638; color:#fff; width:52px; height:52px; }
.hp-home-v2 .hp-main-cta:hover { box-shadow:0 12px 32px #10103b25; transform:translateY(-3px); }
.hp-home-v2 .hp-hero-preview { width:100%; min-width:0; justify-self:stretch; }
.hp-laptop { width:100%; position:relative; aspect-ratio:720/480; }
.hp-laptop-art { display:block; width:100%; height:100%; overflow:visible; }
.hp-laptop-shadow { fill:#dce3f3; opacity:.48; }
.dark .hp-laptop-shadow { fill:#c9a9df; opacity:.35; }
.hp-laptop-screen { position:absolute; left:20%; top:14%; width:54%; height:59%; }
.hp-home-v2 .hp-laptop .hp-editor { width:100%; height:100%; border:2px solid #a5a5d1; border-radius:20px; background:#1c204a; box-shadow:none; animation:none; overflow:hidden; }
.hp-home-v2 .hp-editor-bar { display:none; }
.hp-home-v2 .hp-editor-stage { height:100%; position:relative; }
.hp-home-v2 .hp-code-scene { padding:8.5% 8%; }
.hp-home-v2 .hp-code-scene pre { display:none; }
.hp-illustrated-code { display:flex; flex-direction:column; align-items:flex-start; gap:clamp(12px,1.35vw,24px); }
.hp-illustrated-code span { display:block; height:11px; border-radius:999px; background:#a78afa; transform-origin:left; transition:transform .12s linear; }
.hp-illustrated-code span:nth-child(2) { margin-left:8%; background:#32beee; }
.hp-illustrated-code span:nth-child(3) { margin-left:8%; background:#f070be; }
.hp-illustrated-code span:nth-child(4) { background:#ffc522; }
.hp-illustrated-code span:nth-child(5) { margin-left:8%; background:#2bcf97; }
.hp-home-v2 .hp-result-scene { padding:8px; }
.hp-home-v2 .hp-result-page { padding:20px; }
.hp-home-v2 .hp-result-heading { font-size:clamp(17px,1.6vw,27px); }
.hp-cube { animation:hp-cube-float 6s ease-in-out infinite; }
.hp-cube-blue { animation-delay:-2s; } .hp-cube-yellow { animation-delay:-4s; } .hp-cube-pink { animation-delay:-1s; }
@keyframes hp-cube-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-9px); } }
.hp-code-atmosphere { position:absolute; inset:0; z-index:-1; overflow:hidden; pointer-events:none; }
.hp-code-atmosphere span { position:absolute; color:#b5d7ff; font-family:inherit; white-space:nowrap; }
.dark .hp-code-atmosphere span { color:#aaa3f1; }
.hp-home-v2 .hp-landing-bottom { flex:none; padding:35px 0 0; margin-top:0; }
.hp-home-v2 .hp-language-strip { min-height:62px; gap:30px; padding:17px 30px; background:rgba(31,61,115,.45); margin:0; }
.hp-home-v2.dark .hp-language-strip { background:rgba(21,32,100,.55); }
.hp-home-v2 .hp-language-strip > span { font-weight:600; font-size:15px; gap:11px; }
.hp-home-v2 .hp-language-strip .hp-strip-label { font-weight:400; font-size:12px; }
.hp-home-v2 .hp-language-strip i { width:19px; height:19px; border-radius:7px; }
.hp-home-v2 .hp-learning-world { background:radial-gradient(ellipse at 90% 60%,#d9d7fa66,transparent 50%),linear-gradient(#e2edff,#eef3ff); }
.hp-home-v2.dark .hp-learning-world { background:radial-gradient(ellipse at 90% 50%,#64389922,transparent 55%),linear-gradient(#181743,#10132e); }
.hp-home-v2 .hp-course-icon img { width:38px; height:38px; object-fit:contain; }
.hp-home-v2 .hp-eyebrow > span { background:#7176dc; box-shadow:0 0 0 5px #7176dc18; }
.hp-home-v2 .hp-bottom-cta { background:linear-gradient(125deg,#254fa7,#617ed6); }
.hp-home-v2.dark .hp-bottom-cta { background:linear-gradient(125deg,#26245f,#55337b); }
@media(min-width:1450px) { .hp-home-v2 .hp-hero { padding-top:35px; } }
@media(max-width:1200px) {
.hp-home-v2 .hp-nav { padding-left:16px; gap:10px; } .hp-home-v2 .hp-links { gap:3px; } .hp-home-v2 .hp-links a { padding:0 16px; }
.hp-home-v2 .hp-nav-start { padding:0 24px; } .hp-home-v2 .hp-hero { grid-template-columns:1.1fr 1fr; gap:10px; }
.hp-home-v2 .hp-hero h1 { font-size:clamp(34px,4vw,48px); } .hp-home-v2 .hp-hero-copy > p { margin-top:25px; }
.hp-home-v2 .hp-language-strip .hp-strip-label { flex-basis:auto; }
}
@media(max-width:850px) {
.hp-home-v2 .hp-landing { padding:115px 30px 32px; min-height:100svh; }
.hp-home-v2 .hp-nav { top:18px; left:24px; right:24px; min-height:70px; } .hp-home-v2 .hp-links { display:none; }
.hp-home-v2 .hp-hero { grid-template-columns:1fr; gap:20px; padding:30px 0; min-height:0; }
.hp-home-v2 .hp-hero h1 { font-size:clamp(36px,6vw,52px); line-height:1.55; }
.hp-home-v2 .hp-hero-preview { width:min(100%,570px); justify-self:center; }
.hp-home-v2 .hp-main-cta { margin-top:28px; min-height:64px; }
.hp-home-v2 .hp-landing-bottom { padding:10px 0 0; }
.hp-home-v2 .hp-language-strip { max-width:100%; gap:22px; border-radius:999px; }
.hp-illustrated-code { gap:18px; }
}
@media(max-width:600px) {
.hp-home-v2 .hp-landing { padding:94px 22px 28px; }
.hp-home-v2 .hp-nav { top:12px; left:12px; right:12px; padding:8px 9px 8px 12px; min-height:60px; border-radius:24px; gap:7px; }
.hp-home-v2 .hp-logo { font-size:19px; gap:8px; } .hp-home-v2 .hp-logo-mark { width:35px; height:35px; border-radius:11px; }
.hp-home-v2 .hp-theme-button { width:36px; height:36px; } .hp-home-v2 .hp-nav-start { min-height:39px; padding:0 13px; font-size:12px; }
.hp-home-v2 .hp-hero { padding:22px 0 10px; gap:22px; }
.hp-home-v2 .hp-hero h1 { font-size:clamp(27px,7.4vw,42px); letter-spacing:-.7px; line-height:1.65; }
.hp-home-v2 .hp-hero-copy > p { font-size:14px; line-height:1.95; margin-top:22px; }
.hp-home-v2 .hp-main-cta { min-width:0; width:min(100%,320px); min-height:60px; padding:8px 8px 8px 24px; font-size:14px; gap:15px; }
.hp-home-v2 .hp-cta-arrow { width:44px; height:44px; }
.hp-home-v2 .hp-landing-bottom { padding:5px 0 0; }
.hp-home-v2 .hp-language-strip { width:100%; justify-content:center; gap:13px; padding:13px 14px; min-height:54px; border-radius:24px; }
.hp-home-v2 .hp-language-strip > span { font-size:12px; gap:6px; }
.hp-home-v2 .hp-language-strip .hp-strip-label { flex-basis:100%; text-align:center; justify-content:center; font-size:11px; }
.hp-home-v2 .hp-language-strip i { width:13px; height:13px; border-radius:4px; }
.hp-home-v2 .hp-laptop .hp-editor { border-radius:12px; }
.hp-illustrated-code { gap:12px; } .hp-illustrated-code span { height:6px; }
.hp-home-v2 .hp-result-page { padding:10px; gap:10px; } .hp-home-v2 .hp-result-heading { font-size:16px; }
}
@media(prefers-reduced-motion:reduce) { .hp-home-v2 .hp-cube { animation:none; } }


/* White daylight headline, retained from the last revision. */
.hp-home-v2:not(.dark) #hp-title { color:#fff; }
.hp-home-v2 .hp-start-animation {
    --start-bg:#fff; --start-ink:#171735; --start-track:#ffffff38; --start-fill:#c8dcff; --start-check:#182549;
    position:relative; display:inline-flex; align-items:center; justify-content:center;
    width:320px; max-width:100%; height:72px; border-radius:999px; isolation:isolate;
    color:var(--start-ink); cursor:pointer; vertical-align:middle;
}
.hp-home-v2 .hp-start-hero { margin-top:45px; }
.hp-home-v2 .hp-start-course { --start-bg:#e6edff; --start-ink:#294e99; --start-track:#cfdbf0; --start-fill:#4776cb; --start-check:#fff; width:100%; height:56px; }
.hp-home-v2.dark .hp-start-course { --start-bg:#353562; --start-ink:#f1edff; --start-track:#373551; --start-fill:#a694eb; --start-check:#171735; }
.hp-start-surface { position:absolute; z-index:-1; left:0; top:0; width:100%; height:100%; border-radius:inherit; background:var(--start-bg); transition:box-shadow .25s, background .25s; }
.hp-start-label { display:flex; width:100%; align-items:center; justify-content:space-between; gap:20px; padding:0 25px; font-size:15px; font-weight:600; }
.hp-start-label svg { transition:transform .25s; }
.hp-start-progress { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:0; height:8px; background:var(--start-fill); border-radius:99px; }
.hp-home-v2 .hp-start-check { position:absolute; width:30px; height:30px; top:50%; left:50%; transform:translate(-50%,-50%); opacity:0; }
.hp-start-check path { fill:none; stroke:var(--start-check); stroke-width:3; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:1; stroke-dashoffset:1; }
.hp-start-status { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.hp-home-v2 .hp-course-bottom { width:100%; }
.hp-start-animation.is-running { cursor:progress; }
.hp-start-animation.is-running .hp-start-label { opacity:0; }
.hp-start-animation.is-running .hp-start-surface { animation:hp-start-track .55s ease-in-out forwards,hp-start-hide .1s 2.15s forwards; }
.hp-start-animation.is-running .hp-start-progress { animation:hp-start-fill 2.2s .55s linear forwards; }
.hp-start-animation.is-running .hp-start-check { animation:hp-start-check-show .1s 2.5s forwards; }
.hp-start-animation.is-running .hp-start-check path { animation:hp-start-draw .22s 2.5s ease-out forwards; }
@keyframes hp-start-track { 0% { top:0; height:100%; } 100% { top:calc(50% - 4px); height:8px; background:var(--start-track); } }
@keyframes hp-start-fill {
    0% { width:0; height:8px; }
    65% { width:100%; height:8px; }
    72% { width:100%; height:8px; }
    90%,100% { width:56px; height:56px; }
}
@keyframes hp-start-hide { to { opacity:0; } }
@keyframes hp-start-check-show { to { opacity:1; } }
@keyframes hp-start-draw { to { stroke-dashoffset:0; } }
@media(hover:hover) { .hp-start-animation:not(.is-running):hover .hp-start-surface { box-shadow:0 8px 22px #10103b24; } .hp-start-animation:not(.is-running):hover .hp-start-label svg { transform:translateX(4px); } }
@media(max-width:600px) { .hp-home-v2 .hp-start-hero { height:62px; margin-top:28px; } .hp-start-label { font-size:14px; padding:0 22px; } }

.ld-theme-image {
    display: block;
    width: 22px;
    height: 22px;
    object-fit: contain;
}

/* ================= Navbar: Floating Dock ================= */
.hp-dock {
    position: fixed;
    top: 28px;
    left: max(28px, calc((100% - 1610px) / 2));
    right: max(28px, calc((100% - 1610px) / 2));
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    transition: top .4s var(--ease);
}
.hp-scrolled .hp-dock { top: 12px; }

.hp-dock-island {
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
    transition: background .4s, color .3s, border-color .4s, box-shadow .4s;
}
.hp-scrolled .hp-dock-island {
    color: #263758;
    background: rgba(240,246,255,.94);
    border-color: rgba(255,255,255,.7);
}
.hp-home-v2.dark .hp-dock-island {
    color: #fff;
    background: rgba(14,16,50,.6);
    border-color: rgba(255,255,255,.16);
    box-shadow: 0 12px 34px rgba(0,0,0,.3);
}
.hp-home-v2.dark.hp-scrolled .hp-dock-island {
    color: #f1f3ff;
    background: rgba(19,22,60,.94);
}

/* โลโก้ */
.hp-dock-logo {
    gap: 12px;
    padding: 6px 20px 6px 6px;
    font-size: 22px;
    letter-spacing: -.6px;
    white-space: nowrap;
}
.hp-dock-logo b { font-weight: 700; }
.hp-dock-mark {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    color: #fff;
    background: linear-gradient(135deg, #38bdf8, #7c5cff);
    transition: transform .4s var(--ease);
}
.hp-dock-logo:hover .hp-dock-mark { transform: rotate(-10deg); }

/* เมนู: เห็นไอคอนอย่างเดียว เลือก/ชี้แล้วขยายชื่อออกมา */
.hp-dock-menu { gap: 2px; }
.hp-dock-item {
    display: flex;
    align-items: center;
    height: 46px;
    padding: 0 15px;
    border-radius: 999px;
    font-size: 14px;
    white-space: nowrap;
    opacity: .82;
    transition: background .35s var(--ease), padding .35s var(--ease),
        opacity .25s, box-shadow .35s;
}
.hp-dock-item span {
    max-width: 0;
    margin-left: 0;
    opacity: 0;
    overflow: hidden;
    transition: max-width .4s var(--ease), opacity .3s, margin .4s var(--ease);
}
.hp-dock-item.is-active span,
.hp-dock-item:hover span {
    max-width: 120px;
    margin-left: 8px;
    opacity: 1;
}
.hp-dock-item:hover { opacity: 1; background: rgba(255,255,255,.14); }
.hp-scrolled .hp-dock-item:hover { background: rgba(40,107,213,.09); }
.hp-home-v2.dark.hp-scrolled .hp-dock-item:hover { background: rgba(255,255,255,.1); }

.hp-dock-item.is-active {
    opacity: 1;
    padding: 0 22px 0 17px;
    color: #fff;
    background: linear-gradient(135deg, #4f8cf0, #2f5fd0);
    box-shadow: 0 6px 20px rgba(47,95,208,.45);
}
.hp-home-v2.dark .hp-dock-item.is-active {
    background: linear-gradient(135deg, #7c5cff, #5b3df5);
    box-shadow: 0 6px 20px rgba(124,92,255,.5);
}

/* ปุ่มสลับธีม */
.hp-dock-right { display: flex; align-items: center; gap: 10px; }
.hp-dock-theme {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: inherit;
    background: transparent;
    cursor: pointer;
    transition: transform .4s var(--ease), background .25s;
}
.hp-dock-theme:hover { transform: rotate(18deg); background: rgba(255,255,255,.14); }

/* ปุ่ม CTA ขอบเรืองแสงไหลวน */
.hp-dock-glow {
    padding: 2px;
    border-radius: 999px;
    background: linear-gradient(120deg, #38bdf8, #7c5cff, #ec4899, #38bdf8);
    background-size: 250% 100%;
    animation: hp-dock-flow 6s linear infinite;
    transition: transform .3s var(--ease), box-shadow .3s;
}
.hp-dock-glow:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 26px rgba(124,92,255,.45);
}
.hp-dock-glow:active { transform: scale(.96); }
.hp-dock-cta {
    display: flex;
    align-items: center;
    min-height: 50px;
    padding: 0 28px;
    border-radius: 999px;
    color: #171735 !important;
    background: #fff;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
}
@keyframes hp-dock-flow { to { background-position: 250% 0; } }

/* Responsive */
@media (max-width: 850px) {
    .hp-dock { top: 18px; left: 24px; right: 24px; }
    .hp-scrolled .hp-dock { top: 12px; }
}@media (max-width: 600px) {
    .hp-dock { top: 12px; left: 12px; right: 12px; gap: 6px; }
    .hp-dock-island { padding: 5px; }
    .hp-dock-logo { padding: 5px; }
    .hp-dock-logo b { display: none; }
    .hp-dock-mark { width: 40px; height: 40px; }
    .hp-dock-theme-island { display: none; }
    .hp-dock-item { height: 40px; padding: 0 9px; }
    .hp-dock-item.is-active { padding: 0 9px; }
    .hp-dock-item.is-active span,
    .hp-dock-item:hover span { max-width: 0; margin: 0; opacity: 0; }
    .hp-dock-cta { min-height: 42px; padding: 0 13px; font-size: 12px; }
}

/* โลโก้สีขาวเสมอในโหมดกลางวัน (แม้เลื่อนหน้า) */
.hp-scrolled .hp-dock-logo {
    color: #fff;
    background: rgba(37,79,167,.92);
    border-color: rgba(255,255,255,.25);
}
.hp-home-v2.dark.hp-scrolled .hp-dock-logo {
    background: rgba(19,22,60,.94);
}

/* Laptop output */
.hp-home-v2 .hp-result-page {
    align-items: center;
    gap: clamp(5px, 1vw, 15px);
    padding: clamp(8px, 1.6vw, 22px);
    text-align: center;
    color: #252653;
    background: radial-gradient(circle at 14% 14%, #d9edff, transparent 44%),
        radial-gradient(circle at 88% 85%, #e4d4ff, transparent 45%), #f9f7ff;
    border: 1px solid #ffffffd9;
}
.hp-home-v2.dark .hp-result-page {
    color: #fff;
    background: radial-gradient(circle at 14% 14%, #303c77, transparent 55%),
        radial-gradient(circle at 88% 85%, #533d81, transparent 55%), #242547;
    border-color: #b8adff55;
}
.hp-result-mark {
    display: grid;
    place-items: center;
    min-width: 2.35em;
    min-height: 2.15em;
    padding: 0 5px;
    border-radius: .65em;
    color: #fff;
    font-size: clamp(10px, 1.2vw, 17px);
    font-weight: 700;
    background: linear-gradient(135deg, #5272dc, #7955d7);
    box-shadow: 0 5px 13px #4e3c9b42;
}
.hp-home-v2 .hp-result-heading { font-size: clamp(15px, 2.05vw, 32px); font-weight: 700; line-height: 1.25; }
.hp-result-heading strong { color: #5b45bb; }
.hp-home-v2.dark .hp-result-heading strong { color: #d6c4ff; }
.hp-result-page .hp-result-button {
    padding: .32em .85em;
    border: 0;
    border-radius: 999px;
    background: #3f4594;
    color: #fff;
    font-size: clamp(9px, 1vw, 13px);
    font-weight: 600;
}

/* Public lesson titles */
.hp .hp-course-preview-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: .65em;
    min-height: 44px;
    padding: 9px 18px;
    border: 0;
    border-radius: 999px;
    background: #405ac3;
    color: white;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
}
.hp-course-bottom .hp-course-preview-button { width: 100%; }
.hp .hp-course-preview-button:hover { background: #3045a4; color: white; }
.hp-course-dialog {
    box-sizing: border-box;
    position: fixed;
    inset: 0;
    width: min(560px, calc(100% - 28px));
    max-height: min(86vh, 740px);
    margin: auto;
    padding: 0;
    overflow: auto;
    border: 1px solid #cbd8f0;
    border-radius: 24px;
    background: #f8faff;
    color: #19264e;
    box-shadow: 0 22px 72px #18284944;
}
.hp.dark .hp-course-dialog { background: #202146; color: #f3f2ff; border-color: #52527f; }
.hp-course-dialog::backdrop { background: #0e173a99; }
body:has(.hp-course-dialog[open]) { overflow: hidden; }
.hp-course-dialog-inner { padding: clamp(16px, 4vw, 28px); }
.hp-course-dialog-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; }
.hp-course-dialog-kicker { color: var(--accent); font-size: 13px; font-weight: 600; }
.hp-course-dialog h2 { margin: 4px 0 0; font-size: clamp(19px, 4vw, 26px); color: inherit; }
.hp-course-dialog-close, .hp-course-retry {
    border: 1px solid currentColor;
    border-radius: 999px;
    background: transparent;
    color: inherit;
    cursor: pointer;
}
.hp-course-dialog-close { width: 42px; height: 42px; flex-shrink: 0; font-size: 24px; }
.hp-course-retry { margin-top: 10px; padding: 7px 14px; }
.hp-course-dialog-body { margin: 18px 0; }
.hp-course-lesson-list { display: grid; gap: 8px; padding: 0; margin: 0; list-style: none; }
.hp-course-lesson-list li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 14px;
    background: #e9effd;
    overflow-wrap: anywhere;
}
.hp.dark .hp-course-lesson-list li { background: #30335e; }
.hp-course-lesson-list li span { flex-shrink: 0; color: var(--accent); font-weight: 700; }
.hp-course-dialog-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.hp-course-dialog-footer p { font-size: 13px; color: var(--muted); }
.hp .hp-dock-island.hp-dock-logo {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
    backdrop-filter: none;
}
.hp .hp-dock-logo .hp-dock-mark {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
}
.hp.hp-home-v2:not(.dark) .hp-dock-logo > b {
    color: #fff;
}
`
;

export default Home;
