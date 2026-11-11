import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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

const I = {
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
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
        </>
    ),
    logout: (
        <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5M21 12H9" />
        </>
    ),
    chart: (
        <path d="M4 20V4m0 16h16M8 16v-5m4 5V8m4 8v-3m4 3V6" />
    ),
};

const API = API_BASE_URL;

function readUser() {
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

function emptyLanguages() {
    return { HTML: [], CSS: [], JavaScript: [] };
}

const languageInfo = [
    {
        name: "HTML",
        key: "html",
        description: "เรียนรู้โครงสร้างพื้นฐานของเว็บไซต์",
        image: "/assets/icon/home-page/html.png",
    },
    {
        name: "CSS",
        key: "css",
        description: "ตกแต่งเว็บไซต์ให้สวยงามและน่าใช้งาน",
        image: "/assets/icon/home-page/css.png",
    },
    {
        name: "JavaScript",
        key: "js",
        description: "เพิ่มความสามารถและการโต้ตอบให้เว็บไซต์",
        image: "/assets/icon/home-page/js.png",
    },
];

const decorTokens = ["function()", "const", "<div>", "{ }", "return", "</>", "let", "async"];

function getPercent(done, total) {
    return total > 0 ? Math.round((done / total) * 100) : 0;
}

/* ---------- Avatar ---------- */
function Avatar({ src, name, variant = "default" }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    return (
        <span className={`uh-avatar ${variant}`}>
            {src && !failed ? (
                <img
                    src={src}
                    alt={`รูปโปรไฟล์ ${name || "ผู้เรียน"}`}
                    onError={() => setFailed(true)}
                />
            ) : (
                <Icon
                    size={
                        variant === "hero"
                            ? 112
                            : variant === "small"
                              ? 19
                              : 38
                    }
                >
                    {I.user}
                </Icon>
            )}
        </span>
    );
}

/* ---------- Floating Fizzy Button ---------- */
function FizzyLessonButton({ to, children }) {
    const navigate = useNavigate();
    const timerRef = useRef(null);
    const [launching, setLaunching] = useState(false);

    useEffect(() => {
        return () => window.clearTimeout(timerRef.current);
    }, []);

    function handleClick(event) {
        // รักษาการเปิดลิงก์ในแท็บใหม่ตามปกติ
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        event.preventDefault();

        if (launching) return;

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reduceMotion) {
            navigate(to);
            return;
        }

        setLaunching(true);

        // ให้เห็นเอฟเฟกต์สั้น ๆ ก่อนเปิดบทเรียน
        timerRef.current = window.setTimeout(() => {
            navigate(to);
        }, 450);
    }

    return (
        <div className="uh-fizzy-float">
            <Link
                to={to}
                className={`uh-fizzy ${launching ? "is-launching" : ""}`}
                onClick={handleClick}
                aria-label={
                    launching
                        ? "กำลังเปิดบทเรียน"
                        : undefined
                }
            >
                <span className="uh-fizzy-particles" aria-hidden="true">
                    {Array.from({ length: 28 }, (_, index) => {
                        const side = index % 4;
                        const position =
                            10 + (Math.floor(index / 4) / 6) * 80;

                        const x =
                            side === 0 || side === 1
                                ? `${position}%`
                                : side === 2
                                  ? "0%"
                                  : "100%";

                        const y =
                            side === 0
                                ? "0%"
                                : side === 1
                                  ? "100%"
                                  : `${position}%`;

                        const drift = ((index * 13) % 35) - 17;

                        return (
                            <i
                                key={index}
                                style={{
                                    "--x": x,
                                    "--y": y,
                                    "--dx": `${
                                        side === 2
                                            ? -34
                                            : side === 3
                                              ? 34
                                              : drift
                                    }px`,
                                    "--dy": `${
                                        side === 0
                                            ? -34
                                            : side === 1
                                              ? 34
                                              : drift
                                    }px`,
                                    "--size": `${4 + (index % 4)}px`,
                                    "--delay": `${(index % 7) * 0.12}s`,
                                    "--duration": `${
                                        0.8 + (index % 4) * 0.15
                                    }s`,
                                    "--particle-color": [
                                        "#8edfff",
                                        "#aab5ff",
                                        "#b8f2d5",
                                        "#ffffff",
                                    ][index % 4],
                                }}
                            />
                        );
                    })}
                </span>

                <span className="uh-fizzy-text">
                    {launching ? "กำลังเปิดบทเรียน..." : children}
                </span>

                <span className="uh-fizzy-arrow" aria-hidden="true">
    <img src="/assets/icon/UserHome-page/play-button-arrowhead.png" alt="" />
</span>
            </Link>
        </div>
    );
}

/* ---------- Language icon ---------- */
function LanguageIcon({ language }) {
    const [failed, setFailed] = useState(false);

    return (
        <span className="uh-language-icon">
            {failed ? (
                <span className="uh-icon-fallback">
                    {language.key === "js" ? "JS" : language.name}
                </span>
            ) : (
                <img
                    src={language.image}
                    alt=""
                    onError={() => setFailed(true)}
                />
            )}
        </span>
    );
}

