
import { useEffect, useState, useMemo } from "react";


/* =====================================================
   HELPERS
===================================================== */

const stripHtml = (html) => {

    if (!html) return "";

    const temp =
        document.createElement("div");

    temp.innerHTML = html;

    return (temp.textContent || "")
        .replace(/\s+/g, " ")
        .trim();

};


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
    puzzle: <path d="M10 4a2 2 0 114 0v2h4v4h-2a2 2 0 100 4h2v4h-4v-2a2 2 0 10-4 0v2H6v-4h2a2 2 0 100-4H6V6h4z" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
        </>
    ),
    refresh: <path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    pencil: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
        </>
    ),
    trash: <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />,
};


/* =====================================================
   STYLES (ธีมเดียวกับหน้าอื่น ๆ ของระบบ)
===================================================== */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.ext {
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
    font-family: 'Prompt', 'Sarabun', sans-serif;
    color: var(--ink);
}
:root[data-theme="dark"] .ext,
.ext[data-theme="dark"] {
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
.ext, .ext * { box-sizing: border-box; }
.ext h1, .ext h2, .ext h3, .ext p { margin: 0; }
.ext button, .ext input, .ext select, .ext textarea { font-family: inherit; }
.ext button:focus-visible, .ext input:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.ext-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.ext-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.ext-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.ext-head h1 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.ext-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }

