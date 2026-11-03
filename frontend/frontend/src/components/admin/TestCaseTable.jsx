import { useMemo, useRef, useState } from "react";
import htmlRuleMeta from "./htmlRuleMeta";
import cssRuleMeta from "./cssRuleMeta";
import javascriptRuleMeta from "./javascriptRuleMeta";

const stripHtml = value => {
    const element = document.createElement("div");
    element.innerHTML = String(value ?? "");
    return (element.textContent || "").replace(/\s+/g, " ").trim();
};
const readRule = value => {
    if (value && typeof value === "object") return value;
    try { return JSON.parse(value || "{}"); } catch { return null; }
};
const languageName = value => {
    const key = String(value || "").trim().toLowerCase();
    return ({ html: "HTML", css: "CSS", js: "JavaScript", javascript: "JavaScript" })[key] || String(value || "ไม่ระบุภาษา");
};
const typeName = value => ({ basic: "พื้นฐาน", challenge: "ท้าทาย" })[value] || "ไม่ระบุประเภท";
const ruleMeta = (item, language) => {
    const data = readRule(item.rule_data);
    const check = data?.check_type || item.check_type || data?.check || "";
    const meta = ({ HTML: htmlRuleMeta, CSS: cssRuleMeta, JavaScript: javascriptRuleMeta })[language]?.[check];
    return { data, check, label: meta?.label || check || item.rule_type || "เงื่อนไขตรวจ", description: meta?.description || "" };
};

// Group by exercise ID, never by question text: different exercises may use identical questions.
function groupTestCases(testCases, exercises) {
    const exerciseMap = new Map(exercises.map(exercise => [String(exercise.id), exercise]));
    const grouped = new Map();
    testCases.forEach((item, index) => {
        const exerciseId = item.exercise_id ?? item.exerciseId;
        const exercise = exerciseMap.get(String(exerciseId)) || {};
        const key = exerciseId != null ? `exercise-${exerciseId}` : `unlinked-${item.id ?? index}`;
        if (!grouped.has(key)) grouped.set(key, {
            key, exerciseId,
            question: exercise.question || item.exercise || item.question || "ไม่พบข้อความโจทย์",
            lesson: exercise.lesson || exercise.lesson_title || item.lesson || "ไม่ระบุบทเรียน",
            language: languageName(exercise.language || item.language),
            type: String(exercise.type || item.exercise_type || item.type || "").toLowerCase(),
            items: [],
        });
        grouped.get(key).items.push(item);
    });
    return [...grouped.values()];
}