/* ---------- UserHome ---------- */
function UserHome() {
    const navigate = useNavigate();
    const drawerRef = useRef(null);

    const [user, setUser] = useState(readUser);
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem("theme") === "dark"
                ? "dark"
                : "light";
        } catch {
            return "light";
        }
    });

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [progress, setProgress] = useState([]);
    const [openLanguages, setOpenLanguages] = useState([]);
    const [languageLessons, setLanguageLessons] =
        useState(emptyLanguages);

    const [lessonsLoading, setLessonsLoading] = useState(true);
    const [progressLoading, setProgressLoading] = useState(true);
    const [lessonsError, setLessonsError] = useState("");
    const [progressError, setProgressError] = useState("");

    const isDark = theme === "dark";
    const userName = user?.name || "ผู้เรียน";

    const imagePath =
        typeof user?.profile_image === "string"
            ? user.profile_image
            : "";

    const profileImageUrl = imagePath
        ? /^https?:\/\//i.test(imagePath)
            ? imagePath
            : `${API}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`
        : null;

    /* ---------- Theme ---------- */
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);

        try {
            localStorage.setItem("theme", theme);
        } catch {
            // สลับโหมดได้แม้ไม่สามารถบันทึกการตั้งค่า
        }
    }, [theme]);

    /* ---------- Sync user/profile ---------- */
    useEffect(() => {
        function syncUser() {
            setUser(readUser());
        }

        window.addEventListener("userUpdated", syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("userUpdated", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    useEffect(() => {
        if (!user?.id) {
            navigate("/login", { replace: true });
        }
    }, [user?.id, navigate]);

    /* ---------- Drawer ---------- */
    useEffect(() => {
        const drawer = drawerRef.current;

        if (!drawer || !isMenuOpen) return;

        if (!drawer.open) drawer.showModal();

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            if (drawer.open) drawer.close();
            document.body.style.overflow = previousOverflow;
        };
    }, [isMenuOpen]);

    function handleLogout() {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setIsMenuOpen(false);
        navigate("/");
    }

    /* ---------- Load progress ---------- */
    useEffect(() => {
        if (!user?.id) return;

        const controller = new AbortController();

        setProgressLoading(true);
        setProgressError("");
        setProgress([]);

        async function loadProgress() {
            try {
                const response = await fetch(
                    `${API}/api/progress/${user.id}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("ไม่สามารถโหลดความคืบหน้าได้");
                }

                const data = await response.json();

                setProgress(
                    Array.isArray(data)
                        ? data
                        : Array.isArray(data?.progress)
                          ? data.progress
                          : []
                );
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Progress Error:", error);
                    setProgressError(
                        "ยังโหลดความคืบหน้าไม่ได้ กรุณาลองรีเฟรชหน้า"
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setProgressLoading(false);
                }
            }
        }

        loadProgress();

        return () => controller.abort();
    }, [user?.id]);

    /* ---------- Load lessons ---------- */
    useEffect(() => {
        const controller = new AbortController();

        async function loadLessons() {
            try {
                const response = await fetch(
                    `${API}/api/categories`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("ไม่สามารถโหลดหมวดหมู่ได้");
                }

                const categories = await response.json();

                if (!Array.isArray(categories)) {
                    throw new Error("รูปแบบข้อมูลหมวดหมู่ไม่ถูกต้อง");
                }

                const results = await Promise.all(
                    categories
                        .filter((category) =>
                            ["HTML", "CSS", "JavaScript"].includes(
                                category.name
                            )
                        )
                        .map(async (category) => {
                            const lessonResponse = await fetch(
                                `${API}/api/categories/${category.id}/lessons`,
                                { signal: controller.signal }
                            );

                            if (!lessonResponse.ok) {
                                throw new Error(
                                    `ไม่สามารถโหลดบทเรียน ${category.name} ได้`
                                );
                            }

                            const data = await lessonResponse.json();

                            if (!Array.isArray(data)) {
                                throw new Error(
                                    "รูปแบบข้อมูลบทเรียนไม่ถูกต้อง"
                                );
                            }

                            return [
                                category.name,
                                [...data]
                                    .sort(
                                        (a, b) =>
                                            Number(a.order_index || 0) -
                                            Number(b.order_index || 0)
                                    )
                                    .map((lesson) => Number(lesson.id)),
                            ];
                        })
                );

                setOpenLanguages(categories.map((category) => category.name));
                setLanguageLessons({
                    ...emptyLanguages(),
                    ...Object.fromEntries(results),
                });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Lessons Error:", error);
                    setLessonsError(
                        "ยังโหลดบทเรียนไม่ได้ กรุณาลองรีเฟรชหน้า"
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLessonsLoading(false);
                }
            }
        }

        loadLessons();

        return () => controller.abort();
    }, []);

    /* ---------- Calculations ---------- */
    const completedIds = new Set(
        progress
            .filter((item) => item.completed === true)
            .map((item) => Number(item.lesson_id))
    );

    const languages = languageInfo.filter((language) => openLanguages.includes(language.name)).map((language) => {
        const ids = languageLessons[language.name];

        const completed = ids.filter((id) =>
            completedIds.has(id)
        ).length;

        return {
            ...language,
            total: ids.length,
            completed,
            lesson:
                ids.find((id) => !completedIds.has(id)) ??
                ids[0] ??
                null,
        };
    });

    const totalLessons = languages.reduce(
        (sum, language) => sum + language.total,
        0
    );

    const totalCompleted = languages.reduce(
        (sum, language) => sum + language.completed,
        0
    );

    const overallPercentage = getPercent(
        totalCompleted,
        totalLessons
    );

    const statsReady =
        !lessonsLoading &&
        !progressLoading &&
        !lessonsError &&
        !progressError;

    const continueTarget = statsReady
        ? languages.find(
              (language) =>
                  language.lesson &&
                  language.total > 0 &&
                  language.completed < language.total
          )
        : null;

    function buttonLabel(language) {
        if (!statsReady) return "เปิดบทเรียน";
        if (language.completed === 0) return "เริ่มต้นเรียน";
        if (language.completed >= language.total) {
            return "ทบทวนบทเรียน";
        }
        return "เรียนต่อ";
    }

    if (!user?.id) return null;

    return (
        <div className={`uh uh-v2 ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            {/* ===== Navbar ===== */}
            <header className="uh-nav uh-nav-split">
    {/* ด้านซ้าย */}
    <Link
        className="uh-logo"
        to="/user-home"
        aria-label="Kodivana หน้าหลักผู้ใช้"
    >
        <span className="uh-logo-mark">
            <img
            className="hp-dock-logo-image"
            src="/assets/logo/logo.png"
            alt=""
        />
        </span>
        <b>Kodivana</b>
    </Link>

    {/* ด้านขวา */}
    <div className="uh-nav-actions">
        <button
            type="button"
            className="uh-iconbtn"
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
                className="uh-theme-image"
                src={
                    isDark
                        ? "/assets/icon/Register/sun.png"
                        : "/assets/icon/Register/moon.png"
                }
                alt=""
            />
        </button>

        <button
            type="button"
            className="uh-profile-button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="เปิดเมนูผู้ใช้งาน"
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            aria-controls="uh-user-menu"
        >
            <Avatar
                src={profileImageUrl}
                name={userName}
                variant="small"
            />
            <span>{userName}</span>
            <Icon size={19}>{I.menu}</Icon>
        </button>
    </div>
</header>

            {/* ===== Account menu ===== */}
            <dialog
                ref={drawerRef}
                id="uh-user-menu"
                className="uh-drawer"
                aria-labelledby="uh-menu-title"
                onCancel={() => setIsMenuOpen(false)}
                onClose={() => setIsMenuOpen(false)}
                onClick={(event) => {
                    if (event.target !== event.currentTarget) return;

                    const rect =
                        event.currentTarget.getBoundingClientRect();

                    if (
                        event.clientX < rect.left ||
                        event.clientX > rect.right ||
                        event.clientY < rect.top ||
                        event.clientY > rect.bottom
                    ) {
                        setIsMenuOpen(false);
                    }
                }}
            >
                <div className="uh-drawer-head">
                    <h2 id="uh-menu-title">เมนูผู้ใช้งาน</h2>

                    <button
                        type="button"
                        className="uh-iconbtn"
                        onClick={() => setIsMenuOpen(false)}
                        aria-label="ปิดเมนู"
                    >
                        <Icon size={19}>{I.close}</Icon>
                    </button>
                </div>

                <div className="uh-drawer-profile">
                    <Avatar src={profileImageUrl} name={userName} />
                    <strong>{userName}</strong>
                    {user?.email && <p>{user.email}</p>}
                </div>

                <Link
                    className="uh-menu-item"
                    to="/account"
                    onClick={() => setIsMenuOpen(false)}
                >
                    <Icon size={20}>{I.user}</Icon>
                    จัดการบัญชี
                    <Icon size={17}>{I.arrow}</Icon>
                </Link>

                <button
                    type="button"
                    className="uh-menu-item danger"
                    onClick={handleLogout}
                >
                    <Icon size={20}>{I.logout}</Icon>
                    ออกจากระบบ
                </button>
            </dialog>

            <main>
                {/* ===== Welcome ===== */}
                <section
                    className="uh-welcome"
                    aria-labelledby="uh-title"
                >
                    <div className="uh-scenery" aria-hidden="true">
                        {Array.from({ length: 26 }, (_, index) => (
                            <span className="uh-decor-token" key={index} style={{ left: `${2 + ((index * 37) % 94)}%`, top: `${10 + ((index * 23) % 86)}%`, fontSize: `${12 + (index % 3) * 4}px` }}>
                                {decorTokens[index % decorTokens.length]}
                            </span>
                        ))}
                    </div>

                    <div className="uh-welcome-inner">
                        <Avatar
                            src={profileImageUrl}
                            name={userName}
                            variant="hero"
                        />

                        <div className="uh-welcome-copy">
                            <span className="uh-chip">
                                <i /> พื้นที่การเรียนรู้ของคุณ
                            </span>

                            <h1 id="uh-title">
                                ยินดีต้อนรับเข้าสู่การเดินทาง {" "}
                                <span className="uh-welcome-name">
                                    {userName}
                                </span>
                            </h1>

                            <p className="uh-welcome-description">
                                วันนี้มาเรียนรู้อีกนิด
                                แล้วสร้างสิ่งใหม่ไปด้วยกัน
                            </p>

                            <div className="uh-welcome-actions">
                                {continueTarget ? (
                                    <FizzyLessonButton to={`/lesson/${continueTarget.lesson}`}>
    {continueTarget.completed === 0
        ? "เริ่มเรียน"
        : "เรียนต่อ"}{" "}
    {continueTarget.name}
</FizzyLessonButton>
                                ) : (
                                    <a
                                        className="uh-button white"
                                        href="#uh-courses"
                                    >
                                        เลือกบทเรียน
                                        <span>
                                            <Icon size={19}>
                                                {I.arrow}
                                            </Icon>
                                        </span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ===== Dashboard ===== */}
                <div className="uh-content">
                    {(lessonsError || progressError) && (
                        <div className="uh-notice" role="alert">
                            {lessonsError && <p>{lessonsError}</p>}
                            {progressError && <p>{progressError}</p>}
                        </div>
                    )}

                    <section className="uh-dashboard">
                        <aside
                            className="uh-card uh-progress"
                            aria-labelledby="uh-progress-title"
                        >
                            <div className="uh-card-heading">
                                <span>
                                    <Icon size={20}>{I.chart}</Icon>
                                </span>
                                <h2 id="uh-progress-title">
                                    ความคืบหน้าของคุณ
                                </h2>
                            </div>

                            <div
                                className="uh-ring"
                                role="img"
                                aria-label={
                                    statsReady
                                        ? `เรียนสำเร็จ ${overallPercentage} เปอร์เซ็นต์`
                                        : "ยังไม่แสดงข้อมูลความคืบหน้า"
                                }
                                style={{
                                    "--progress-angle": `${
                                        statsReady
                                            ? overallPercentage * 3.6
                                            : 0
                                    }deg`,
                                }}
                            >
                                <div>
                                    <strong>
                                        {statsReady
                                            ? overallPercentage
                                            : "—"}
                                        {statsReady && <small>%</small>}
                                    </strong>
                                    <span>ความคืบหน้ารวม</span>
                                </div>
                            </div>

                            <p className="uh-progress-caption">
                                {statsReady ? (
                                    <>
                                        เรียนแล้ว{" "}
                                        <strong>{totalCompleted}</strong>
                                        {" "}จาก{" "}
                                        <strong>{totalLessons}</strong>
                                        {" "}บทเรียน
                                    </>
                                ) : lessonsLoading || progressLoading ? (
                                    "กำลังโหลดความคืบหน้า..."
                                ) : (
                                    "ยังแสดงความคืบหน้าไม่ได้"
                                )}
                            </p>

                            <div className="uh-side-list">
                                {languages.map((language) => (
                                    <div key={language.name}>
                                        <div className="uh-row">
                                            <span>
                                                <i className={language.key} />
                                                {language.name}
                                            </span>
                                            <span>
                                                {statsReady
                                                    ? `${language.completed}/${language.total}`
                                                    : "—"}
                                            </span>
                                        </div>

                                        <div className="uh-bar">
                                            <div
                                                className={language.key}
                                                style={{
                                                    width: `${
                                                        statsReady
                                                            ? getPercent(
                                                                  language.completed,
                                                                  language.total
                                                              )
                                                            : 0
                                                    }%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <p className="uh-encouragement">
                                ค่อย ๆ เรียนรู้ ทุกก้าวมีความหมาย
                            </p>
                        </aside>

                        <div className="uh-courses" id="uh-courses">
                            <div className="uh-section-heading">
                                <h2>วันนี้อยากเรียนภาษาอะไร?</h2>
                                <p>
                                    เลือกเริ่มต้นใหม่
                                    หรือเรียนต่อจากบทเรียนของคุณ
                                </p>
                            </div>

                            <div className="uh-language-grid">
                                {languageInfo.map((course, index) => {
                                    const language = languages.find((item) => item.name === course.name);
                                    if (!language) {
                                        const locked = !lessonsLoading && !lessonsError;
                                        return (
                                            <article className={`uh-card uh-language uh-course-unavailable ${course.key}`}
                                                key={course.name} aria-label={course.name}>
                                                <div className="uh-course-locked-background" aria-hidden="true">
                                                    <LanguageIcon language={course} />
                                                    <h3>{course.name}</h3>
                                                    <p>{course.description}</p>
                                                    <div className="uh-course-locked-line" />
                                                    <div className="uh-course-locked-line uh-course-locked-line-short" />
                                                </div>
                                                <div className="uh-course-lock">
                                                    {locked && <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
                                                        stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                                        <rect x="5" y="10" width="14" height="11" rx="3" />
                                                        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
                                                    </svg>}
                                                    <strong>{course.name}</strong>
                                                    <span>{locked ? "บทเรียนถูกล็อกอยู่" : lessonsError ? "โหลดสถานะบทเรียนไม่ได้" : "กำลังโหลดบทเรียน…"}</span>
                                                </div>
                                            </article>
                                        );
                                    }

                                    const percent = getPercent(
                                        language.completed,
                                        language.total
                                    );

                                    return (
                                        <article
                                            className={`uh-card uh-language ${language.key}`}
                                            key={language.name}
                                            style={{
                                                "--delay": `${index * 90}ms`,
                                            }}
                                        >
                                            <div className="uh-language-top">
                                                <LanguageIcon
                                                    language={language}
                                                />

                                                <span className="uh-lesson-count">
                                                    {lessonsLoading ||
                                                    lessonsError
                                                        ? "—"
                                                        : language.total}
                                                    {" "}บทเรียน
                                                </span>
                                            </div>

                                            <h3>{language.name}</h3>
                                            <p className="uh-language-description">
                                                {language.description}
                                            </p>

                                            <div className="uh-language-progress">
                                                <div className="uh-row">
                                                    <span>ความคืบหน้า</span>
                                                    <span>
                                                        {statsReady
                                                            ? `${percent}%`
                                                            : "—"}
                                                    </span>
                                                </div>

                                                <div
                                                    className="uh-bar"
                                                    role={
                                                        statsReady
                                                            ? "progressbar"
                                                            : undefined
                                                    }
                                                    aria-label={`ความคืบหน้า ${language.name}`}
                                                    aria-valuemin={
                                                        statsReady ? 0 : undefined
                                                    }
                                                    aria-valuemax={
                                                        statsReady ? 100 : undefined
                                                    }
                                                    aria-valuenow={
                                                        statsReady
                                                            ? percent
                                                            : undefined
                                                    }
                                                >
                                                    <div
                                                        className={language.key}
                                                        style={{
                                                            width: `${
                                                                statsReady
                                                                    ? percent
                                                                    : 0
                                                            }%`,
                                                        }}
                                                    />
                                                </div>

                                                <span className="uh-completion">
                                                    {statsReady
                                                        ? `เรียนแล้ว ${language.completed} จาก ${language.total} บทเรียน`
                                                        : "รอข้อมูลความคืบหน้า"}
                                                </span>
                                            </div>

                                            {language.lesson ? (
    <Link
        className="uh-course-button"
        to={`/lesson/${language.lesson}`}
    >
        <span className="uh-course-button-label">
            {buttonLabel(language)}
        </span>

        <span
            className="uh-course-chevrons"
            aria-hidden="true"
        >
            <svg
                width="39"
                height="26"
                viewBox="0 0 66 43"
                fill="none"
            >
                <path
                    className="uh-chevron uh-chevron-back"
                    d="M3 4L21 21.5L3 39"
                />
                <path
                    className="uh-chevron uh-chevron-middle"
                    d="M23 4L41 21.5L23 39"
                />
                <path
                    className="uh-chevron uh-chevron-front"
                    d="M43 4L61 21.5L43 39"
                />
            </svg>
        </span>
    </Link>
) : (
    <button
        type="button"
        className="uh-course-button"
        disabled
    >
        {lessonsLoading
            ? "กำลังโหลด..."
            : lessonsError
              ? "โหลดบทเรียนไม่ได้"
              : "ยังไม่มีบทเรียน"}
    </button>
)}
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <footer className="uh-footer">
                        <span>Kodivana</span>
                        <p>เรียนรู้ทีละขั้น สร้างสรรค์ได้ด้วยตัวเอง</p>
                    </footer>
                </div>
            </main>
        </div>
    );
}

/* ---------- Styles ---------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&display=swap');

body:has(.uh) { margin: 0; }
html:has(.uh) { scroll-behavior: smooth; }

.uh,
.uh * {
    box-sizing: border-box;
    font-family: 'Prompt', sans-serif;
}

.uh {
    --ink: #173758;
    --muted: #526e8c;
    --accent: #286bcc;
    --surface: rgba(255,255,255,.8);
    --solid: #f5faff;
    --line: rgba(101,148,196,.2);
    --track: #dce8f4;
    --soft: rgba(70,133,207,.09);
    --ease: cubic-bezier(.22,1,.36,1);
    --shadow: 0 15px 40px rgba(35,88,141,.07);

    min-height: 100vh;
    width: 100%;
    overflow-x: clip;
    color: var(--ink);
    background: #e8f3fc;
    font-size: 16px;
    line-height: 1.7;
}

.uh.dark {
    --ink: #eef3ff;
    --muted: #bbc8e1;
    --accent: #b6c0ff;
    --surface: rgba(255,255,255,.06);
    --solid: #182344;
    --line: rgba(255,255,255,.14);
    --track: #2c3b58;
    --soft: rgba(164,177,255,.1);
    --shadow: 0 15px 40px rgba(0,0,0,.12);

    background: #0c1128;
}

.uh a { color: inherit; text-decoration: none; }
.uh h1, .uh h2, .uh h3, .uh p { margin: 0; }
.uh h2, .uh h3 { font-weight: 500; }
.uh button { font: inherit; cursor: pointer; }
.uh svg { flex-shrink: 0; }
.uh a, .uh button { -webkit-tap-highlight-color: transparent; }

.uh a:focus-visible,
.uh button:focus-visible {
    outline: 3px solid #ffce54;
    outline-offset: 4px;
}

.uh button:disabled {
    cursor: not-allowed;
    opacity: .6;
}

/* ---------- Navbar ---------- */
.uh-nav {
    position: fixed;
    z-index: 30;
    top: 22px;
    left: 28px;
    right: 28px;

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;

    min-height: 62px;
    padding: 8px 10px 8px 19px;
    border: 1px solid rgba(255,255,255,.5);
    border-radius: 999px;

    color: var(--ink);
    background: rgba(244,250,255,.92);
    box-shadow: 0 8px 28px rgba(14,47,95,.08);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
}

.uh.dark .uh-nav {
    background: rgba(22,32,65,.94);
    border-color: rgba(255,255,255,.18);
}

.uh-logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 23px;
    font-weight: 600;
    letter-spacing: -.7px;
}

.uh-logo-mark {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 12px;
    color: #286bcc;
    background: #fff;
    transition: transform .4s var(--ease);
}

.uh-logo:hover .uh-logo-mark { transform: rotate(-8deg); }
.uh-nav-caption { color: var(--muted); font-size: 14px; }
.uh-nav-actions { display: flex; align-items: center; gap: 9px; }

.uh-iconbtn {
    display: grid;
    place-items: center;
    width: 41px;
    height: 41px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: var(--accent);
    background: var(--soft);
    transition: transform .3s var(--ease);
}

.uh-iconbtn:hover { transform: rotate(8deg); }

.uh-profile-button {
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: 250px;
    padding: 4px 12px 4px 5px;
    border: 1px solid var(--line);
    border-radius: 99px;
    color: var(--ink);
    background: var(--surface);
    font-size: 14px !important;
}

.uh-profile-button > span:not(.uh-avatar) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* ---------- Avatar ---------- */
.uh-avatar {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 86px;
    height: 86px;
    overflow: hidden;

    border: 3px solid rgba(255,255,255,.7);
    border-radius: 50%;
    color: #fff;
    background: linear-gradient(145deg,#82bde9,#518cc6);
    box-shadow: 0 8px 22px rgba(12,55,109,.13);
}

.uh-avatar img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

/* รูปโปรไฟล์ส่วนต้อนรับ: 86 × 3 = 258px */
.uh-avatar.hero {
    width: 180px;
    height: 188px;
    border-width: 5px;
    box-shadow: 0 18px 45px rgba(12,55,109,.18);
}

.uh-avatar.small {
    width: 32px;
    height: 32px;
    border-width: 1px;
    box-shadow: none;
}

/* ---------- Welcome ---------- */
.uh-welcome {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    padding: 136px 36px 104px;
    color: #fff;

    background:
        radial-gradient(ellipse at 85% 100%,#a8d9fa,transparent 58%),
        linear-gradient(135deg,#184b9f,#2b7cd1 65%,#74b8e9);
}

.uh.dark .uh-welcome {
    background:
        radial-gradient(
            ellipse at 85% 100%,
            rgba(87,107,180,.5),
            transparent 58%
        ),
        linear-gradient(135deg,#070c24,#182857 65%,#354b85);
}

.uh-scenery {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
}

.uh-stars { position: absolute; inset: 0; opacity: 0; }
.uh.dark .uh-stars { opacity: 1; }

.uh-stars i {
    position: absolute;
    width: 2px;
    height: 2px;
    border-radius: 50%;
    background: #fff;
}

.uh-moon {
    position: absolute;
    top: 114px;
    right: 8%;
    width: 65px;
    height: 65px;
    border-radius: 50%;
    background: #fff5d4;
    box-shadow: 0 0 55px rgba(255,245,212,.25);
    opacity: 0;
}

.uh.dark .uh-moon { opacity: 1; }

.uh-hills {
    position: absolute;
    bottom: -1px;
    width: 100%;
    height: 160px;
}

.uh-hill-back { fill: #68be68; }
.uh-hill-front { fill: #369653; }
.uh.dark .uh-hill-back { fill: #28655b; }
.uh.dark .uh-hill-front { fill: #16463f; }

.uh-welcome-inner {
    display: flex;
    align-items: center;
    gap: 48px;
    max-width: 1320px;
    margin: 0 auto;
    animation: uh-enter .8s var(--ease) both;
}

.uh-welcome-copy {
    flex: 1;
    min-width: 0;
}

.uh-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 13px;
    margin-bottom: 18px;
    border: 1px solid rgba(255,255,255,.23);
    border-radius: 99px;
    background: rgba(255,255,255,.12);
    font-size: 13px;
}

.uh-chip i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #b8f3d0;
    box-shadow: 0 0 0 4px rgba(184,243,208,.13);
}

.uh-welcome h1 {
    font-size: clamp(28px,3vw,42px);
    font-weight: 600;
    line-height: 1.55;
    letter-spacing: -.5px;
    overflow-wrap: anywhere;
}

.uh-welcome-name {
    display: inline;
    margin-top: 0;
}

.uh .uh-welcome-description {
    margin-top: 12px;
    color: #edf5ff;
    font-size: 16px;
    line-height: 1.9;
}

.uh-welcome-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 18px;
    margin-top: 25px;
}

.uh-button {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 17px;
    min-height: 53px;
    padding: 6px 7px 6px 22px;
    border-radius: 99px;
    font-size: 16px;
    font-weight: 500;
    transition: transform .3s var(--ease),box-shadow .3s;
}

.uh-button.white { color: #173758; background: #fff; }

.uh-button > span {
    display: grid;
    place-items: center;
    width: 39px;
    height: 39px;
    border-radius: 50%;
    color: #fff;
    background: #1b315f;
}

.uh.dark .uh-button > span { background: #6d76d6; }

.uh-button:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px rgba(9,35,75,.15);
}

.uh-button:active { transform: scale(.97); }
.uh-welcome-note { color: #edf5ff; font-size: 13px; }

/* ---------- Dashboard ---------- */
.uh-content {
    position: relative;
    padding: 0 36px 25px;
    background:
        radial-gradient(
            ellipse at 0% 35%,
            rgba(124,190,239,.18),
            transparent 50%
        ),
        linear-gradient(#e4f1fc,#eff8ff);
}

.uh.dark .uh-content {
    background:
        radial-gradient(
            ellipse at 0% 35%,
            rgba(58,83,162,.2),
            transparent 50%
        ),
        linear-gradient(#101b36,#0c1128);
}

.uh-dashboard {
    position: relative;
    top: -34px;
    display: grid;
    grid-template-columns: 292px minmax(0,1fr);
    align-items: start;
    gap: 27px;
    max-width: 1320px;
    margin: 0 auto;
}

.uh-card {
    border: 1px solid var(--line);
    border-radius: 26px;
    background: var(--surface);
    box-shadow: var(--shadow);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
}

.uh-progress {
    position: sticky;
    top: 105px;
    padding: 25px 24px;
}

.uh-card-heading {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 26px;
}

.uh-card-heading > span { display: grid; color: var(--accent); }
.uh-card-heading h2 { font-size: 18px; }

.uh-ring {
    display: grid;
    place-items: center;
    width: 168px;
    height: 168px;
    margin: 0 auto;
    border-radius: 50%;
    background: conic-gradient(
        #4485d2 0deg,
        #62b6d2 var(--progress-angle),
        var(--track) var(--progress-angle),
        var(--track) 360deg
    );
}

.uh.dark .uh-ring {
    background: conic-gradient(
        #7b87dd 0deg,
        #6eb3ce var(--progress-angle),
        var(--track) var(--progress-angle),
        var(--track) 360deg
    );
}

.uh-ring > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 142px;
    height: 142px;
    border-radius: 50%;
    background: var(--solid);
}

.uh-ring strong { font-size: 39px; font-weight: 600; line-height: 1.4; }
.uh-ring small { margin-left: 2px; font-size: 17px; font-weight: 400; }
.uh-ring > div > span { color: var(--muted); font-size: 12px; }

.uh .uh-progress-caption {
    margin-top: 20px;
    color: var(--muted);
    font-size: 14px;
    text-align: center;
}

.uh-progress-caption strong { color: var(--ink); font-weight: 500; }

.uh-side-list {
    display: flex;
    flex-direction: column;
    gap: 18px;
    margin-top: 25px;
    padding-top: 22px;
    border-top: 1px solid var(--line);
}

.uh-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 9px;
    font-size: 14px;
}

.uh-row > span:first-child {
    display: inline-flex;
    align-items: center;
    gap: 7px;
}

.uh-row > span:last-child { color: var(--muted); }
.uh-row i { width: 7px; height: 7px; border-radius: 3px; }
.uh-row i.html { background: #ed9953; }
.uh-row i.css { background: #36b8e3; }
.uh-row i.js { background: #e6b837; }

.uh-bar {
    height: 8px;
    border-radius: 99px;
    overflow: hidden;
    background: var(--track);
}

.uh-bar > div {
    height: 100%;
    border-radius: inherit;
    transition: width .8s var(--ease);
}

.uh-bar .html { background: linear-gradient(90deg,#f5bc85,#e68a48); }
.uh-bar .css { background: linear-gradient(90deg,#72cfea,#319fcf); }
.uh-bar .js { background: linear-gradient(90deg,#f2d880,#deb034); }

.uh .uh-encouragement {
    margin-top: 24px;
    padding: 12px 7px;
    border-radius: 12px;
    color: var(--muted);
    background: var(--soft);
    text-align: center;
    font-size: 12px;
}

/* ---------- Larger language typography ---------- */
.uh-courses {
    min-width: 0;
    padding-top: 62px;
    scroll-margin-top: 100px;
}

.uh-section-heading { margin-bottom: 25px; }

.uh-eyebrow {
    display: block;
    margin-bottom: 8px;
    color: var(--accent);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 1.8px;
}

.uh-section-heading h2 { font-size: clamp(25px,2.5vw,32px); }
.uh-section-heading p { margin-top: 7px; color: var(--muted); font-size: 16px; }

.uh-language-grid {
    display: grid;
    grid-template-columns: repeat(3,minmax(0,1fr));
    gap: 20px;
}

.uh-language {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
    padding: 28px 24px;

    animation: uh-enter .8s var(--ease) var(--delay) backwards;
    transition:
        transform .4s var(--ease),
        box-shadow .3s,
        border-color .3s;
}

.uh-course-unavailable { min-height: 300px; }
.uh-course-locked-background {
    display: grid;
    align-content: start;
    gap: 18px;
    filter: blur(3px);
    opacity: .42;
}
.uh-course-locked-line {
    height: 10px;
    border-radius: 999px;
    background: currentColor;
    opacity: .26;
}
.uh-course-locked-line-short { width: 65%; }
.uh-course-lock {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 16px;
    text-align: center;
    color: #30285b;
    background: rgba(247, 243, 255, .62);
}
.uh.dark .uh-course-lock { color: #f4efff; background: rgba(24, 19, 54, .72); }
.uh-course-lock strong { font-size: 22px; }
.uh-course-lock span {
    padding: 5px 14px;
    border: 1px solid currentColor;
    border-radius: 999px;
    font-weight: 600;
}

.uh-language::before {
    content: "";
    position: absolute;
    z-index: -1;
    top: -70px;
    right: -60px;
    width: 180px;
    height: 180px;
    border-radius: 50%;
    background: var(--glow);
    filter: blur(35px);
    opacity: .5;
}

.uh-language.html { --glow: rgba(255,172,102,.25); }
.uh-language.css { --glow: rgba(74,188,236,.25); }
.uh-language.js { --glow: rgba(247,205,91,.25); }

.uh-language-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 23px;
}

.uh-language-icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 60px;
    height: 60px;
    border-radius: 18px;
    background: rgba(255,255,255,.65);
    transition: transform .4s var(--ease);
}

.uh.dark .uh-language-icon { background: rgba(255,255,255,.07); }

.uh-language-icon img {
    display: block;
    width: 40px;
    height: 40px;
    object-fit: contain;
}

.uh-icon-fallback {
    color: var(--accent);
    font-size: 14px;
    font-weight: 600;
}

.uh-lesson-count {
    padding: 5px 9px;
    border: 1px solid var(--line);
    border-radius: 99px;
    color: var(--muted);
    font-size: 14px;
    white-space: nowrap;
}

.uh-language h3 {
    margin-bottom: 12px;
    font-size: 28px;
    overflow-wrap: anywhere;
}

.uh-language-description {
    color: var(--muted);
    font-size: 16px;
    line-height: 1.9;
}

.uh-language-progress {
    margin-top: auto;
    padding-top: 29px;
    padding-bottom: 23px;
}

.uh-completion {
    display: block;
    margin-top: 11px;
    color: var(--muted);
    font-size: 14px;
    line-height: 1.8;
}

.uh-course-button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 49px;
    padding: 11px 16px;
    border: 1px solid var(--line);
    border-radius: 99px;
    color: var(--accent) !important;
    background: var(--soft);
    font-size: 16px !important;
    font-weight: 500;
    transition: background .25s,transform .3s var(--ease);
}

.uh-course-button svg { transition: transform .3s var(--ease); }
.uh-course-button:hover svg { transform: translateX(3px); }
.uh-course-button:active:not(:disabled) { transform: scale(.97); }

.uh-notice {
    position: relative;
    max-width: 1320px;
    margin: 0 auto;
    padding: 14px 0 48px;
    color: var(--ink);
    font-size: 14px;
}

.uh-footer {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    max-width: 1320px;
    margin: 5px auto 0;
    padding-top: 22px;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 13px;
}

.uh-footer > span {
    color: var(--ink);
    font-size: 18px;
    font-weight: 600;
}

/* ---------- Account drawer ---------- */
.uh-drawer {
    position: fixed;
    inset: 12px 12px 12px auto;
    width: 320px;
    max-width: calc(100vw - 24px);
    max-height: calc(100svh - 24px);
    height: calc(100svh - 24px);
    margin: 0;
    padding: 22px;
    border: 1px solid var(--line);
    border-radius: 27px;
    color: var(--ink);
    background: var(--solid);
    box-shadow: -15px 0 60px rgba(7,20,49,.18);
}

.uh-drawer[open] { animation: uh-drawer-enter .3s var(--ease); }

.uh-drawer::backdrop {
    background: rgba(6,16,39,.4);
    backdrop-filter: blur(5px);
}

.uh-drawer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}

.uh-drawer-head h2 { font-size: 18px; }

.uh-drawer-profile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 30px 0;
}

.uh-drawer-profile strong {
    max-width: 100%;
    overflow-wrap: anywhere;
    font-weight: 500;
}

.uh-drawer-profile p {
    max-width: 100%;
    color: var(--muted);
    font-size: 14px;
    overflow-wrap: anywhere;
}

.uh-menu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    margin-bottom: 10px;
    padding: 15px;
    border: 0;
    border-radius: 15px;
    color: var(--ink);
    background: var(--soft);
    text-align: left;
    font-size: 15px !important;
}

.uh-menu-item > svg:last-child:not(:first-child) {
    margin-left: auto;
}

.uh-menu-item.danger {
    color: #bd3e58;
    background: rgba(215,81,112,.08);
}

.uh.dark .uh-menu-item.danger { color: #ffb5c6; }

/* ---------- Motion ---------- */
@media (hover:hover) and (pointer:fine) {
    .uh-language:hover {
        transform: translateY(-6px);
        border-color: rgba(92,150,216,.4);
        box-shadow: 0 20px 45px rgba(32,84,139,.13);
    }

    .uh-language:hover .uh-language-icon {
        transform: rotate(-5deg) translateY(-2px);
    }
}

@keyframes uh-enter {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}

@keyframes uh-drawer-enter {
    from { opacity: 0; transform: translateX(25px); }
    to { opacity: 1; transform: translateX(0); }
}

/* ---------- Responsive ---------- */
@media (max-width:1250px) {
    .uh-dashboard {
        grid-template-columns: 260px minmax(0,1fr);
        gap: 22px;
    }

    .uh-language-grid { gap: 15px; }
    .uh-language { padding: 25px 19px; }
}

@media (max-width:1100px) {
    .uh-dashboard { grid-template-columns: 1fr; }
    .uh-progress { position: static; }
    .uh-courses { padding-top: 8px; }
    .uh-welcome-inner { gap: 34px; }
    .uh-welcome h1 { font-size: 34px; }
}

@media (max-width:850px) {
    .uh-language-grid { grid-template-columns: 1fr; gap: 20px; }
    .uh-language { padding: 28px; }
    .uh-language-top { flex-wrap: nowrap; }
    .uh-welcome-inner { gap: 28px; }

    .uh-avatar.hero {
        width: 200px;
        height: 200px;
    }

    .uh-avatar.hero > svg {
        width: 90px;
        height: 90px;
    }

    .uh-welcome h1 { font-size: 29px; }
}

@media (max-width:720px) {
    .uh-nav {
        top: 12px;
        left: 16px;
        right: 16px;
        min-height: 58px;
        padding-left: 13px;
        gap: 10px;
    }

    .uh-logo { font-size: 20px; gap: 7px; }
    .uh-logo-mark { width: 32px; height: 32px; }
    .uh-nav-caption { display: none; }
    .uh-profile-button { max-width: 170px; }

    .uh-welcome {
        padding: 110px 22px 80px;
    }

    .uh-welcome-inner {
        flex-direction: column;
        align-items: center;
        gap: 24px;
        text-align: center;
    }

    .uh-avatar.hero {
        width: 195px;
        height: 195px;
    }

    .uh-welcome h1 {
        font-size: clamp(26px,5.5vw,34px);
    }

    .uh-welcome-description { font-size: 15px; }
    .uh-welcome-actions { justify-content: center; gap: 14px; }
    .uh-welcome-note { width: 100%; }
    .uh-content { padding: 0 20px 24px; }
    .uh-section-heading h2 { font-size: 27px; }

    .uh-footer {
        flex-direction: column;
        align-items: center;
        gap: 6px;
        text-align: center;
    }
}

@media (max-width:420px) {
    .uh-profile-button > span:not(.uh-avatar) { display: none; }
    .uh-profile-button { padding-right: 10px; gap: 7px; }
    .uh-nav-actions { gap: 6px; }

    .uh-avatar.hero {
        width: 180px;
        height: 180px;
    }

    .uh-language { padding: 25px 22px; }
    .uh-language h3 { font-size: 27px; }
}

@media (prefers-reduced-motion:reduce) {
    html:has(.uh) { scroll-behavior: auto; }

    .uh *,
    .uh *::before,
    .uh *::after {
        animation: none !important;
        transition: none !important;
    }
}
    /* ---------- Floating Fizzy Lesson Button ---------- */
.uh-fizzy-float {
    display: inline-flex;
    position: relative;
    z-index: 1;
    max-width: 100%;
    animation: uh-fizzy-float 4.6s ease-in-out infinite;
}

.uh-fizzy {
    --fizzy-ink: #205aa3;
    --fizzy-arrow: #286bcc;
    --fizzy-glow: rgba(123,205,255,.35);

    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;

    max-width: 100%;
    min-width: 205px;
    min-height: 58px;
    padding: 8px 9px 8px 25px;

    border: 1px solid rgba(255,255,255,.85);
    border-radius: 999px;
    color: var(--fizzy-ink) !important;
    background: #ffffff;

    box-shadow:
        0 10px 25px rgba(10,46,103,.17),
        0 0 0 5px rgba(255,255,255,.06),
        inset 0 1px 0 rgba(255,255,255,.9);

    font-size: 16px;
    font-weight: 500;

    transition:
        transform .35s var(--ease),
        box-shadow .35s ease,
        background .35s ease,
        border-color .35s ease;
}

.uh.dark .uh-fizzy {
    --fizzy-ink: #333d76;
    --fizzy-arrow: #7478dd;
    --fizzy-glow: rgba(153,163,255,.3);

    background: #f7f8ff;

    box-shadow:
        0 10px 30px rgba(0,0,0,.18),
        0 0 0 5px rgba(176,184,255,.07),
        inset 0 1px 0 #ffffff;
}

.uh-fizzy-text {
    position: relative;
    z-index: 2;
    line-height: 1.6;
    transition: transform .35s var(--ease);
}

.uh-fizzy-arrow {
    position: relative;
    z-index: 2;
    display: grid;
    place-items: center;
    flex-shrink: 0;

    width: 40px;
    height: 40px;
    border-radius: 50%;

    color: #ffffff;
    background: var(--fizzy-arrow);

    transition:
        transform .4s var(--ease),
        box-shadow .35s ease;
}

.uh-fizzy-arrow svg {
    transition: transform .35s var(--ease);
}

/* Glow behind the button */
.uh-fizzy::before {
    content: "";
    position: absolute;
    inset: -6px;
    z-index: -1;
    border-radius: inherit;
    background: var(--fizzy-glow);
    filter: blur(15px);
    opacity: 0;
    pointer-events: none;
    transition: opacity .35s ease;
}

/* Click ripple */
.uh-fizzy::after {
    content: "";
    position: absolute;
    inset: 0;
    border: 1px solid rgba(255,255,255,.8);
    border-radius: inherit;
    opacity: 0;
    pointer-events: none;
}

/* Particles do not block clicks */
.uh-fizzy-particles {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
}

.uh-fizzy-particles i {
    position: absolute;
    left: var(--x);
    top: var(--y);

    width: var(--size);
    height: var(--size);
    margin-left: calc(var(--size) / -2);
    margin-top: calc(var(--size) / -2);

    border-radius: 50%;
    background: var(--particle-color);
    box-shadow: 0 0 8px var(--particle-color);
    opacity: 0;
    pointer-events: none;
}

/* Keyboard focus */
.uh-fizzy:focus-visible::before {
    opacity: 1;
}

.uh-fizzy:focus-visible .uh-fizzy-particles i {
    animation:
        uh-fizzy-bubble
        var(--duration)
        var(--delay)
        ease-out
        infinite;
}

/* Mouse hover */
@media (hover: hover) and (pointer: fine) {
    .uh-fizzy:hover {
        transform: translateY(-2px) scale(1.035);
        background: #f2faff;

        box-shadow:
            0 15px 35px rgba(10,46,103,.2),
            0 0 0 6px rgba(255,255,255,.1);
    }

    .uh.dark .uh-fizzy:hover {
        background: #ffffff;
    }

    .uh-fizzy:hover::before {
        opacity: 1;
    }

    .uh-fizzy:hover .uh-fizzy-text {
        transform: translateX(2px);
    }

    .uh-fizzy:hover .uh-fizzy-arrow {
        transform: rotate(-8deg);
        box-shadow: 0 5px 15px var(--fizzy-glow);
    }

    .uh-fizzy:hover .uh-fizzy-arrow svg {
        transform: translateX(3px);
    }

    .uh-fizzy:hover .uh-fizzy-particles i {
        animation:
            uh-fizzy-bubble
            var(--duration)
            var(--delay)
            ease-out
            infinite;
    }
}

/* Press feedback */
.uh-fizzy:active {
    transform: scale(.96);
    transition-duration: .1s;
}

/* Click burst before navigation */
.uh-fizzy.is-launching {
    transform: scale(.98);
    box-shadow:
        0 0 35px var(--fizzy-glow),
        0 0 0 6px rgba(255,255,255,.12);
}

.uh-fizzy.is-launching::before {
    opacity: 1;
}

.uh-fizzy.is-launching::after {
    animation: uh-fizzy-ripple .45s ease-out both;
}

.uh-fizzy.is-launching .uh-fizzy-particles i {
    animation: uh-fizzy-burst .45s ease-out both;
}

.uh-fizzy.is-launching .uh-fizzy-arrow svg {
    animation: uh-fizzy-arrow-go .45s ease-in both;
}

@keyframes uh-fizzy-float {
    0%, 100% {
        transform: translateY(0);
    }
    50% {
        transform: translateY(-7px);
    }
}

@keyframes uh-fizzy-bubble {
    0% {
        opacity: 0;
        transform: translate(0, 0) scale(.4);
    }
    25% {
        opacity: .9;
    }
    100% {
        opacity: 0;
        transform:
            translate(var(--dx), var(--dy))
            scale(.15);
    }
}

@keyframes uh-fizzy-burst {
    0% {
        opacity: .95;
        transform: translate(0, 0) scale(1);
    }
    100% {
        opacity: 0;
        transform:
            translate(
                calc(var(--dx) * 1.8),
                calc(var(--dy) * 1.8)
            )
            scale(.1);
    }
}

@keyframes uh-fizzy-ripple {
    0% {
        opacity: .8;
        transform: scale(1);
    }
    100% {
        opacity: 0;
        transform: scale(1.25, 1.7);
    }
}

@keyframes uh-fizzy-arrow-go {
    0% {
        opacity: 1;
        transform: translateX(0);
    }
    100% {
        opacity: 0;
        transform: translateX(15px);
    }
}

@media (max-width: 720px) {
    .uh-fizzy {
        min-height: 56px;
        font-size: 15px;
    }
}

/* Reduce motion when requested by the device */
@media (prefers-reduced-motion: reduce) {
    .uh-fizzy-float,
    .uh-fizzy,
    .uh-fizzy *,
    .uh-fizzy::before,
    .uh-fizzy::after {
        animation: none !important;
        transition: none !important;
    }

    .uh-fizzy-particles {
        display: none;
    }
}
        .uh-fizzy-arrow img {
    display: block;
    width: 15px;
    height: 20px;
    object-fit: contain;
}
    /* ---------- Course CTA: animated triple arrows ---------- */
.uh .uh-course-button {
    --cta-bg: #2464bb;
    --cta-hover: #1e56a5;
    --cta-text: #ffffff;
    --cta-highlight: #ffe08a;
    --cta-shadow: rgba(32, 79, 139, .22);

    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    width: 100%;
    min-height: 52px;
    padding: 12px 18px;
    border: 1px solid rgba(255, 255, 255, .16);
    border-radius: 18px;

    color: var(--cta-text) !important;
    background: var(--cta-bg);
    box-shadow: 4px 4px 0 var(--cta-shadow);

    font-size: 16px !important;
    font-weight: 500;
    text-align: left;

    transition:
        transform .3s var(--ease),
        background .3s ease,
        box-shadow .3s ease;
}

.uh.dark .uh-course-button {
    --cta-bg: #5969c2;
    --cta-hover: #6576d3;
    --cta-highlight: #ffe4a0;
    --cta-shadow: rgba(6, 12, 33, .42);
}

.uh-course-button-label {
    min-width: 0;
    line-height: 1.6;
}

/* Reserve space so hover does not move the label */
.uh-course-chevrons {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 42px;
    height: 28px;
}

.uh .uh-course-button .uh-course-chevrons svg {
    display: block;
    overflow: visible;
    transform: none;
}

.uh-course-chevrons .uh-chevron {
    fill: none;
    stroke: var(--cta-text);
    stroke-width: 6;
    stroke-linecap: round;
    stroke-linejoin: round;

    transition:
        transform .4s var(--ease),
        opacity .3s ease;
}

/* At rest, the arrows overlap into one chevron */
.uh-chevron-back {
    opacity: 0;
    transform: translateX(40px);
}

.uh-chevron-middle {
    opacity: 0;
    transform: translateX(20px);
}

.uh-chevron-front {
    opacity: 1;
}

/* Keyboard interaction */
.uh .uh-course-button:focus-visible {
    background: var(--cta-hover);
    box-shadow: 6px 6px 0 var(--cta-highlight);
}

.uh-course-button:focus-visible .uh-chevron-back,
.uh-course-button:focus-visible .uh-chevron-middle {
    opacity: 1;
    transform: translateX(0);
}

.uh-course-button:focus-visible .uh-chevron-back {
    animation: uh-chevron-color 1.2s .4s infinite;
}

.uh-course-button:focus-visible .uh-chevron-middle {
    animation: uh-chevron-color 1.2s .2s infinite;
}

.uh-course-button:focus-visible .uh-chevron-front {
    animation: uh-chevron-color 1.2s infinite;
}

/* Mouse interaction */
@media (hover: hover) and (pointer: fine) {
    .uh .uh-course-button:hover:not(:disabled) {
        transform: translate(-2px, -2px);
        background: var(--cta-hover);
        box-shadow: 6px 6px 0 var(--cta-highlight);
    }

    .uh-course-button:hover .uh-chevron-back,
    .uh-course-button:hover .uh-chevron-middle {
        opacity: 1;
        transform: translateX(0);
    }

    .uh-course-button:hover .uh-chevron-back {
        animation: uh-chevron-color 1.2s .4s infinite;
    }

    .uh-course-button:hover .uh-chevron-middle {
        animation: uh-chevron-color 1.2s .2s infinite;
    }

    .uh-course-button:hover .uh-chevron-front {
        animation: uh-chevron-color 1.2s infinite;
    }
}

/* Press feedback on mouse and touch devices */
.uh .uh-course-button:active:not(:disabled) {
    transform: translate(2px, 2px) scale(.98);
    box-shadow: 1px 1px 0 var(--cta-shadow);
    transition-duration: .1s;
}

.uh .uh-course-button:disabled {
    color: var(--muted) !important;
    background: var(--soft);
    border-color: var(--line);
    box-shadow: none;
    transform: none;
    opacity: .75;
}

@keyframes uh-chevron-color {
    0%, 100% {
        stroke: var(--cta-text);
    }
    50% {
        stroke: var(--cta-highlight);
    }
}

/* Keep interaction readable without motion */
@media (prefers-reduced-motion: reduce) {
    .uh .uh-course-button,
    .uh .uh-course-button * {
        animation: none !important;
        transition: none !important;
    }

    .uh .uh-course-button:hover,
    .uh .uh-course-button:active {
        transform: none;
    }
}
    
/* ===== Latest CodeLab theme: match Register and Login ===== */
.uh.uh-v2 {
 --ink:#19264e; --muted:#59658a; --accent:#335fc6; --surface:#f9fbff; --solid:#f9fbff;
 --line:#d5dff0; --track:#dce3f3; --soft:#edf2fc; --shadow:0 18px 45px #111d5412;
 background:#e2edff; color-scheme:light;
}
.uh.uh-v2.dark {
 --ink:#f3f2ff; --muted:#b7b8d7; --accent:#c0b2ff; --surface:#202044; --solid:#202044;
 --line:#454568; --track:#353559; --soft:#29294e; --shadow:0 18px 45px #08082026;
 background:#13133c; color-scheme:dark;
}
.uh-v2 .uh-nav {
 top:30px; left:max(28px,calc((100% - 1610px)/2)); right:max(28px,calc((100% - 1610px)/2));
 min-height:78px; padding:12px 14px 12px 26px; border-radius:32px;
 background:rgba(49,91,168,.91); border-color:#ffffff47; color:#fff; box-shadow:none;
}
.uh-v2.dark .uh-nav { background:rgba(40,41,83,.94); border-color:#ffffff47; }
.uh-v2 .uh-logo { font-size:24px; gap:14px; font-weight:700; }
.uh-v2 .uh-logo-mark { width:49px; height:49px; border-radius:17px; color:#2675e5; }
.uh-v2 .uh-nav-caption { color:#eef2ff; }
.uh-v2 .uh-nav .uh-iconbtn { color:#fff; background:#ffffff33; width:50px; height:50px; }
.uh-v2 .uh-profile-button { min-height:50px; color:#19264e; background:#fff; border-color:transparent; padding:5px 15px 5px 7px; }
.uh-v2 .uh-profile-button .uh-avatar.small { width:36px; height:36px; }
.uh-v2 .uh-theme-image { width:22px; height:22px; object-fit:contain; display:block; }
.uh-v2 .uh-welcome {
 padding:160px max(36px,calc((100% - 1400px)/2)) 100px;
 background:radial-gradient(ellipse at 73% 79%,rgba(255,230,186,.78),transparent 25%),radial-gradient(ellipse at 66% 16%,rgba(164,191,239,.5),transparent 18%),linear-gradient(163deg,#1b47a0 0%,#2e69cf 43%,#82a9df 74%,#e2edff 100%);
}
.uh-v2.dark .uh-welcome {
 background:radial-gradient(ellipse at 72% 83%,rgba(176,49,141,.65),transparent 30%),radial-gradient(ellipse at 100% 100%,rgba(86,45,164,.7),transparent 48%),linear-gradient(163deg,#090e29 0%,#101447 41%,#1b2174 68%,#403091 100%);
}
.uh-v2 .uh-scenery { overflow:hidden; }
.uh-v2 .uh-decor-token { position:absolute; color:#c2ddff; opacity:.13; white-space:nowrap; }
.uh-v2.dark .uh-decor-token { color:#b0a1ec; opacity:.12; }
.uh-v2 .uh-welcome-inner { max-width:1400px; }
.uh-v2 .uh-welcome h1 { color:#fff; font-weight:600; font-size:clamp(27px,2.7vw,40px); line-height:1.65; }
.uh-v2 .uh-chip { color:#fff; background:#ffffff13; border-color:#ffffff40; }
.uh-v2 .uh-chip i { background:#ffc522; box-shadow:none; }
.uh-v2 .uh-avatar { background:linear-gradient(145deg,#7c9ee5,#6274ba); }
.uh-v2 .uh-avatar.hero { width:188px; height:188px; border:5px solid #ffffffbb; box-shadow:0 16px 35px #111d5426; }
.uh-v2 .uh-button.white { color:#171735; background:#fff; }
.uh-v2 .uh-button > span,.uh-v2.dark .uh-button > span { background:#171735; }
.uh-v2 .uh-fizzy { --fizzy-ink:#171735; --fizzy-arrow:#171735; --fizzy-glow:#b5c8fa40; color:#171735!important; background:#fff; box-shadow:0 10px 25px #111d5420; font-weight:600; }
.uh-v2.dark .uh-fizzy { --fizzy-ink:#171735; --fizzy-arrow:#353562; --fizzy-glow:#b2a0e640; color:#171735!important; background:#fff; }
.uh-v2 .uh-fizzy-particles i { box-shadow:none; }
.uh-v2 .uh-content { padding:0 max(36px,calc((100% - 1400px)/2)) 32px; background:radial-gradient(ellipse at 90% 60%,#d9d7fa66,transparent 50%),linear-gradient(#e2edff,#eef3ff); }
.uh-v2.dark .uh-content { background:radial-gradient(ellipse at 90% 50%,#64389922,transparent 55%),linear-gradient(#181743,#10132e); }
.uh-v2 .uh-dashboard,.uh-v2 .uh-footer,.uh-v2 .uh-notice { max-width:1400px; }
.uh-v2 .uh-card { border-radius:28px; backdrop-filter:none; -webkit-backdrop-filter:none; }
.uh-v2 .uh-progress { top:130px; }
.uh-v2 .uh-section-heading h2 { font-weight:600; }
.uh-v2 .uh-language h3 { font-weight:600; }
.uh-v2 .uh-language::before { opacity:.23; }
.uh-v2 .uh-language-icon { background:#edf2fc; }
.uh-v2.dark .uh-language-icon { background:#29294e; }
.uh-v2 .uh-ring { background:conic-gradient(#335fc6 0deg,#7787dc var(--progress-angle),var(--track) var(--progress-angle),var(--track) 360deg); }
.uh-v2.dark .uh-ring { background:conic-gradient(#a694eb 0deg,#c8baf7 var(--progress-angle),var(--track) var(--progress-angle),var(--track) 360deg); }
.uh-v2 .uh-course-button { --cta-bg:#254fa7; --cta-hover:#2f5bb5; --cta-text:#fff; --cta-highlight:#ffe68a; --cta-shadow:#111d5420; border-radius:99px; min-height:54px; }
.uh-v2.dark .uh-course-button { --cta-bg:#c8baf7; --cta-hover:#d7ccff; --cta-text:#211e40; --cta-highlight:#f3d678; --cta-shadow:#08082040; }
.uh-v2 .uh-drawer { background:var(--solid); border-color:var(--line); border-radius:28px; }
.uh-v2 .uh-drawer .uh-iconbtn { background:var(--soft); color:var(--accent); }
.uh-v2 .uh-menu-item { min-height:52px; border-radius:17px; }
.uh-v2 .uh-menu-item:hover { filter:brightness(.97); }
.uh-v2.dark .uh-menu-item:hover { filter:brightness(1.1); }
.uh-v2 .uh-menu-item.danger { color:#a12e47; background:#fbe9ee; }
.uh-v2.dark .uh-menu-item.danger { color:#f5b5c4; background:#432c42; }
.uh-v2 .uh-notice { padding-top:20px; padding-bottom:48px; }
@media(max-width:1100px) { .uh-v2 .uh-nav-caption { display:none; } .uh-v2 .uh-welcome-inner { gap:32px; } .uh-v2 .uh-welcome h1 { font-size:30px; } .uh-v2 .uh-progress { top:auto; } }
@media(max-width:720px) {
 .uh-v2 .uh-nav { top:12px; left:12px; right:12px; min-height:60px; padding:8px 9px 8px 12px; border-radius:24px; gap:8px; }
 .uh-v2 .uh-logo { font-size:19px; gap:8px; } .uh-v2 .uh-logo-mark { width:35px; height:35px; border-radius:11px; }
 .uh-v2 .uh-nav .uh-iconbtn { width:36px; height:36px; } .uh-v2 .uh-profile-button { min-height:38px; max-width:160px; padding:3px 10px 3px 4px; }
 .uh-v2 .uh-profile-button .uh-avatar.small { width:28px; height:28px; }
 .uh-v2 .uh-welcome { padding:110px 22px 82px; } .uh-v2 .uh-welcome h1 { font-size:clamp(25px,5.5vw,32px); }
 .uh-v2 .uh-content { padding:0 20px 26px; } .uh-v2 .uh-avatar.hero { width:180px; height:180px; }
 .uh-v2 .uh-welcome-actions { justify-content:center; } .uh-v2 .uh-card { border-radius:25px; }
}
@media(max-width:420px) { .uh-v2 .uh-avatar.hero { width:170px; height:170px; } .uh-v2 .uh-nav-actions { gap:6px; } }


/* Kodivana navbar: left logo and right user controls */
.uh.uh-v2 .uh-nav.uh-nav-split {
    top: 28px;
    min-height: 0;
    padding: 0;
    gap: 12px;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    pointer-events: none;
}
.uh.uh-v2 .uh-nav-split > * {
    pointer-events: auto;
}
.uh.uh-v2 .uh-nav-split .uh-logo,
.uh.uh-v2 .uh-nav-split .uh-nav-actions {
    flex: 0 0 auto;
    padding: 6px;
    border: 1px solid rgba(255,255,255,.28);
    border-radius: 999px;
    color: #fff;
    background: rgba(255,255,255,.16);
    box-shadow: 0 12px 34px rgba(9,35,88,.14);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}
.uh.uh-v2 .uh-nav-split .uh-logo {
    gap: 12px;
    padding-right: 20px;
    font-size: 22px;
    white-space: nowrap;
}
.uh.uh-v2 .uh-nav-split .uh-logo b {
    font-weight: 700;
}
.uh.uh-v2 .uh-nav-split .uh-logo-mark {
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    color: #fff;
    background: linear-gradient(135deg, #38bdf8, #7c5cff);
}
.uh.uh-v2 .uh-nav-split .uh-nav-actions {
    gap: 8px;
}
.uh.uh-v2 .uh-nav-split .uh-iconbtn {
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    color: #fff;
    background: transparent;
}
.uh.uh-v2 .uh-nav-split .uh-profile-button {
    min-height: 46px;
    max-width: 250px;
}
.uh.uh-v2.dark .uh-nav-split .uh-logo,
.uh.uh-v2.dark .uh-nav-split .uh-nav-actions {
    background: rgba(14,16,50,.6);
    border-color: rgba(255,255,255,.16);
    box-shadow: 0 12px 34px rgba(0,0,0,.3);
}
.uh.uh-v2 .uh-nav-split :is(a, button):focus-visible {
    outline: 3px solid #9de4ff;
    outline-offset: 4px;
}
@media (max-width: 850px) {
    .uh.uh-v2 .uh-nav.uh-nav-split {
        top: 18px;
        left: 24px;
        right: 24px;
    }
}
@media (max-width: 600px) {
    .uh.uh-v2 .uh-nav.uh-nav-split {
        top: 12px;
        left: 12px;
        right: 12px;
        gap: 6px;
    }
    .uh.uh-v2 .uh-nav-split .uh-logo {
        gap: 8px;
        padding: 5px 12px 5px 5px;
        font-size: 18px;
    }
    .uh.uh-v2 .uh-nav-split .uh-logo-mark {
        width: 36px;
        height: 36px;
    }
    .uh.uh-v2 .uh-nav-split .uh-nav-actions {
        gap: 4px;
        padding: 5px;
    }
    .uh.uh-v2 .uh-nav-split .uh-iconbtn {
        width: 36px;
        height: 36px;
    }
    .uh.uh-v2 .uh-nav-split .uh-profile-button {
        min-height: 36px;
        gap: 5px;
        padding: 3px 7px 3px 3px;
    }
    .uh.uh-v2 .uh-nav-split .uh-profile-button .uh-avatar.small {
        width: 28px;
        height: 28px;
    }
    .uh.uh-v2 .uh-nav-split .uh-profile-button > span:not(.uh-avatar) {
        display: none;
    }
}
    /* Kodivana navbar */
.uh.uh-v2 .uh-nav.uh-nav-split {
    top: 28px;
    min-height: 0;
    padding: 0;
    gap: 12px;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    pointer-events: none;
}

.uh.uh-v2 .uh-nav-split > * {
    pointer-events: auto;
}

/* แถบลอยแยกซ้ายและขวา */
.uh.uh-v2 .uh-nav-split .uh-logo,
.uh.uh-v2 .uh-nav-split .uh-nav-actions {
    flex: 0 0 auto;
    padding: 6px;
    border: 1px solid rgba(255,255,255,.28);
    border-radius: 999px;
    color: #fff;
    background: rgba(255,255,255,.16);
    box-shadow: 0 12px 34px rgba(9,35,88,.14);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.uh.uh-v2 .uh-nav-split .uh-logo {
    gap: 12px;
    padding-right: 20px;
    font-size: 22px;
    white-space: nowrap;
}

.uh.uh-v2 .uh-nav-split .uh-logo b {
    font-weight: 700;
}

.uh.uh-v2 .uh-nav-split .uh-logo-mark {
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    color: #fff;
    background: linear-gradient(135deg, #38bdf8, #7c5cff);
}

.uh.uh-v2 .uh-nav-split .uh-nav-actions {
    gap: 8px;
}

.uh.uh-v2 .uh-nav-split .uh-iconbtn {
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    color: #fff;
    background: transparent;
}

.uh.uh-v2 .uh-nav-split .uh-profile-button {
    min-height: 46px;
    max-width: 250px;
}

/* โหมดกลางคืน */
.uh.uh-v2.dark .uh-nav-split .uh-logo,
.uh.uh-v2.dark .uh-nav-split .uh-nav-actions {
    background: rgba(14,16,50,.6);
    border-color: rgba(255,255,255,.16);
    box-shadow: 0 12px 34px rgba(0,0,0,.3);
}

.uh.uh-v2 .uh-nav-split :is(a, button):focus-visible {
    outline: 3px solid #9de4ff;
    outline-offset: 4px;
}

/* แท็บเล็ต */
@media (max-width: 850px) {
    .uh.uh-v2 .uh-nav.uh-nav-split {
        top: 18px;
        left: 24px;
        right: 24px;
    }
}

/* มือถือ */
@media (max-width: 600px) {
    .uh.uh-v2 .uh-nav.uh-nav-split {
        top: 12px;
        left: 12px;
        right: 12px;
        gap: 6px;
    }

    .uh.uh-v2 .uh-nav-split .uh-logo {
        gap: 8px;
        padding: 5px 12px 5px 5px;
        font-size: 18px;
    }

    .uh.uh-v2 .uh-nav-split .uh-logo-mark {
        width: 36px;
        height: 36px;
    }

    .uh.uh-v2 .uh-nav-split .uh-nav-actions {
        gap: 4px;
        padding: 5px;
    }

    .uh.uh-v2 .uh-nav-split .uh-iconbtn {
        width: 36px;
        height: 36px;
    }

    .uh.uh-v2 .uh-nav-split .uh-profile-button {
        min-height: 36px;
        gap: 5px;
        padding: 3px 7px 3px 3px;
    }

    .uh.uh-v2 .uh-nav-split .uh-profile-button .uh-avatar.small {
        width: 28px;
        height: 28px;
    }

    .uh.uh-v2 .uh-nav-split .uh-profile-button > span:not(.uh-avatar) {
        display: none;
    }
}
`;

export default UserHome;