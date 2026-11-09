import { useState } from "react";
import { API_BASE_URL } from "../../utils/apiBase";

/* =====================================================
   ICONS
===================================================== */

const Icon = ({ children, size = 16 }) => (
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
    book: <path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4zM4 16a4 4 0 014-4h10" />,
    note: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
    puzzle: <path d="M10 4a2 2 0 114 0v2h4v4h-2a2 2 0 100 4h2v4h-4v-2a2 2 0 10-4 0v2H6v-4h2a2 2 0 100-4H6V6h4z" />,
    flask: <path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.5 15h9" />,
    back: <path d="M19 12H5M11 18l-6-6 6-6" />,
    eye: (
        <>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
};


/* =====================================================
   STYLES
===================================================== */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap');

.ef {
    --ink: #2a2d6b;
    --muted: #7d82aa;
    --card: rgba(255,255,255,.82);
    --cardline: #fff;
    --solid: #ffffff;
    --soft: #f1efff;
    --track: #ebe8fb;
    --field: #f3f1ff;
    --shadow: 0 10px 30px rgba(120,110,200,.12), 0 2px 6px rgba(120,110,200,.06);
    width: 100%;
    min-width: 0;
    font-family: 'Prompt', sans-serif;
    color: var(--ink);
}
:root[data-theme="dark"] .ef,
.ef[data-theme="dark"] {
    --ink: #eceeff;
    --muted: #a5aad4;
    --card: rgba(34,36,82,.78);
    --cardline: rgba(255,255,255,.08);
    --solid: #1d1f4a;
    --soft: #2b2e66;
    --track: #2b2e66;
    --field: #262a5c;
    --shadow: 0 10px 30px rgba(0,0,0,.35);
}
.ef, .ef * { box-sizing: border-box; font-family: 'Prompt', sans-serif; }
.ef h1, .ef h2, .ef h3, .ef p { margin: 0; }
.ef button, .ef input, .ef select, .ef textarea { font-family: 'Prompt', sans-serif; }
.ef button:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.ef-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.ef-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.ef-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    font-size: 16px; font-weight: 700;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.ef-head h1 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.ef-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }

/* Back */
.ef-back { margin-bottom: 18px; }