function TestCaseTable({ testCases = [], exercises = [], setEditingTestCase, onDelete, theme = "light", showHeader = true }) {
    const [search, setSearch] = useState("");
    const [language, setLanguage] = useState("ทั้งหมด");
    const [exerciseType, setExerciseType] = useState("all");
    const [selectedKey, setSelectedKey] = useState(null);
    const detailHeadingRef = useRef(null);
    const groups = useMemo(() => groupTestCases(Array.isArray(testCases) ? testCases : [], Array.isArray(exercises) ? exercises : []), [testCases, exercises]);
    const filtered = useMemo(() => groups.filter(group => {
        const keyword = search.trim().toLowerCase();
        const text = [group.exerciseId, stripHtml(group.question), group.lesson, group.language,
            typeName(group.type), ...group.items.map(item => {
                const meta = ruleMeta(item, group.language);
                return [item.id, meta.label, meta.check, JSON.stringify(meta.data), stripHtml(item.error_message)].join(" ");
            })].join(" ").toLowerCase();
        return (language === "ทั้งหมด" || language === group.language)
            && (exerciseType === "all" || exerciseType === group.type)
            && text.includes(keyword);
    }), [groups, search, language, exerciseType]);
    const selected = groups.find(group => group.key === selectedKey);
    const changeFilter = update => { update(); setSelectedKey(null); };
    const openDetails = group => {
        setSelectedKey(group.key);
        requestAnimationFrame(() => detailHeadingRef.current?.focus({ preventScroll: true }));
    };
    const editCondition = item => {
        const group = selected;
        // Keep the complete database record, including rule_data and error_message.
        setEditingTestCase?.({ ...item, exercise_id: item.exercise_id ?? group?.exerciseId });
    };

    return <section className={`tctg ${theme === "dark" ? "tctg-dark" : ""}`} aria-label="ข้อมูลเงื่อนไขการตรวจ">
        <style>{css}</style>
        {showHeader && <header className="tctg-header"><h2>เงื่อนไขการตรวจทั้งหมด</h2><p>เลือกโจทย์เพื่อดูเงื่อนไข แก้ไข หรือลบ</p></header>}
        <div className="tctg-filters">
            <label className="tctg-search">ค้นหาโจทย์ บทเรียน หรือเงื่อนไข
                <input type="search" placeholder="พิมพ์คำค้นหา…" value={search} onChange={event => changeFilter(() => setSearch(event.target.value))} />
            </label>
            <div className="tctg-filter-row" role="group" aria-label="กรองตามภาษา"><span>ภาษา</span>
                {["ทั้งหมด", "HTML", "CSS", "JavaScript"].map(value => <button key={value} type="button" aria-pressed={language === value}
                    onClick={() => changeFilter(() => setLanguage(value))}>{value}</button>)}
            </div>
            <div className="tctg-filter-row" role="group" aria-label="กรองตามประเภทแบบฝึกหัด"><span>ประเภท</span>
                {[["all", "ทั้งหมด"], ["basic", "พื้นฐาน"], ["challenge", "ท้าทาย"]].map(([value, label]) => <button key={value} type="button" aria-pressed={exerciseType === value}
                    onClick={() => changeFilter(() => setExerciseType(value))}>{label}</button>)}
                <button type="button" className="tctg-reset" onClick={() => { setSearch(""); setLanguage("ทั้งหมด"); setExerciseType("all"); setSelectedKey(null); }}>ล้างตัวกรอง</button>
            </div>
        </div>
        {selected ? <div className="tctg-details">
            <button type="button" className="tctg-button" onClick={() => setSelectedKey(null)}>← กลับไปรายการโจทย์</button>
            <header className="tctg-detail-header">
                <div className="tctg-badges"><span>{selected.language}</span><span>{typeName(selected.type)}</span><span>{selected.items.length} เงื่อนไข</span></div>
                <h3 ref={detailHeadingRef} tabIndex={-1}>เงื่อนไขของโจทย์ #{selected.exerciseId ?? "—"}</h3>
                <p className="tctg-lesson">{stripHtml(selected.lesson)}</p>
                <p className="tctg-question-full">{stripHtml(selected.question)}</p>
            </header>
            <div className="tctg-rules">{selected.items.map((item, index) => {
                const meta = ruleMeta(item, selected.language);
                return <article className="tctg-rule" key={item.id ?? index}>
                    <div className="tctg-rule-heading"><div><span className="tctg-muted">เงื่อนไข {index + 1} · ID #{item.id}</span><h4>{meta.label}</h4></div>
                        <div className="tctg-actions"><button type="button" className="tctg-button" onClick={() => editCondition(item)}>แก้ไข</button>
                            <button type="button" className="tctg-button tctg-danger" onClick={() => onDelete?.(item.id)}>ลบ</button></div>
                    </div>
                    {meta.description && <p className="tctg-muted">{meta.description}</p>}
                    <dl className="tctg-rule-info"><div><dt>Rule</dt><dd>{meta.check || item.rule_type || "—"}</dd></div>
                        <div><dt>พารามิเตอร์</dt><dd><pre>{meta.data ? JSON.stringify(meta.data, null, 2) : String(item.rule_data || "—")}</pre></dd></div>
                        <div><dt>ข้อความเมื่อไม่ผ่าน</dt><dd className="tctg-error-message">{stripHtml(item.error_message) || "ไม่ได้ระบุข้อความ"}</dd></div></dl>
                </article>;
            })}</div>
        </div> : <>
            <p className="tctg-count" role="status">แสดง <strong>{filtered.length}</strong> จาก {groups.length} โจทย์ · {filtered.reduce((total, group) => total + group.items.length, 0)} เงื่อนไข</p>
            <div className="tctg-exercises">{filtered.length ? filtered.map(group => <article className="tctg-exercise" key={group.key}>
                <div className="tctg-exercise-main"><div className="tctg-badges"><span>{group.language}</span><span>{typeName(group.type)}</span><span>{group.items.length} เงื่อนไข</span></div>
                    <p className="tctg-lesson">{stripHtml(group.lesson)} · โจทย์ #{group.exerciseId ?? "—"}</p>
                    <h3>{stripHtml(group.question)}</h3></div>
                <button type="button" className="tctg-button tctg-primary" onClick={() => openDetails(group)} aria-label={`ดูรายละเอียดเพิ่มเติมของโจทย์ ${group.exerciseId ?? ""}`}>ดูรายละเอียดเพิ่มเติม →</button>
            </article>) : <div className="tctg-empty">{groups.length ? "ไม่พบโจทย์ที่ตรงกับตัวกรอง" : "ยังไม่มีเงื่อนไขการตรวจที่บันทึกไว้"}</div>}</div>
        </>}
    </section>;
}

