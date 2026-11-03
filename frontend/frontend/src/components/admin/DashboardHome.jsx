import { useEffect, useRef, useState } from "react";

/* =====================================================
   ICON COMPONENT
===================================================== */

const Icon = ({ children, size = 24, sw = 2 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

/* =====================================================
   ICONS
===================================================== */

const icons = {
    book: (
        <>
            <path d="M2 4h7a3 3 0 013 3v13a2 2 0 00-2-2H2z" />
            <path d="M22 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z" />
        </>
    ),
    bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
    trophy: (
        <>
            <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z" />
            <path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4" />
        </>
    ),
    users: (
        <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" />
            <path d="M16 4.5a3.5 3.5 0 010 7M18 14.5c2.5.7 4 2.7 4 5.5" />
        </>
    ),
    dot: <circle cx="12" cy="12" r="5" fill="currentColor" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
        </>
    ),
    bell: (
        <>
            <path d="M6 8a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6" />
            <path d="M10 20a2 2 0 004 0" />
        </>
    ),
    gear: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3h0a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9v0a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
        </>
    ),
    chart: (
        <>
            <path d="M4 20V4M4 20h16" />
            <path d="M8 16v-5M12 16V8M16 16v-3M20 16V6" />
        </>
    ),
    history: (
        <>
            <path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" />
            <path d="M3 3v5h5M12 7v5l3 2" />
        </>
    ),
    edit: (
        <>
            <path d="M11 4H5a2 2 0 00-2 2v13a2 2 0 002 2h13a2 2 0 002-2v-6" />
            <path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z" />
        </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
        </>
    ),
    alert: (
        <>
            <path d="M12 3l10 18H2z" />
            <path d="M12 10v5M12 18h.01" />
        </>
    ),
    moon: <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />,
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
    ),
};

/* =====================================================
   HELPERS
===================================================== */

const timeAgo = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    const diff = Math.max(
        0,
        (Date.now() - date.getTime()) / 1000
    );

    if (diff < 60) return "เมื่อสักครู่";

    if (diff < 3600) {
        return `${Math.floor(diff / 60)} นาทีที่แล้ว`;
    }

    if (diff < 86400) {
        return `${Math.floor(diff / 3600)} ชม.ที่แล้ว`;
    }

    return `${Math.floor(diff / 86400)} วันที่แล้ว`;
};

const reducedMotion = () =>
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/* ตัวเลขที่นับขึ้นเมื่อโหลดข้อมูล */
function CountUp({ value }) {
    const target = Number(value) || 0;
    const [shown, setShown] = useState(0);

    useEffect(() => {
        if (target === 0 || reducedMotion()) {
            setShown(target);
            return undefined;
        }

        let frame = 0;
        const start = performance.now();
        const duration = 900;

        const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);

            setShown(Math.round(target * eased));

            if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [target]);

    return (
        <>
            <span className="ad-sr-only">{target}</span>
            <span className="ad-count-value" aria-hidden="true">{shown.toLocaleString("en-US")}</span>
        </>
    );
}

/* =====================================================
   DASHBOARD HOME
===================================================== */

/**
 * Additional real data (optional; no sample learners are injected):
 * lessonTarget: positive integer, or API summary.lessonTarget.
 * learnerProgress: [{ id, name, username, html, css, javascript, overall }],
 * percentages 0–100; alternatively API learnerProgress.
 * onEditWarning(warning): connect the existing lesson/test-case editor.
 * A warning may also supply editUrl for direct navigation.
 */
