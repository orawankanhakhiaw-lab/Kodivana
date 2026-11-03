import RichTextEditor from "./RichTextEditor";
import {
    useEffect,
    useId,
    useRef,
    useState
} from "react";
import ruleDataBuilders from "./ruleDataBuilders";
import cssRuleMeta from "./cssRuleMeta";
import htmlRuleMeta from "./htmlRuleMeta";
import javascriptRuleMeta from "./javascriptRuleMeta";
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
    left: <path d="M3 6h18M3 12h12M3 18h16" />,
    center: <path d="M3 6h18M6 12h12M4 18h16" />,
    right: <path d="M3 6h18M9 12h12M5 18h16" />,
    justify: <path d="M3 6h18M3 12h18M3 18h18" />,
    undo: <path d="M3 7v6h6M3 13a9 9 0 109-9 9 9 0 00-6.4 2.6" />,
    redo: <path d="M21 7v6h-6M21 13a9 9 0 11-9-9 9 9 0 016.4 2.6" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    back: <path d="M19 12H5M11 18l-6-6 6-6" />,
    check: <path d="M5 13l4 4L19 7" />,
    chevron: <path d="M6 9l6 6 6-6" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
        </>
    ),
    clipboard: (
        <>
            <rect x="8" y="3" width="8" height="4" rx="1" />
            <path d="M16 5h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h2" />
            <path d="M9 13l2 2 4-4" />
        </>
    ),
    palette: (
        <>
            <path d="M12 3a9 9 0 100 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.9 1.9-1.9H17a4 4 0 004-4c0-4-4-7-9-7z" />
            <circle cx="7.5" cy="11" r=".6" />
            <circle cx="10.5" cy="7" r=".6" />
            <circle cx="15" cy="7.5" r=".6" />
        </>
    ),
    marker: <path d="M9 11l-5 5v4h4l5-5M9 11l6-6 4 4-6 6M9 11l4 4" />,
    tab: <path d="M3 12h14M13 7l5 5-5 5M21 5v14" />,
};