const css = `
.tctg{--tg-ink:#302a45;--tg-muted:#786f8e;--tg-line:#ddd3ee;--tg-card:rgba(255,255,255,.8);--tg-soft:#f3edf9;--tg-accent:#7557c2;min-width:0;color:var(--tg-ink);font:14px/1.7 'Prompt',sans-serif}
html[data-theme="dark"] .tctg,.tctg-dark{--tg-ink:#eee7f6;--tg-muted:#beb0ce;--tg-line:#574664;--tg-card:rgba(49,39,65,.85);--tg-soft:#3b2d4c;--tg-accent:#b79ce9}
.tctg *{box-sizing:border-box}.tctg button,.tctg input{font:inherit}.tctg button{cursor:pointer}.tctg button:focus-visible,.tctg input:focus-visible{outline:3px solid #aa8fe1;outline-offset:3px}
.tctg-header h2{margin:0;font-size:23px;font-weight:500}.tctg-header p{margin:5px 0 18px;color:var(--tg-muted)}
.tctg-filters{padding:20px;border:1px solid var(--tg-line);border-radius:20px;background:var(--tg-card)}
.tctg-search{display:grid;gap:7px;font-size:13px}.tctg-search input{width:100%;padding:11px 14px;border:1px solid var(--tg-line);border-radius:12px;background:var(--tg-soft);color:var(--tg-ink)}
.tctg-filter-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:15px}.tctg-filter-row>span{width:58px;font-weight:500}.tctg-filter-row button{padding:6px 15px;border:0;border-radius:99px;background:var(--tg-soft);color:var(--tg-accent)}
.tctg-filter-row button[aria-pressed="true"]{background:#795ad0;color:#fff}.tctg-filter-row .tctg-reset{margin-left:auto;background:transparent;color:var(--tg-muted);text-decoration:underline}
.tctg-count{margin:18px 2px;color:var(--tg-muted)}.tctg-exercises,.tctg-rules{display:grid;gap:14px}
.tctg-exercise{display:flex;align-items:center;gap:20px;padding:22px;border:1px solid var(--tg-line);border-radius:20px;background:var(--tg-card)}.tctg-exercise-main{flex:1;min-width:0}.tctg-exercise h3{margin:8px 0 0;font-size:16px;font-weight:400;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.tctg-badges{display:flex;flex-wrap:wrap;gap:7px}.tctg-badges span{padding:3px 10px;background:var(--tg-soft);color:var(--tg-accent);border-radius:99px;font-size:12px}.tctg-lesson{color:var(--tg-muted);font-size:13px;margin:10px 0 0}
.tctg-button{display:inline-flex;justify-content:center;align-items:center;padding:8px 14px;border:1px solid var(--tg-line);border-radius:11px;color:var(--tg-accent);background:var(--tg-soft);white-space:nowrap}.tctg-primary{background:#795ad0;color:white;border-color:#795ad0}.tctg-danger{background:#f7dce7;color:#a92e58;border-color:#edbdd0}.tctg-button:hover{filter:brightness(.96)}
.tctg-details{padding-top:20px}.tctg-detail-header{margin:18px 0;padding:22px;border:1px solid var(--tg-line);border-radius:20px;background:var(--tg-card)}.tctg-detail-header h3{margin:14px 0 0;font-size:20px;font-weight:500}.tctg-question-full{white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0 0;font-size:16px}
.tctg-rule{padding:22px;border:1px solid var(--tg-line);border-radius:18px;background:var(--tg-card)}.tctg-rule-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:15px}.tctg-rule h4{margin:5px 0;font-weight:500;font-size:16px}.tctg-muted{color:var(--tg-muted);font-size:13px}.tctg-actions{display:flex;gap:8px;flex-shrink:0}.tctg-rule-info{margin:14px 0 0}.tctg-rule-info>div{display:grid;grid-template-columns:135px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--tg-line)}.tctg-rule-info dt{color:var(--tg-muted)}.tctg-rule-info dd{margin:0;overflow-wrap:anywhere}.tctg-rule-info pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border-radius:10px;background:var(--tg-soft);font:13px/1.7 Consolas,monospace}.tctg-error-message{white-space:pre-wrap}.tctg-empty{padding:45px 20px;text-align:center;color:var(--tg-muted);border:1px dashed var(--tg-line);border-radius:18px}
@media(max-width:700px){.tctg-exercise{align-items:stretch;flex-direction:column;padding:17px;gap:15px}.tctg-filter-row>span{width:100%}.tctg-filter-row .tctg-reset{margin-left:0}.tctg-rule-heading{flex-direction:column}.tctg-rule-info>div{grid-template-columns:1fr;gap:5px}.tctg-filters,.tctg-rule,.tctg-detail-header{padding:16px}.tctg-exercise>.tctg-button{align-self:flex-start}}
.tctg,
.tctg * {
    font-family: 'Prompt', sans-serif !important;
}
`;

export default TestCaseTable;