// navigation: { lessons(language), exercises(type), members() }.
// Each callback must navigate using the actual application router.
// onEditWarning receives the original warning, including its lesson/exercise IDs.
function DashboardHome({ lessonTarget = null, learnerProgress = null, onEditWarning = null, navigation = {} } = {}) {
    const [dashboard, setDashboard] = useState(null);
    const refreshDashboardRef = useRef(null);
    const [refreshing, setRefreshing] = useState(false);
    const [refreshError, setRefreshError] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [openStat, setOpenStat] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [dismissedActivities, setDismissedActivities] = useState([]);
    const [theme, setTheme] = useState(() => {
        try { return localStorage.getItem("theme") === "dark" ? "dark" : "light"; }
        catch { return "light"; }
    });
    const isDark = theme === "dark";

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        try { localStorage.setItem("theme", theme); } catch { /* Keep theme usable. */ }
    }, [theme]);

    useEffect(() => {
        const sync = () => {
            const next = document.documentElement.getAttribute("data-theme");
            if (next === "dark" || next === "light") setTheme(next);
        };
        const onStorage = (event) => {
            if (event.key === "theme") setTheme(event.newValue === "dark" ? "dark" : "light");
        };
        const observer = new MutationObserver(sync);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        window.addEventListener("storage", onStorage);
        return () => { observer.disconnect(); window.removeEventListener("storage", onStorage); };
    }, []);

    /* =====================================================
       FETCH DASHBOARD
    ===================================================== */

    useEffect(() => {
        let disposed = false;
        let running = false;
        let hasData = false;
        let controller;
        const fetchDashboard = async () => {
            if (disposed || running) return;
            running = true;
            controller = new AbortController();
            setRefreshing(true);
            try {
                const response = await fetch("https://codelab-api-b0no.onrender.com/api/admin/dashboard", {
                    cache: "no-store", signal: controller.signal,
                });
                
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                const data = await response.json();
                if (disposed) return;
                setDashboard(data);
                hasData = true;
                setError("");
                setRefreshError("");
            } catch (err) {
                if (disposed || err.name === "AbortError") return;
                console.error("Dashboard Fetch Error:", err);
                if (!hasData) setError("ไม่สามารถโหลดข้อมูลแดชบอร์ดได้");
                else setRefreshError("อัปเดตข้อมูลไม่สำเร็จ กำลังแสดงข้อมูลที่โหลดได้ล่าสุด");
            } finally {
                running = false;
                if (!disposed) { setLoading(false); setRefreshing(false); }
            }
        };
        const refreshVisible = () => {
            if (document.visibilityState !== "hidden") fetchDashboard();
        };
        refreshDashboardRef.current = fetchDashboard;
        fetchDashboard();
        const interval = window.setInterval(refreshVisible, 30000);
        window.addEventListener("focus", refreshVisible);
        document.addEventListener("visibilitychange", refreshVisible);
        return () => {
            disposed = true;
            controller?.abort();
            window.clearInterval(interval);
            window.removeEventListener("focus", refreshVisible);
            document.removeEventListener("visibilitychange", refreshVisible);
            refreshDashboardRef.current = null;
        };
    }, []);

    /* =====================================================
       LOADING / ERROR STATE
    ===================================================== */

    if (loading || error) {
        return (
            <div className={`ad-home ${isDark ? "dark" : ""}`}>
                <style>{css}</style>

                <div className="ad-state ad-card" role={error ? "alert" : "status"}>
                    {error ? (
                        <>
                            <span className="ad-state-ico bad">
                                <Icon size={26}>{icons.alert}</Icon>
                            </span>
                            <strong className="ad-error">เกิดข้อผิดพลาด</strong>
                            <p>{error}</p>
                        </>
                    ) : (
                        <>
                            <span className="ad-spinner" />
                            <p>กำลังโหลดข้อมูลแดชบอร์ด...</p>
                        </>
                    )}
                </div>
            </div>
        );
    }

    if (!dashboard) return null;

    /* =====================================================
       DATA
    ===================================================== */

    const summary = dashboard.summary || {};

    const lessons = Array.isArray(dashboard.lessons)
        ? dashboard.lessons
        : [];

    const activities = Array.isArray(dashboard.activities)
        ? dashboard.activities
        : [];

    const warnings = Array.isArray(dashboard.warnings)
        ? dashboard.warnings
        : [];

    const onlineMembers = Array.isArray(dashboard.onlineMembers)
        ? dashboard.onlineMembers
        : [];

    /* =====================================================
       SUMMARY
    ===================================================== */

    const totalLessons = Number(
        summary.lessons ??
            lessons.reduce(
                (total, lesson) =>
                    total + Number(lesson.total || 0),
                0
            )
    );

    const basicExercises = Number(
        summary.basicExercises ?? 0
    );

    const challengeExercises = Number(
        summary.challengeExercises ?? 0
    );

    const totalMembers = Number(
        summary.members ?? 0
    );

    /* =====================================================
       LANGUAGE DATA
    ===================================================== */

    const getLanguageCount = (name) => {
        const item = lessons.find(
            (lesson) =>
                String(lesson.name || "").toLowerCase() ===
                name.toLowerCase()
        );

        return item
            ? Number(item.total || 0)
            : 0;
    };

    const languageData = [
        {
            name: "HTML",
            value: getLanguageCount("HTML"),
            cls: "html",
        },
        {
            name: "CSS",
            value: getLanguageCount("CSS"),
            cls: "css",
        },
        {
            name: "JavaScript",
            value: getLanguageCount("JavaScript"),
            cls: "javascript",
        },
    ];

    const languageTotal = languageData.reduce(
        (sum, item) => sum + item.value,
        0
    );

    /* =====================================================
       CHART SCALE
    ===================================================== */

    const maxValue = Math.max(
        1,
        ...languageData.map((item) => item.value)
    );

    const step = Math.max(
        5,
        Math.ceil(maxValue / 3 / 5) * 5
    );

    const ticks = [0, 1, 2, 3].map(
        (index) => index * step
    );

    const axisMax = step * 3;

    /* =====================================================
       ACTIVITY HELPERS
    ===================================================== */

    const getActivityText = (activity) =>
        activity.message ??
        activity.description ??
        activity.title ??
        "มีกิจกรรมใหม่";

    const getActivityTime = (activity) =>
        timeAgo(
            activity.createdAt ??
                activity.created_at ??
                activity.time ??
                activity.date
        );

    const isAddActivity = (activity) =>
        /เพิ่ม|สร้าง|add|create/i.test(
            getActivityText(activity)
        );

    const activityTones = [
        "violet",
        "blue",
        "pink",
        "violet",
        "blue",
    ];

    /* =====================================================
       STATS
    ===================================================== */

    const stats = [
        {
            tone: "violet",
            icon: icons.book,
            label: "บทเรียนทั้งหมด",
            value: totalLessons,
            unit: "บทเรียน",
            desc: "บทเรียนทั้งหมดในระบบ",
        },
        {
            tone: "blue",
            icon: icons.bolt,
            label: "แบบฝึกหัด Basic",
            value: basicExercises,
            unit: "ข้อ",
            desc: "แบบฝึกหัดในหมวด Basic",
        },
        {
            tone: "pink",
            icon: icons.trophy,
            label: "แบบฝึกหัด Challenge",
            value: challengeExercises,
            unit: "ข้อ",
            desc: "แบบฝึกหัดในหมวด Challenge",
        },
        {
            tone: "orange",
            icon: icons.users,
            label: "สมาชิกทั้งหมด",
            value: totalMembers,
            unit: "คน",
            desc: "สมาชิกทั้งหมดในระบบ",
        },
        {
            tone: "green",
            icon: icons.dot,
            label: "สมาชิกออนไลน์",
            value: onlineMembers.length,
            unit: "คน",
            desc: "สมาชิกออนไลน์ขณะนี้",
        },
    ];

    // Optional real data for the two sections added in the supplied design.
    // Dashboard API: summary.lessonTarget and learnerProgress[]; or pass the props above.
    const goalRaw = lessonTarget ?? summary.lessonTarget;
    const goalNumber = Number(goalRaw);
    const goal = goalRaw !== null && goalRaw !== undefined && Number.isFinite(goalNumber) && goalNumber > 0 ? Math.floor(goalNumber) : null;
    const completeness = goal ? Math.min(100, Math.round(totalLessons / goal * 100)) : null;
    const segmentCount = goal ? Math.min(goal, 30) : 15;
    const filledSegments = goal ? Math.round(Math.min(1, totalLessons / goal) * segmentCount) : 0;
    const learnerSource = learnerProgress ?? dashboard.learnerProgress;
    const rankedLearners = (Array.isArray(learnerSource) ? learnerSource : []).filter(item => item && typeof item === "object").map((item, index) => {
        const percentage = (value) => value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? null : Math.min(100, Math.max(0, Number(value)));
        const html = percentage(item.html);
        const css = percentage(item.css);
        const javascript = percentage(item.javascript);
        const suppliedOverall = percentage(item.overall);
        const overall = suppliedOverall ?? ([html, css, javascript].every(value => value !== null) ? (html + css + javascript) / 3 : null);
        return { ...item, id: item.id ?? index, html, css, javascript, overall };
    }).sort((a, b) => (b.overall ?? -1) - (a.overall ?? -1));
    const totalExercises = basicExercises + challengeExercises;
    const hiddenActivities = new Set(dismissedActivities);
    const visibleActivities = activities.map((activity, index) => ({ activity, key: `${activity.id ?? "activity"}-${index}` })).filter(item => !hiddenActivities.has(item.key));
    let donutOffset = 0;
    const shares = languageData.map(item => {
        const share = languageTotal > 0 ? item.value / languageTotal * 100 : 0;
        const result = { ...item, share, offset: donutOffset };
        donutOffset += share;
        return result;
    });
    const greeting = (() => {
        const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Bangkok" }).format(new Date()));
        return hour < 12 ? "สวัสดีตอนเช้า" : hour < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";
    })();
    const statActions = {
        lessons: [
            { label: "HTML", value: "HTML" },
            { label: "CSS", value: "CSS" },
            { label: "JS", value: "JavaScript" },
        ],
        exercises: [
            { label: "แบบฝึกหัดพื้นฐาน", value: "basic" },
            { label: "แบบฝึกหัดท้าทาย", value: "challenge" },
        ],
        members: [{ label: "จัดการสมาชิก", value: undefined }],
    };
    function renderStatMenu(key) {
        const connected = typeof navigation?.[key] === "function";
        return <div className="lav-stat-menu" id={`stat-menu-${key}`} aria-label="เลือกหน้าจัดการ">
            {statActions[key].map(action => <button key={action.label} type="button"
                disabled={!connected}
                title={connected ? `เปิด${action.label}` : "ยังไม่ได้เชื่อมเส้นทางหน้าจัดการ"}
                onClick={() => { navigation[key](action.value); setOpenStat(null); }}>
                {action.label}<span aria-hidden="true">↗</span>
            </button>)}
            {!connected && <small>รอเชื่อมเส้นทางหน้าจัดการ</small>}
        </div>;
    }
    function statTrigger(key, label) {
        return <button type="button" className="lav-stat-trigger" aria-label={`เลือก${label}`}
            aria-controls={`stat-menu-${key}`}
            onClick={() => setOpenStat(current => current === key ? null : key)}>•••</button>;
    }

    return (
        <div className={`ad-home ${isDark ? "dark" : ""}`}>
            <style>{css}</style>
            <div className="lav-frame" id="lav-dashboard">
                <header className="lav-navbar">
                    <button className="lav-logo" type="button" aria-label="สลับโหมดกลางวันและกลางคืน" onClick={() => setTheme(isDark ? "light" : "dark")}>◐</button>
                    <div className="lav-nav-actions">
                        <button className="lav-icon" type="button" aria-label="ค้นหาภายในแดชบอร์ด" onClick={() => setSearchOpen(current => !current)} aria-expanded={searchOpen}><Icon size={17}>{icons.search}</Icon></button>
                        <span className="lav-admin" title={`สมาชิกออนไลน์ ${onlineMembers.length} คน`} aria-label={`แอดมิน · สมาชิกออนไลน์ ${onlineMembers.length} คน`}>A</span>
                    </div>
                </header>
                {searchOpen && <label className="lav-search"><Icon size={17}>{icons.search}</Icon><span className="ad-sr-only">ค้นหารายการตรวจสอบ กิจกรรม และผู้เรียน</span><input autoFocus type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="ค้นหารายการตรวจสอบ กิจกรรม หรือผู้เรียน..."/><button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(""); }} aria-label="ปิดค้นหา">×</button></label>}
                <h1 className="lav-greeting">{greeting}, แอดมิน <span aria-hidden="true">👋</span></h1>
                <section className="lav-stats" aria-label="ภาพรวมระบบ">
                    <article className={`lav-card lav-stat ${openStat === "lessons" ? "menu-open" : ""}`} id="lav-lessons" onKeyDown={event => { if (event.key === "Escape") { setOpenStat(null); event.currentTarget.querySelector(".lav-stat-trigger")?.focus(); } }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenStat(current => current === "lessons" ? null : current); }}>{statTrigger("lessons", "หน้าจัดการ")}{renderStatMenu("lessons")}<span className="lav-stat-icon" aria-hidden="true">📚</span><h2>บทเรียนทั้งหมด</h2><div className="lav-number"><CountUp value={totalLessons} /><small>{goal ? ` / ${goal} บท` : " บทเรียน"}</small></div></article>
                    <article className={`lav-card lav-stat ${openStat === "exercises" ? "menu-open" : ""}`} id="lav-exercises" onKeyDown={event => { if (event.key === "Escape") { setOpenStat(null); event.currentTarget.querySelector(".lav-stat-trigger")?.focus(); } }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenStat(current => current === "exercises" ? null : current); }}>{statTrigger("exercises", "หน้าจัดการ")}{renderStatMenu("exercises")}<span className="lav-stat-icon" aria-hidden="true">✏️</span><h2>แบบฝึกหัดทั้งหมด</h2><div className="lav-number"><CountUp value={totalExercises} /><small> ข้อ</small></div><span className="ad-sr-only">Basic {basicExercises} ข้อ Challenge {challengeExercises} ข้อ</span></article>
                    <article className={`lav-card lav-stat ${openStat === "members" ? "menu-open" : ""}`} onKeyDown={event => { if (event.key === "Escape") { setOpenStat(null); event.currentTarget.querySelector(".lav-stat-trigger")?.focus(); } }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenStat(current => current === "members" ? null : current); }}>{statTrigger("members", "หน้าจัดการ")}{renderStatMenu("members")}<span className="lav-stat-icon" aria-hidden="true">👥</span><h2>สมาชิกทั้งหมด</h2><div className="lav-number"><CountUp value={totalMembers} /><small> คน</small></div></article>
                </section>

                <div className="lav-middle">
                    <section className="lav-card lav-distribution" id="lav-distribution" aria-labelledby="lav-distribution-title">
                        <div className="lav-section-head"><h2 id="lav-distribution-title">สัดส่วนบทเรียนแต่ละภาษา</h2><p>{languageTotal > 0 ? "รวมทั้งสามภาษา = 100%" : "ยังไม่มีบทเรียนในสามภาษา"}</p></div>
                        <div className="lav-donut-area">
                            <div className="lav-donut" role="img" aria-label={shares.map(item => `${item.name} ${item.value} บท ${Math.round(item.share)} เปอร์เซ็นต์`).join(", ")}>
                                <svg viewBox="0 0 220 220" aria-hidden="true"><circle className="lav-donut-track" cx="110" cy="110" r="78"/>{shares.filter(item => item.share > 0).map(item => <circle key={item.name} className={`lav-donut-segment ${item.cls}`} cx="110" cy="110" r="78" pathLength="100" strokeDasharray={`${item.share} ${100 - item.share}`} strokeDashoffset={-item.offset} transform="rotate(-90 110 110)" />)}</svg>
                                <div className="lav-donut-center"><b>{languageTotal > 0 ? "100%" : "—"}</b><span>{languageTotal} บทเรียน</span></div>
                            </div>
                            <ul className="lav-language-legend">{shares.map(item => <li key={item.name}><i className={item.cls}/><span>{item.name} · {item.value} บท</span><b>{Math.round(item.share)}%</b></li>)}</ul>
                        </div>
                        <div className="lav-completeness"><div className="lav-completeness-title"><h3>ความครบถ้วนของบทเรียน</h3><span>{goal ? `${totalLessons} / ${goal} บท · ${completeness}%` : "ยังไม่มีจำนวนบทเรียนเป้าหมาย"}</span></div>
                            <div className="lav-segments" style={{ "--segments": segmentCount }} role={goal ? "progressbar" : undefined} aria-label={goal ? "จำนวนบทเรียนเทียบกับเป้าหมาย" : "ยังไม่มีข้อมูลเป้าหมายบทเรียน"} aria-valuemin={goal ? 0 : undefined} aria-valuemax={goal ?? undefined} aria-valuenow={goal ? Math.min(totalLessons, goal) : undefined}>
                                {Array.from({ length: segmentCount }, (_, index) => <span key={index} className={goal && index < filledSegments ? "filled" : ""} />)}
                            </div><div className="lav-segment-labels"><span>{goal ? "บทที่ 1" : "เป้าหมายบทเรียน"}</span><span>{goal ? `บทที่ ${goal}` : "รอข้อมูล"}</span></div>
                        </div>
                    </section>

                    <section className="lav-card lav-todo" id="lav-todo" aria-labelledby="lav-todo-title"><div className="lav-section-head"><h2 id="lav-todo-title">รายการที่ต้องตรวจสอบ</h2><p>{warnings.length > 0 ? `พบ ${warnings.length} รายการที่ควรแก้ไข` : "ไม่พบรายการที่ต้องแก้ไข"}</p></div>
                        <ul className="lav-todos lav-scroll">{warnings.filter(w => `${w.title || ""} ${w.message || ""} ${w.description || ""}`.toLowerCase().includes(searchQuery.toLowerCase())).map((w, index) => {
                            const lessonWarning = w.type === "lesson_no_exercise";
                            const testcaseWarning = w.type === "exercise_no_testcase";
                            return <li key={w.id ?? index}><span className="lav-todo-icon" aria-hidden="true">{lessonWarning ? "⚠️" : "🔍"}</span><div className="lav-todo-copy"><span className="lav-type">{lessonWarning ? "ไม่มีแบบฝึกหัด" : testcaseWarning ? "ไม่มีเงื่อนไขตรวจ" : "ต้องตรวจสอบ"}</span><strong>{w.title || w.message || w.description || "รายการที่ต้องตรวจสอบ"}</strong><p>{lessonWarning ? "ยังไม่มีแบบฝึกหัดผูกกับบทนี้" : testcaseWarning ? "ยังไม่กำหนดเงื่อนไขตรวจคำตอบ" : w.description || "ตรวจสอบรายละเอียดเนื้อหา"}</p></div>
                                {w.editUrl ? <a className="lav-edit" href={w.editUrl}>แก้ไขทันที</a> : <button className="lav-edit" type="button" disabled={!onEditWarning} onClick={() => onEditWarning?.(w)} title={onEditWarning ? "เปิดแก้ไขรายการนี้" : "ต้องเชื่อม onEditWarning กับหน้าจัดการของระบบ"}>แก้ไขทันที</button>}
                            </li>;
                        })}</ul>{warnings.length === 0 && <div className="lav-empty">ไม่มีรายการที่ต้องตรวจสอบ</div>}
                    </section>
                </div>

                <div className="lav-bottom">
                    <section className="lav-card lav-activity" id="lav-activity" aria-labelledby="lav-activity-title"><div className="lav-section-head"><h2 id="lav-activity-title">กิจกรรมล่าสุด</h2><p>การเปลี่ยนแปลงฝั่งผู้ดูแลระบบ</p></div>
                        <ul className="lav-activities lav-scroll">{visibleActivities.filter(({ activity }) => getActivityText(activity).toLowerCase().includes(searchQuery.toLowerCase())).map(({ activity, key }) => <li key={key}>
                            <span className="lav-activity-icon" aria-hidden="true">{/บทเรียน|lesson/i.test(getActivityText(activity)) ? "📖" : /challenge|ท้าทาย/i.test(getActivityText(activity)) ? "🏆" : isAddActivity(activity) ? "✏️" : "🛠️"}</span>
                            <div><strong>{getActivityText(activity)}</strong><time>{getActivityTime(activity)}</time></div><button type="button" className="lav-dismiss" aria-label="ซ่อนกิจกรรมนี้จากมุมมองปัจจุบัน" onClick={() => setDismissedActivities(current => [...current, key])}>×</button>
                        </li>)}</ul>{visibleActivities.length === 0 && <div className="lav-empty">ยังไม่มีกิจกรรมที่จะแสดง</div>}
                    </section>

                    <section className="lav-card lav-learners" id="lav-learners" aria-labelledby="lav-learners-title"><div className="lav-section-head"><h2 id="lav-learners-title">ความคืบหน้าของผู้เรียน</h2><p>เรียงจากผู้ที่มีความคืบหน้าสูงสุด · อัปเดตทุก 30 วินาที</p><button type="button" className="lav-refresh-progress" disabled={refreshing} onClick={() => refreshDashboardRef.current?.()}>{refreshing ? "กำลังอัปเดต…" : "รีเฟรชข้อมูล"}</button></div>
                        {refreshError && <p className="lav-refresh-error" role="status">{refreshError}</p>}
                        {rankedLearners.length > 0 ? <ol className="lav-learners-list lav-scroll">{rankedLearners.filter(item => `${item.name || ""} ${item.username || ""}`.toLowerCase().includes(searchQuery.toLowerCase())).map((item, index) => <li key={item.id}>
                            <span className="lav-rank">{index + 1}</span><span className="lav-learner-avatar">{String(item.name || "?").trim().charAt(0)}</span><div className="lav-learner-name"><strong>{item.name || "ไม่ระบุชื่อ"}</strong><span>{item.username ? `@${String(item.username).replace(/^@/, "")}` : item.email || ""}</span></div>
                            <div className="lav-learner-bars">{[{ key: "html", label: "HTML" }, { key: "css", label: "CSS" }, { key: "javascript", label: "JS" }].map(language => <div key={language.key}><span>{language.label}</span><div className="lav-track"><span className={language.key} style={{ width: `${item[language.key] ?? 0}%` }}/></div><small>{item[language.key] === null ? "—" : `${Math.round(item[language.key])}%`}</small></div>)}</div><strong className="lav-overall">{item.overall === null ? "—" : `${Math.round(item.overall)}%`}</strong>
                        </li>)}</ol> : <div className="lav-empty lav-learner-empty"><Icon size={32}>{icons.users}</Icon><strong>ยังไม่มีข้อมูลความคืบหน้าผู้เรียน</strong><p>รอข้อมูลความคืบหน้ารายบุคคลจากระบบ</p></div>}
                    </section>
                </div>
                <span className="ad-sr-only" role="status">สมาชิกออนไลน์ {onlineMembers.length} คน</span>
            </div>
        </div>
    );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600&display=swap');