/* Cards */
.ef-card {
    margin-bottom: 22px; overflow: hidden; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.ef-card-head { display: flex; align-items: center; gap: 12px; padding: 16px 22px; border-bottom: 1px solid var(--track); }
.ef-card-head > div:not(.ef-step) { flex: 1; min-width: 0; }
.ef-step {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 14px;
    font-size: 15px; font-weight: 700; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff);
    box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12);
}
:root[data-theme="dark"] .ef-step, .ef[data-theme="dark"] .ef-step { color: #d8ceff; background: #3a3478; box-shadow: none; }
.ef-card-head h2, .ef-card-head h3 { font-size: 17px; font-weight: 600; }
.ef-card-head p { margin-top: 2px; font-size: 12.5px; color: var(--muted); }
.ef-card-body { padding: 22px; display: flex; flex-direction: column; gap: 20px; }
.ef-card.flat { margin-bottom: 0; }

/* Section */
.ef-section { margin-bottom: 28px; }
.ef-section:last-child { margin-bottom: 0; }
.ef-section-title { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.ef-section-title h2 { font-size: 20px; font-weight: 600; }
.ef-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 28px; padding: 0 10px; border-radius: 999px; font-size: 12.5px; font-weight: 600; color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .ef-badge, .ef[data-theme="dark"] .ef-badge { color: #d8ceff; }
.ef-badge.solid { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); }
.ef-badge.pink { color: #fff; background: linear-gradient(135deg, #f472b6, #ec4899); }
.ef-list { display: flex; flex-direction: column; gap: 18px; }

/* Summary */
.ef-summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
.ef-stat { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 22px; border-radius: 26px; background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); }
.ef-stat .l { font-size: 13px; color: var(--muted); }
.ef-stat .v { margin-top: 2px; font-size: 28px; line-height: 1.2; font-weight: 700; }
.ef-stat .v small { margin-left: 6px; font-size: 13px; font-weight: 500; color: var(--muted); }

/* Chips + Tabs (รูปแบบที่ 1) */
.ef-chips { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
.ef-chip { padding: 8px 16px; border-radius: 999px; font-size: 13px; background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); }
.ef-chip b { margin-left: 4px; color: #7c5cf6; }
.ef-tabs { display: flex; gap: 6px; overflow-x: auto; padding: 6px; margin-bottom: 20px; border-radius: 999px; background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); }
.ef-tab { display: flex; flex: 1; align-items: center; justify-content: center; gap: 8px; min-width: max-content; height: 44px; padding: 0 18px; border: 0; border-radius: 999px; cursor: pointer; font-size: 14px; font-weight: 500; color: var(--muted); background: transparent; transition: background .15s, color .15s; }
.ef-tab:hover:not(.on) { background: var(--field); }
.ef-tab i { font-style: normal; padding: 0 8px; border-radius: 999px; font-size: 12px; font-weight: 600; color: #5b4bc4; background: var(--soft); }
.ef-tab.on { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 6px 14px rgba(124,92,246,.35); }
.ef-tab.on i { color: #fff; background: rgba(255,255,255,.25); }
:root[data-theme="dark"] .ef-tab i, .ef[data-theme="dark"] .ef-tab i { color: #d8ceff; }

/* Info */
.ef-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.ef-label { margin-bottom: 8px; font-size: 14px; font-weight: 600; line-height: 1.4; }
.ef-value { display: flex; align-items: center; min-height: 48px; padding: 12px 18px; border-radius: 22px; font-size: 14.5px; line-height: 1.7; white-space: pre-wrap; overflow-wrap: anywhere; background: var(--field); }
.ef-muted { font-size: 13.5px; color: var(--muted); }
.ef-nowrap { white-space: nowrap; }

/* Rich view / code */
.ef-view { padding: 16px 18px; border-radius: 18px; background: var(--field); font-size: 15px; line-height: 1.85; color: var(--ink); white-space: break-spaces; tab-size: 4; overflow-wrap: anywhere; }
.ef-view p { margin: 0 0 8px; white-space: break-spaces; tab-size: 4; }
.ef-view p:last-child { margin-bottom: 0; }
.ef-view h2 { margin: 1rem 0 .55rem; font-size: 1.4rem; font-weight: 600; line-height: 1.3; }
.ef-view h3 { margin: .9rem 0 .5rem; font-size: 1.15rem; font-weight: 600; line-height: 1.3; }
.ef-view ul { margin: .6rem 0; padding-left: 1.6rem; list-style: disc; }
.ef-view ol { margin: .6rem 0; padding-left: 1.6rem; list-style: decimal; }
.ef-view li { white-space: break-spaces; tab-size: 4; }
.ef-view li::marker { color: #8b5cf6; }
.ef-view code { font-family: 'Prompt', sans-serif; padding: .12rem .5rem; border-radius: .5rem; font-size: .86em; color: #7c3aed; background: #ede4ff; }
:root[data-theme="dark"] .ef-view code, .ef[data-theme="dark"] .ef-view code { color: #d8ceff; background: #3a3478; }
.ef-view mark { padding: .05rem .35rem; border-radius: .4rem; color: #2a2d6b; }
.ef-pre { overflow-x: auto; margin: 0; padding: 16px; border-radius: 18px; background: #1e1e1e; color: #7ee7ff; font-family: 'Prompt', sans-serif; font-size: 13px; line-height: 1.7; white-space: pre-wrap; tab-size: 4; }
.ef-empty { padding: 16px; border-radius: 18px; border: 2px dashed var(--track); background: var(--field); text-align: center; font-size: 13.5px; color: var(--muted); }
.ef-empty.big { padding: 38px 20px; border-radius: 26px; background: var(--card); }

/* Images */
.ef-images { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.ef-img { overflow: hidden; border-radius: 20px; background: var(--field); }
.ef-img-label { padding: 9px 14px; font-size: 12.5px; font-weight: 500; color: var(--muted); }
.ef-img-box { display: grid; place-items: center; min-height: 180px; padding: 12px; background: var(--solid); }
.ef-img-box img { display: block; max-width: 100%; max-height: 380px; object-fit: contain; border-radius: 12px; }
.ef-img-error { display: grid; place-items: center; min-height: 190px; padding: 20px; text-align: center; font-size: 13px; color: var(--muted); }

/* Table */
.ef-table-wrap { overflow-x: auto; }
.ef-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.ef-table th { padding: 13px 22px; text-align: left; font-size: 12.5px; font-weight: 600; color: var(--muted); white-space: nowrap; background: var(--field); }
.ef-table td { padding: 14px 22px; vertical-align: middle; border-bottom: 1px solid var(--track); }
.ef-table tbody tr { transition: background .15s; }
.ef-table tbody tr:hover { background: var(--field); }
.ef-table tbody tr:last-child td { border-bottom: 0; }
.ef-center { text-align: center !important; }
.ef-lesson-title { font-weight: 600; }
.ef-lesson-sub { margin-top: 2px; font-size: 12px; color: var(--muted); }

/* Buttons */
.ef-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.ef-btn:hover:not(:disabled) { transform: translateY(-2px); }
.ef-btn.primary { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35); }
.ef-btn.soft { color: #5b4bc4; background: var(--soft); }
.ef-btn.sm { height: 38px; padding: 0 16px; font-size: 13px; }
:root[data-theme="dark"] .ef-btn.soft, .ef[data-theme="dark"] .ef-btn.soft { color: #d8ceff; }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .ef * { transition: none !important; } }
@media (max-width: 900px) {
    .ef-images { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
    .ef-head { flex-direction: column; align-items: flex-start; }
    .ef-card-head { padding: 14px 16px; }
    .ef-card-body { padding: 16px; }
    .ef-summary, .ef-grid, .ef-images { grid-template-columns: minmax(0, 1fr); }
    .ef-table th, .ef-table td { padding-left: 14px; padding-right: 14px; }
}

/* Global font */
body, button, input, select, textarea { font-family: 'Prompt', sans-serif; }
`;


/* =====================================================
   HELPERS
===================================================== */

const getExerciseType = (type) => {
    switch (type) {
        case "basic":
            return "แบบฝึกหัดพื้นฐาน";
        case "challenge":
            return "แบบฝึกหัดท้าทาย";
        default:
            return type || "ไม่ระบุประเภท";
    }
};

const getRuleType = (ruleType) => {
    switch (ruleType) {
        case "tag_required":
            return "ตรวจสอบการใช้แท็ก";
        case "attribute_required":
            return "ตรวจสอบ Attribute";
        case "text_required":
            return "ตรวจสอบข้อความ";
        case "code_required":
            return "ตรวจสอบโค้ด";
        default:
            return ruleType || "ไม่ระบุรูปแบบ";
    }
};

const formatTime = (time) => {
    if (!time || Number(time) <= 0) return "ไม่จำกัดเวลา";
    return `${time} วินาที`;
};

const parseImages = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) return parsed;
        } catch (error) {
            // ไม่ใช่ JSON
        }
        return [value];
    }

    return [];
};

const getImageUrl = (image) => {
    if (!image) return "";

    if (typeof image === "object") {
        if (image.url) {
            image = image.url;
        } else {
            return "";
        }
    }

    if (typeof image !== "string") return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    return `${API_BASE_URL}${image}`;
};

const isExerciseOfLesson = (exercise, lesson) => {
    if (!exercise || !lesson) return false;

    if (exercise.lesson_id !== undefined && exercise.lesson_id !== null) {
        return Number(exercise.lesson_id) === Number(lesson.id);
    }

    if (exercise.lesson !== undefined && exercise.lesson !== null) {
        if (!Number.isNaN(Number(exercise.lesson))) {
            return Number(exercise.lesson) === Number(lesson.id);
        }

        return (
            String(exercise.lesson).trim().toLowerCase() ===
            String(lesson.title || "").trim().toLowerCase()
        );
    }

    return false;
};


/* =====================================================
   REUSABLE COMPONENTS
===================================================== */

function InfoItem({ label, value, html = false }) {
    return (
        <div>
            <p className="ef-label">{label}</p>

            {html ? (
                <div
                    className="ef-view"
                    dangerouslySetInnerHTML={{ __html: value }}
                />
            ) : (
                <div className="ef-value">{value}</div>
            )}
        </div>
    );
}

function EmptyState({ message }) {
    return <div className="ef-empty big">{message}</div>;
}

function SummaryCard({ icon, label, value, suffix }) {
    return (
        <div className="ef-stat">
            <div>
                <p className="l">{label}</p>
                <p className="v">
                    {value}
                    <small>{suffix}</small>
                </p>
            </div>

            <span className="ef-step">
                <Icon size={18}>{icon}</Icon>
            </span>
        </div>
    );
}


/* =====================================================
   LESSON DETAIL (รูปแบบแท็บ)
===================================================== */

function LessonDetail({
    lesson,
    language,
    categories,
    exercises,
    testCases,
    onBack,
    theme
}) {
    const [activeTab, setActiveTab] = useState("info");

    const category = categories.find(
        (item) => Number(item.id) === Number(lesson.category_id)
    );

    const lessonExercises = exercises.filter((exercise) =>
        isExerciseOfLesson(exercise, lesson)
    );

    const lessonExerciseIds = lessonExercises.map((exercise) =>
        Number(exercise.id)
    );

    const lessonTestCases = testCases.filter((testCase) => {
        if (testCase.exercise_id !== undefined && testCase.exercise_id !== null) {
            return lessonExerciseIds.includes(Number(testCase.exercise_id));
        }

        if (testCase.exercise !== undefined && testCase.exercise !== null) {
            return lessonExerciseIds.includes(Number(testCase.exercise));
        }

        return false;
    });

    const contents = Array.isArray(lesson.contents) ? lesson.contents : [];

    const tabs = [
        { key: "info", label: "ข้อมูลบทเรียน", icon: I.book },
        { key: "contents", label: "เนื้อหาบทเรียน", icon: I.note, count: contents.length },
        { key: "exercises", label: "แบบฝึกหัด", icon: I.puzzle, count: lessonExercises.length },
        { key: "testcases", label: "เงื่อนไขตรวจสอบคำตอบ", icon: I.flask, count: lessonTestCases.length },
    ];

    return (
        <div className="ef" data-theme={theme}>
            <style>{css}</style>

            {/* BACK */}
            <button
                type="button"
                onClick={onBack}
                className="ef-btn soft sm ef-back"
            >
                <Icon>{I.back}</Icon>
                กลับไปยังรายการบทเรียน
            </button>

            {/* HEADER */}
            <div className="ef-head">
                <div className="ef-head-left">
                    <div className="ef-head-ico">
                        <Icon size={24}>{I.book}</Icon>
                    </div>

                    <div>
                        <h1>{lesson.title || "รายละเอียดบทเรียน"}</h1>
                        <p>ข้อมูลทั้งหมดของบทเรียนและข้อมูลที่เกี่ยวข้อง</p>
                    </div>
                </div>
            </div>

            {/* SUMMARY CHIPS */}
            <div className="ef-chips">
                <span className="ef-chip">เนื้อหา <b>{contents.length}</b></span>
                <span className="ef-chip">แบบฝึกหัด <b>{lessonExercises.length}</b></span>
                <span className="ef-chip">Test Case <b>{lessonTestCases.length}</b></span>
                <span className="ef-chip">
                    บทที่ <b>{lesson.order_index || "-"}</b>
                </span>
            </div>

            {/* TABS */}
            <div className="ef-tabs" role="tablist">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`ef-tab ${activeTab === tab.key ? "on" : ""}`}
                    >
                        <Icon>{tab.icon}</Icon>
                        {tab.label}
                        {tab.count !== undefined && <i>{tab.count}</i>}
                    </button>
                ))}
            </div>


            {/* =====================================================
                TAB: LESSON INFORMATION
            ===================================================== */}

            {activeTab === "info" && (
                <div className="ef-card">
                    <div className="ef-card-head">
                        <span className="ef-step">
                            <Icon size={18}>{I.book}</Icon>
                        </span>

                        <div>
                            <h2>ข้อมูลบทเรียน</h2>
                            <p>ข้อมูลพื้นฐานของบทเรียน</p>
                        </div>
                    </div>

                    <div className="ef-card-body">
                        <div className="ef-grid">
                            <InfoItem
                                label="ชื่อบทเรียน"
                                value={lesson.title || "-"}
                            />

                            <InfoItem
                                label="ภาษา"
                                value={lesson.language || category?.name || language || "-"}
                            />

                            <InfoItem
                                label="หมวดหมู่"
                                value={category?.name || "-"}
                            />

                            <InfoItem
                                label="ลำดับบทเรียน"
                                value={
                                    lesson.order_index
                                        ? `บทที่ ${lesson.order_index}`
                                        : "-"
                                }
                            />
                        </div>
                    </div>
                </div>
            )}


            {/* =====================================================
                TAB: LESSON CONTENTS
            ===================================================== */}

            {activeTab === "contents" &&
                (contents.length === 0 ? (
                    <EmptyState message="บทเรียนนี้ยังไม่มีเนื้อหา" />
                ) : (
                    <div className="ef-list">
                        {contents.map((content, index) => {
                            const images = parseImages(content.example_image);

                            return (
                                <div
                                    key={content.id || index}
                                    className="ef-card flat"
                                >
                                    <div className="ef-card-head">
                                        <span className="ef-step">{index + 1}</span>

                                        <div>
                                            <h3>เนื้อหาที่ {index + 1}</h3>
                                        </div>
                                    </div>

                                    <div className="ef-card-body">
                                        {/* CONTENT */}
                                        <div>
                                            <p className="ef-label">เนื้อหา</p>

                                            <div
                                                className="ef-view"
                                                dangerouslySetInnerHTML={{
                                                    __html:
                                                        content.content ||
                                                        "<p>ไม่มีเนื้อหา</p>",
                                                }}
                                            />
                                        </div>

                                        {/* EXAMPLE CODE */}
                                        <div>
                                            <p className="ef-label">ตัวอย่างโค้ด</p>

                                            {content.example_code ? (
                                                <pre className="ef-pre">
                                                    <code>{content.example_code}</code>
                                                </pre>
                                            ) : (
                                                <div className="ef-empty">
                                                    ไม่มีตัวอย่างโค้ด
                                                </div>
                                            )}
                                        </div>

                                        {/* IMAGES */}
                                        <div>
                                            <p className="ef-label">รูปภาพตัวอย่าง</p>

                                            {images.length > 0 ? (
                                                <div className="ef-images">
                                                    {images.map((image, imageIndex) => {
                                                        const imageUrl = getImageUrl(image);

                                                        return (
                                                            <div
                                                                key={imageIndex}
                                                                className="ef-img"
                                                            >
                                                                {imageUrl ? (
                                                                    <>
                                                                        <div className="ef-img-label">
                                                                            รูปที่ {imageIndex + 1}
                                                                        </div>

                                                                        <div className="ef-img-box">
                                                                            <img
                                                                                src={imageUrl}
                                                                                alt={`ตัวอย่างบทเรียน ${index + 1} รูปที่ ${imageIndex + 1}`}
                                                                                onError={(e) => {
                                                                                    e.currentTarget.style.display = "none";
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </>
                                                                ) : (
                                                                    <div className="ef-img-error">
                                                                        ไม่สามารถโหลดรูปภาพได้
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div className="ef-empty">ไม่มีรูปภาพ</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}


            {/* =====================================================
                TAB: EXERCISES
            ===================================================== */}

            {activeTab === "exercises" &&
                (lessonExercises.length === 0 ? (
                    <EmptyState message="บทเรียนนี้ยังไม่มีแบบฝึกหัด" />
                ) : (
                    <div className="ef-list">
                        {lessonExercises.map((exercise, index) => (
                            <div key={exercise.id} className="ef-card flat">
                                <div className="ef-card-head">
                                    <span className="ef-step">{index + 1}</span>

                                    <div>
                                        <h3>แบบฝึกหัดที่ {index + 1}</h3>
                                    </div>

                                    <span
                                        className={`ef-badge ${
                                            exercise.type === "challenge" ? "pink" : "solid"
                                        }`}
                                    >
                                        {getExerciseType(exercise.type)}
                                    </span>
                                </div>

                                <div className="ef-card-body">
                                    <InfoItem
                                        label="คำถาม"
                                        html
                                        value={exercise.question || "<p>-</p>"}
                                    />

                                    <div className="ef-grid">
                                        <InfoItem
                                            label="เวลาที่กำหนด"
                                            value={formatTime(exercise.time_limit)}
                                        />

                                        <InfoItem
                                            label="คำใบ้"
                                            html={Boolean(exercise.hint)}
                                            value={exercise.hint || "ไม่มีคำใบ้"}
                                        />
                                    </div>

                                    <div>
                                        <p className="ef-label">ผลลัพธ์ที่คาดหวัง</p>

                                        {exercise.expected_output ? (
                                            <pre className="ef-pre">
                                                {exercise.expected_output}
                                            </pre>
                                        ) : (
                                            <div className="ef-empty">ไม่มีการกำหนด</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ))}


            {/* =====================================================
                TAB: TEST CASES
            ===================================================== */}

            {activeTab === "testcases" &&
                (lessonTestCases.length === 0 ? (
                    <EmptyState message="ยังไม่มี Test Case สำหรับบทเรียนนี้" />
                ) : (
                    <div className="ef-list">
                        {lessonTestCases.map((testCase, index) => {
                            const exercise = lessonExercises.find(
                                (item) =>
                                    Number(item.id) ===
                                    Number(testCase.exercise_id ?? testCase.exercise)
                            );

                            return (
                                <div key={testCase.id} className="ef-card flat">
                                    <div className="ef-card-head">
                                        <span className="ef-step">{index + 1}</span>

                                        <div>
                                            <h3>Test Case ที่ {index + 1}</h3>

                                            {exercise && (
                                                <p>
                                                    สำหรับ: แบบฝึกหัดที่{" "}
                                                    {lessonExercises.indexOf(exercise) + 1}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="ef-card-body">
                                        <div>
                                            <p className="ef-label">รูปแบบการตรวจสอบ</p>

                                            <span className="ef-badge solid">
                                                {getRuleType(testCase.rule_type)}
                                            </span>
                                        </div>

                                        <InfoItem
                                            label="เงื่อนไข"
                                            value={
                                                testCase.rule_value ||
                                                testCase.expected_value ||
                                                testCase.value ||
                                                "-"
                                            }
                                        />

                                        <InfoItem
                                            label="ข้อความเมื่อไม่ผ่าน"
                                            html={Boolean(testCase.error_message)}
                                            value={testCase.error_message || "-"}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
        </div>
    );
}


/* =====================================================
   LESSON OVERVIEW
===================================================== */

function LessonOverview({
    language,
    lessons = [],
    categories = [],
    exercises = [],
    testCases = [],
    selectedLesson,
    setSelectedLesson,
    theme = "light"
}) {

    // =========================================================
    // DETAIL VIEW
    // =========================================================

    if (selectedLesson) {
        return (
            <LessonDetail
                key={selectedLesson.id}
                lesson={selectedLesson}
                language={language}
                categories={categories}
                exercises={exercises}
                testCases={testCases}
                onBack={() => setSelectedLesson(null)}
                theme={theme}
            />
        );
    }


    // =========================================================
    // LANGUAGE LESSONS
    // =========================================================

    const languageLessons = lessons
        .filter(
            (lesson) =>
                String(lesson.language || "").trim().toLowerCase() ===
                String(language || "").trim().toLowerCase()
        )
        .sort((a, b) => Number(a.order_index || 0) - Number(b.order_index || 0));


    // =========================================================
    // LANGUAGE OVERVIEW
    // =========================================================

    return (
        <div className="ef" data-theme={theme}>
            <style>{css}</style>

            {/* HEADER */}
            <div className="ef-head">
                <div className="ef-head-left">
                    <div className="ef-head-ico">
                        {language === "JavaScript" ? "JS" : language}
                    </div>

                    <div>
                        <h1>ภาษา {language}</h1>
                        <p>รายการบทเรียนทั้งหมดของภาษา {language}</p>
                    </div>
                </div>
            </div>


            {/* SUMMARY */}
            <div className="ef-summary">
                <SummaryCard
                    icon={I.book}
                    label="จำนวนบทเรียน"
                    value={languageLessons.length}
                    suffix="บท"
                />

                <SummaryCard
                    icon={I.puzzle}
                    label="จำนวนแบบฝึกหัด"
                    value={
                        exercises.filter((exercise) =>
                            languageLessons.some((lesson) =>
                                isExerciseOfLesson(exercise, lesson)
                            )
                        ).length
                    }
                    suffix="ข้อ"
                />
            </div>


            {/* LESSON TABLE */}
            <div className="ef-card">
                <div className="ef-card-head">
                    <span className="ef-step">
                        <Icon size={18}>{I.book}</Icon>
                    </span>

                    <div>
                        <h2>รายการบทเรียน</h2>
                        <p>เลือกบทเรียนเพื่อดูข้อมูลเพิ่มเติม</p>
                    </div>
                </div>

                {languageLessons.length === 0 ? (
                    <div className="ef-card-body">
                        <div className="ef-empty">
                            ยังไม่มีบทเรียนสำหรับภาษา {language}
                        </div>
                    </div>
                ) : (
                    <div className="ef-table-wrap">
                        <table className="ef-table">
                            <thead>
                                <tr>
                                    <th>ลำดับ</th>
                                    <th>ชื่อบทเรียน</th>
                                    <th className="ef-center">แบบฝึกหัด</th>
                                    <th className="ef-center">ข้อมูล</th>
                                </tr>
                            </thead>

                            <tbody>
                                {languageLessons.map((lesson) => {
                                    const lessonExerciseCount = exercises.filter(
                                        (exercise) =>
                                            isExerciseOfLesson(exercise, lesson)
                                    ).length;

                                    return (
                                        <tr key={lesson.id}>
                                            <td>
                                                <span className="ef-step">
                                                    {lesson.order_index || "-"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="ef-lesson-title">
                                                    {lesson.title || "ไม่มีชื่อบทเรียน"}
                                                </div>

                                                <div className="ef-lesson-sub">
                                                    บทที่ {lesson.order_index || "-"}
                                                </div>
                                            </td>

                                            <td className="ef-center">
                                                <span className="ef-badge">
                                                    {lessonExerciseCount} ข้อ
                                                </span>
                                            </td>

                                            <td className="ef-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedLesson(lesson)}
                                                    className="ef-btn primary sm"
                                                >
                                                    <Icon>{I.eye}</Icon>
                                                    ดูข้อมูลเพิ่มเติม
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}


export default LessonOverview;