/* =====================================================
   STYLES (ธีมเดียวกับหน้าอื่น ๆ ของระบบ)
===================================================== */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.tcf {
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
:root[data-theme="dark"] .tcf,
.tcf[data-theme="dark"] {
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
.tcf, .tcf * { box-sizing: border-box; }
.tcf h1, .tcf h2, .tcf h3, .tcf p { margin: 0; }
.tcf button, .tcf input, .tcf select, .tcf textarea { font-family: inherit; }
.tcf button:focus-visible, .tcf input:focus-visible, .tcf select:focus-visible, .tcf textarea:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.tcf-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.tcf-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.tcf-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.tcf-head h1 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.tcf-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }

/* Cards */
.tcf-card {
    margin-bottom: 22px; overflow: hidden; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.tcf-card.raise { position: relative; overflow: visible; }
.tcf-card-head { display: flex; align-items: center; gap: 12px; padding: 16px 22px; border-bottom: 1px solid var(--track); }
.tcf-step {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 14px;
    font-size: 15px; font-weight: 700; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff);
    box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12);
}
:root[data-theme="dark"] .tcf-step, .tcf[data-theme="dark"] .tcf-step { color: #d8ceff; background: #3a3478; box-shadow: none; }
.tcf-card-head h2 { font-size: 17px; font-weight: 600; }
.tcf-card-head p { margin-top: 2px; font-size: 12.5px; color: var(--muted); }
.tcf-card-body { padding: 22px; }

/* Fields */
.tcf-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.tcf-grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.tcf-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.tcf-full { grid-column: 1 / -1; }
.tcf-label { font-size: 14px; font-weight: 600; line-height: 1.4; }
.tcf-req { color: #ec4899; }
.tcf-help { font-size: 12px; line-height: 1.6; color: var(--muted); }
.tcf-note { padding: 14px 18px; border-radius: 18px; font-size: 13.5px; line-height: 1.7; background: var(--field); border-left: 5px solid #a78bfa; }
.tcf-note strong { display: block; margin-bottom: 3px; font-weight: 600; }
.tcf-input, .tcf-select {
    width: 100%; height: 48px; padding: 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.tcf-input::placeholder { color: var(--muted); opacity: .8; }
.tcf-input:focus, .tcf-select:focus { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.tcf-input:disabled, .tcf-select:disabled { opacity: .55; cursor: not-allowed; }
.tcf-select { cursor: pointer; }

/* Dropdown */
.tcf-dd { position: relative; width: 100%; min-width: 0; }
.tcf-dd-trigger {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    width: 100%; height: 48px; padding: 0 16px 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    cursor: pointer; text-align: left; font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.tcf-dd-trigger:hover:not(:disabled) { border-color: #c4b5fd; }
.tcf-dd-trigger.open, .tcf-dd-trigger:focus-visible { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.tcf-dd-trigger:disabled { opacity: .55; cursor: not-allowed; }
.tcf-dd-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tcf-dd-text.placeholder { color: var(--muted); }
.tcf-dd-arrow { display: grid; place-items: center; flex-shrink: 0; color: #7c6fd0; transition: transform .18s ease; }
.tcf-dd-trigger.open .tcf-dd-arrow { transform: rotate(180deg); }
:root[data-theme="dark"] .tcf-dd-arrow, .tcf[data-theme="dark"] .tcf-dd-arrow { color: #cfc6ff; }
.tcf-dd-menu {
    position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 30;
    max-height: 340px; overflow-y: auto; padding: 8px; border-radius: 22px;
    background: var(--solid); border: 1px solid var(--track);
    box-shadow: 0 18px 40px rgba(60,40,160,.22), 0 2px 8px rgba(60,40,160,.08);
    animation: tcf-dd-open .15s ease;
}
@keyframes tcf-dd-open { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
.tcf-dd-group + .tcf-dd-group { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--track); }
.tcf-dd-group-title { padding: 8px 14px 6px; font-size: 12.5px; font-weight: 600; letter-spacing: .01em; color: var(--muted); }
.tcf-dd-option {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    width: 100%; margin-top: 2px; padding: 11px 14px; border: 0; border-radius: 16px; cursor: pointer;
    text-align: left; font-size: 14.5px; line-height: 1.5; color: var(--ink); background: transparent;
    transition: background .15s, color .15s;
}
.tcf-dd-option:hover { background: var(--field); }
.tcf-dd-option.on { font-weight: 600; color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .tcf-dd-option.on, .tcf[data-theme="dark"] .tcf-dd-option.on { color: #d8ceff; }
.tcf-dd-option-text { min-width: 0; overflow-wrap: anywhere; }
.tcf-dd-option svg { flex-shrink: 0; color: #8b5cf6; }
.tcf-dd-empty { padding: 16px 12px; text-align: center; font-size: 13.5px; color: var(--muted); }

/* Buttons */
.tcf-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.tcf-btn:hover:not(:disabled) { transform: translateY(-2px); }
.tcf-btn:disabled { opacity: .5; cursor: not-allowed; }
.tcf-btn.primary { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35); }
.tcf-btn.soft { color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .tcf-btn.soft, .tcf[data-theme="dark"] .tcf-btn.soft { color: #d8ceff; }
.tcf-iconbtn {
    display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%;
    cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
:root[data-theme="dark"] .tcf-iconbtn, .tcf[data-theme="dark"] .tcf-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.tcf-iconbtn:hover { transform: translateY(-1px); }

/* Rich text editor */
.tcf-rte { overflow: hidden; border-radius: 22px; background: var(--solid); border: 2px solid var(--track); transition: border-color .15s, box-shadow .15s; }
.tcf-rte:focus-within { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.tcf-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 10px 12px; background: var(--field); border-bottom: 1px solid var(--track); }
.tcf-tb {
    position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 36px; height: 36px; padding: 0 10px;
    border: 0; border-radius: 12px; cursor: pointer; font-size: 12.5px; font-weight: 600;
    color: #5b4bc4; background: var(--soft); transition: transform .15s, background .15s, color .15s;
}
:root[data-theme="dark"] .tcf-tb, .tcf[data-theme="dark"] .tcf-tb { color: #d8ceff; }
.tcf-tb:hover:not(:disabled) { transform: translateY(-1px); }
.tcf-tb:disabled { opacity: .4; cursor: not-allowed; }
.tcf-tb.on { color: #fff !important; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
.tcf-tb-select { padding: 0 8px; outline: 0; border: 0; }
.tcf-color-input { position: absolute; width: 0; height: 0; opacity: 0; pointer-events: none; }
.tcf-sep { width: 1px; height: 22px; margin: 0 4px; background: var(--track); }
.tcf-rte-body { position: relative; min-height: 150px; padding: 14px 18px; background: var(--solid); }
.tcf-rte-loading { display: grid; place-items: center; min-height: 150px; font-size: 14px; color: var(--muted); }
.tcf-rte-placeholder { position: absolute; top: 14px; left: 18px; pointer-events: none; font-size: 15px; line-height: 1.85; color: var(--muted); opacity: .8; }

.tcf-tiptap-editor, .tcf-view {
    font-size: 15px; line-height: 1.85; color: var(--ink); white-space: break-spaces; tab-size: 4; overflow-wrap: anywhere;
}
.tcf-tiptap-editor { min-height: 120px; width: 100%; outline: none; }
.tcf-tiptap-editor p, .tcf-view p { margin: 0 0 8px; white-space: break-spaces; tab-size: 4; }
.tcf-tiptap-editor p:last-child, .tcf-view p:last-child { margin-bottom: 0; }
.tcf-tiptap-editor h2, .tcf-view h2 { margin: 1rem 0 .55rem; font-size: 1.4rem; font-weight: 600; line-height: 1.3; }
.tcf-tiptap-editor h3, .tcf-view h3 { margin: .9rem 0 .5rem; font-size: 1.15rem; font-weight: 600; line-height: 1.3; }
.tcf-tiptap-editor ul, .tcf-view ul { margin: .6rem 0; padding-left: 1.6rem; list-style: disc; }
.tcf-tiptap-editor ol, .tcf-view ol { margin: .6rem 0; padding-left: 1.6rem; list-style: decimal; }
.tcf-tiptap-editor li, .tcf-view li { white-space: break-spaces; tab-size: 4; }
.tcf-tiptap-editor li::marker, .tcf-view li::marker { color: #8b5cf6; }
.tcf-tiptap-editor code, .tcf-view code {
    font-family: 'JetBrains Mono', monospace; padding: .12rem .5rem; border-radius: .5rem; font-size: .86em;
    color: #7c3aed; background: #ede4ff;
}
:root[data-theme="dark"] .tcf-tiptap-editor code, :root[data-theme="dark"] .tcf-view code,
.tcf[data-theme="dark"] .tcf-tiptap-editor code, .tcf[data-theme="dark"] .tcf-view code { color: #d8ceff; background: #3a3478; }
.tcf-tiptap-editor mark, .tcf-view mark { padding: .05rem .35rem; border-radius: .4rem; color: #2a2d6b; }

/* Code box */
.tcf-code { overflow: hidden; border-radius: 22px; background: #1e1e1e; box-shadow: 0 14px 30px rgba(60,40,140,.22); }
.tcf-code-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 11px 16px; background: #2a2b45; font-size: 12px; color: #b9bce0; }
.tcf-dots { display: flex; gap: 6px; }
.tcf-dots i { width: 10px; height: 10px; border-radius: 50%; background: #ffb4c8; }
.tcf-dots i:nth-child(2) { background: #ffe08a; }
.tcf-dots i:nth-child(3) { background: #9be8c6; }
.tcf-code textarea {
    display: block; width: 100%; min-height: 200px; padding: 16px; border: 0; outline: 0; resize: vertical;
    background: transparent; color: #7ee7ff; font-family: 'JetBrains Mono', monospace; font-size: 13.5px; line-height: 1.7;
}
.tcf-code textarea::placeholder { color: #6b7194; }

/* Footer */
.tcf-footer { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--track); }

/* Modal */
.tcf-overlay { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(30,25,80,.4); backdrop-filter: blur(6px); }
.tcf-modal {
    display: flex; flex-direction: column; width: 100%; max-width: 920px; max-height: 88vh; overflow: hidden; border-radius: 28px;
    background: var(--solid); color: var(--ink); border: 1px solid var(--cardline); box-shadow: 0 24px 60px rgba(60,40,160,.3);
}
.tcf-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 18px 24px; border-bottom: 1px solid var(--track); }
.tcf-modal-head h3 { font-size: 20px; font-weight: 600; }
.tcf-modal-head p { margin-top: 3px; font-size: 12.5px; color: var(--muted); }
.tcf-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px 24px; }
.tcf-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 24px; border-top: 1px solid var(--track); }
.tcf-summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
.tcf-summary-box { padding: 14px 16px; border-radius: 18px; background: var(--field); }
.tcf-summary-box span { display: block; }
.tcf-summary-box .l { margin-bottom: 3px; font-size: 12px; color: var(--muted); }
.tcf-summary-box .v { font-size: 14.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.tcf-prev { margin-bottom: 18px; }
.tcf-prev:last-child { margin-bottom: 0; }
.tcf-prev-label { display: block; margin-bottom: 8px; font-size: 12.5px; font-weight: 500; color: var(--muted); }
.tcf-view { padding: 16px 18px; border-radius: 18px; background: var(--field); }
.tcf-pre { overflow-x: auto; margin: 0; padding: 16px; border-radius: 18px; background: #1e1e1e; color: #7ee7ff; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; line-height: 1.7; white-space: pre-wrap; tab-size: 4; }
.tcf-empty { padding: 16px; border-radius: 18px; border: 2px dashed var(--track); background: var(--field); text-align: center; font-size: 13.5px; color: var(--muted); }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .tcf * { transition: none !important; animation: none !important; } }
@media (max-width: 900px) {
    .tcf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
    .tcf-head { flex-direction: column; align-items: flex-start; }
    .tcf-card-head { padding: 14px 16px; }
    .tcf-card-body { padding: 16px; }
    .tcf-grid, .tcf-grid.two, .tcf-summary { grid-template-columns: minmax(0, 1fr); }
    .tcf-full { grid-column: auto; }
    .tcf-footer, .tcf-modal-foot { flex-direction: column-reverse; align-items: stretch; }
    .tcf-modal-head, .tcf-modal-body, .tcf-modal-foot { padding-left: 16px; padding-right: 16px; }
}
.tcf{--ink:#2c2842;--muted:#807b9c;--card:rgba(255,255,255,.5);--cardline:rgba(255,255,255,.75);--solid:#f7f3ff;--soft:#eee7fb;--track:rgba(125,99,232,.12);--field:rgba(255,255,255,.5);--shadow:0 8px 25px #6450860a;font-family:'Prompt',sans-serif}
:root[data-theme="dark"] .tcf,.tcf[data-theme="dark"]{--ink:#eee8fa;--muted:#b3a8cc;--card:rgba(54,43,76,.62);--cardline:rgba(244,232,255,.12);--solid:#392e4b;--soft:#40324f;--track:rgba(244,232,255,.12);--field:rgba(246,231,255,.06);--shadow:none}
.tcf-card{border-radius:24px;box-shadow:var(--shadow)}
.tcf-head h1{background:none;color:var(--ink);font-weight:500}
.tcf-btn.primary{background:linear-gradient(135deg,#8f78f2,#6a50dc)}

.tcf-edit-actions{display:flex;justify-content:flex-end;margin-bottom:14px}


.tcf-history-input{position:relative;min-width:0}.tcf-history-input ul{position:absolute;z-index:40;top:calc(100% + 5px);left:0;right:0;max-height:230px;overflow:auto;margin:0;padding:5px;list-style:none;border:1px solid var(--line,#d7cbe7);border-radius:12px;background:var(--solid,#fff);color:var(--ink,#352747);box-shadow:0 10px 25px #2d1a4522}
.tcf-history-input li{padding:8px 12px;border-radius:8px;cursor:pointer;white-space:pre-wrap;overflow-wrap:anywhere}.tcf-history-input li:hover,.tcf-history-input li.is-active{background:#9b79de28;color:inherit}
html[data-theme="dark"] .tcf-history-input ul,.tcf[data-theme="dark"] .tcf-history-input ul{background:#30263e;color:#eee6f6;border-color:#655271}
`;


/* =====================================================
   DROPDOWN
   รองรับทั้งรายการเดียว (options)
   และรายการแบบจัดกลุ่ม (groups)
===================================================== */

function Dropdown({
    value,
    onChange,
    options = [],
    groups = null,
    placeholder = "",
    emptyText = "ไม่มีตัวเลือก",
    disabled = false
}) {

    const [open, setOpen] =
        useState(false);

    const rootRef =
        useRef(null);


    /* =====================================================
       CLOSE ON OUTSIDE CLICK / ESCAPE
    ===================================================== */

    useEffect(() => {

        if (!open) {
            return;
        }

        const handleMouseDown = (event) => {

            if (
                rootRef.current &&
                !rootRef.current.contains(
                    event.target
                )
            ) {

                setOpen(false);

            }

        };

        const handleKeyDown = (event) => {

            if (event.key === "Escape") {

                setOpen(false);

            }

        };

        document.addEventListener(
            "mousedown",
            handleMouseDown
        );

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            document.removeEventListener(
                "mousedown",
                handleMouseDown
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

        };

    }, [open]);


    /* =====================================================
       CLOSE WHEN DISABLED
    ===================================================== */

    useEffect(() => {

        if (disabled) {

            setOpen(false);

        }

    }, [disabled]);


    const allOptions =
        groups
            ? groups.flatMap(
                group => group.options
            )
            : options;


    const selected =
        allOptions.find(
            option =>
                String(option.value) ===
                String(value)
        );


    /* =====================================================
       RENDER OPTION
    ===================================================== */

    const renderOption = (
        option
    ) => {

        const isSelected =
            String(option.value) ===
            String(value);

        return (

            <button
                type="button"
                role="option"
                aria-selected={
                    isSelected
                }
                key={option.value}
                className={`tcf-dd-option ${
                    isSelected
                        ? "on"
                        : ""
                }`}
                onClick={() => {

                    onChange(
                        option.value
                    );

                    setOpen(false);

                }}
            >

                <span className="tcf-dd-option-text">

                    {option.label}

                </span>

                {isSelected && (

                    <Icon>
                        {I.check}
                    </Icon>

                )}

            </button>

        );

    };


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div
            className="tcf-dd"
            ref={rootRef}
        >

            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                disabled={disabled}
                onClick={() =>
                    setOpen(previous => !previous)
                }
                className={`tcf-dd-trigger ${
                    open ? "open" : ""
                }`}
            >

                <span
                    className={`tcf-dd-text ${
                        selected ? "" : "placeholder"
                    }`}
                >

                    {selected
                        ? selected.label
                        : placeholder}

                </span>

                <span className="tcf-dd-arrow">
                    <Icon>{I.chevron}</Icon>
                </span>

            </button>


            {open && !disabled && (

                <div
                    className="tcf-dd-menu"
                    role="listbox"
                >

                    {allOptions.length === 0 ? (

                        <div className="tcf-dd-empty">

                            {emptyText}

                        </div>

                    ) : groups ? (

                        groups.map(group => (

                            <div
                                key={group.label}
                                className="tcf-dd-group"
                            >

                                <div className="tcf-dd-group-title">

                                    {group.label}

                                </div>

                                {group.options.map(
                                    renderOption
                                )}

                            </div>

                        ))

                    ) : (

                        options.map(
                            renderOption
                        )

                    )}

                </div>

            )}

        </div>

    );

}


/* =====================================================
   TOOLBAR BUTTON
===================================================== */




/* =====================================================
   RICH TEXT EDITOR
===================================================== */




/* =====================================================
   TEST CASE FORM
===================================================== */

const createInitialCondition = () => ({
    rule_type: "",
    check_type: "",
    tag: "",
    attribute: "",
    value: "",
    rule_data: "",
    error_message: "",
    first_tag: "",
    second_tag: "",
    count: "",
    text: "",
    selector: "",
    property: "",
    name: "",
    type: "",
    operator: "",
    conversion: "",
    method: ""
});


const getRuleType = (
    language
) => {

    if (language === "HTML") {
        return "html_validation";
    }

    if (language === "CSS") {
        return "css_validation";
    }

    if (language === "JavaScript") {
        return "javascript_validation";
    }

    return "";

};


const getCategoryLabel = (
    category
) => {

    const labels = {
        selector_check: "Selector",
        property_check: "Property",
        tag_check: "Tag",
        attribute_check: "Attribute",
        class_check: "Class / ID",
        structure_check: "Structure",
        text_check: "Text"
    };

    return (
        labels[category] ||
        category
    );

};


/*
    จัดกลุ่มกฎตาม group -> category
*/
const groupRules = (
    ruleMeta
) => {

    const grouped = {};

    Object.entries(ruleMeta).forEach(
        ([key, rule]) => {

            if (!grouped[rule.group]) {
                grouped[rule.group] = {};
            }

            if (
                !grouped[rule.group][
                    rule.category
                ]
            ) {
                grouped[rule.group][
                    rule.category
                ] = [];
            }

            grouped[rule.group][
                rule.category
            ].push({
                key,
                ...rule
            });

        }
    );

    return grouped;

};


const groupedCssRules =
    groupRules(cssRuleMeta);

const groupedHtmlRules =
    groupRules(htmlRuleMeta);


/*
    กลุ่มสำหรับ Dropdown "ประเภทการตรวจสอบ"
*/
const htmlCheckGroups =
    Object.entries(groupedHtmlRules).map(
        ([group, categories]) => ({

            label: group,

            options:
                Object.values(categories)
                    .flat()
                    .map(rule => ({
                        value: rule.key,
                        label: rule.label
                    }))

        })
    );


const cssCheckGroups =
    Object.entries(groupedCssRules).flatMap(
        ([group, categories]) =>
            Object.entries(categories).map(
                ([category, rules]) => ({

                    label: `${group} › ${getCategoryLabel(
                        category
                    )}`,

                    options:
                        rules.map(rule => ({
                            value: rule.key,
                            label: rule.label
                        }))

                })
            )
    );


const javascriptCheckOptions =
    Object.entries(javascriptRuleMeta).map(
        ([key, rule]) => ({
            value: key,
            label: rule.label
        })
    );


const LANGUAGE_OPTIONS = [

    {
        value: "HTML",
        label: "HTML"
    },

    {
        value: "CSS",
        label: "CSS"
    },

    {
        value: "JavaScript",
        label: "JavaScript"
    }

];


/* =====================================================
   TEST CASE FORM
===================================================== */

const HISTORY_FIELDS = ["tag", "first_tag", "second_tag", "attribute", "value", "count", "text", "selector", "property", "name", "type", "operator", "conversion", "method"];
const normalizeHistoryLanguage = value => ({ html: "HTML", css: "CSS", javascript: "JavaScript", js: "JavaScript" })[String(value || "").trim().toLowerCase()] || "";
const historyFieldKey = field => ["first_tag", "second_tag"].includes(field) ? "tag" : field;
const historyStorageKey = () => {
    try { return `codelab.ruleFieldHistory.v1.${JSON.parse(localStorage.getItem("user") || "null")?.id ?? "local"}`; }
    catch { return "codelab.ruleFieldHistory.v1.local"; }
};
const readFieldHistory = () => {
    try {
        const value = JSON.parse(localStorage.getItem(historyStorageKey()) || "{}");
        if (!value || typeof value !== "object" || Array.isArray(value)) return {};
        const clean = {};
        for (const language of ["HTML", "CSS", "JavaScript"]) {
            for (const field of HISTORY_FIELDS) {
                const key = `${language}:${historyFieldKey(field)}`;
                if (Array.isArray(value[key])) clean[key] = [...new Set(value[key].filter(item => typeof item === "string" && item.trim()).map(item => item.trim()))].slice(0, 50);
            }
        }
        return clean;
    } catch { return {}; }
};
const addHistoryValues = (history, language, conditions) => {
    const next = { ...history };
    const normalized = normalizeHistoryLanguage(language);
    if (!normalized) return next;
    for (const condition of conditions) {
        for (const field of HISTORY_FIELDS) {
            const value = condition[field];
            if (value == null || typeof value === "object") continue;
            const text = String(value).trim();
            if (!text || text.length > 500) continue;
            const key = `${normalized}:${historyFieldKey(field)}`;
            next[key] = [text, ...(next[key] || []).filter(item => item !== text)].slice(0, 50);
        }
    }
    return next;
};

function HistoryInput({ value, onChange, field, placeholder, suggestions, inputId }) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const needle = String(value ?? "").trim().toLowerCase();
    const matches = suggestions.filter(item => !needle || item.toLowerCase().includes(needle)).slice(0, 12);
    useEffect(() => {
        const close = event => { if (!containerRef.current?.contains(event.target)) { setOpen(false); setActive(-1); } };
        document.addEventListener("pointerdown", close);
        return () => document.removeEventListener("pointerdown", close);
    }, []);
    const choose = text => { onChange(text); setOpen(false); setActive(-1); inputRef.current?.focus({ preventScroll: true }); };
    return <div ref={containerRef} className="tcf-history-input">
        <input ref={inputRef} id={inputId} type={field.type || "text"} value={value ?? ""}
            className="tcf-input" required={field.required} placeholder={placeholder} autoComplete="off"
            role="combobox" aria-label={field.label} aria-autocomplete="list"
            aria-expanded={open && matches.length > 0} aria-controls={`${inputId}-options`}
            aria-activedescendant={open && active >= 0 && active < matches.length ? `${inputId}-option-${active}` : undefined}
            onFocus={() => { setOpen(true); setActive(-1); }}
            onClick={() => setOpen(true)} onBlur={() => { setOpen(false); setActive(-1); }}
            onChange={event => { onChange(event.target.value); setOpen(true); setActive(-1); }}
            onKeyDown={event => {
                if (event.key === "Escape") { event.stopPropagation(); setOpen(false); setActive(-1); }
                else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && matches.length) {
                    event.preventDefault(); setOpen(true);
                    setActive(previous => event.key === "ArrowDown" ? (previous + 1) % matches.length : (previous <= 0 ? matches.length - 1 : previous - 1));
                } else if (event.key === "Enter" && open && active >= 0 && matches[active] !== undefined) {
                    event.preventDefault(); choose(matches[active]);
                }
            }} />
        {open && matches.length > 0 && <ul id={`${inputId}-options`} role="listbox" aria-label={`ค่าที่เคยใช้ในช่อง ${field.label}`}>
            {matches.map((text, index) => <li key={text} id={`${inputId}-option-${index}`} role="option" aria-selected={active === index}
                className={active === index ? "is-active" : ""} onPointerDown={event => { event.preventDefault(); choose(text); }}>{text}</li>)}
        </ul>}
    </div>;
}

function TestCaseForm({
    exercises = [],
    loadTestCases,
    editingTestCase,
    setEditingTestCase,
    theme = "light",
    initialValues = null,
    showHeader = true
}) {

    const historyId = useId();
    const [fieldHistory, setFieldHistory] = useState(readFieldHistory);
    // Existing saved conditions supply suggestions even before the first save in this browser.
    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();
        const load = async () => {
            try {
                const response = await fetch("https://codelab-api-b0no.onrender.com/api/admin/testcases", { signal: controller.signal });
                if (!response.ok) return;
                const rows = await response.json();
                if (!Array.isArray(rows) || cancelled) return;
                setFieldHistory(previous => {
                    let next = previous;
                    for (const row of rows) {
                        let data = row.rule_data;
                        try { if (typeof data === "string") data = JSON.parse(data); } catch { continue; }
                        if (!data || typeof data !== "object" || Array.isArray(data)) continue;
                        const exercise = exercises.find(item => String(item.id) === String(row.exercise_id));
                        const language = row.language || exercise?.language || ({ html_validation: "HTML", css_validation: "CSS", javascript_validation: "JavaScript" })[row.rule_type];
                        next = addHistoryValues(next, language, [data]);
                    }
                    return next;
                });
            } catch (error) { if (error.name !== "AbortError") console.error("Load field suggestions error:", error); }
        };
        load();
        return () => { cancelled = true; controller.abort(); };
    }, [exercises]);
    const rememberSuccessfulConditions = savedConditions => {
        setFieldHistory(previous => {
            const next = addHistoryValues({ ...readFieldHistory(), ...previous }, selectedLanguage, savedConditions);
            try { localStorage.setItem(historyStorageKey(), JSON.stringify(next)); }
            catch (error) { console.error("Save field suggestions error:", error); }
            return next;
        });
    };

    const lockedExerciseId = !editingTestCase && initialValues?.lockExercise
        ? initialValues.exercise_id : null;
    const exerciseIsLocked = Boolean(lockedExerciseId);
    const lockedExercise = exerciseIsLocked
        ? exercises.find(item => String(item.id) === String(lockedExerciseId)) : null;
    const lockedLanguage = lockedExercise?.language || "";

    /* =====================================================
       FORM STATE
    ===================================================== */

    const [conditions, setConditions] = useState([
        createInitialCondition()
    ]);


    const [selectedLanguage, setSelectedLanguage] =
        useState("");


    const [selectedExerciseId, setSelectedExerciseId] =
        useState("");


    const [showPreview, setShowPreview] =
        useState(false);


    const [saving, setSaving] =
        useState(false);


    /*
        ใช้สำหรับป้องกัน defaultErrorMessage
        เขียนทับข้อความเดิมตอนเปิด Test Case เพื่อแก้ไข
    */
    const skipNextDefaultErrorRef =
        useRef(false);


    /* =====================================================
       RULE META
    ===================================================== */

    const getConditionRuleMeta = (
        condition
    ) => {

        if (
            condition.rule_type ===
            "html_validation"
        ) {

            return htmlRuleMeta[
                condition.check_type
            ] || null;

        }

        if (
            condition.rule_type ===
            "css_validation"
        ) {

            return cssRuleMeta[
                condition.check_type
            ] || null;

        }

        if (
            condition.rule_type ===
            "javascript_validation"
        ) {

            return javascriptRuleMeta[
                condition.check_type
            ] || null;

        }

        return null;

    };


    /* =====================================================
       PREPARE RULE DATA
    ===================================================== */

    const prepareRuleData = (
        data
    ) => {

        const newData = {
            ...data
        };


        if (
            newData.value &&
            data.check_type?.includes(
                "regex"
            )
        ) {

            const regexValue =
                String(
                    newData.value
                ).trim();


            if (
                !regexValue.startsWith("^")
            ) {

                newData.value =
                    "^" +
                    regexValue.replace(
                        /[.*+?^${}()|[\]\\]/g,
                        "\\$&"
                    );

            } else {

                newData.value =
                    regexValue;

            }

        }


        return newData;

    };


    /* =====================================================
       LOAD TEST CASE DATA FOR EDIT
    ===================================================== */

    useEffect(() => {

        if (!editingTestCase) {
            return;
        }


        skipNextDefaultErrorRef.current =
            true;


        let parsedRuleData = {};


        try {

            if (
                editingTestCase.rule_data &&
                typeof editingTestCase.rule_data ===
                    "string"
            ) {

                parsedRuleData =
                    JSON.parse(
                        editingTestCase.rule_data
                    );

            } else if (
                editingTestCase.rule_data &&
                typeof editingTestCase.rule_data ===
                    "object"
            ) {

                parsedRuleData =
                    editingTestCase.rule_data;

            }

        } catch (error) {

            console.error(
                "ไม่สามารถอ่าน Rule Data ของ Test Case ได้:",
                error
            );

            parsedRuleData = {};

        }


        const checkType =
            parsedRuleData.check_type ||
            editingTestCase.check_type ||
            "";


        const exercise =
            exercises.find(
                item =>
                    String(item.id) ===
                    String(
                        editingTestCase.exercise_id
                    )
            );


        const language =
            exercise?.language || "";


        const ruleType =
            getRuleType(language) ||
            editingTestCase.rule_type ||
            "";


        setSelectedLanguage(
            language
        );


        setSelectedExerciseId(
            editingTestCase.exercise_id ?? ""
        );


        setConditions([

            {

                ...createInitialCondition(),

                rule_type:
                    ruleType,

                check_type:
                    checkType,

                rule_data:
                    editingTestCase.rule_data
                        ? JSON.stringify(
                            parsedRuleData,
                            null,
                            2
                        )
                        : "",

                error_message:
                    editingTestCase.error_message ??
                    "",

                tag:
                    parsedRuleData.tag ?? "",

                attribute:
                    parsedRuleData.attribute ?? "",

                value:
                    parsedRuleData.value ?? "",

                first_tag:
                    parsedRuleData.first_tag ?? "",

                second_tag:
                    parsedRuleData.second_tag ?? "",

                count:
                    parsedRuleData.count ?? "",

                text:
                    parsedRuleData.text ?? "",

                selector:
                    parsedRuleData.selector ?? "",

                property:
                    parsedRuleData.property ?? "",

                name:
                    parsedRuleData.name ?? "",

                type:
                    parsedRuleData.type ?? "",

                operator:
                    parsedRuleData.operator ?? "",

                conversion:
                    parsedRuleData.conversion ?? "",

                method:
                    parsedRuleData.method ?? ""

            }

        ]);

    }, [
        editingTestCase,
        exercises
    ]);


    /* =====================================================
       RESET WHEN CREATE MODE
    ===================================================== */

    useEffect(() => {
        if (editingTestCase) return;
        setSelectedExerciseId(lockedExerciseId ?? "");
        if (exerciseIsLocked) setSelectedLanguage(lockedLanguage);
        setConditions([{ ...createInitialCondition(), rule_type: exerciseIsLocked ? getRuleType(lockedLanguage) : "" }]);
        setShowPreview(false);
    }, [editingTestCase, lockedExerciseId, lockedLanguage, exerciseIsLocked]);


    /* =====================================================
       AUTO BUILD RULE DATA
       ทำงานแยกทุก condition
    ===================================================== */

    useEffect(() => {

        setConditions(previous => {

            let changed = false;


            const nextConditions =
                previous.map(
                    condition => {

                        const builder =
                            ruleDataBuilders[
                                condition.check_type
                            ];


                        if (!builder) {
                            return condition;
                        }


                        const prepared =
                            prepareRuleData(
                                condition
                            );


                        const generatedRuleData =
                            JSON.stringify(
                                builder(
                                    prepared
                                ),
                                null,
                                2
                            );


                        if (
                            generatedRuleData !==
                            condition.rule_data
                        ) {

                            changed = true;

                            return {
                                ...condition,
                                rule_data:
                                    generatedRuleData
                            };

                        }


                        return condition;

                    }
                );


            return changed
                ? nextConditions
                : previous;

        });

    }, [
        conditions
            .map(condition =>
                JSON.stringify({
                    check_type:
                        condition.check_type,
                    tag:
                        condition.tag,
                    attribute:
                        condition.attribute,
                    value:
                        condition.value,
                    first_tag:
                        condition.first_tag,
                    second_tag:
                        condition.second_tag,
                    count:
                        condition.count,
                    text:
                        condition.text,
                    selector:
                        condition.selector,
                    property:
                        condition.property,
                    name:
                        condition.name,
                    type:
                        condition.type,
                    operator:
                        condition.operator,
                    conversion:
                        condition.conversion,
                    method:
                        condition.method
                })
            )
            .join("|")
    ]);


    /* =====================================================
       DEFAULT ERROR MESSAGE
       ทำงานแยกทุก condition
    ===================================================== */

    useEffect(() => {

        if (
            skipNextDefaultErrorRef.current
        ) {

            skipNextDefaultErrorRef.current =
                false;

            return;

        }


        setConditions(previous => {

            let changed = false;


            const nextConditions =
                previous.map(
                    condition => {

                        const ruleMeta =
                            getConditionRuleMeta(
                                condition
                            );


                        if (
                            !ruleMeta?.defaultErrorMessage
                        ) {

                            return condition;

                        }


                        /*
                            ถ้ามีข้อความอยู่แล้ว
                            ไม่เขียนทับ
                        */
                        if (
                            condition.error_message
                        ) {

                            return condition;

                        }


                        changed = true;


                        return {

                            ...condition,

                            error_message:
                                ruleMeta.defaultErrorMessage

                        };

                    }
                );


            return changed
                ? nextConditions
                : previous;

        });

    }, [
        conditions
            .map(condition =>
                condition.check_type
            )
            .join("|")
    ]);


    /* =====================================================
       UPDATE CONDITION FIELD
    ===================================================== */

    const updateConditionField = (
        index,
        field,
        value
    ) => {

        setConditions(previous => {

            return previous.map(
                (condition, conditionIndex) =>
                    conditionIndex === index
                        ? {
                            ...condition,
                            [field]: value
                        }
                        : condition
            );

        });

    };


    /* =====================================================
       ADD CONDITION
    ===================================================== */

    const addCondition = () => {

        setConditions(previous => [

            ...previous,

            {
                ...createInitialCondition(),

                rule_type:
                    getRuleType(
                        selectedLanguage
                    )
            }

        ]);

    };


    /* =====================================================
       REMOVE CONDITION
    ===================================================== */

    const removeCondition = (
        index
    ) => {

        /*
            ต้องเหลืออย่างน้อย 1 เงื่อนไข
        */
        if (conditions.length <= 1) {
            return;
        }


        setConditions(previous =>
            previous.filter(
                (_, conditionIndex) =>
                    conditionIndex !== index
            )
        );

    };


    /* =====================================================
       LANGUAGE CHANGE
    ===================================================== */

    const handleLanguageChange = (
        language
    ) => {

        setSelectedLanguage(
            language
        );


        setSelectedExerciseId(
            ""
        );


        setConditions([

            {

                ...createInitialCondition(),

                rule_type:
                    getRuleType(
                        language
                    )

            }

        ]);

    };


    /* =====================================================
       RESET FORM
    ===================================================== */

    const resetForm = () => {

        skipNextDefaultErrorRef.current =
            false;


        setConditions([{ ...createInitialCondition(), rule_type: exerciseIsLocked ? getRuleType(lockedLanguage) : "" }]);


        setSelectedLanguage(exerciseIsLocked ? lockedLanguage : "");


        setSelectedExerciseId(lockedExerciseId ?? "");


        setShowPreview(
            false
        );


        if (setEditingTestCase) {

            setEditingTestCase(
                null
            );

        }

    };


    /* =====================================================
       FILTER EXERCISES
    ===================================================== */

    const filteredExercises =
        exercises.filter(
            exercise =>
                exercise.language ===
                selectedLanguage
        );


    /*
        จัดกลุ่มแบบฝึกหัดตามหัวข้อ Lesson
    */
    const groupedExercises =
        filteredExercises.reduce(
            (groups, exercise) => {

                const lessonName =
                    exercise.lesson ||
                    "ไม่ระบุหัวข้อ";


                if (!groups[lessonName]) {

                    groups[lessonName] = [];

                }


                groups[lessonName].push(
                    exercise
                );


                return groups;

            },
            {}
        );


    /*
        กลุ่มสำหรับ Dropdown "แบบฝึกหัด"
    */
    const exerciseGroups =
        Object.entries(
            groupedExercises
        ).map(
            ([
                lessonName,
                lessonExercises
            ]) => ({

                label: lessonName,

                options:
                    lessonExercises.map(
                        exercise => ({

                            value: exercise.id,

                            label: `(${
                                exercise.type ===
                                "basic"
                                    ? "พื้นฐาน"
                                    : "ท้าทาย"
                            }) ${stripHtml(
                                exercise.question
                            )}`

                        })
                    )

            })
        );


    /*
        กลุ่มกฎตามภาษาที่เลือก
    */
    const getCheckTypeProps = () => {

        if (selectedLanguage === "HTML") {

            return {
                groups: htmlCheckGroups
            };

        }

        if (selectedLanguage === "CSS") {

            return {
                groups: cssCheckGroups
            };

        }

        if (
            selectedLanguage === "JavaScript"
        ) {

            return {
                options:
                    javascriptCheckOptions
            };

        }

        return {
            options: []
        };

    };


    /* =====================================================
       SELECTED EXERCISE
    ===================================================== */

    const selectedExercise =
        exercises.find(
            exercise =>
                String(exercise.id) ===
                String(
                    selectedExerciseId
                )
        );


    /* =====================================================
       VALIDATION
    ===================================================== */

    const conditionValidation =
        conditions.map(
            condition => {

                const ruleMeta =
                    getConditionRuleMeta(
                        condition
                    );


                const missingRequiredField =
                    (
                        ruleMeta?.fields ||
                        []
                    ).some(
                        field =>
                            field.required &&
                            !String(
                                condition[
                                    field.key
                                ] ?? ""
                            ).trim()
                    );


                return {

                    valid:
                        Boolean(
                            condition.check_type
                        ) &&
                        !missingRequiredField,

                    missingRequiredField

                };

            }
        );


    const allConditionsValid =
        conditions.length > 0 &&
        conditionValidation.every(
            item =>
                item.valid
        );


    const canPreview =
        Boolean(
            selectedLanguage
        ) &&
        Boolean(
            selectedExerciseId
        ) &&
        allConditionsValid;


    /* =====================================================
       PREVIEW
    ===================================================== */

    const handlePreview = () => {

        if (!canPreview) {
            return;
        }


        setShowPreview(
            true
        );

    };


    /* =====================================================
       SAVE TEST CASE
    ===================================================== */

    const saveTestCase =
        async () => {

            try {
                if (exerciseIsLocked && (!lockedExercise || String(selectedExerciseId) !== String(lockedExerciseId))) {
                    window.alert("แบบฝึกหัดไม่ตรงกับรายการตรวจสอบ กรุณากลับไปเปิดฟอร์มจากรายการนั้นใหม่");
                    return;
                }


                setSaving(
                    true
                );


                /*
                    EDIT MODE

                    แก้ไข Test Case เดิม
                    ยังคงใช้ API เดิมทีละ 1 row
                */
                if (editingTestCase) {

                    const condition =
                        conditions[0];


                    const response =
                        await fetch(
                            `https://codelab-api-b0no.onrender.com/api/admin/testcases/${editingTestCase.id}`,
                            {
                                method: "PUT",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({
                                        exercise_id:
                                            selectedExerciseId,
                                        rule_type:
                                            condition.rule_type,
                                        check_type:
                                            condition.check_type,
                                        rule_data:
                                            condition.rule_data,
                                        error_message:
                                            condition.error_message
                                    })

                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        console.error(
                            "แก้ไข Test Case ไม่สำเร็จ:",
                            data
                        );

                        return;

                    }


                    rememberSuccessfulConditions([condition]);
                    resetForm();


                    if (
                        loadTestCases
                    ) {

                        await loadTestCases();

                    }


                    return;

                }


                /*
                    CREATE MODE

                    ส่งหลาย conditions
                    ไป Bulk API ครั้งเดียว
                */

                const response =
                    await fetch(
                        "https://codelab-api-b0no.onrender.com/api/admin/testcases/bulk",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    exercise_id:
                                        selectedExerciseId,

                                    conditions:
                                        conditions.map(
                                            condition => ({
                                                rule_type:
                                                    condition.rule_type,

                                                rule_data:
                                                    condition.rule_data,

                                                error_message:
                                                    condition.error_message

                                            })
                                        )

                                })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    console.error(
                        "บันทึก Test Cases ไม่สำเร็จ:",
                        data
                    );

                    return;

                }


                rememberSuccessfulConditions(conditions);
                resetForm();


                if (
                    loadTestCases
                ) {

                    await loadTestCases();

                }


            } catch (err) {

                console.error(
                    "เกิดข้อผิดพลาดในการบันทึก Test Case:",
                    err
                );

            } finally {

                setSaving(
                    false
                );

            }

        };


    /* =====================================================
       DYNAMIC FIELDS
    ===================================================== */

    const renderDynamicFields = (
        condition,
        conditionIndex
    ) => {

        const ruleMeta =
            getConditionRuleMeta(
                condition
            );


        const fields =
            ruleMeta?.fields;


        if (!fields) {
            return null;
        }


        return fields.map(
            field => {

                const isRegexField =
                    field.key === "regex" ||
                    field.key.includes(
                        "regex"
                    );


                const displayPlaceholder =
                    isRegexField
                        ? "เช่น .debug หรือ #box"
                        : field.placeholder;


                return (

                    <div
                        key={field.key}
                        className="tcf-field"
                    >

                        <label className="tcf-label">

                            {field.label}{" "}

                            {field.required && (

                                <span className="tcf-req">
                                    *
                                </span>

                            )}

                        </label>


                        {field.example && (

                            <span className="tcf-help">

                                ตัวอย่าง:{" "}
                                {field.example}

                            </span>

                        )}


                        {field.type === "select" ? (
                            <select
                                value={condition[field.key] ?? ""}
                                required={field.required}
                                onChange={event => updateConditionField(conditionIndex, field.key, event.target.value)}
                                className="tcf-input"
                                aria-label={field.label}
                            >
                                <option value="">เลือก{field.label}</option>
                                {(field.options || []).map(option => {
                                    const value = typeof option === "object" ? option.value : option;
                                    const label = typeof option === "object" ? option.label : option;
                                    return <option key={String(value)} value={value}>{label}</option>;
                                })}
                            </select>
                        ) : (
                            <HistoryInput
                            inputId={`${historyId}-condition-${conditionIndex}-${field.key}`}
                            field={field} value={condition[field.key] ?? ""} placeholder={displayPlaceholder}
                            suggestions={fieldHistory[`${normalizeHistoryLanguage(selectedLanguage)}:${historyFieldKey(field.key)}`] || []}
                            onChange={value => updateConditionField(conditionIndex, field.key, value)}
                        />
                        )}


                        {field.description && (

                            <span className="tcf-help">

                                {
                                    field.description
                                }

                            </span>

                        )}

                    </div>

                );

            }
        );

    };


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div
            className="tcf"
            data-theme={theme}
        >

            <style>{css}</style>


            {/* =====================================================
                HEADER
            ===================================================== */}

            {showHeader && (
            <div className="tcf-head">

                <div className="tcf-head-left">

                    <div className="tcf-head-ico">

                        <Icon size={24}>
                            {I.clipboard}
                        </Icon>

                    </div>


                    <div>

                        <h1>

                            {editingTestCase
                                ? "แก้ไขเงื่อนไข Test Case"
                                : "เพิ่มเงื่อนไข Test Case"}

                        </h1>


                        <p>

                            กำหนดเงื่อนไขสำหรับตรวจสอบคำตอบของผู้เรียน

                        </p>

                    </div>

                </div>


                {editingTestCase && (

                    <button
                        type="button"
                        onClick={
                            resetForm
                        }
                        className="tcf-btn soft"
                    >

                        ยกเลิกการแก้ไข

                    </button>

                )}

            </div>
            )}

            {!showHeader && editingTestCase && (
                <div className="tcf-edit-actions"><button type="button" onClick={resetForm} className="tcf-btn soft">ยกเลิกการแก้ไข</button></div>
            )}



            {/* =====================================================
                SECTION 1
            ===================================================== */}

            <div
                className="tcf-card raise"
                style={{
                    zIndex: 100
                }}
            >

                <div className="tcf-card-head">

                    <span className="tcf-step">
                        1
                    </span>


                    <div>

                        <h2>
                            เลือกภาษาและแบบฝึกหัด
                        </h2>

                        <p>
                            เลือกภาษาและแบบฝึกหัดที่ต้องการกำหนดเงื่อนไข
                        </p>

                    </div>

                </div>


                <div className="tcf-card-body">

                    <div className="tcf-grid two">

                        {/* LANGUAGE */}

                        <div className="tcf-field">

                            <label className="tcf-label">

                                ภาษา{" "}

                                <span className="tcf-req">
                                    *
                                </span>

                            </label>


                            <Dropdown
                                disabled={exerciseIsLocked}
                                value={
                                    selectedLanguage
                                }
                                onChange={
                                    handleLanguageChange
                                }
                                options={
                                    LANGUAGE_OPTIONS
                                }
                                placeholder="-- เลือกภาษา --"
                            />

                        </div>


                        {/* EXERCISE */}

                        <div className="tcf-field">

                            <label className="tcf-label">

                                แบบฝึกหัด{" "}

                                <span className="tcf-req">
                                    *
                                </span>

                            </label>


                            <Dropdown
                                value={
                                    selectedExerciseId
                                }
                                onChange={
                                    value =>
                                        setSelectedExerciseId(
                                            String(value)
                                        )
                                }
                                groups={
                                    exerciseGroups
                                }
                                placeholder={
                                    selectedLanguage
                                        ? "-- เลือกแบบฝึกหัด --"
                                        : "กรุณาเลือกภาษาก่อน"
                                }
                                emptyText="ไม่พบแบบฝึกหัดสำหรับภาษานี้"
                                disabled={
                                    !selectedLanguage || exerciseIsLocked
                                }
                            />
                            {exerciseIsLocked && <p role="note" style={{ marginTop: 8, fontSize: 13 }}>
                                ล็อกแบบฝึกหัดจากรายการตรวจสอบ · {lockedExercise?.lesson || ""}
                                {lockedExercise ? ` — ${stripHtml(lockedExercise.question)}` : "กำลังโหลดข้อมูล"}
                            </p>}

                        </div>

                    </div>

                </div>

            </div>


            {/* =====================================================
                CONDITIONS
            ===================================================== */}

            {conditions.map(
                (
                    condition,
                    conditionIndex
                ) => {

                    const ruleMeta =
                        getConditionRuleMeta(
                            condition
                        );


                    const conditionNumber =
                        conditionIndex + 1;


                    return (

                        <div
                            key={
                                conditionIndex
                            }
                            className="tcf-card raise"
                            style={{
                                zIndex: Math.max(
                                    1,
                                    90 -
                                    conditionIndex
                                )
                            }}
                        >

                            {/* CONDITION HEADER */}

                            <div className="tcf-card-head">

                                <span className="tcf-step">

                                    {conditionNumber + 1}

                                </span>


                                <div
                                    style={{
                                        flex: 1
                                    }}
                                >

                                    <h2>

                                        เงื่อนไขที่{" "}
                                        {conditionNumber}

                                    </h2>


                                    <p>

                                        กำหนดกฎสำหรับตรวจสอบคำตอบของผู้เรียน

                                    </p>

                                </div>


                                {conditions.length > 1 && (

                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeCondition(
                                                conditionIndex
                                            )
                                        }
                                        disabled={
                                            saving
                                        }
                                        className="tcf-btn soft"
                                        style={{
                                            height: 40,
                                            padding:
                                                "0 18px"
                                        }}
                                    >

                                        ลบเงื่อนไข

                                    </button>

                                )}

                            </div>


                            <div className="tcf-card-body">

                                {/* ===============================
                                    CHECK TYPE
                                =============================== */}

                                <div
                                    className="tcf-grid two"
                                >

                                    <div className="tcf-field tcf-full">

                                        <label className="tcf-label">

                                            ประเภทการตรวจสอบ{" "}

                                            <span className="tcf-req">
                                                *
                                            </span>

                                        </label>


                                        <Dropdown
                                            value={
                                                condition.check_type
                                            }
                                            onChange={
                                                value =>
                                                    updateConditionField(
                                                        conditionIndex,
                                                        "check_type",
                                                        value
                                                    )
                                            }
                                            {...getCheckTypeProps()}
                                            placeholder={
                                                selectedLanguage
                                                    ? "-- เลือกประเภทการตรวจสอบ --"
                                                    : "กรุณาเลือกภาษาก่อน"
                                            }
                                            emptyText="ไม่พบประเภทการตรวจสอบ"
                                            disabled={
                                                !selectedLanguage
                                            }
                                        />

                                    </div>


                                    {/* DESCRIPTION */}

                                    {ruleMeta?.description && (

                                        <div className="tcf-note tcf-full">

                                            <strong>

                                                รายละเอียดการตรวจสอบ

                                            </strong>

                                            {
                                                ruleMeta.description
                                            }

                                        </div>

                                    )}

                                </div>


                                {/* ===============================
                                    DYNAMIC FIELDS
                                =============================== */}

                                {ruleMeta?.fields && (

                                    <>

                                        <div
                                            style={{
                                                height: 22
                                            }}
                                        />


                                        <div className="tcf-grid two">

                                            {
                                                renderDynamicFields(
                                                    condition,
                                                    conditionIndex
                                                )
                                            }

                                        </div>

                                    </>

                                )}


                                {/* ===============================
                                    RULE DATA
                                =============================== */}

                                <div
                                    style={{
                                        height: 22
                                    }}
                                />


                                <div className="tcf-field">

                                    <label className="tcf-label">

                                        Rule Data (JSON)

                                    </label>


                                    <span className="tcf-help">

                                        ระบบจะสร้างข้อมูล JSON จากเงื่อนไขที่เลือกให้อัตโนมัติ

                                    </span>


                                    <div className="tcf-code">

                                        <div className="tcf-code-top">

                                            <span className="tcf-dots">
                                                <i />
                                                <i />
                                                <i />
                                            </span>

                                            <span>
                                                Generated Rule Data (JSON)
                                            </span>

                                        </div>


                                        <textarea
                                            rows="8"
                                            value={
                                                condition.rule_data
                                            }
                                            onChange={
                                                event =>
                                                    updateConditionField(
                                                        conditionIndex,
                                                        "rule_data",
                                                        event.target.value
                                                    )
                                            }
                                            placeholder="{ }"
                                            spellCheck={
                                                false
                                            }
                                        />

                                    </div>

                                </div>


                                {/* ===============================
                                    ERROR MESSAGE
                                =============================== */}

                                <div
                                    style={{
                                        height: 22
                                    }}
                                />


                                <div className="tcf-field">

                                    <label className="tcf-label">

                                        ข้อความแจ้งเตือน

                                    </label>


                                    <span className="tcf-help">

                                        ข้อความนี้จะแสดงให้ผู้เรียนเมื่อคำตอบไม่ผ่านเงื่อนไขนี้

                                    </span>


                                    <RichTextEditor
                                        value={
                                            condition.error_message
                                        }
                                        onChange={
                                            value =>
                                                updateConditionField(
                                                    conditionIndex,
                                                    "error_message",
                                                    value
                                                )
                                        }
                                        placeholder="เช่น ต้องมีแท็ก <h1> สำหรับหัวข้อหลัก..."
                                    />

                                </div>

                            </div>

                        </div>

                    );

                }
            )}


            {/* =====================================================
                ADD CONDITION
            ===================================================== */}

            {!editingTestCase && (

                <div
                    style={{
                        display: "flex",
                        justifyContent:
                            "center",
                        marginBottom: 22
                    }}
                >

                    <button
                        type="button"
                        onClick={
                            addCondition
                        }
                        disabled={
                            saving ||
                            !selectedExerciseId
                        }
                        className="tcf-btn soft"
                        style={{
                            minWidth: 230
                        }}
                    >

                        + เพิ่มอีกเงื่อนไข

                    </button>

                </div>

            )}


            {/* =====================================================
                BUTTONS
            ===================================================== */}

            <div className="tcf-footer">

                <button
                    type="button"
                    onClick={
                        resetForm
                    }
                    disabled={
                        saving
                    }
                    className="tcf-btn soft"
                >

                    ยกเลิก

                </button>


                <button
                    type="button"
                    onClick={
                        handlePreview
                    }
                    disabled={
                        saving ||
                        !canPreview
                    }
                    className="tcf-btn primary"
                >

                    <Icon>
                        {I.search}
                    </Icon>

                    ตรวจสอบและบันทึก

                </button>

            </div>


            {/* =====================================================
                PREVIEW MODAL
            ===================================================== */}

            {showPreview && (

                <div className="tcf-overlay">

                    <div className="tcf-modal">

                        {/* HEADER */}

                        <div className="tcf-modal-head">

                            <div>

                                <h3>

                                    ตรวจสอบข้อมูลก่อนบันทึก

                                </h3>

                                <p>

                                    กรุณาตรวจสอบข้อมูล Test Case ให้เรียบร้อยก่อนยืนยัน

                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={() =>
                                    !saving &&
                                    setShowPreview(
                                        false
                                    )
                                }
                                className="tcf-iconbtn"
                                aria-label="ปิด"
                            >

                                <Icon>
                                    {I.close}
                                </Icon>

                            </button>

                        </div>


                        {/* BODY */}

                        <div className="tcf-modal-body">

                            {/* SUMMARY */}

                            <div className="tcf-summary">

                                <div className="tcf-summary-box">

                                    <span className="l">
                                        ภาษา
                                    </span>

                                    <span className="v">

                                        {
                                            selectedLanguage ||
                                            "-"
                                        }

                                    </span>

                                </div>


                                <div className="tcf-summary-box">

                                    <span className="l">
                                        แบบฝึกหัด
                                    </span>

                                    <span className="v">

                                        {
                                            stripHtml(
                                                selectedExercise?.question
                                            ) || "-"
                                        }

                                    </span>

                                </div>


                                <div className="tcf-summary-box">

                                    <span className="l">
                                        จำนวนเงื่อนไข
                                    </span>

                                    <span className="v">

                                        {
                                            conditions.length
                                        }{" "}
                                        เงื่อนไข

                                    </span>

                                </div>


                                <div className="tcf-summary-box">

                                    <span className="l">
                                        ประเภท Rule
                                    </span>

                                    <span className="v">

                                        {
                                            conditions[0]?.rule_type ===
                                                "html_validation"
                                                ? "ตรวจสอบ HTML"
                                                : conditions[0]?.rule_type ===
                                                    "css_validation"
                                                    ? "ตรวจสอบ CSS"
                                                    : conditions[0]?.rule_type ===
                                                        "javascript_validation"
                                                        ? "ตรวจสอบ JavaScript"
                                                        : "-"
                                        }

                                    </span>

                                </div>

                            </div>


                            {/* CONDITIONS */}

                            {conditions.map(
                                (
                                    condition,
                                    conditionIndex
                                ) => {

                                    const ruleMeta =
                                        getConditionRuleMeta(
                                            condition
                                        );


                                    return (

                                        <div
                                            key={
                                                conditionIndex
                                            }
                                            style={{
                                                marginBottom:
                                                    22
                                            }}
                                        >

                                            <div className="tcf-summary-box">

                                                <span className="l">

                                                    เงื่อนไขที่{" "}
                                                    {
                                                        conditionIndex +
                                                        1
                                                    }

                                                </span>


                                                <span
                                                    className="v"
                                                    style={{
                                                        marginBottom:
                                                            8
                                                    }}
                                                >

                                                    {
                                                        ruleMeta?.label ||
                                                        condition.check_type ||
                                                        "-"
                                                    }

                                                </span>


                                                <span className="l">

                                                    Rule Data (JSON)

                                                </span>


                                                <pre className="tcf-pre">

                                                    {
                                                        condition.rule_data ||
                                                        "{}"
                                                    }

                                                </pre>


                                                <div
                                                    style={{
                                                        height: 12
                                                    }}
                                                />


                                                <span className="l">

                                                    ข้อความแจ้งเตือน

                                                </span>


                                                {condition.error_message ? (

                                                    <div
                                                        className="tcf-view"
                                                        dangerouslySetInnerHTML={{
                                                            __html:
                                                                condition.error_message
                                                        }}
                                                    />

                                                ) : (

                                                    <div className="tcf-empty">

                                                        ไม่ได้ระบุข้อความแจ้งเตือน

                                                    </div>

                                                )}

                                            </div>

                                        </div>

                                    );

                                }
                            )}

                        </div>


                        {/* FOOTER */}

                        <div className="tcf-modal-foot">

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPreview(
                                        false
                                    )
                                }
                                disabled={
                                    saving
                                }
                                className="tcf-btn soft"
                            >

                                <Icon>
                                    {I.back}
                                </Icon>

                                กลับไปแก้ไข

                            </button>


                            <button
                                type="button"
                                onClick={
                                    saveTestCase
                                }
                                disabled={
                                    saving
                                }
                                className="tcf-btn primary"
                            >

                                {saving
                                    ? "กำลังบันทึกข้อมูล..."
                                    : (
                                        <>
                                            <Icon>
                                                {I.check}
                                            </Icon>

                                            ยืนยันบันทึกข้อมูล
                                        </>
                                    )}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}


export default TestCaseForm;