.ad-home,.ad-home *{box-sizing:border-box}.ad-home{--ink:#2c2842;--muted:#807b9c;--purple:#7d63e8;--button:linear-gradient(135deg,#8f78f2,#6a50dc);--card:rgba(255,255,255,.5);--white60:rgba(255,255,255,.6);--line:rgba(255,255,255,.75);--html:#ff8a5c;--css:#7d63e8;--javascript:#f5c451;--ease:cubic-bezier(.22,1,.36,1);position:relative;isolation:isolate;min-height:100%;width:100%;padding:40px;font:400 14px/1.5 'Prompt',sans-serif;color:var(--ink);color-scheme:light;background:radial-gradient(circle 420px at 120px 120px,rgba(185,168,255,.85),transparent),radial-gradient(circle 480px at calc(100% - 110px) calc(100% - 138px),rgba(255,180,138,.85),transparent),linear-gradient(135deg,#e9e6f7,#f4e9f2 55%,#fbe3d6)}
.ad-home.dark{--ink:#eee8fa;--muted:#b3a8cc;--purple:#bba5ff;--card:rgba(54,43,76,.62);--white60:rgba(246,231,255,.08);--line:rgba(244,232,255,.12);--html:#ffab88;--css:#b49aef;--javascript:#ead28e;color-scheme:dark;background:radial-gradient(circle 420px at 120px 120px,#60439080,transparent),radial-gradient(circle 480px at 90% 90%,#89504b70,transparent),linear-gradient(135deg,#252035,#32263c 55%,#3b2b32)}
.ad-home :where(h1,h2,h3,p,ul,ol){margin:0}.ad-home :where(button,input){font:inherit}.ad-home button,.ad-home a{-webkit-tap-highlight-color:transparent}.ad-home button{cursor:pointer}.ad-home a{color:inherit;text-decoration:none}.ad-home svg{flex-shrink:0}.ad-home :where(a,button,input):focus-visible{outline:3px solid var(--purple);outline-offset:4px}.ad-home button:disabled{cursor:not-allowed}.ad-home [id]{scroll-margin-top:24px}.ad-home .ad-count-value{font:inherit;color:inherit;letter-spacing:inherit}
.lav-frame{max-width:1360px;margin:auto;padding:27px;border-radius:34px;border:1px solid var(--line);background:var(--card);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}
.lav-navbar{display:grid;grid-template-columns:1fr 600px 1fr;align-items:center;height:40px;gap:16px}.lav-logo{display:grid;place-items:center;width:38px;height:38px;border:0;border-radius:50%;color:#fff;background:var(--button);font-size:24px;line-height:1}.lav-nav{display:flex;height:40px;padding:3px;border:1px solid var(--line);background:var(--card);border-radius:99px}.lav-nav button{flex:1;min-width:0;border:0;border-radius:99px;font-size:13.5px;color:var(--muted);background:transparent;white-space:nowrap;padding:0 8px}.lav-nav button.active{background:var(--white60);color:var(--ink);font-weight:500}.lav-nav button:hover{color:var(--purple);background:var(--white60)}.lav-nav-actions{display:flex;align-items:center;justify-content:flex-end;gap:12px}.lav-icon{position:relative;display:grid;place-items:center;flex-shrink:0;width:36px;height:36px;border:0;border-radius:50%;color:var(--ink);background:var(--white60)}.lav-admin{display:grid;place-items:center;flex-shrink:0;width:38px;height:38px;border-radius:50%;background:var(--button);color:#fff;font-size:15px;font-weight:500}.lav-notification-dot{position:absolute;right:7px;top:7px;width:5px;height:5px;border-radius:50%;background:var(--purple)}
.lav-greeting{font-size:26px;font-weight:500;line-height:31px;margin:36px 0 15px!important;letter-spacing:-.4px}.lav-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.lav-card{border:1px solid var(--line);border-radius:24px;background:var(--card);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);min-width:0}.lav-stat{height:150px;padding:20px 21px 0;position:relative}.lav-stat-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--white60);font-size:20px;margin-bottom:19px}.lav-stat h2{font-size:14px;font-weight:400;color:var(--muted);line-height:21px}.lav-number{font-size:38px;font-weight:600;line-height:43px;letter-spacing:-.7px;font-variant-numeric:tabular-nums}.lav-number small{font-size:14px;font-weight:300;color:var(--muted);letter-spacing:0}
.lav-middle{display:grid;grid-template-columns:minmax(0,841fr) minmax(0,443fr);gap:20px;margin-top:20px}.lav-distribution,.lav-todo{height:420px}.lav-section-head h2{font-size:17px;font-weight:500;line-height:26px}.lav-section-head p{font-size:12.5px;color:var(--muted);line-height:20px}.lav-distribution{padding:20px 21px}.lav-donut-area{display:grid;grid-template-columns:minmax(210px,38%) minmax(0,1fr);gap:28px;align-items:center;min-height:223px}.lav-donut{position:relative;width:220px;height:220px;max-width:100%;justify-self:start}.lav-donut svg{display:block;width:100%;height:100%}.lav-donut-track,.lav-donut-segment{fill:none;stroke-width:24}.lav-donut-track{stroke:var(--white60)}.lav-donut-segment.html{stroke:var(--html)}.lav-donut-segment.css{stroke:var(--css)}.lav-donut-segment.javascript{stroke:var(--javascript)}.lav-donut-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:14px;gap:5px}.lav-donut-center b{font-size:28px;font-weight:600;line-height:1.2}.lav-donut-center span{font-size:12px;color:var(--muted)}.lav-language-legend{display:flex;flex-direction:column;gap:18px;list-style:none;padding:0}.lav-language-legend li{display:flex;align-items:center;gap:14px;font-size:14px;min-width:0}.lav-language-legend i{width:12px;height:12px;border-radius:50%;flex-shrink:0}.lav-language-legend i.html{background:var(--html)}.lav-language-legend i.css{background:var(--css)}.lav-language-legend i.javascript{background:var(--javascript)}.lav-language-legend b{margin-left:auto;font-size:14px;font-weight:500}.lav-completeness{border-top:1px solid var(--line);padding-top:26px}.lav-completeness-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}.lav-completeness-title h3{font-size:13.5px;font-weight:500}.lav-completeness-title>span{font-size:13.5px;color:var(--muted)}.lav-segments{display:grid;grid-template-columns:repeat(var(--segments),minmax(0,1fr));gap:6px}.lav-segments>span{height:30px;border-radius:9px;background:var(--white60)}.lav-segments>span.filled{background:var(--button)}.lav-segment-labels{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:12px}
.lav-todo{padding:20px 15px}.lav-todo>.lav-section-head{padding:0 6px}.lav-todos{display:flex;flex-direction:column;list-style:none;padding:0;gap:8px;max-height:316px;overflow:auto;margin-top:16px!important}.lav-todos li{display:flex;align-items:center;gap:11px;padding:8px 12px;min-height:70px;background:var(--white60);border-radius:18px}.lav-todo-icon{display:grid;place-items:center;flex-shrink:0;width:34px;height:34px;border-radius:50%;font-size:15px;background:var(--white60)}.lav-todo-copy{flex:1;min-width:0}.lav-type{display:inline-block;padding:1px 8px;border-radius:99px;background:var(--white60);color:var(--purple);font-size:11px;line-height:18px;margin-bottom:3px}.lav-todo-copy strong{display:block;font-size:13px;font-weight:500;overflow-wrap:anywhere;line-height:1.5}.lav-todo-copy p{font-size:11.5px;color:var(--muted);line-height:1.5;margin-top:2px}.lav-edit{display:grid;place-items:center;flex-shrink:0;min-width:84px;min-height:28px;padding:4px 10px;border-radius:99px;border:0;background:var(--button);color:#fff!important;font-size:12px;line-height:20px}.lav-edit:disabled{opacity:.65}.lav-edit:not(:disabled):hover{filter:brightness(1.05)}
.lav-bottom{display:grid;grid-template-columns:minmax(0,476fr) minmax(0,808fr);gap:20px;margin-top:20px}.lav-activity,.lav-learners{height:400px;padding:20px 21px}.lav-activities{display:flex;flex-direction:column;list-style:none;padding:0;margin-top:14px!important;max-height:310px;overflow:auto}.lav-activities li{display:flex;align-items:center;gap:12px;min-height:62px;padding:7px 0}.lav-activity-icon{display:grid;place-items:center;width:36px;height:36px;flex-shrink:0;border-radius:50%;background:var(--white60);font-size:15px}.lav-activities li>div{flex:1;min-width:0}.lav-activities strong{font-size:13.5px;font-weight:400;overflow-wrap:anywhere;line-height:1.7}.lav-activities time{display:block;font-size:12px;color:var(--muted);margin-top:2px}.lav-dismiss{flex-shrink:0;width:25px;height:30px;display:grid;place-items:center;border:0;background:transparent;color:var(--muted);font-size:22px;line-height:1}.lav-dismiss:hover{color:var(--purple)}
.lav-learners-list{list-style:none;padding:0;margin-top:14px!important;max-height:310px;overflow:auto}.lav-learners-list>li{display:grid;grid-template-columns:28px 42px minmax(105px,1fr) minmax(190px,1.8fr) 56px;align-items:center;gap:14px;min-height:62px;border-bottom:1px solid rgba(255,255,255,.45);padding:6px 0}.lav-learners-list>li:last-child{border-bottom:0}.lav-rank{font-size:16px;text-align:center;color:var(--muted);font-weight:500}.lav-learners-list>li:first-child .lav-rank{color:var(--purple)}.lav-learner-avatar{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--button);color:#fff;font-size:16px;font-weight:500}.lav-learner-name{min-width:0}.lav-learner-name strong{display:block;font-size:14px;font-weight:500;overflow-wrap:anywhere}.lav-learner-name>span{font-size:12px;font-weight:300;color:var(--muted);overflow-wrap:anywhere}.lav-learner-bars{display:flex;flex-direction:column;gap:5px}.lav-learner-bars>div{display:grid;grid-template-columns:34px minmax(0,1fr) 34px;gap:8px;align-items:center;min-width:0;line-height:11px}.lav-learner-bars>div>span,.lav-learner-bars small{font-size:11px;color:var(--muted)}.lav-track{height:7px;border-radius:99px;overflow:hidden;background:var(--white60)}.lav-track>span{display:block;height:100%;border-radius:inherit}.lav-track .html{background:var(--html)}.lav-track .css{background:var(--css)}.lav-track .javascript{background:var(--javascript)}.lav-overall{text-align:right;font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}
.lav-empty{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;min-height:180px;text-align:center;color:var(--muted);font-size:13px;padding:24px}.lav-learner-empty{min-height:300px}.lav-empty strong{font-size:15px;font-weight:500;color:var(--ink)}.lav-empty p{font-size:12px}.lav-scroll{scrollbar-width:thin;scrollbar-color:var(--purple) transparent}.lav-scroll::-webkit-scrollbar{width:4px}.lav-scroll::-webkit-scrollbar-thumb{background:var(--purple);border-radius:99px}
.lav-search{display:flex;align-items:center;gap:10px;padding:9px 14px;border:1px solid var(--line);border-radius:99px;background:var(--white60);color:var(--muted);margin-top:20px}.lav-search input{width:100%;min-width:0;background:transparent;border:0;color:var(--ink);outline:0;font-size:14px}.lav-search button{border:0;background:transparent;color:var(--muted);font-size:20px}.lav-search:focus-within{outline:2px solid var(--purple)}
.ad-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.ad-state{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;max-width:500px;min-height:320px;margin:40px auto;padding:30px;background:var(--card);border:1px solid var(--line);border-radius:24px;text-align:center}.ad-state p{font-size:14px;color:var(--muted)}.ad-state-ico{color:var(--purple)}.ad-error{color:#ab5a78}.ad-spinner{width:36px;height:36px;border:3px solid var(--white60);border-top-color:var(--purple);border-radius:50%;animation:lav-spin .8s linear infinite}@keyframes lav-spin{to{transform:rotate(360deg)}}
@media(max-width:1250px){.ad-home{padding:25px}.lav-frame{padding:24px}.lav-navbar{grid-template-columns:1fr 530px 1fr}.lav-nav-actions{gap:8px}.lav-nav button{font-size:12px}.lav-middle{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)}.lav-donut-area{grid-template-columns:200px minmax(0,1fr);gap:12px}.lav-donut{width:200px;height:200px}.lav-todo-copy strong{font-size:12px}.lav-edit{min-width:72px;font-size:11px;padding:4px 7px}.lav-learners-list>li{grid-template-columns:20px 34px minmax(90px,1fr) minmax(150px,1.6fr) 45px;gap:9px}.lav-learner-avatar{width:34px;height:34px}.lav-learner-name strong{font-size:12px}.lav-learner-name>span{font-size:11px}.lav-overall{font-size:18px}.lav-language-legend li{gap:9px;font-size:13px}}
@media(max-width:1000px){.lav-navbar{grid-template-columns:40px minmax(0,1fr) 130px;gap:12px}.lav-nav button{padding:0 4px;font-size:11px}.lav-middle{grid-template-columns:minmax(0,1fr)}.lav-distribution{height:420px}.lav-todo{height:auto;min-height:220px}.lav-todos{max-height:316px}.lav-bottom{grid-template-columns:minmax(0,1fr)}.lav-activity,.lav-learners{height:400px}.lav-donut-area{grid-template-columns:38% minmax(0,1fr)}.lav-todos li{min-height:70px}.lav-bottom .lav-learners-list>li{grid-template-columns:28px 42px minmax(105px,1fr) minmax(190px,1.8fr) 56px;gap:14px}.lav-learner-avatar{width:42px;height:42px}.lav-learner-name strong{font-size:14px}}
@media(max-width:650px){.ad-home{padding:14px}.lav-frame{padding:18px 16px;border-radius:26px}.lav-navbar{height:auto;grid-template-columns:1fr 1fr;gap:16px}.lav-logo{grid-column:1;grid-row:1}.lav-nav-actions{grid-column:2;grid-row:1}.lav-nav{grid-column:1/-1;grid-row:2}.lav-greeting{font-size:22px;line-height:1.6;margin:25px 0 16px!important}.lav-stats{grid-template-columns:minmax(0,1fr);gap:12px}.lav-stat{height:138px;padding:16px 18px}.lav-stat-icon{margin-bottom:8px;width:38px;height:38px;font-size:18px}.lav-number{font-size:33px;line-height:40px}.lav-stat h2{font-size:13px}.lav-middle,.lav-bottom{gap:14px;margin-top:14px}.lav-card{border-radius:22px}.lav-distribution{height:auto;padding:20px 18px}.lav-donut-area{grid-template-columns:minmax(0,1fr);gap:5px;padding:12px 0 24px}.lav-donut{justify-self:center;width:220px;height:220px}.lav-language-legend{gap:13px}.lav-completeness{padding-top:20px}.lav-completeness-title{flex-wrap:wrap;gap:6px}.lav-completeness-title>span{font-size:12px}.lav-segments{gap:4px}.lav-segments>span{height:24px;border-radius:6px}.lav-activity,.lav-learners{height:auto;min-height:300px;padding:20px 18px}.lav-activities,.lav-learners-list{max-height:360px}.lav-bottom .lav-learners-list>li{grid-template-columns:20px 34px minmax(0,1fr) 48px;gap:9px;padding:13px 0}.lav-learner-avatar{width:34px;height:34px}.lav-learner-name strong{font-size:13px}.lav-learner-bars{grid-column:3/5;grid-row:2}.lav-overall{grid-column:4;grid-row:1;font-size:18px}.lav-todos li{gap:8px;padding:10px;flex-wrap:wrap}.lav-todo-copy{flex-basis:calc(100% - 45px)}.lav-edit{margin-left:42px;min-width:84px}.lav-search input{font-size:16px}.lav-section-head h2{font-size:16px}}
.ad-home{container-type:inline-size}@container(max-width:880px){.lav-navbar{grid-template-columns:40px minmax(0,1fr) 130px;gap:12px}.lav-nav button{font-size:11px;padding:0 3px}.lav-middle,.lav-bottom{grid-template-columns:minmax(0,1fr)}.lav-todo{height:auto;min-height:220px}.lav-todos{max-height:316px}}
@container(max-width:600px){.lav-navbar{grid-template-columns:1fr 1fr;height:auto}.lav-logo{grid-column:1;grid-row:1}.lav-nav-actions{grid-column:2;grid-row:1}.lav-nav{grid-column:1/-1;grid-row:2}.lav-stats{grid-template-columns:minmax(0,1fr)}.lav-donut-area{grid-template-columns:minmax(0,1fr);padding-bottom:25px}.lav-donut{justify-self:center}.lav-distribution{height:auto}.lav-completeness-title{flex-wrap:wrap}.lav-bottom .lav-learners-list>li{grid-template-columns:20px 34px minmax(0,1fr) 48px;gap:9px;padding:13px 0}.lav-learner-bars{grid-column:3/5;grid-row:2}.lav-overall{grid-column:4;grid-row:1}.lav-learner-avatar{width:34px;height:34px}}
@media(prefers-reduced-motion:reduce){.ad-home *,.ad-home *::before,.ad-home *::after{animation:none!important;transition:none!important}}

/* Shared font, compact toolbar, and card actions (mouse / touch / keyboard). */
.ad-home,.ad-home *{font-family:'Prompt',sans-serif}
.ad-home .lav-navbar{display:flex;justify-content:space-between;height:40px}
.ad-home .lav-greeting{margin-top:24px!important}
.lav-stat{isolation:isolate;overflow:visible}
.lav-stat:has(:focus-visible),.lav-stat:hover,.lav-stat.menu-open{z-index:5}
.lav-stat-trigger{position:absolute;right:15px;top:15px;border:1px solid var(--line);border-radius:50%;width:32px;height:32px;background:var(--white60);color:var(--purple);letter-spacing:1px}
.lav-stat-menu{position:absolute;z-index:10;inset:62px 14px auto;display:flex;flex-wrap:wrap;gap:8px;padding:12px;border:1px solid var(--line);border-radius:18px;background:#f7f3ff;box-shadow:0 12px 30px #56408a22;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(8px);transition:opacity .2s,transform .2s,visibility .2s}
.dark .lav-stat-menu{background:#392e4b;box-shadow:0 12px 30px #0003}
.lav-stat:hover .lav-stat-menu,.lav-stat:focus-within .lav-stat-menu,.lav-stat.menu-open .lav-stat-menu{opacity:1;visibility:visible;pointer-events:auto;transform:translateY(0)}
.lav-stat-menu button{display:flex;align-items:center;justify-content:space-between;gap:14px;flex:1 1 auto;min-height:40px;padding:9px 13px;border:1px solid var(--line);border-radius:12px;background:var(--white60);color:var(--ink);font-size:13px;transition:transform .18s,background .18s}
.lav-stat-menu button:not(:disabled):hover{background:var(--button);color:#fff;transform:translateY(-2px)}
.lav-stat-menu button:disabled{opacity:.65}
.lav-stat-menu small{flex-basis:100%;font-size:11px;color:var(--muted)}


.lav-refresh-progress{margin-top:9px;padding:5px 11px;border:1px solid var(--purple);border-radius:9px;background:transparent;color:var(--purple);font:12px/1.5 'Prompt',sans-serif;cursor:pointer}.lav-refresh-progress:disabled{opacity:.6;cursor:wait}.lav-refresh-progress:focus-visible{outline:2px solid var(--purple);outline-offset:3px}.lav-refresh-error{font-size:12px;color:var(--muted);margin:8px 0}
`;

export default DashboardHome;
