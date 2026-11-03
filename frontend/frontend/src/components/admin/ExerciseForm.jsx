import RichTextEditor from "./RichTextEditor";
import {
    useEffect,
    useRef,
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
    pencil: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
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

.exf {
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
:root[data-theme="dark"] .exf,
.exf[data-theme="dark"] {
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
.exf, .exf * { box-sizing: border-box; }
.exf h1, .exf h2, .exf h3, .exf p { margin: 0; }
.exf button, .exf input, .exf select, .exf textarea { font-family: inherit; }
.exf button:focus-visible, .exf input:focus-visible, .exf select:focus-visible, .exf textarea:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.exf-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.exf-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.exf-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.exf-head h1 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.exf-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }

/* Cards */
.exf-card {
    margin-bottom: 22px; overflow: hidden; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.exf-card.raise { position: relative; z-index: 5; overflow: visible; }
.exf-card-head { display: flex; align-items: center; gap: 12px; padding: 16px 22px; border-bottom: 1px solid var(--track); }
.exf-step {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 14px;
    font-size: 15px; font-weight: 700; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff);
    box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12);
}
:root[data-theme="dark"] .exf-step, .exf[data-theme="dark"] .exf-step { color: #d8ceff; background: #3a3478; box-shadow: none; }
.exf-card-head h2 { font-size: 17px; font-weight: 600; }
.exf-card-head p { margin-top: 2px; font-size: 12.5px; color: var(--muted); }
.exf-card-body { padding: 22px; }

/* Fields */
.exf-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.exf-grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.exf-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.exf-full { grid-column: 1 / -1; }
.exf-label { font-size: 14px; font-weight: 600; line-height: 1.4; }
.exf-req { color: #ec4899; }
.exf-help { font-size: 12px; line-height: 1.6; color: var(--muted); }
.exf-input, .exf-select {
    width: 100%; height: 48px; padding: 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.exf-input::placeholder { color: var(--muted); opacity: .8; }
.exf-input:focus, .exf-select:focus { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.exf-input:disabled, .exf-select:disabled { opacity: .55; cursor: not-allowed; }
.exf-select { cursor: pointer; }

/* Dropdown */
.exf-dd { position: relative; width: 100%; min-width: 0; }
.exf-dd-trigger {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    width: 100%; height: 48px; padding: 0 16px 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    cursor: pointer; text-align: left; font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.exf-dd-trigger:hover:not(:disabled) { border-color: #c4b5fd; }
.exf-dd-trigger.open, .exf-dd-trigger:focus-visible { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.exf-dd-trigger:disabled { opacity: .55; cursor: not-allowed; }
.exf-dd-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.exf-dd-text.placeholder { color: var(--muted); }
.exf-dd-arrow { display: grid; place-items: center; flex-shrink: 0; color: #7c6fd0; transition: transform .18s ease; }
.exf-dd-trigger.open .exf-dd-arrow { transform: rotate(180deg); }
:root[data-theme="dark"] .exf-dd-arrow, .exf[data-theme="dark"] .exf-dd-arrow { color: #cfc6ff; }
.exf-dd-menu {
    position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 30;
    max-height: 320px; overflow-y: auto; padding: 8px; border-radius: 22px;
    background: var(--solid); border: 1px solid var(--track);
    box-shadow: 0 18px 40px rgba(60,40,160,.22), 0 2px 8px rgba(60,40,160,.08);
    animation: exf-dd-open .15s ease;
}
@keyframes exf-dd-open { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
.exf-dd-option {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    width: 100%; margin-top: 2px; padding: 11px 14px; border: 0; border-radius: 16px; cursor: pointer;
    text-align: left; font-size: 14.5px; line-height: 1.5; color: var(--ink); background: transparent;
    transition: background .15s, color .15s;
}
.exf-dd-option:first-child { margin-top: 0; }
.exf-dd-option:hover { background: var(--field); }
.exf-dd-option.on { font-weight: 600; color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .exf-dd-option.on, .exf[data-theme="dark"] .exf-dd-option.on { color: #d8ceff; }
.exf-dd-option-text { min-width: 0; overflow-wrap: anywhere; }
.exf-dd-option svg { flex-shrink: 0; color: #8b5cf6; }
.exf-dd-empty { padding: 16px 12px; text-align: center; font-size: 13.5px; color: var(--muted); }

/* Buttons */
.exf-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.exf-btn:hover:not(:disabled) { transform: translateY(-2px); }
.exf-btn:disabled { opacity: .5; cursor: not-allowed; }
.exf-btn.primary { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35); }
.exf-btn.soft { color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .exf-btn.soft, .exf[data-theme="dark"] .exf-btn.soft { color: #d8ceff; }
.exf-iconbtn {
    display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%;
    cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
:root[data-theme="dark"] .exf-iconbtn, .exf[data-theme="dark"] .exf-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.exf-iconbtn:hover { transform: translateY(-1px); }

/* Rich text editor */
.exf-rte { overflow: hidden; border-radius: 22px; background: var(--solid); border: 2px solid var(--track); transition: border-color .15s, box-shadow .15s; }
.exf-rte:focus-within { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.exf-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 10px 12px; background: var(--field); border-bottom: 1px solid var(--track); }
.exf-tb {
    position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 36px; height: 36px; padding: 0 10px;
    border: 0; border-radius: 12px; cursor: pointer; font-size: 12.5px; font-weight: 600;
    color: #5b4bc4; background: var(--soft); transition: transform .15s, background .15s, color .15s;
}
:root[data-theme="dark"] .exf-tb, .exf[data-theme="dark"] .exf-tb { color: #d8ceff; }
.exf-tb:hover:not(:disabled) { transform: translateY(-1px); }
.exf-tb:disabled { opacity: .4; cursor: not-allowed; }
.exf-tb.on { color: #fff !important; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
.exf-tb-select { padding: 0 8px; outline: 0; border: 0; }
.exf-color-input { position: absolute; width: 0; height: 0; opacity: 0; pointer-events: none; }
.exf-sep { width: 1px; height: 22px; margin: 0 4px; background: var(--track); }
.exf-rte-body { position: relative; min-height: 150px; padding: 14px 18px; background: var(--solid); }
.exf-rte-loading { display: grid; place-items: center; min-height: 150px; font-size: 14px; color: var(--muted); }

.exf-tiptap-editor, .exf-view {
    font-size: 15px; line-height: 1.85; color: var(--ink); white-space: break-spaces; tab-size: 4; overflow-wrap: anywhere;
}
.exf-tiptap-editor { min-height: 120px; width: 100%; outline: none; }
.exf-tiptap-editor p, .exf-view p { margin: 0 0 8px; white-space: break-spaces; tab-size: 4; }
.exf-tiptap-editor p:last-child, .exf-view p:last-child { margin-bottom: 0; }
.exf-tiptap-editor h2, .exf-view h2 { margin: 1rem 0 .55rem; font-size: 1.4rem; font-weight: 600; line-height: 1.3; }
.exf-tiptap-editor h3, .exf-view h3 { margin: .9rem 0 .5rem; font-size: 1.15rem; font-weight: 600; line-height: 1.3; }
.exf-tiptap-editor ul, .exf-view ul { margin: .6rem 0; padding-left: 1.6rem; list-style: disc; }
.exf-tiptap-editor ol, .exf-view ol { margin: .6rem 0; padding-left: 1.6rem; list-style: decimal; }
.exf-tiptap-editor li, .exf-view li { white-space: break-spaces; tab-size: 4; }
.exf-tiptap-editor li::marker, .exf-view li::marker { color: #8b5cf6; }
.exf-tiptap-editor code, .exf-view code {
    font-family: 'JetBrains Mono', monospace; padding: .12rem .5rem; border-radius: .5rem; font-size: .86em;
    color: #7c3aed; background: #ede4ff;
}
:root[data-theme="dark"] .exf-tiptap-editor code, :root[data-theme="dark"] .exf-view code,
.exf[data-theme="dark"] .exf-tiptap-editor code, .exf[data-theme="dark"] .exf-view code { color: #d8ceff; background: #3a3478; }
.exf-tiptap-editor mark, .exf-view mark { padding: .05rem .35rem; border-radius: .4rem; color: #2a2d6b; }

/* Code box */
.exf-code { overflow: hidden; border-radius: 22px; background: #1e1e1e; box-shadow: 0 14px 30px rgba(60,40,140,.22); }
.exf-code-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 11px 16px; background: #2a2b45; font-size: 12px; color: #b9bce0; }
.exf-dots { display: flex; gap: 6px; }
.exf-dots i { width: 10px; height: 10px; border-radius: 50%; background: #ffb4c8; }
.exf-dots i:nth-child(2) { background: #ffe08a; }
.exf-dots i:nth-child(3) { background: #9be8c6; }
.exf-code textarea {
    display: block; width: 100%; min-height: 200px; padding: 16px; border: 0; outline: 0; resize: vertical;
    background: transparent; color: #7ee7ff; font-family: 'JetBrains Mono', monospace; font-size: 13.5px; line-height: 1.7;
}
.exf-code textarea::placeholder { color: #6b7194; }

/* Footer */
.exf-footer { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--track); }

/* Modal */
.exf-overlay { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(30,25,80,.4); backdrop-filter: blur(6px); }
.exf-modal {
    display: flex; flex-direction: column; width: 100%; max-width: 920px; max-height: 88vh; overflow: hidden; border-radius: 28px;
    background: var(--solid); color: var(--ink); border: 1px solid var(--cardline); box-shadow: 0 24px 60px rgba(60,40,160,.3);
}
.exf-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 18px 24px; border-bottom: 1px solid var(--track); }
.exf-modal-head h3 { font-size: 20px; font-weight: 600; }
.exf-modal-head p { margin-top: 3px; font-size: 12.5px; color: var(--muted); }
.exf-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px 24px; }
.exf-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 24px; border-top: 1px solid var(--track); }
.exf-summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
.exf-summary-box { padding: 14px 16px; border-radius: 18px; background: var(--field); }
.exf-summary-box span { display: block; }
.exf-summary-box .l { margin-bottom: 3px; font-size: 12px; color: var(--muted); }
.exf-summary-box .v { font-size: 14.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.exf-prev { margin-bottom: 18px; }
.exf-prev:last-child { margin-bottom: 0; }
.exf-prev-label { display: block; margin-bottom: 8px; font-size: 12.5px; font-weight: 500; color: var(--muted); }
.exf-view { padding: 16px 18px; border-radius: 18px; background: var(--field); }
.exf-pre { overflow-x: auto; margin: 0; padding: 16px; border-radius: 18px; background: #1e1e1e; color: #7ee7ff; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; line-height: 1.7; white-space: pre-wrap; tab-size: 4; }
.exf-empty { padding: 16px; border-radius: 18px; border: 2px dashed var(--track); background: var(--field); text-align: center; font-size: 13.5px; color: var(--muted); }

/* Expected output image */
.exf-image-preview {
    margin-top: 12px;
    padding: 16px;
    border: 1px solid var(--track);
    border-radius: 20px;
    background: var(--field);
}

.exf-image-preview img,
.exf-modal-image {
    display: block;
    width: 100%;
    max-height: 360px;
    object-fit: contain;
    border-radius: 12px;
    background: #fff;
}

.exf-image-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 14px;
}

.exf-image-change {
    position: relative;
    overflow: hidden;
    cursor: pointer;
}

.exf-modal-image {
    max-height: 420px;
    padding: 10px;
    border: 1px solid var(--track);
}

/* Responsive */
@media (prefers-reduced-motion: reduce) { .exf * { transition: none !important; animation: none !important; } }
@media (max-width: 900px) {
    .exf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
    .exf-head { flex-direction: column; align-items: flex-start; }
    .exf-card-head { padding: 14px 16px; }
    .exf-card-body { padding: 16px; }
    .exf-grid, .exf-grid.two, .exf-summary { grid-template-columns: minmax(0, 1fr); }
    .exf-full { grid-column: auto; }
    .exf-footer, .exf-modal-foot { flex-direction: column-reverse; align-items: stretch; }
    .exf-modal-head, .exf-modal-body, .exf-modal-foot { padding-left: 16px; padding-right: 16px; }
}
/* Dashboard glass palette; scoped to this component. */
.exf{--ink:#2c2842;--muted:#807b9c;--card:rgba(255,255,255,.5);--cardline:rgba(255,255,255,.75);--solid:#f7f3ff;--soft:#eee7fb;--track:rgba(125,99,232,.12);--field:rgba(255,255,255,.5);--shadow:0 8px 25px #6450860a;font-family:'Prompt',sans-serif}
:root[data-theme="dark"] .exf,.exf[data-theme="dark"]{--ink:#eee8fa;--muted:#b3a8cc;--card:rgba(54,43,76,.62);--cardline:rgba(244,232,255,.12);--solid:#392e4b;--soft:#40324f;--track:rgba(244,232,255,.12);--field:rgba(246,231,255,.06);--shadow:none}
.exf-head h1{background:none;color:var(--ink);font-weight:500}
.exf-card{box-shadow:var(--shadow);border-radius:24px}
.exf-btn.primary{background:linear-gradient(135deg,#8f78f2,#6a50dc)}

.exf-edit-actions{display:flex;justify-content:flex-end;margin-bottom:14px}


.exf-starters{display:grid;gap:20px}.exf-starter-code,.exf-starter-preview{box-sizing:border-box;width:100%;min-width:0;padding:16px;border:1px solid #49424f;border-radius:12px;background:#1e1e1e;color:#d4d4d4;font:14px/1.7 Consolas,'Courier New',monospace;tab-size:4}
.exf-starter-code{resize:vertical;min-height:180px}.exf-starter-code:focus-visible{outline:3px solid #ab8dea;outline-offset:2px}.exf-starter-preview{overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 16px}
`;


/* =====================================================
   DROPDOWN
===================================================== */

function Dropdown({
    value,
    onChange,
    options = [],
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


    const selected =
        options.find(
            option =>
                String(option.value) ===
                String(value)
        );


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div
            className="exf-dd"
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
                className={`exf-dd-trigger ${
                    open ? "open" : ""
                }`}
            >

                <span
                    className={`exf-dd-text ${
                        selected ? "" : "placeholder"
                    }`}
                >

                    {selected
                        ? selected.label
                        : placeholder}

                </span>

                <span className="exf-dd-arrow">
                    <Icon>{I.chevron}</Icon>
                </span>

            </button>


            {open && !disabled && (

                <div
                    className="exf-dd-menu"
                    role="listbox"
                >

                    {options.length === 0 ? (

                        <div className="exf-dd-empty">

                            {emptyText}

                        </div>

                    ) : (

                        options.map(option => {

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
                                    className={`exf-dd-option ${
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

                                    <span className="exf-dd-option-text">

                                        {option.label}

                                    </span>

                                    {isSelected && (

                                        <Icon>
                                            {I.check}
                                        </Icon>

                                    )}

                                </button>

                            );

                        })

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
   EXERCISE FORM
===================================================== */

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


const TYPE_OPTIONS = [

    {
        value: "basic",
        label: "พื้นฐาน (Basic)"
    },

    {
        value: "challenge",
        label: "ท้าทาย (Challenge)"
    }

];


function ExerciseForm({
    lessons = [],
    editingExercise,
    setEditingExercise,
    loadExercises,
    theme = "light",
    initialValues = null,
    showHeader = true
}) {

    const lockedLessonId = !editingExercise && initialValues?.lockLesson
        ? initialValues.lesson_id : null;
    const lockedLesson = lockedLessonId
        ? lessons.find(item => String(item.id) === String(lockedLessonId)) : null;
    const lessonIsLocked = Boolean(lockedLessonId);

    /* =====================================================
       FORM DATA
    ===================================================== */

    const [formData, setFormData] =
        useState({

            lesson_id: "",
            type: "basic",
            question: "",
            hint: "",
            time_limit: "",
            expected_output: "", starter_code: "", starter_html: ""

        });


    const [selectedLanguage, setSelectedLanguage] =
        useState("");


    const [showPreview, setShowPreview] =
        useState(false);


    const [saving, setSaving] =
        useState(false);
        
const [selectedImage, setSelectedImage] = useState(null);

const [removeExpectedOutputImage, setRemoveExpectedOutputImage] =
    useState(false);

const [imagePreviewUrl, setImagePreviewUrl] = useState("");

useEffect(() => {
    if (!selectedImage) {
        setImagePreviewUrl("");
        return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreviewUrl(previewUrl);

    return () => {
        URL.revokeObjectURL(previewUrl);
    };
}, [selectedImage]);


    // Prefill a NEW exercise; never use editingExercise for a new record.
    useEffect(() => {
        if (editingExercise || !initialValues) return;
        const lesson = lessons.find(item => String(item.id) === String(initialValues.lesson_id));
        if (initialValues.lesson_id && !lesson) return;
        const type = initialValues.type === "challenge" ? "challenge" : "basic";
        setFormData({ lesson_id: lesson?.id ?? "", type, question: "", hint: "", time_limit: "", expected_output: "", starter_code: "", starter_html: "" });
        setSelectedLanguage(lesson?.language || "");
        setSelectedImage(null);
        setRemoveExpectedOutputImage(false);
        setShowPreview(false);
        // Apply only when the navigation preset changes, not after a data reload.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialValues]);

    /* =====================================================
       LOAD EXERCISE DATA
    ===================================================== */

    useEffect(() => {

        if (!editingExercise) {
            return;
        }
        // เคลียร์รูปที่เลือกค้างจากการทำรายการก่อนหน้า
    setSelectedImage(null);
    setRemoveExpectedOutputImage(false);

        const lesson =
            lessons.find(
                item =>
                    String(item.id) ===
                    String(
                        editingExercise.lesson_id
                    )
            );

        const exerciseType =
            editingExercise.type ||
            "basic";

        setFormData({

            lesson_id:
                editingExercise.lesson_id ??
                "",

            type:
                exerciseType,

            question:
                editingExercise.question ??
                "",

            hint:
                editingExercise.hint ??
                "",

            time_limit:
                exerciseType === "challenge"
                    ? (
                        editingExercise.time_limit ??
                        ""
                    )
                    : "",

            expected_output:
                editingExercise.expected_output ??
                "",
            starter_code: editingExercise.starter_code ?? "",
            starter_html: editingExercise.starter_html ?? ""

        });

        setSelectedLanguage(
            lesson?.language || ""
        );

    }, [
        editingExercise,
        lessons
    ]);


    /* =====================================================
       UPDATE FIELD
    ===================================================== */

    const updateField = (
        field,
        value
    ) => {

        setFormData(previous => ({

            ...previous,

            [field]: value

        }));

    };
    
const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
        return;
    }

    // ตรวจสอบประเภทไฟล์
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("กรุณาเลือกไฟล์ JPG, PNG, WEBP หรือ GIF");
        event.target.value = "";
        return;
    }

    // ตรวจสอบขนาดไฟล์ ไม่เกิน 5 MB
    if (file.size > 5 * 1024 * 1024) {
        alert("ขนาดรูปภาพต้องไม่เกิน 5 MB");
        event.target.value = "";
        return;
    }

    // เก็บรูปที่เลือกไว้เพื่อส่งไปบันทึก
    setSelectedImage(file);

    // ยกเลิกสถานะลบรูปเดิม หากมีการเลือกรูปใหม่
    setRemoveExpectedOutputImage(false);

    // อนุญาตให้เลือกไฟล์เดิมซ้ำได้
    event.target.value = "";
};


const handleRemoveImage = () => {
    const oldPath = editingExercise?.expected_output || "";

    const hasExistingImage =
        oldPath.startsWith("/uploads/exercises/") ||
        oldPath.startsWith("http://") ||
        oldPath.startsWith("https://");

    setSelectedImage(null);
    setRemoveExpectedOutputImage(hasExistingImage);
    updateField("expected_output", "");
};




    /* =====================================================
       HANDLE TYPE CHANGE
    ===================================================== */

    const handleTypeChange = (
        type
    ) => {

        setFormData(previous => ({

            ...previous,

            type,

            time_limit:
                type === "basic"
                    ? ""
                    : previous.time_limit

        }));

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

        setFormData(previous => ({

            ...previous,

            lesson_id: "",
            starter_code: "",
            starter_html: ""

        }));

    };


    /* =====================================================
       RESET FORM
    ===================================================== */

    
const resetForm = () => {
    setFormData({
        lesson_id: lockedLessonId ?? "",
        type: lessonIsLocked && initialValues?.type === "challenge" ? "challenge" : "basic",
        question: "",
        hint: "",
        time_limit: "",
        expected_output: "", starter_code: "", starter_html: ""
    });

    setSelectedLanguage(lessonIsLocked ? lockedLesson?.language || "" : "");
    setShowPreview(false);
    setSelectedImage(null);
    setRemoveExpectedOutputImage(false);
    setEditingExercise(null);
};



    /* =====================================================
       FILTER LESSONS
    ===================================================== */

    const filteredLessons =
        lessons.filter(
            lesson =>
                lesson.language ===
                selectedLanguage
        );


    const lessonOptions =
        filteredLessons.map(
            lesson => ({

                value: lesson.id,

                label: lesson.title

            })
        );


    /* =====================================================
       SELECTED LESSON
    ===================================================== */

    const selectedLesson =
        lessons.find(
            lesson =>
                String(lesson.id) ===
                String(
                    formData.lesson_id
                )
        );

    const existingExpectedOutputImageUrl = (() => {
    const path = formData.expected_output || "";

    if (
        path.startsWith("/uploads/exercises/") ||
        path.startsWith("http://") ||
        path.startsWith("https://")
    ) {
        return path.startsWith("http")
            ? path
            : `https://codelab-api-b0no.onrender.com${path}`;
    }

    return "";
})();

const currentExpectedOutputImageUrl =
    imagePreviewUrl ||
    (
        !removeExpectedOutputImage
            ? existingExpectedOutputImageUrl
            : ""
    );


    /* =====================================================
       SAVE EXERCISE
    ===================================================== */

    const saveExercise =
        async () => {

            try {

                if (lessonIsLocked && (!lockedLesson || String(formData.lesson_id) !== String(lockedLessonId))) {
                    window.alert("ข้อมูลบทเรียนไม่ตรงกับรายการตรวจสอบ กรุณากลับไปเปิดฟอร์มจากรายการนั้นอีกครั้ง");
                    return;
                }
                setSaving(true);

                let url =
                    "https://codelab-api-b0no.onrender.com/api/admin/exercises";

                let method = "POST";

                if (editingExercise) {

                    url =
                        `https://codelab-api-b0no.onrender.com/api/admin/exercises/${editingExercise.id}`;

                    method = "PUT";

                }

                
const payload = new FormData();

payload.append("lesson_id", String(formData.lesson_id));
payload.append("type", formData.type);
payload.append("question", formData.question);
payload.append("hint", formData.hint || "");
payload.append("starter_code", formData.starter_code ?? "");
payload.append("starter_html", String(selectedLanguage).toLowerCase() === "css" ? formData.starter_html ?? "" : "");

payload.append(
    "time_limit",
    formData.type === "challenge"
        ? String(formData.time_limit || "")
        : ""
);

// หากผู้ใช้เลือกรูปใหม่ ให้แนบไฟล์ไปด้วย
if (selectedImage) {
    payload.append("expected_output_image", selectedImage);
}

// หากผู้ใช้สั่งลบรูปเดิม ให้ส่ง flag ไปให้ Backend
if (removeExpectedOutputImage) {
    payload.append("remove_expected_output_image", "true");
}

const response = await fetch(url, {
    method,
    body: payload
});


                

                const data =
                    await response.json();

                if (!response.ok) {

                    console.error(
                        "บันทึกแบบฝึกหัดไม่สำเร็จ:",
                        data
                    );

                    return;

                }

                resetForm();

                if (loadExercises) {

                    loadExercises();

                }

            } catch (err) {

                console.error(
                    "เกิดข้อผิดพลาดในการบันทึกแบบฝึกหัด:",
                    err
                );

            } finally {

                setSaving(false);

            }

        };


    /* =====================================================
       PREVIEW
    ===================================================== */

    const handlePreview = () => {

        if (
            !formData.lesson_id ||
            !formData.question
                .replace(
                    /<[^>]*>/g,
                    ""
                )
                .trim()
        ) {

            return;

        }

        setShowPreview(true);

    };


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div
            className="exf"
            data-theme={theme}
        >

            <style>{css}</style>


            {/* =====================================================
                HEADER
            ===================================================== */}

            {showHeader && (
            <div className="exf-head">

                <div className="exf-head-left">

                    <div className="exf-head-ico">
                        <Icon size={24}>{I.pencil}</Icon>
                    </div>

                    <div>

                        <h1>

                            {editingExercise
                                ? "แก้ไขแบบฝึกหัด"
                                : "เพิ่มแบบฝึกหัด"}

                        </h1>

                        <p>

                            กรอกข้อมูล โจทย์ คำใบ้ และผลลัพธ์ที่คาดหวังของแบบฝึกหัด

                        </p>

                    </div>

                </div>


                {editingExercise && (

                    <button
                        type="button"
                        onClick={resetForm}
                        className="exf-btn soft"
                    >

                        ยกเลิกการแก้ไข

                    </button>

                )}


            </div>
            )}


            {!showHeader && editingExercise && (
                <div className="exf-edit-actions"><button type="button" onClick={resetForm} className="exf-btn soft">ยกเลิกการแก้ไข</button></div>
            )}

            {/* =====================================================
                SECTION 1
            ===================================================== */}

            <div className="exf-card raise">

                <div className="exf-card-head">

                    <span className="exf-step">
                        1
                    </span>

                    <div>

                        <h2>
                            ข้อมูลแบบฝึกหัด
                        </h2>

                        <p>
                            เลือกภาษา บทเรียน และประเภทของแบบฝึกหัด
                        </p>

                    </div>

                </div>


                <div className="exf-card-body">

                    <div className="exf-grid">

                        {/* LANGUAGE */}

                        <div className="exf-field">

                            <label className="exf-label">

                                ภาษา{" "}

                                <span className="exf-req">
                                    *
                                </span>

                            </label>

                            <Dropdown
                                disabled={lessonIsLocked}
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


                        {/* LESSON */}

                        <div className="exf-field">

                            <label className="exf-label">

                                บทเรียน{" "}

                                <span className="exf-req">
                                    *
                                </span>

                            </label>

                            <Dropdown
                                value={
                                    formData.lesson_id
                                }
                                onChange={(value) =>
                                    updateField(
                                        "lesson_id",
                                        String(value)
                                    )
                                }
                                options={
                                    lessonOptions
                                }
                                placeholder={
                                    selectedLanguage
                                        ? "-- เลือกบทเรียน --"
                                        : "กรุณาเลือกภาษาก่อน"
                                }
                                emptyText="ไม่พบบทเรียนสำหรับภาษานี้"
                                disabled={
                                    !selectedLanguage || lessonIsLocked
                                }
                            />
                            {lessonIsLocked && <p role="note" style={{ marginTop: 8, fontSize: 13 }}>
                                บทเรียนถูกล็อกจากรายการตรวจสอบ: {lockedLesson?.title || "กำลังโหลดข้อมูลบทเรียน"}
                            </p>}

                        </div>


                        {/* TYPE */}

                        <div className="exf-field">

                            <label className="exf-label">

                                ประเภทแบบฝึกหัด

                            </label>

                            <Dropdown
                                value={
                                    formData.type
                                }
                                onChange={
                                    handleTypeChange
                                }
                                options={
                                    TYPE_OPTIONS
                                }
                                placeholder="-- เลือกประเภท --"
                            />

                        </div>

                    </div>

                </div>

            </div>


            {/* =====================================================
                SECTION 2
            ===================================================== */}

            <div className="exf-card">

                <div className="exf-card-head">

                    <span className="exf-step">
                        2
                    </span>

                    <div>

                        <h2>
                            โจทย์แบบฝึกหัด
                        </h2>

                        <p>
                            เขียนโจทย์ที่ผู้เรียนจะเห็น สามารถจัดรูปแบบข้อความได้
                        </p>

                    </div>

                </div>


                <div className="exf-card-body">

                    <div className="exf-field">

                        <label className="exf-label">

                            โจทย์{" "}

                            <span className="exf-req">
                                *
                            </span>

                        </label>

                        <RichTextEditor
                            value={
                                formData.question
                            }
                            onChange={(value) =>
                                updateField(
                                    "question",
                                    value
                                )
                            }
                        />

                    </div>

                </div>

            </div>


            {/* =====================================================
                SECTION 3
            ===================================================== */}

            <section className="exf-card" aria-label="โค้ดตั้งต้นของแบบฝึกหัด">
                <div className="exf-card-head"><div><h2>โค้ดตั้งต้น</h2><p>กำหนดโค้ดที่ผู้เรียนจะเห็นเมื่อเริ่มทำโจทย์นี้</p></div></div>
                <div className="exf-card-body exf-starters">
                    {String(selectedLanguage).toLowerCase() === "css" && <div className="exf-field">
                        <label className="exf-label" htmlFor="exercise-starter-html">HTML ประกอบสำหรับโจทย์ CSS (ผู้เรียนแก้ไขไม่ได้)</label>
                        <textarea id="exercise-starter-html" className="exf-starter-code" value={formData.starter_html ?? ""}
                            onChange={event => updateField("starter_html", event.target.value)} rows={8} spellCheck={false}
                            placeholder={'<div class="box">ข้อความตัวอย่าง</div>'} />
                        <span className="exf-help">HTML นี้ใช้แสดงผลร่วมกับ CSS ที่ผู้เรียนเขียน โดยส่งตรวจเฉพาะ CSS เหมือนเดิม</span>
                    </div>}
                    <div className="exf-field">
                        <label className="exf-label" htmlFor="exercise-starter-code">โค้ด {selectedLanguage || "ของภาษาแบบฝึกหัด"} ตั้งต้น (ไม่บังคับ)</label>
                        <textarea id="exercise-starter-code" className="exf-starter-code" value={formData.starter_code ?? ""}
                            onChange={event => updateField("starter_code", event.target.value)} rows={10} spellCheck={false}
                            placeholder={String(selectedLanguage).toLowerCase() === "css" ? ".box {\n  /* เขียน CSS ที่นี่ */\n}" : String(selectedLanguage).toLowerCase() === "javascript" ? "// เขียน JavaScript ที่นี่" : "<!-- เขียน HTML ที่นี่ -->"} />
                        <span className="exf-help">เว้นว่างเพื่อให้ผู้เรียนเริ่มจากช่องว่าง โค้ดตั้งต้นจะไม่เขียนทับโค้ดที่ผู้เรียนเคยส่งตรวจไว้</span>
                    </div>
                </div>
            </section>

            <div className="exf-card">

                <div className="exf-card-head">

                    <span className="exf-step">
                        3
                    </span>

                    <div>

                        <h2>
                            คำใบ้และเวลา
                        </h2>

                        <p>
                            กำหนดคำใบ้สำหรับผู้เรียนและเวลาสำหรับ Challenge
                        </p>

                    </div>

                </div>


                <div className="exf-card-body">

                    <div className="exf-grid two">

                        {/* HINT */}

                        <div className="exf-field exf-full">

                            <label className="exf-label">
                                คำใบ้ (Hint)
                            </label>

                            <RichTextEditor
                                value={
                                    formData.hint
                                }
                                onChange={(value) =>
                                    updateField(
                                        "hint",
                                        value
                                    )
                                }
                            />

                        </div>


                        {/* TIME LIMIT */}

                        <div className="exf-field">

                            <label className="exf-label">

                                จำกัดเวลา (วินาที)

                            </label>

                            <input
                                type="number"
                                min="0"
                                value={
                                    formData.time_limit
                                }
                                onChange={(event) =>
                                    updateField(
                                        "time_limit",
                                        event.target.value
                                    )
                                }
                                disabled={
                                    formData.type !==
                                    "challenge"
                                }
                                placeholder={
                                    formData.type ===
                                    "challenge"
                                        ? "เช่น 60"
                                        : "ใช้ได้เฉพาะ Challenge"
                                }
                                className="exf-input"
                            />

                            <span className="exf-help">

                                หากเลือก Basic ระบบจะไม่บันทึกค่าจำกัดเวลา

                            </span>

                        </div>

                    </div>

                </div>

            </div>


            {/* =====================================================
                SECTION 4
            ===================================================== */}

            <div className="exf-card">

                <div className="exf-card-head">

                    <span className="exf-step">
                        4
                    </span>

                    <div>

                        <h2>
                            ผลลัพธ์ที่คาดหวัง
                        </h2>

                        <p>
                            แนบรูปภาพตัวอย่างผลลัพธ์ที่ต้องการให้ผู้เรียนเห็น (ไม่บังคับ)
                        </p>

                    </div>

                </div>


                
<div className="exf-card-body">
    <div className="exf-field">
        <label className="exf-label">
            รูปภาพผลลัพธ์ที่คาดหวัง (Expected Output)
        </label>

        <span className="exf-help">
            ไม่จำเป็นต้องแนบรูปภาพ รองรับ JPG, PNG, WEBP และ GIF
            ขนาดไม่เกิน 5 MB
        </span>

        <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            className="exf-input"
        />

        {(() => {
            const oldPath = formData.expected_output || "";

            const isImagePath =
                oldPath.startsWith("/uploads/exercises/") ||
                oldPath.startsWith("http://") ||
                oldPath.startsWith("https://");

            const oldImageUrl = oldPath.startsWith("http")
                ? oldPath
                : `https://codelab-api-b0no.onrender.com${oldPath}`;

            const previewUrl =
                imagePreviewUrl ||
                (
                    !removeExpectedOutputImage && isImagePath
                        ? oldImageUrl
                        : ""
                );

            if (!previewUrl) {
                return null;
            }

            return (
                <div className="exf-image-preview">
                    <img
                        src={previewUrl}
                        alt="ตัวอย่างรูปภาพผลลัพธ์ที่คาดหวัง"
                    />

                    <div className="exf-image-actions">
                        <label className="exf-btn soft exf-image-change">
                            เปลี่ยนรูปภาพ
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={handleImageChange}
                                hidden
                            />
                        </label>

                        <button
                            type="button"
                            className="exf-btn soft"
                            onClick={handleRemoveImage}
                        >
                            ลบรูปภาพ
                        </button>
                    </div>
                </div>
            );
        })()}

        {!imagePreviewUrl &&
            (
                removeExpectedOutputImage ||
                !formData.expected_output ||
                !(
                    formData.expected_output.startsWith("/uploads/exercises/") ||
                    formData.expected_output.startsWith("http://") ||
                    formData.expected_output.startsWith("https://")
                )
            ) && (
                <div className="exf-empty">
                    ยังไม่ได้แนบรูปภาพผลลัพธ์ที่คาดหวัง
                </div>
            )}
    </div>
</div>


            </div>


            {/* =====================================================
                BUTTONS
            ===================================================== */}

            <div className="exf-footer">

                <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="exf-btn soft"
                >

                    ยกเลิก

                </button>


                <button
                    type="button"
                    onClick={handlePreview}
                    disabled={
                        saving ||
                        !formData.lesson_id ||
                        !formData.question
                            .replace(
                                /<[^>]*>/g,
                                ""
                            )
                            .trim()
                    }
                    className="exf-btn primary"
                >

                    <Icon>{I.search}</Icon>

                    ตรวจสอบและบันทึก

                </button>

            </div>


            {/* =====================================================
                PREVIEW MODAL
            ===================================================== */}

            {showPreview && (

                <div className="exf-overlay">

                    <div className="exf-modal">

                        {/* HEADER */}

                        <div className="exf-modal-head">

                            <div>

                                <h3>

                                    ตรวจสอบข้อมูลก่อนบันทึก

                                </h3>

                                <p>

                                    กรุณาตรวจสอบข้อมูลแบบฝึกหัดให้เรียบร้อยก่อนยืนยัน

                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={() =>
                                    !saving &&
                                    setShowPreview(false)
                                }
                                className="exf-iconbtn"
                                aria-label="ปิด"
                            >

                                <Icon>{I.close}</Icon>

                            </button>

                        </div>


                        {/* BODY */}

                        <div className="exf-modal-body">

                            {/* SUMMARY */}

                            <div className="exf-summary">

                                <div className="exf-summary-box">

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


                                <div className="exf-summary-box">

                                    <span className="l">
                                        บทเรียน
                                    </span>

                                    <span className="v">

                                        {
                                            selectedLesson?.title ||
                                            "-"
                                        }

                                    </span>

                                </div>


                                <div className="exf-summary-box">

                                    <span className="l">
                                        ประเภท
                                    </span>

                                    <span className="v">

                                        {
                                            formData.type ===
                                                "challenge"
                                                ? "ท้าทาย (Challenge)"
                                                : "พื้นฐาน (Basic)"
                                        }

                                    </span>

                                </div>


                                <div className="exf-summary-box">

                                    <span className="l">
                                        จำกัดเวลา
                                    </span>

                                    <span className="v">

                                        {
                                            formData.type ===
                                                "challenge" &&
                                            formData.time_limit
                                                ? `${formData.time_limit} วินาที`
                                                : "ไม่จำกัดเวลา"
                                        }

                                    </span>

                                </div>

                            </div>


                            {/* QUESTION */}

                            <div className="exf-prev">

                                <span className="exf-prev-label">

                                    โจทย์แบบฝึกหัด

                                </span>

                                <div
                                    className="exf-view"
                                    dangerouslySetInnerHTML={{
                                        __html:
                                            formData.question ||
                                            "<p>-</p>"
                                    }}
                                />

                            </div>


                            <div className="exf-prev">
                                <span className="exf-prev-label">โค้ดตั้งต้น</span>
                                {String(selectedLanguage).toLowerCase() === "css" && <><p>HTML ประกอบ (อ่านอย่างเดียว)</p><pre className="exf-starter-preview">{formData.starter_html || "(ไม่ได้กำหนด HTML)"}</pre></>}
                                <p>{selectedLanguage || "โค้ด"}</p><pre className="exf-starter-preview">{formData.starter_code || "(เริ่มจากช่องว่าง)"}</pre>
                            </div>

                            {/* HINT */}

                            <div className="exf-prev">

                                <span className="exf-prev-label">

                                    คำใบ้

                                </span>


                                {formData.hint ? (

                                    <div
                                        className="exf-view"
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                formData.hint
                                        }}
                                    />

                                ) : (

                                    <div className="exf-empty">

                                        ไม่มีคำใบ้

                                    </div>

                                )}

                            </div>


                            {/* EXPECTED OUTPUT */}

                            <div className="exf-prev">

                                <span className="exf-prev-label">

                                   รูปภาพผลลัพธ์ที่คาดหวัง

                                </span>


                                {currentExpectedOutputImageUrl ? (
    <img
        src={currentExpectedOutputImageUrl}
        alt="ตัวอย่างรูปภาพผลลัพธ์ที่คาดหวัง"
        className="exf-modal-image"
    />
) : (
    <div className="exf-empty">
        ยังไม่ได้แนบรูปภาพผลลัพธ์ที่คาดหวัง
    </div>
)}

                            </div>

                        </div>


                        {/* FOOTER */}

                        <div className="exf-modal-foot">

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPreview(false)
                                }
                                disabled={saving}
                                className="exf-btn soft"
                            >

                                <Icon>{I.back}</Icon>

                                กลับไปแก้ไข

                            </button>


                            <button
                                type="button"
                                onClick={
                                    saveExercise
                                }
                                disabled={
                                    saving
                                }
                                className="exf-btn primary"
                            >

                                {saving
                                    ? "กำลังบันทึกข้อมูล..."
                                    : (
                                        <>
                                            <Icon>{I.check}</Icon>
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


export default ExerciseForm;