/* Cards */
.ext-card {
    margin-bottom: 22px; overflow: hidden; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.ext-card-body { padding: 22px; }

/* Filters */
.ext-search { display: flex; align-items: center; gap: 10px; }
.ext-search-field { position: relative; flex: 1; min-width: 0; }
.ext-search-field svg { position: absolute; top: 50%; left: 18px; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
.ext-search-field .ext-input { padding-left: 46px; }
.ext-input {
    width: 100%; height: 48px; padding: 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.ext-input::placeholder { color: var(--muted); opacity: .8; }
.ext-input:focus { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.ext-filter { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px; }
.ext-filter-label { font-size: 14px; font-weight: 600; }
.ext-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.ext-pill {
    height: 38px; padding: 0 18px; border: 0; border-radius: 999px; cursor: pointer;
    font-size: 13.5px; font-weight: 500; color: #5b4bc4; background: var(--soft);
    transition: transform .15s, background .15s, color .15s;
}
.ext-pill:hover:not(.on) { transform: translateY(-1px); }
.ext-pill.on { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
:root[data-theme="dark"] .ext-pill:not(.on), .ext[data-theme="dark"] .ext-pill:not(.on) { color: #d8ceff; }
.ext-result { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 16px 22px; border-top: 1px solid var(--track); font-size: 13.5px; color: var(--muted); }
.ext-result strong { font-weight: 600; color: var(--ink); }

/* Buttons */
.ext-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.ext-btn:hover:not(:disabled) { transform: translateY(-2px); }
.ext-btn.soft { color: #5b4bc4; background: var(--soft); }
.ext-btn.danger { color: #fff; background: linear-gradient(135deg, #f472b6, #ec4899); box-shadow: 0 8px 18px rgba(236,72,153,.32), inset 0 1px 0 rgba(255,255,255,.35); }
.ext-btn.sm { height: 38px; padding: 0 16px; font-size: 13px; }
:root[data-theme="dark"] .ext-btn.soft, .ext[data-theme="dark"] .ext-btn.soft { color: #d8ceff; }

/* Table */
.ext-table-wrap { overflow-x: auto; border-top: 1px solid var(--track); }
.ext-table { width: 100%; min-width: 900px; border-collapse: collapse; font-size: 14px; }
.ext-table th { padding: 13px 22px; text-align: left; font-size: 12.5px; font-weight: 600; color: var(--muted); white-space: nowrap; background: var(--field); }
.ext-table td { padding: 14px 22px; vertical-align: middle; border-bottom: 1px solid var(--track); }
.ext-table tbody tr { transition: background .15s; }
.ext-table tbody tr:hover { background: var(--field); }
.ext-table tbody tr:last-child td { border-bottom: 0; }
.ext-id { font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: var(--muted); }
.ext-question { min-width: 260px; max-width: 420px; line-height: 1.6; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.ext-muted { font-size: 13.5px; color: var(--muted); }
.ext-nowrap { white-space: nowrap; }
.ext-badge { display: inline-block; padding: 4px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 600; color: #5b4bc4; background: var(--soft); white-space: nowrap; }
.ext-badge.basic { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); }
.ext-badge.challenge { color: #fff; background: linear-gradient(135deg, #f472b6, #ec4899); }
:root[data-theme="dark"] .ext-badge:not(.basic):not(.challenge):not(.html):not(.css):not(.javascript), .ext[data-theme="dark"] .ext-badge:not(.basic):not(.challenge):not(.html):not(.css):not(.javascript) { color: #d8ceff; }
.ext-badge.html { color: #c2410c; background: #ffedd5; }
.ext-badge.css { color: #0e7490; background: #cffafe; }
.ext-badge.javascript { color: #a16207; background: #fef3c7; }
:root[data-theme="dark"] .ext-badge.html, .ext[data-theme="dark"] .ext-badge.html { color: #fdba74; background: rgba(251,146,60,.18); }
:root[data-theme="dark"] .ext-badge.css, .ext[data-theme="dark"] .ext-badge.css { color: #67e8f9; background: rgba(34,211,238,.16); }
:root[data-theme="dark"] .ext-badge.javascript, .ext[data-theme="dark"] .ext-badge.javascript { color: #fde047; background: rgba(250,204,21,.16); }
.ext-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ext-empty-row { padding: 40px 20px !important; text-align: center; color: var(--muted); font-size: 14px; }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .ext * { transition: none !important; } }
@media (max-width: 640px) {
    .ext-head { flex-direction: column; align-items: flex-start; }
    .ext-card-body { padding: 16px; }
    .ext-search { flex-direction: column; align-items: stretch; }
    .ext-result { padding-left: 16px; padding-right: 16px; }
    .ext-table th, .ext-table td { padding-left: 14px; padding-right: 14px; }
}
/* Dashboard glass palette; scoped to this component. */
.ext{--ink:#2c2842;--muted:#807b9c;--card:rgba(255,255,255,.5);--cardline:rgba(255,255,255,.75);--solid:#f7f3ff;--soft:#eee7fb;--track:rgba(125,99,232,.12);--field:rgba(255,255,255,.5);--shadow:0 8px 25px #6450860a;font-family:'Prompt',sans-serif}
:root[data-theme="dark"] .ext,.ext[data-theme="dark"]{--ink:#eee8fa;--muted:#b3a8cc;--card:rgba(54,43,76,.62);--cardline:rgba(244,232,255,.12);--solid:#392e4b;--soft:#40324f;--track:rgba(244,232,255,.12);--field:rgba(246,231,255,.06);--shadow:none}
.ext-head h1{background:none;color:var(--ink);font-weight:500}
.ext-card{box-shadow:var(--shadow);border-radius:24px}
.ext-btn.primary{background:linear-gradient(135deg,#8f78f2,#6a50dc)}

.ext-type-filter{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 22px 20px;font-size:14px}.ext-type-filter>span{margin-right:4px}

`;


const LANGUAGES = [
    "ทั้งหมด",
    "HTML",
    "CSS",
    "JavaScript"
];


function ExerciseTable({
    exercises = [],
    setEditingExercise,
    deleteExercise,
    theme = "light",
    showHeader = true,
    initialType = ""
}) {

    
    // =====================================================
    // SEARCH / FILTER STATE
    // =====================================================

    const [searchText, setSearchText] =
        useState("");

    const [selectedLanguage, setSelectedLanguage] =
        useState("ทั้งหมด");


    const [selectedType, setSelectedType] = useState(initialType);
    useEffect(() => { setSelectedType(initialType); }, [initialType]);

    // =====================================================
    // FILTER EXERCISES
    // =====================================================

    const filteredExercises = useMemo(() => {

        const search =
            searchText.trim().toLowerCase();

        return exercises.filter((exercise) => {

            const searchMatch =
                search === "" ||
                stripHtml(exercise.question)
                    .toLowerCase()
                    .includes(search);

            const languageMatch =
                selectedLanguage === "ทั้งหมด" ||
                exercise.language === selectedLanguage;

            return (
                searchMatch &&
                languageMatch &&
                (!selectedType || exercise.type === selectedType)
            );

        });

    }, [
        exercises,
        searchText,
        selectedLanguage,
        selectedType
    ]);


    // =====================================================
    // CLEAR FILTER
    // =====================================================

    const clearFilters = () => {

        setSearchText("");

        setSelectedLanguage("ทั้งหมด");
        setSelectedType("");

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div
            className="ext"
            data-theme={theme}
        >

            <style>{css}</style>


            {/* =================================================
                HEADER
            ================================================= */}

            {showHeader && (
            <div className="ext-head">

                <div className="ext-head-left">

                    <div className="ext-head-ico">
                        <Icon size={24}>{I.puzzle}</Icon>
                    </div>

                    <div>

                        <h1>
                            จัดการแบบฝึกหัด
                        </h1>

                        <p>
                            ค้นหาและจัดการแบบฝึกหัดทั้งหมดในระบบ
                        </p>

                    </div>

                </div>

            </div>
            )}


            <div className="ext-card">

                {/* =================================================
                    SEARCH + FILTER
                ================================================= */}

                <div className="ext-card-body">

                    <div className="ext-search">

                        <div className="ext-search-field">

                            <Icon>{I.search}</Icon>

                            <input
                                type="text"
                                className="ext-input"
                                value={searchText}
                                onChange={(event) =>
                                    setSearchText(
                                        event.target.value
                                    )
                                }
                                placeholder="ค้นหาโจทย์แบบฝึกหัด..."
                            />

                        </div>


                        <button
                            type="button"
                            className="ext-btn soft"
                            onClick={clearFilters}
                        >

                            <Icon>{I.refresh}</Icon>

                            รีเซ็ต

                        </button>

                    </div>


                    <div className="ext-filter">

                        <span className="ext-filter-label">
                            ภาษา
                        </span>

                        <div className="ext-pills">

                            {LANGUAGES.map(
                                (language) => (

                                    <button
                                        key={language}
                                        type="button"
                                        className={
                                            selectedLanguage ===
                                            language
                                                ? "ext-pill on"
                                                : "ext-pill"
                                        }
                                        onClick={() =>
                                            setSelectedLanguage(
                                                language
                                            )
                                        }
                                    >

                                        {language}

                                    </button>

                                )
                            )}

                        </div>

                    </div>

                </div>


                <div className="ext-type-filter" aria-label="ประเภทแบบฝึกหัด">
                    <span>ประเภท</span>
                    {[{value:"",label:"ทั้งหมด"},{value:"basic",label:"พื้นฐาน"},{value:"challenge",label:"ท้าทาย"}].map(item => (
                        <button type="button" key={item.value}
                            className={`ext-pill ${selectedType === item.value ? "on" : ""}`}
                            aria-pressed={selectedType === item.value}
                            onClick={() => setSelectedType(item.value)}>{item.label}</button>
                    ))}
                </div>

                {/* =================================================
                    RESULT
                ================================================= */}

                <div className="ext-result">

                    <span>

                        แสดง{" "}

                        <strong>
                            {filteredExercises.length}
                        </strong>

                        {" "}จาก{" "}

                        <strong>
                            {exercises.length}
                        </strong>

                        {" "}แบบฝึกหัด

                    </span>


                    {(searchText || selectedType ||
                        selectedLanguage !== "ทั้งหมด") && (

                        <button
                            type="button"
                            className="ext-btn soft sm"
                            onClick={clearFilters}
                        >

                            <Icon>{I.close}</Icon>

                            ล้างตัวกรอง

                        </button>

                    )}

                </div>


                {/* =================================================
                    TABLE
                ================================================= */}

                <div className="ext-table-wrap">

                    <table className="ext-table">

                        <thead>

                            <tr>

                                <th>
                                    ID
                                </th>

                                <th>
                                    บทเรียน
                                </th>

                                <th>
                                    ภาษา
                                </th>

                                <th>
                                    ประเภท
                                </th>

                                <th>
                                    โจทย์
                                </th>

                                <th>
                                    เวลา
                                </th>

                                <th>
                                    การจัดการ
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {filteredExercises.length > 0 ? (

                                filteredExercises.map(
                                    (exercise) => (

                                        <tr
                                            key={exercise.id}
                                        >

                                            {/* ID */}

                                            <td>

                                                <span className="ext-id">
                                                    #{exercise.id}
                                                </span>

                                            </td>


                                            {/* LESSON */}

                                            <td>

                                                {exercise.lesson ||
                                                    "-"}

                                            </td>


                                            {/* LANGUAGE */}

                                            <td>

                                                <span
                                                    className={`ext-badge ${String(
                                                        exercise.language ||
                                                        ""
                                                    ).toLowerCase()}`}
                                                >

                                                    {exercise.language ||
                                                        "-"}

                                                </span>

                                            </td>


                                            {/* TYPE */}

                                            <td>

                                                <span
                                                    className={`ext-badge ${
                                                        exercise.type ===
                                                        "challenge"
                                                            ? "challenge"
                                                            : "basic"
                                                    }`}
                                                >

                                                    {exercise.type ===
                                                    "basic"
                                                        ? "พื้นฐาน"
                                                        : exercise.type ===
                                                            "challenge"
                                                            ? "ท้าทาย"
                                                            : exercise.type ||
                                                                "-"}

                                                </span>

                                            </td>


                                            {/* QUESTION */}

                                            <td>

                                                <div className="ext-question">

                                                    {stripHtml(
                                                        exercise.question
                                                    ) || "-"}

                                                </div>

                                            </td>


                                            {/* TIME */}

                                            <td>

                                                <span className="ext-muted ext-nowrap">

                                                    {exercise.time_limit
                                                        ? `${exercise.time_limit} วินาที`
                                                        : "ไม่จำกัด"}

                                                </span>

                                            </td>


                                            {/* ACTIONS */}

                                            <td>

                                                <div className="ext-actions">

                                                    <button
                                                        type="button"
                                                        className="ext-btn soft sm"
                                                        onClick={() =>
                                                            setEditingExercise(
                                                                exercise
                                                            )
                                                        }
                                                    >

                                                        <Icon>{I.pencil}</Icon>

                                                        แก้ไข

                                                    </button>


                                                    <button
                                                        type="button"
                                                        className="ext-btn danger sm"
                                                        onClick={() =>
                                                            deleteExercise(
                                                                exercise.id
                                                            )
                                                        }
                                                    >

                                                        <Icon>{I.trash}</Icon>

                                                        ลบ

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )

                            ) : (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="ext-empty-row"
                                    >

                                        ไม่พบแบบฝึกหัดที่ตรงกับเงื่อนไขการค้นหา

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    );
}


export default ExerciseTable;