import {
    useMemo,
    useState
} from "react";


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

.lst {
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
:root[data-theme="dark"] .lst,
.lst[data-theme="dark"] {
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
.lst, .lst * { box-sizing: border-box; }
.lst h1, .lst h2, .lst h3, .lst p { margin: 0; }
.lst button, .lst input, .lst select, .lst textarea { font-family: inherit; }
.lst button:focus-visible, .lst input:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.lst-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.lst-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.lst-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.lst-head h1 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.lst-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }

/* Cards */
.lst-card {
    margin-bottom: 22px; overflow: hidden; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.lst-card-body { padding: 22px; }

/* Filters */
.lst-search { display: flex; align-items: center; gap: 10px; }
.lst-search-field { position: relative; flex: 1; min-width: 0; }
.lst-search-field svg { position: absolute; top: 50%; left: 18px; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
.lst-search-field .lst-input { padding-left: 46px; }
.lst-input {
    width: 100%; height: 48px; padding: 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.lst-input::placeholder { color: var(--muted); opacity: .8; }
.lst-input:focus { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.lst-filter { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px; }
.lst-filter-label { font-size: 14px; font-weight: 600; }
.lst-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.lst-pill {
    height: 38px; padding: 0 18px; border: 0; border-radius: 999px; cursor: pointer;
    font-size: 13.5px; font-weight: 500; color: #5b4bc4; background: var(--soft);
    transition: transform .15s, background .15s, color .15s;
}
.lst-pill:hover:not(.on) { transform: translateY(-1px); }
.lst-pill.on { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
:root[data-theme="dark"] .lst-pill:not(.on), .lst[data-theme="dark"] .lst-pill:not(.on) { color: #d8ceff; }
.lst-result { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 16px 22px; border-top: 1px solid var(--track); font-size: 13.5px; color: var(--muted); }
.lst-result strong { font-weight: 600; color: var(--ink); }

/* Buttons */
.lst-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.lst-btn:hover:not(:disabled) { transform: translateY(-2px); }
.lst-btn.soft { color: #5b4bc4; background: var(--soft); }
.lst-btn.danger { color: #fff; background: linear-gradient(135deg, #f472b6, #ec4899); box-shadow: 0 8px 18px rgba(236,72,153,.32), inset 0 1px 0 rgba(255,255,255,.35); }
.lst-btn.sm { height: 38px; padding: 0 16px; font-size: 13px; }
:root[data-theme="dark"] .lst-btn.soft, .lst[data-theme="dark"] .lst-btn.soft { color: #d8ceff; }

/* Table */
.lst-table-wrap { overflow-x: auto; border-top: 1px solid var(--track); }
.lst-table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 14px; }
.lst-table th { padding: 13px 22px; text-align: left; font-size: 12.5px; font-weight: 600; color: var(--muted); white-space: nowrap; background: var(--field); }
.lst-table td { padding: 14px 22px; vertical-align: middle; border-bottom: 1px solid var(--track); }
.lst-table tbody tr { transition: background .15s; }
.lst-table tbody tr:hover { background: var(--field); }
.lst-table tbody tr:last-child td { border-bottom: 0; }
.lst-id { font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: var(--muted); }
.lst-title { font-weight: 600; }
.lst-order {
    display: inline-grid; place-items: center; width: 38px; height: 38px; border-radius: 14px;
    font-size: 15px; font-weight: 700; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff);
    box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12);
}
:root[data-theme="dark"] .lst-order, .lst[data-theme="dark"] .lst-order { color: #d8ceff; background: #3a3478; box-shadow: none; }
.lst-lang { display: inline-block; padding: 4px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 600; color: #5b4bc4; background: var(--soft); white-space: nowrap; }
.lst-lang.html { color: #c2410c; background: #ffedd5; }
.lst-lang.css { color: #0e7490; background: #cffafe; }
.lst-lang.javascript { color: #a16207; background: #fef3c7; }
:root[data-theme="dark"] .lst-lang.html, .lst[data-theme="dark"] .lst-lang.html { color: #fdba74; background: rgba(251,146,60,.18); }
:root[data-theme="dark"] .lst-lang.css, .lst[data-theme="dark"] .lst-lang.css { color: #67e8f9; background: rgba(34,211,238,.16); }
:root[data-theme="dark"] .lst-lang.javascript, .lst[data-theme="dark"] .lst-lang.javascript { color: #fde047; background: rgba(250,204,21,.16); }
.lst-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lst-empty-row { padding: 40px 20px !important; text-align: center; color: var(--muted); font-size: 14px; }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .lst * { transition: none !important; } }
@media (max-width: 640px) {
    .lst-head { flex-direction: column; align-items: flex-start; }
    .lst-card-body { padding: 16px; }
    .lst-search { flex-direction: column; align-items: stretch; }
    .lst-result { padding-left: 16px; padding-right: 16px; }
    .lst-table th, .lst-table td { padding-left: 14px; padding-right: 14px; }
}
.lst{--ink:#2c2842;--muted:#807b9c;--card:rgba(255,255,255,.5);--cardline:rgba(255,255,255,.75);--solid:#f7f3ff;--soft:#eee7fb;--track:rgba(125,99,232,.12);--field:rgba(255,255,255,.5);--shadow:0 8px 25px #6450860a;font-family:'Prompt',sans-serif}
:root[data-theme="dark"] .lst{--ink:#eee8fa;--muted:#b3a8cc;--card:rgba(54,43,76,.62);--cardline:rgba(244,232,255,.12);--solid:#392e4b;--soft:#40324f;--track:rgba(244,232,255,.12);--field:rgba(246,231,255,.06);--shadow:none}
.lst-card{border-radius:24px;box-shadow:var(--shadow)}
.lst-head h1{background:none;color:var(--ink);font-weight:500}
.lst-btn.primary{background:linear-gradient(135deg,#8f78f2,#6a50dc)}

.lst[data-theme="dark"]{--ink:#eee8fa;--muted:#b3a8cc;--card:rgba(54,43,76,.62);--cardline:rgba(244,232,255,.12);--solid:#392e4b;--soft:#40324f;--track:rgba(244,232,255,.12);--field:rgba(246,231,255,.06);--shadow:none}

`;


const LANGUAGES = [
    "ทั้งหมด",
    "HTML",
    "CSS",
    "JavaScript"
];


function LessonTable({
    lessons = [],
    setEditingLesson,
    onDelete,
    theme = "light",
    showHeader = true
}) {

    const [searchInput, setSearchInput] =
        useState("");

    const [selectedLanguage, setSelectedLanguage] =
        useState("ทั้งหมด");


    /* =====================================================
       RESET FILTER
    ===================================================== */

    const handleReset = () => {

        setSearchInput("");

        setSelectedLanguage("ทั้งหมด");

    };


    /* =====================================================
       FILTER LESSONS
    ===================================================== */

    const filteredLessons = useMemo(() => {

        const keyword =
            searchInput.trim().toLowerCase();

        return lessons.filter((lesson) => {

            const searchMatch =
                keyword === "" ||
                String(lesson.id || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(lesson.language || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(lesson.title || "")
                    .toLowerCase()
                    .includes(keyword);

            const languageMatch =
                selectedLanguage === "ทั้งหมด" ||
                String(lesson.language || "")
                    .toLowerCase() ===
                selectedLanguage.toLowerCase();

            return (
                searchMatch &&
                languageMatch
            );

        });

    }, [
        lessons,
        searchInput,
        selectedLanguage
    ]);


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div
            className="lst"
            data-theme={theme}
        >

            <style>{css}</style>


            {/* =====================================================
                HEADER
            ===================================================== */}

            {showHeader && (
            <div className="lst-head">

                <div className="lst-head-left">

                    <div className="lst-head-ico">
                        <Icon size={24}>{I.book}</Icon>
                    </div>

                    <div>

                        <h1>
                            จัดการบทเรียน
                        </h1>

                        <p>
                            ค้นหาและจัดการบทเรียนทั้งหมดในระบบ
                        </p>

                    </div>

                </div>

            </div>
            )}


            {/* =====================================================
                LESSON LIST
            ===================================================== */}

            <div className="lst-card">

                {/* SEARCH + FILTER */}

                <div className="lst-card-body">

                    <div className="lst-search">

                        <div className="lst-search-field">

                            <Icon>{I.search}</Icon>

                            <input
                                type="text"
                                className="lst-input"
                                value={searchInput}
                                onChange={(event) =>
                                    setSearchInput(
                                        event.target.value
                                    )
                                }
                                placeholder="ค้นหาบทเรียน..."
                            />

                        </div>


                        <button
                            type="button"
                            className="lst-btn soft"
                            onClick={handleReset}
                        >

                            <Icon>{I.refresh}</Icon>

                            รีเซ็ต

                        </button>

                    </div>


                    <div className="lst-filter">

                        <span className="lst-filter-label">
                            ภาษา
                        </span>

                        <div className="lst-pills">

                            {LANGUAGES.map(
                                (language) => (

                                    <button
                                        key={language}
                                        type="button"
                                        className={
                                            selectedLanguage ===
                                            language
                                                ? "lst-pill on"
                                                : "lst-pill"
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


                {/* RESULT */}

                <div className="lst-result">

                    <span>

                        แสดง{" "}

                        <strong>
                            {filteredLessons.length}
                        </strong>

                        {" "}จาก{" "}

                        <strong>
                            {lessons.length}
                        </strong>

                        {" "}บทเรียน

                    </span>


                    {(searchInput ||
                        selectedLanguage !== "ทั้งหมด") && (

                        <button
                            type="button"
                            className="lst-btn soft sm"
                            onClick={handleReset}
                        >

                            <Icon>{I.close}</Icon>

                            ล้างตัวกรอง

                        </button>

                    )}

                </div>


                {/* TABLE */}

                <div className="lst-table-wrap">

                    <table className="lst-table">

                        <thead>

                            <tr>

                                <th>
                                    ID
                                </th>

                                <th>
                                    ภาษา
                                </th>

                                <th>
                                    ชื่อบทเรียน
                                </th>

                                <th>
                                    ลำดับ
                                </th>

                                <th>
                                    การจัดการ
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {filteredLessons.length > 0 ? (

                                filteredLessons.map(
                                    (lesson) => (

                                        <tr
                                            key={lesson.id}
                                        >

                                            {/* ID */}

                                            <td>

                                                <span className="lst-id">
                                                    #{lesson.id}
                                                </span>

                                            </td>


                                            {/* LANGUAGE */}

                                            <td>

                                                <span
                                                    className={`lst-lang ${String(
                                                        lesson.language ||
                                                        ""
                                                    ).toLowerCase()}`}
                                                >

                                                    {lesson.language ||
                                                        "-"}

                                                </span>

                                            </td>


                                            {/* TITLE */}

                                            <td className="lst-title">

                                                {lesson.title ||
                                                    "-"}

                                            </td>


                                            {/* ORDER */}

                                            <td>

                                                <span className="lst-order">

                                                    {lesson.order_index ??
                                                        "-"}

                                                </span>

                                            </td>


                                            {/* ACTIONS */}

                                            <td>

                                                <div className="lst-actions">

                                                    <button
                                                        type="button"
                                                        className="lst-btn soft sm"
                                                        onClick={() =>
                                                            setEditingLesson(
                                                                lesson
                                                            )
                                                        }
                                                    >

                                                        <Icon>{I.pencil}</Icon>

                                                        แก้ไข

                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="lst-btn danger sm"
                                                        onClick={() =>
                                                            onDelete(
                                                                lesson.id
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
                                        colSpan="5"
                                        className="lst-empty-row"
                                    >

                                        ไม่พบบทเรียนที่ตรงกับเงื่อนไขการค้นหา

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


export default LessonTable;