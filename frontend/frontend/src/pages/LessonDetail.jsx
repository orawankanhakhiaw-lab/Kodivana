
import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Editor from "@monaco-editor/react";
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
    back: <path d="M19 12H5m6 6-6-6 6-6" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />,
    moon: (
        <path d="M21 12.8A9 9 0 0 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    ),
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </>
    ),
    list: (
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    lock: (
        <>
            <rect x="4" y="11" width="16" height="10" rx="3" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
    ),
    image: (
        <>
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="m21 16-5-5-8 8" />
        </>
    ),
};
const API = API_BASE_URL;
const categoryNames = { 1: "HTML", 2: "CSS", 3: "JavaScript" };
function installExampleConsole(source, runSource, config) {
    let promptIndex = 0;
    const eventHistory = [];
    const pending = {};
    const send = (type, data = {}) => parent.postMessage({ channel: 'lesson-preview', token: config.token, type, ...data }, '*');
    const format = value => {
        if (typeof value === 'string') return value;
        if (value instanceof Error) return value.name + ': ' + value.message;
        if (value === undefined) return 'undefined';
        try {
            const seen = new WeakSet();
            return JSON.stringify(value, (key, item) => {
                if (typeof item === 'bigint') return String(item) + 'n';
                if (item && typeof item === 'object') {
                    if (seen.has(item)) return '[Circular]';
                    seen.add(item);
                }
                return item;
            }, 2) ?? String(value);
        } catch { return String(value); }
    };
    const write = (level, values) => send('console', { level, text: values.map(format).join(' ') });
    for (const level of ['log', 'info', 'warn', 'error', 'debug']) console[level] = (...values) => write(level, values);
    console.clear = () => send('clear');
    window.prompt = (message = '', defaultValue = '') => {
        const index = promptIndex++;
        if (index < config.answers.length) return config.answers[index];
        send('prompt', { index, message: String(message), defaultValue: String(defaultValue), events: [...eventHistory] });
        throw pending;
    };
    window.addEventListener('error', event => {
        if (event.error === pending) { event.preventDefault(); return; }
        write('error', [event.message || 'เกิดข้อผิดพลาด']);
    });
    window.addEventListener('unhandledrejection', event => {
        if (event.reason === pending) { event.preventDefault(); return; }
        write('error', ['Unhandled promise rejection:', event.reason]);
    });
    const pathFor = element => {
        const path = [];
        while (element && element !== document.body) {
            const parent = element.parentElement;
            if (!parent) return null;
            path.unshift(Array.prototype.indexOf.call(parent.children, element));
            element = parent;
        }
        return element === document.body ? path : null;
    };
    document.addEventListener('click', event => {
        const target = event.target.closest?.('button,input,a,select,textarea') || event.target;
        const path = pathFor(target);
        if (!path) return;
        // Snapshot form values for examples that read input before calling prompt.
        const values = Array.from(document.querySelectorAll('input,textarea,select')).map(element => ({ path: pathFor(element), value: element.value, checked: element.checked }));
        eventHistory.push({ path, values });
    }, true);
    const mount = () => {
        try {
            if (runSource) (0, eval)(source);
            for (const saved of config.events) {
                for (const item of saved.values || []) {
                    let field = document.body;
                    for (const index of item.path || []) field = field?.children[index];
                    if (field) { field.value = item.value; if ('checked' in field) field.checked = item.checked; }
                }
                let target = document.body;
                for (const index of saved.path) target = target?.children[index];
                target?.click();
            }
        } catch (error) {
            if (error !== pending) write('error', [error]);
        }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
    else mount();
}

// แสดงผลตัวอย่างภายใน iframe แยกจากหน้าเว็บไซต์หลัก
const previewDocument = (source, categoryId, exampleHtml = "", config = { token: "", answers: [], events: [] }) => {
    const code = String(source || "");
    const safeString = JSON.stringify(code).replace(/</g, "\\u003c");
    const previewOrigin = new URL(API || window.location.origin).origin;
    const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src http: https: data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri ${previewOrigin}"><base href="${previewOrigin}/"><script>document.addEventListener('click',function(event){const anchor=event.target.closest?.('a[href]');if(!anchor||event.defaultPrevented||anchor.hasAttribute('download'))return;const raw=anchor.getAttribute('href').trim();if(!raw||raw.startsWith('#'))return;let url;try{url=new URL(raw,document.baseURI)}catch{return}if(!['http:','https:'].includes(url.protocol))return;anchor.target='_blank';anchor.rel='noopener noreferrer';},true);</script><script>window.alert=function(message){const previous=document.activeElement;const box=document.createElement('dialog');const text=document.createElement('p');const ok=document.createElement('button');text.textContent=String(message);ok.textContent='ตกลง';box.style.cssText='max-width: min(360px,80vw);padding:24px;border:1px solid #555;border-radius:14px;background:#fff;color:#202020;font:16px/1.6 sans-serif;overflow-wrap:anywhere';ok.style.cssText='padding:8px 22px;cursor:pointer';box.append(text,ok);document.body.appendChild(box);const close=()=>{box.close();box.remove();previous?.focus()};ok.onclick=close;box.addEventListener('cancel',event=>{event.preventDefault();close()});box.showModal();ok.focus()};</script>`;
    if (Number(categoryId) === 2) {
        const html = String(exampleHtml || "");
        if (!html.trim()) return "";
        const applyCss = `<script>const style=document.createElement('style');style.textContent=${safeString};document.head.appendChild(style);</script>`;
        const head = policy + applyCss;
        if (/<head(?:\s[^>]*)?>/i.test(html)) {
            return html.replace(/<head(?:\s[^>]*)?>/i, match => match + head);
        }
        if (/<html(?:\s[^>]*)?>/i.test(html)) {
            return html.replace(/<html(?:\s[^>]*)?>/i, match => match + `<head>${head}</head>`);
        }
        return `<!doctype html><html><head>${head}</head><body>${html}</body></html>`;
    }
    if (Number(categoryId) === 3) {
        // Keep existing complete HTML examples working; new examples use separate HTML + JS.
        const legacyHtml = !String(exampleHtml || "").trim() && /^\s*(?:<!doctype\s+html|<html|<head|<body)/i.test(code);
        const html = legacyHtml ? code : String(exampleHtml || "");
        const consoleScript = `<script>(${installExampleConsole.toString()})(${safeString},${!legacyHtml},${JSON.stringify(config).replace(/</g, "\\u003c")});</script>`;
        const head = policy + consoleScript;
        if (/<head(?:\s[^>]*)?>/i.test(html)) return html.replace(/<head(?:\s[^>]*)?>/i, match => match + head);
        if (/<html(?:\s[^>]*)?>/i.test(html)) return html.replace(/<html(?:\s[^>]*)?>/i, match => match + `<head>${head}</head>`);
        return `<!doctype html><html><head>${head}</head><body>${html}</body></html>`;
    }
    if (/<head(?:\s[^>]*)?>/i.test(code)) return code.replace(/<head(?:\s[^>]*)?>/i, match => match + policy);
    if (/<html(?:\s[^>]*)?>/i.test(code)) return code.replace(/<html(?:\s[^>]*)?>/i, match => match + `<head>${policy}</head>`);
    return `<!doctype html><html><head>${policy}</head><body>${code}</body></html>`;
};

function LessonCodeExample({ code, html = "", categoryId, index }) {
    const [fontSize, setFontSize] = useState(15);
    const frameRef = useRef(null);
    const resultDialogRef = useRef(null);
    const resultExpandButtonRef = useRef(null);
    const [resultExpanded, setResultExpanded] = useState(false);
    const openResult = () => {
        resultDialogRef.current?.showModal();
        setResultExpanded(true);
    };
    const onResultClose = () => {
        setResultExpanded(false);
        resultExpandButtonRef.current?.focus();
    };
    const promptInputRef = useRef(null);
    const [resultTab, setResultTab] = useState(Number(categoryId) === 3 && !String(html).trim() ? "console" : "web");
    const [logs, setLogs] = useState([]);
    const [request, setRequest] = useState(null);
    const [answer, setAnswer] = useState("");
    const [execution, setExecution] = useState({ token: `example-${index}-${Math.random().toString(36).slice(2)}`, answers: [], events: [] });
    useEffect(() => {
        const receive = event => {
            const data = event.data;
            if (event.source !== frameRef.current?.contentWindow || data?.channel !== "lesson-preview" || data.token !== execution.token) return;
            if (data.type === "console" && typeof data.text === "string") {
                setLogs(items => [...items.slice(-299), { level: ["log", "info", "warn", "error", "debug"].includes(data.level) ? data.level : "log", text: data.text }]);
            } else if (data.type === "clear") setLogs([]);
            else if (data.type === "prompt" && Number.isInteger(data.index) && data.index === execution.answers.length) {
                setResultTab("web");
                setRequest(data);
                setAnswer(data.defaultValue || "");
            }
        };
        window.addEventListener("message", receive);
        return () => window.removeEventListener("message", receive);
    }, [execution]);
    useEffect(() => {
        if (request) promptInputRef.current?.focus({ preventScroll: true });
    }, [request]);
    const resolvePrompt = value => {
        if (!request) return;
        const events = Array.isArray(request.events) ? request.events : [];
        setLogs([]);
        setExecution(previous => ({ ...previous, token: `example-${index}-${Math.random().toString(36).slice(2)}`, answers: [...previous.answers, value], events }));
        setRequest(null);
    };
    const restart = () => {
        setLogs([]); setRequest(null);
        setExecution({ token: `example-${index}-${Math.random().toString(36).slice(2)}`, answers: [], events: [] });
    };
    const dialogRef = useRef(null);
    const expandButtonRef = useRef(null);
    const codeOptions = {
        readOnly: true, domReadOnly: true, minimap: { enabled: false },
        fontFamily: "Consolas, 'Courier New', monospace", fontSize,
        lineHeight: Math.round(fontSize * 1.7), scrollBeyondLastLine: false,
        wordWrap: "off", automaticLayout: true, padding: { top: 16, bottom: 16 },
        scrollbar: { horizontalScrollbarSize: 8, verticalScrollbarSize: 8 },
    };
    const fontControls = <>
        <button type="button" aria-label="ลดขนาดตัวอักษรโค้ด" disabled={fontSize <= 12} onClick={() => setFontSize(size => Math.max(12, size - 1))}>A−</button>
        <span aria-live="polite">{fontSize}px</span>
        <button type="button" aria-label="เพิ่มขนาดตัวอักษรโค้ด" disabled={fontSize >= 28} onClick={() => setFontSize(size => Math.min(28, size + 1))}>A+</button>
    </>;
    const isCss = Number(categoryId) === 2;
    const isJs = Number(categoryId) === 3;
    const hasHtmlTab = isCss || isJs;
    const sourceTab = isCss ? "css" : "javascript";
    const tabs = ["html", sourceTab];
    const [tab, setTab] = useState(sourceTab);
    const tabId = `lesson-example-${index}`;
    const activeCode = hasHtmlTab && tab === "html" ? String(html || "") : String(code || "");
    const editorLanguage = hasHtmlTab ? (tab === "html" ? "html" : sourceTab) : ({ 1: "html", 3: "javascript" }[Number(categoryId)] || "plaintext");
    const height = Math.min(Math.max(activeCode.split("\n").length * Math.round(fontSize * 1.7) + 32, 250), 552);
    const canPreview = !isCss || Boolean(String(html || "").trim());
    return (
        <div className="ld-example">
            <div className="ld-live-example">
                <div className="ld-codebox ld-codebox-dark">
                    <div className="ld-code-controls">
                        {fontControls}
                        <button ref={expandButtonRef} type="button" className="ld-code-expand" onClick={() => dialogRef.current?.showModal()}>⛶ ขยายโค้ด</button>
                    </div>
                    {hasHtmlTab ? (
                        <div className="ld-example-tabs" role="tablist" aria-label={`โค้ดตัวอย่างชุดที่ ${index + 1}`}>
                            {tabs.map((key, keyIndex) => (
                                <button key={key} type="button" role="tab"
                                    id={`${tabId}-tab-${key}`} aria-controls={`${tabId}-code`}
                                    aria-selected={tab === key} tabIndex={tab === key ? 0 : -1}
                                    onClick={() => setTab(key)}
                                    onKeyDown={event => {
                                        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                                        event.preventDefault();
                                        const next = event.key === "Home" ? "html" : event.key === "End" ? sourceTab : tabs[1 - keyIndex];
                                        setTab(next);
                                        document.getElementById(`${tabId}-tab-${next}`)?.focus();
                                    }}
                                >{key.toUpperCase()}</button>
                            ))}
                        </div>
                    ) : null}
                    <div id={`${tabId}-code`} role={hasHtmlTab ? "tabpanel" : undefined}
                        aria-labelledby={hasHtmlTab ? `${tabId}-tab-${tab}` : undefined}>
                        <Editor height={`${height}px`} language={editorLanguage} value={activeCode}
                            theme="vs-dark"
                            loading={<div className="ld-editor-loading">กำลังโหลดตัวอย่างโค้ด...</div>}
                            options={{ ...codeOptions, ariaLabel: `ตัวอย่างโค้ด ${editorLanguage}` }} />
                    </div>
                </div>
                <div className="ld-live-result">
                    <div className="ld-live-result-head">
                        <span id={`${tabId}-result-title`}>ผลลัพธ์อัตโนมัติ</span>
                        <button ref={resultExpandButtonRef} type="button" className="ld-result-expand"
                            aria-haspopup="dialog" aria-expanded={resultExpanded} onClick={openResult}>
                            <span aria-hidden="true">⛶</span> ขยายผลลัพธ์
                        </button>
                    </div>
                    <dialog ref={resultDialogRef} className="ld-result-dialog"
                        role={resultExpanded ? undefined : "presentation"}
                        aria-labelledby={resultExpanded ? `${tabId}-result-title-expanded` : undefined}
                        onClose={onResultClose}>
                        <div className="ld-code-controls ld-result-dialog-bar">
                            <strong id={`${tabId}-result-title-expanded`}>ผลลัพธ์อัตโนมัติ</strong>
                            <button type="button" autoFocus className="ld-code-expand"
                                onClick={() => resultDialogRef.current?.close()}>ย่อ / ปิด ✕</button>
                        </div>
                    {isJs && <div className="ld-result-tabs" role="tablist" aria-label="รูปแบบผลลัพธ์">
                        {["web", "console"].map((key, keyIndex) => <button type="button" role="tab" key={key}
                            id={`${tabId}-result-tab-${key}`} aria-controls={`${tabId}-result-${key}`}
                            aria-selected={resultTab === key} tabIndex={resultTab === key ? 0 : -1}
                            onClick={() => setResultTab(key)} onKeyDown={event => {
                                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                                event.preventDefault();
                                const next = event.key === "Home" ? "web" : event.key === "End" ? "console" : ["web", "console"][1-keyIndex];
                                setResultTab(next); document.getElementById(`${tabId}-result-tab-${next}`)?.focus();
                            }}>{key === "web" ? "หน้าเว็บ" : "Console"}</button>)}
                    </div>}
                    <div className="ld-result-stage">
                    <div inert={Boolean(request)}>
                    <div id={`${tabId}-result-web`} role={isJs ? "tabpanel" : undefined}
                        aria-labelledby={isJs ? `${tabId}-result-tab-web` : undefined} hidden={isJs && resultTab !== "web"}>
                        {canPreview ? <iframe ref={frameRef} key={execution.token}
                            title={`ผลลัพธ์ตัวอย่างโค้ดชุดที่ ${index + 1}`}
                            className="ld-live-frame" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"
                            srcDoc={previewDocument(code, categoryId, html, execution)}
                        /> : <div className="ld-preview-empty">ตัวอย่างนี้ยังไม่มี HTML ประกอบ จึงยังไม่แสดงผลลัพธ์ของ CSS</div>}
                    </div>
                    {isJs && <div id={`${tabId}-result-console`} role="tabpanel" aria-labelledby={`${tabId}-result-tab-console`}
                        hidden={resultTab !== "console"}>
                        <div className="ld-console-actions">
                            <button type="button" onClick={() => setLogs([])}>ล้าง Console</button>
                            <button type="button" onClick={restart}>รันใหม่</button>
                        </div>
                        <div className="ld-console-output" role="log" aria-label="ข้อความ Console">
                            {logs.length ? logs.map((entry, position) => <pre key={position} className={`ld-console-${entry.level}`}>{entry.text}</pre>) : <p>ยังไม่มีข้อความจาก Console</p>}
                        </div>
                    </div>}
                    </div>
                    {request && <div className="ld-inline-prompt-backdrop">
                        <div className="ld-inline-prompt" role="dialog" aria-modal="false"
                            aria-labelledby={`${tabId}-prompt-title`} onKeyDown={event => {
                                if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); resolvePrompt(null); }
                            }}>
                            <form onSubmit={event => { event.preventDefault(); resolvePrompt(answer); }}>
                                <h3 id={`${tabId}-prompt-title`}>รับข้อมูล</h3>
                                <label htmlFor={`${tabId}-prompt-input`}>{request.message || "กรอกข้อมูล"}</label>
                                <input ref={promptInputRef} id={`${tabId}-prompt-input`} value={answer}
                                    onChange={event => setAnswer(event.target.value)} autoComplete="off" />
                                <div className="ld-inline-prompt-actions">
                                    <button type="button" onClick={() => resolvePrompt(null)}>ยกเลิก</button>
                                    <button type="submit">ตกลง</button>
                                </div>
                            </form>
                        </div>
                    </div>}
                    </div>
                    </dialog>
                </div>
            </div>
            <dialog ref={dialogRef} className="ld-code-dialog" aria-labelledby={`${tabId}-expanded-title`}
                onClose={() => expandButtonRef.current?.focus()}>
                <div className="ld-code-controls">
                    <strong id={`${tabId}-expanded-title`}>{editorLanguage.toUpperCase()} · ตัวอย่างโค้ด</strong>
                    {fontControls}
                    <button type="button" autoFocus className="ld-code-expand" onClick={() => dialogRef.current?.close()}>ย่อ / ปิด ✕</button>
                </div>
                <Editor height="calc(85dvh - 72px)" language={editorLanguage} value={activeCode} theme="vs-dark"
                    options={{ ...codeOptions, ariaLabel: `ตัวอย่างโค้ด ${editorLanguage} แบบขยาย` }} />
            </dialog>
        </div>
    );
}

/* ---------- Images ---------- */
function parseImages(value) {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === "object") {
        return value.url ? [value] : [];
    }
    if (typeof value !== "string" || !value.trim()) return [];
    const trimmed = value.trim();
    try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed;
        if (typeof parsed === "string") return [parsed];
        if (parsed && typeof parsed === "object" && parsed.url) {
            return [parsed];
        }
    } catch {
        // รองรับข้อมูลเดิมที่เก็บเป็น path รูปเดียว
    }
    return [trimmed];
}
function getImageUrl(image) {
    const path =
        image && typeof image === "object" ? image.url : image;
    if (typeof path !== "string" || !path.trim()) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return `${API}${path.startsWith("/") ? "" : "/"}${path}`;
}
function LessonImage({ image, alt }) {
    const [failed, setFailed] = useState(false);
    const src = getImageUrl(image);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFailed(false);
    }, [src]);
    const description =
        image &&
        typeof image === "object" &&
        typeof image.description === "string"
            ? image.description.trim()
            : "";
    return (
        <figure className="ld-figure">
            {src && !failed ? (
                <img
                    src={src}
                    alt={description || alt}
                    loading="lazy"
                    onError={() => setFailed(true)}
                />
            ) : (
                <div className="ld-no-image">
                    <Icon size={28}>{I.image}</Icon>
                    ไม่สามารถแสดงรูปภาพได้
                </div>
            )}
            {description && <figcaption>{description}</figcaption>}
        </figure>
    );
}
/* ---------- Minimal exercise button ---------- */
function ExerciseLaunchButton({ exercise, onLaunch, disabled }) {
    const navigate = useNavigate();
    const [launching, setLaunching] = useState(false);
    const timerRef = useRef(null);
    const challenge = /challenge/i.test(exercise.type || "");
    const label = challenge
        ? "แบบฝึกหัดท้าทาย"
        : "แบบฝึกหัดพื้นฐาน";
    const noteId = `exercise-note-${exercise.id}`;
    useEffect(() => {
        return () => window.clearTimeout(timerRef.current);
    }, []);
    function handleClick(event) {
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
        if (disabled || launching) return;
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        if (reducedMotion) {
            navigate(`/exercise/${exercise.id}`);
            return;
        }
        onLaunch(exercise.id);
        setLaunching(true);
        timerRef.current = window.setTimeout(() => {
            navigate(`/exercise/${exercise.id}`);
        }, 3000);
    }
    return (
        <div className="ld-exercise-option">
            <div className="ld-launch-slot">
                <Link
                    to={`/exercise/${exercise.id}`}
                    className={[
                        "ld-launch",
                        challenge ? "challenge" : "",
                        launching ? "is-launching" : "",
                        disabled ? "is-disabled" : "",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                    onClick={handleClick}
                    aria-label={
                        launching ? `กำลังเปิด${label}` : label
                    }
                    aria-describedby={noteId}
                    aria-disabled={disabled || launching}
                    tabIndex={disabled ? -1 : undefined}
                >
                    <span
                        className="ld-launch-surface"
                        aria-hidden="true"
                    />
                    <span className="ld-launch-label">
                        {label}
                    </span>
                    <span
                        className="ld-launch-progress"
                        aria-hidden="true"
                    />
                    <svg
                        className="ld-launch-check"
                        width="25"
                        height="30"
                        viewBox="0 0 25 30"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M2 19.2C5.9 23.6 9.4 28 9.4 28L23 2"
                            pathLength="1"
                        />
                    </svg>
                </Link>
                {launching && (
                    <span className="ld-sr-only" role="status">
                        กำลังเปิดหน้าแบบฝึกหัด
                    </span>
                )}
            </div>
            <p className="ld-exercise-note" id={noteId}>
                <strong>{label}</strong>
                <span>
                    {challenge
                        ? "**หมายเหตุ แบบฝึกนี้มีการจับเวลา"
                        : "**หมายเหตุ แบบฝึกนี้ไม่มีการจับเวลา"}
                </span>
            </p>
        </div>
    );
}
/* ---------- LessonDetail ---------- */
function LessonDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const pageContentRef = useRef(null);
    const [readingPage, setReadingPage] = useState({ lessonId: null, index: 0, direction: 1 });
    const [lesson, setLesson] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [exercises, setExercises] = useState([]);
    const [nextLesson, setNextLesson] = useState(null);
    const [progress, setProgress] = useState([]);
    const [accessChecking, setAccessChecking] = useState(true);
    const [isLessonLocked, setIsLessonLocked] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [launchingExerciseId, setLaunchingExerciseId] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(
        () => window.innerWidth > 1000
    );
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
    /* ---------- Theme ---------- */
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        try {
            localStorage.setItem("theme", theme);
        } catch {
            // เปลี่ยนโหมดได้แม้บันทึกการตั้งค่าไม่ได้
        }
    }, [theme]);
    /* ---------- Load lesson and check access ---------- */
    useEffect(() => {
        const controller = new AbortController();
        async function fetchJSON(path) {
            const response = await fetch(`${API}${path}`, {
                signal: controller.signal,
            });
            if (!response.ok) {
                const error = new Error("ไม่สามารถโหลดข้อมูลได้");
                error.status = response.status;
                throw error;
            }
            return response.json();
        }
        async function loadLesson() {
            setAccessChecking(true);
            setIsLessonLocked(false);
            setLoadError("");
            setLesson(null);
            setLessons([]);
            setExercises([]);
            setNextLesson(null);
            setProgress([]);
            setLaunchingExerciseId(null);
            try {
                let user = null;
                try {
                    user = JSON.parse(
                        localStorage.getItem("user") || "null"
                    );
                } catch {
                    user = null;
                }
                if (!user?.id) {
                    navigate("/login", { replace: true });
                    return;
                }
                const lessonData = await fetchJSON(
                    `/api/lessons/${id}`
                );
                if (!lessonData?.id) {
                    throw new Error("ไม่พบข้อมูลบทเรียน");
                }
                const [exerciseData, lessonsData, progressData] =
                    await Promise.all([
                        fetchJSON(`/api/lessons/${id}/exercises`),
                        fetchJSON(
                            `/api/categories/${lessonData.category_id}/lessons`
                        ),
                        fetchJSON(`/api/progress/${user.id}`),
                    ]);
                if (controller.signal.aborted) return;
                if (
                    !Array.isArray(exerciseData) ||
                    !Array.isArray(lessonsData)
                ) {
                    throw new Error("รูปแบบข้อมูลบทเรียนไม่ถูกต้อง");
                }
                const sortedLessons = [...lessonsData].sort(
                    (a, b) =>
                        Number(a.order_index || 0) -
                        Number(b.order_index || 0)
                );
                const userProgress = Array.isArray(progressData)
                    ? progressData
                    : Array.isArray(progressData?.progress)
                      ? progressData.progress
                      : null;
                if (!userProgress) {
                    throw new Error("ไม่สามารถตรวจสอบความคืบหน้าได้");
                }
                setLesson(lessonData);
                setExercises(exerciseData);
                setLessons(sortedLessons);
                setProgress(userProgress);
                const currentIndex = sortedLessons.findIndex(
                    (item) =>
                        Number(item.id) === Number(lessonData.id)
                );
                setNextLesson(
                    currentIndex >= 0
                        ? sortedLessons[currentIndex + 1] || null
                        : null
                );
                if (currentIndex <= 0) {
                    setIsLessonLocked(currentIndex === -1);
                    return;
                }
                const previousLessons = sortedLessons.slice(
                    0,
                    currentIndex
                );
                const countResults = await Promise.all(
                    previousLessons.map(async (item) => {
                        const data = await fetchJSON(
                            `/api/lessons/${item.id}/exercises`
                        );
                        if (!Array.isArray(data)) {
                            throw new Error(
                                "ไม่สามารถตรวจสอบแบบฝึกหัดได้"
                            );
                        }
                        return [Number(item.id), data.length];
                    })
                );
                if (controller.signal.aborted) return;
                const exerciseCounts = new Map(countResults);
                const previousWithExercise = [...previousLessons]
                    .reverse()
                    .find(
                        (item) =>
                            (exerciseCounts.get(Number(item.id)) || 0) > 0
                    );
                const previousCompleted =
                    !previousWithExercise ||
                    userProgress.some(
                        (item) =>
                            Number(item.lesson_id) ===
                                Number(previousWithExercise.id) &&
                            item.completed === true
                    );
                setIsLessonLocked(!previousCompleted);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Lesson Detail Error:", error);
                    setLoadError(
                        error.status === 404
                            ? "ไม่พบข้อมูลบทเรียนนี้"
                            : "ไม่สามารถโหลดบทเรียนหรือตรวจสอบสิทธิ์ได้ กรุณาลองรีเฟรชหน้าอีกครั้ง"
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setAccessChecking(false);
                }
            }
        }
        loadLesson();
        return () => controller.abort();
    }, [id, navigate]);
    const isLessonDone = (lessonId) =>
        progress.some(
            (item) =>
                Number(item.lesson_id) === Number(lessonId) &&
                item.completed === true
        );
    const isCurrentLessonCompleted = isLessonDone(id);
    const completedCount = lessons.filter((item) =>
        isLessonDone(item.id)
    ).length;
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "auto" });
    }, [id]);
    const languageName =
        categoryNames[Number(lesson?.category_id)] || "บทเรียน";
    const lessonContents = Array.isArray(lesson?.contents)
        ? [...lesson.contents].sort(
              (a, b) =>
                  Number(a.order_index || 0) -
                  Number(b.order_index || 0)
          )
        : [];
    const readingPageCount = Math.max(1, lessonContents.length);
    const hasPractice = exercises.length > 0;
    const basicExercise = exercises.find((exercise) => exercise.type === "basic");
    const savedExerciseResults = progress.find((item) => Number(item.lesson_id) === Number(id))?.submitted_codes;
    const hasPassedExercise = isCurrentLessonCompleted || exercises.some(
        (exercise) => savedExerciseResults?.[String(exercise.id)]?.passed === true
    );
    const directPractice = basicExercise && !hasPassedExercise;
    const pageCount = readingPageCount + Number(hasPractice && !directPractice);
    const pageIndex = readingPage.lessonId === id
        ? Math.min(readingPage.index, pageCount - 1)
        : 0;
    const isPracticePage = hasPractice && pageIndex === readingPageCount;

    const changeReadingPage = (index) => {
        setReadingPage({ lessonId: id, index, direction: index < pageIndex ? -1 : 1 });
        pageContentRef.current?.scrollTo({ top: 0 });
    };

    const stateMessage = loadError
        ? loadError
        : isLessonLocked
          ? "กรุณาเรียนและทำแบบฝึกหัดในบทเรียนก่อนหน้าให้เสร็จสิ้นก่อนเริ่มบทเรียนนี้"
          : "ไม่พบข้อมูลบทเรียน";
    const lessonTopbar = (
        <header className="ld-inline-topbar">
            <Link
                className="ld-inline-back"
                to="/user-home"
                aria-label="กลับหน้าหลัก"
                title="กลับหน้าหลัก"
            >
                <Icon size={18}>{I.back}</Icon>
            </Link>

            <nav className="ld-breadcrumb" aria-label="เส้นทางบทเรียน">
                <ol>
                    <li><Link to="/user-home">หน้าหลัก</Link></li>
                    <li><span>บทเรียน {languageName}</span></li>
                    <li aria-current="page" title={lesson?.title || "บทเรียน"}>
                        <span>{lesson?.title || "บทเรียน"}</span>
                    </li>
                </ol>
            </nav>

            <button
                type="button"
                className="ld-inline-theme"
                onClick={() => setTheme((current) =>
                    current === "dark" ? "light" : "dark"
                )}
                aria-label={isDark ? "เปลี่ยนเป็นโหมดกลางวัน" : "เปลี่ยนเป็นโหมดกลางคืน"}
                title={isDark ? "เปลี่ยนเป็นโหมดกลางวัน" : "เปลี่ยนเป็นโหมดกลางคืน"}
            >
                <img
                    className="ld-theme-image"
                    src={isDark
                        ? "/assets/icon/LessonDetail/sun.png"
                        : "/assets/icon/LessonDetail/moon.png"
                    }
                    alt=""
                />
            </button>
        </header>
    );

    return (
        <div className={`ld ld-v2 ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            {accessChecking ? (
                <main className="ld-state-layout">
                    <div className="ld-state-card" role="status">
                        {lessonTopbar}
                        <span className="ld-spinner" />
                        <p>กำลังโหลดบทเรียน...</p>
                    </div>
                </main>
            ) : loadError || isLessonLocked || !lesson ? (
                <main className="ld-state-layout">
                    <div className="ld-state-card">
                        {lessonTopbar}
                        <span className="ld-state-icon">
                            <Icon size={30}>
                                {isLessonLocked ? I.lock : I.list}
                            </Icon>
                        </span>
                        <h1>
                            {isLessonLocked
                                ? "บทเรียนนี้ถูกล็อกอยู่"
                                : "ยังเปิดบทเรียนไม่ได้"}
                        </h1>
                        <p role={loadError ? "alert" : undefined}>
                            {stateMessage}
                        </p>
                        <Link className="ld-simple-button" to="/user-home">
                            <Icon size={18}>{I.back}</Icon>
                            กลับหน้าหลัก
                        </Link>
                    </div>
                </main>
            ) : (
                <div className={`ld-body ${!isSidebarOpen ? "ld-sidebar-closed" : ""}`}>
                    {!isSidebarOpen && (
                        <button
                            id="ld-sidebar-reopen"
                            type="button"
                            className="ld-sidebar-reopen"
                            aria-label="แสดงรายการบทเรียน"
                            title="แสดงรายการบทเรียน"
                            aria-expanded={false}
                            aria-controls="ld-lesson-sidebar"
                            onClick={() => {
                                setIsSidebarOpen(true);
                                requestAnimationFrame(() => document.querySelector(".ld-sidebar-heading-toggle")?.focus({ preventScroll: true }));
                            }}
                        >
                            <Icon size={21}>{I.list}</Icon>
                        </button>
                    )}
                    <div className={`ld-layout ${!isSidebarOpen ? "collapsed" : ""}`}>
                        {/* ===== Sidebar ===== */}
                            <aside
                                className="ld-sidebar ld-card"
                                id="ld-lesson-sidebar"
                                aria-hidden={!isSidebarOpen}
                                inert={!isSidebarOpen}
                            >
                                <div className="ld-sidebar-heading">
                                    <div className="ld-sidebar-heading-info">
                                        <h2>บทเรียน {languageName}</h2>
                                        <p>
                                            เรียนแล้ว {completedCount} จาก{" "}
                                            {lessons.length} บทเรียน
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        className="ld-sidebar-heading-toggle"
                                        onClick={() => {
                                            setIsSidebarOpen(false);
                                            requestAnimationFrame(() => document.getElementById("ld-sidebar-reopen")?.focus({ preventScroll: true }));
                                        }}
                                        aria-expanded={isSidebarOpen}
                                        aria-controls="ld-lesson-sidebar"
                                        aria-label={isSidebarOpen ? "ซ่อนรายการบทเรียน" : "แสดงรายการบทเรียน"}
                                        title={isSidebarOpen ? "ซ่อนรายการบทเรียน" : "แสดงรายการบทเรียน"}
                                    >
                                        <Icon size={19}>{I.list}</Icon>
                                    </button>
                                </div>
                                <nav
                                    className="ld-lesson-list"
                                    id="ld-topic-list"
                                    aria-label="รายการบทเรียน"
                                >
                                    {lessons.map((item, index) => {
                                        const active =
                                            Number(item.id) ===
                                            Number(lesson.id);
                                        const done = isLessonDone(item.id);
                                        return (
                                            <Link
                                                key={item.id}
                                                to={`/lesson/${item.id}`}
                                                className={`ld-lesson-link ${
                                                    active ? "active" : ""
                                                }`}
                                                aria-current={
                                                    active ? "page" : undefined
                                                }
                                            >
                                                <span
                                                    className={`ld-lesson-number ${
                                                        done ? "done" : ""
                                                    }`}
                                                >
                                                    {done ? (
                                                        <Icon size={15}>
                                                            {I.check}
                                                        </Icon>
                                                    ) : (
                                                        index + 1
                                                    )}
                                                </span>
                                                <span>{item.title}</span>
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </aside>
                        {/* ===== Reading area ===== */}
                        <main className="ld-reading ld-card">
                            {lessonTopbar}
                            <h1 className="ld-sr-only">{lesson.title}</h1>
                            <div className="ld-page-content" ref={pageContentRef} tabIndex={0}
                                aria-label={isPracticePage ? "แบบฝึกหัด" : "เนื้อหาบทเรียน"}>
                            <div key={`${id}-${pageIndex}`} className="ld-page-slide"
                                style={{ "--ld-slide-offset": readingPage.direction < 0 ? "-22px" : "22px" }}>
                            {!isPracticePage && <article className="ld-article">
                                {lessonContents.map((contentItem, index) => {
                                    if (index !== pageIndex) return null;
                                    const images = parseImages(
                                        contentItem.example_image
                                    );
                                    return (
                                        <section
                                            className={`ld-content-block${contentItem.example_description && contentItem.example_description.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() ? " ld-has-description" : ""}`}
                                            key={contentItem.id || index}
                                        >
                                            <div
                                                className="ld-rich-content"
                                                dangerouslySetInnerHTML={{
                                                    __html:
                                                        contentItem.content || "",
                                                }}
                                            />
                                            {(contentItem.example_code || ([2, 3].includes(Number(lesson.category_id)) && contentItem.example_html)) && (
                                                <LessonCodeExample
                                                    key={`${lesson.id || id}-${contentItem.id || index}`}
                                                    code={contentItem.example_code || ""}
                                                    html={contentItem.example_html || ""}
                                                    categoryId={lesson.category_id}
                                                    isDark={isDark}
                                                    index={index}
                                                />
                                            )}
                                            {contentItem.example_description && contentItem.example_description !== "<p></p>" && (
                                                <div
                                                    className="ld-rich-content ld-example-description"
                                                    dangerouslySetInnerHTML={{ __html: contentItem.example_description }}
                                                />
                                            )}
                                            {images.length > 0 && (
                                                <div className="ld-example">
                                                    <h3 className="ld-subheading">
                                                        <span>
                                                            <Icon size={20}>
                                                                {I.image}
                                                            </Icon>
                                                        </span>
                                                        ตัวอย่างผลการรัน
                                                    </h3>
                                                    <div
                                                        className={`ld-images ${
                                                            images.length === 1
                                                                ? "single"
                                                                : ""
                                                        }`}
                                                    >
                                                        {images.map(
                                                            (image, imageIndex) => (
                                                                <LessonImage
                                                                    key={imageIndex}
                                                                    image={image}
                                                                    alt={`ตัวอย่างผลการรัน ชุดที่ ${
                                                                        index + 1
                                                                    } รูปที่ ${
                                                                        imageIndex + 1
                                                                    }`}
                                                                />
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </section>
                                    );
                                })}
                            </article>}
                            {isPracticePage && (
                                <section
                                    className="ld-practice"
                                    aria-labelledby="ld-practice-title"
                                >
                                    <h2 id="ld-practice-title">
                                        ลองนำสิ่งที่เรียนไปใช้กัน
                                    </h2>
                                    <p>
                                        เลือกแบบฝึกหัดเพื่อฝึกเขียนโค้ด
                                        และทบทวนความเข้าใจ
                                    </p>
                                    <div className="ld-exercise-list">
                                        {exercises.map((exercise) => (
                                            <ExerciseLaunchButton
                                                key={`${id}-${exercise.id}`}
                                                exercise={exercise}
                                                onLaunch={setLaunchingExerciseId}
                                                disabled={
                                                    launchingExerciseId !== null &&
                                                    launchingExerciseId !== exercise.id
                                                }
                                            />
                                        ))}
                                    </div>
                                </section>
                            )}
                            </div>
                            </div>
                            <nav className="ld-page-controls" aria-label="เปลี่ยนหน้าเนื้อหา">
                                <button type="button" disabled={pageIndex === 0}
                                    onClick={() => changeReadingPage(pageIndex - 1)}>
                                    ‹ ก่อนหน้า
                                </button>
                                <div className="ld-page-dots" role="status" aria-label={`หน้า ${pageIndex + 1} จาก ${pageCount}`}>
                                    <span className="ld-sr-only">หน้า {pageIndex + 1} จาก {pageCount}</span>
                                    {Array.from({ length: pageCount }, (_, index) => (
                                        <span key={index} aria-hidden="true" className={index === pageIndex ? "active" : ""} />
                                    ))}
                                </div>
                                {hasPractice && pageIndex === readingPageCount - 1 && directPractice ? (
                                    <Link className="ld-page-primary ld-page-practice" to={`/exercise/${basicExercise.id}`}>
                                        ทำแบบฝึกหัด
                                    </Link>
                                ) : pageIndex + 1 < pageCount ? (
                                    <button type="button"
                                        className={`ld-page-primary ${pageIndex === readingPageCount - 1 ? "ld-page-practice" : ""}`}
                                        onClick={() => changeReadingPage(pageIndex + 1)}>
                                        {pageIndex === readingPageCount - 1 ? "ทำแบบฝึกหัด" : "ถัดไป ›"}
                                    </button>
                                ) : nextLesson && isCurrentLessonCompleted ? (
                                    <Link className="ld-page-primary" to={`/lesson/${nextLesson.id}`}>
                                        บทเรียนถัดไป ›
                                    </Link>
                                ) : null}
                            </nav>
                        </main>
                    </div>
                </div>
            )}
        </div>
    );
}
/* ---------- Styles ---------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
body:has(.ld) { margin: 0; }
.ld,
.ld * {
    box-sizing: border-box;
}
.ld {
    --ink: #203a54;
    --muted: #556b80;
    --accent: #2865b5;
    --page: #eaf2f9;
    --card: #ffffff;
    --solid: #f5f8fc;
    --soft: #eaf1f9;
    --line: #dce5ee;
    --track: #dbe5ef;
    --nav: #f8fbff;
    --ease: cubic-bezier(.22,1,.36,1);
    min-height: 100vh;
    width: 100%;
    color: var(--ink);
    background: var(--page);
    font-family: 'Prompt', sans-serif;
    font-size: 16px;
    line-height: 1.85;
}
/*
 * โหมดอ่านกลางคืน:
 * พื้นหลังทึบ ไม่มี gradient / glow / backdrop blur
 * ข้อความสีเทาอ่อน ลดความจ้าจากสีขาวล้วน
 */
.ld.dark {
    --ink: #d4d9e1;
    --muted: #aab4c1;
    --accent: #abc0e3;
    --page: #171c24;
    --card: #202630;
    --solid: #252d39;
    --soft: #2b3543;
    --line: #36404d;
    --track: #35414e;
    --nav: #222a35;
}
.ld a { color: inherit; text-decoration: none; }
.ld button { font: inherit; cursor: pointer; }
.ld h1, .ld h2, .ld h3, .ld p { margin: 0; }
.ld h2, .ld h3 { font-weight: 500; }
.ld svg { flex-shrink: 0; }
.ld a, .ld button { -webkit-tap-highlight-color: transparent; }
.ld a:focus-visible,
.ld button:focus-visible {
    outline: 3px solid #d7a742;
    outline-offset: 4px;
}
.ld.dark,
.ld.dark * {
    text-shadow: none !important;
}
.ld-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
}
/* ---------- Navbar ---------- */
.ld-nav {
    position: fixed;
    top: 20px;
    left: 28px;
    right: 28px;
    z-index: 30;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 62px;
    padding: 8px 11px 8px 19px;
}
.ld.dark .ld-nav { box-shadow: none; }
.ld-brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 23px;
    font-weight: 600;
    letter-spacing: -.7px;
}
.ld-brand-mark {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 12px;
    color: var(--accent);
    background: var(--soft);
    transition: transform .3s var(--ease);
}
.ld-brand:hover .ld-brand-mark { transform: rotate(-6deg); }
.ld-nav-caption { color: var(--muted); font-size: 14px; }
.ld-nav-actions { display: flex; align-items: center; gap: 10px; }
.ld-back {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 13px;
    border-radius: 99px;
    color: var(--muted) !important;
    font-size: 14px;
    transition: background .2s;
}
.ld-back:hover { background: var(--soft); }
.ld-icon-button {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 41px;
    height: 41px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: var(--accent);
}
/* ---------- Compact layout below navbar ---------- */
.ld-body {
    padding: 98px 28px 110px;
}
.ld-layout {
    display: grid;
    grid-template-columns: 290px minmax(0,1fr);
    align-items: start;
    gap: 22px;
    max-width: 1440px;
    margin: 0 auto;
}
.ld-layout.collapsed {
    grid-template-columns: minmax(0,1fr);
}
.ld-card {
    border: 1px solid var(--line);
    border-radius: 23px;
    background: var(--card);
}
/* ---------- Sidebar ---------- */
.ld-sidebar {
    position: sticky;
    top: 98px;
    display: flex;
    flex-direction: column;
    max-height: calc(100svh - 116px);
    padding: 22px 15px 17px;
}
.ld-sidebar-heading {
    padding: 0 8px 18px;
    margin-bottom: 12px;
    border-bottom: 1px solid var(--line);
}
.ld-small-label {
    display: block;
    margin-bottom: 7px;
    color: var(--accent);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 1.4px;
}
.ld-sidebar-heading h2 { font-size: 21px; }
.ld-sidebar-heading p {
    margin-top: 5px;
    color: var(--muted);
    font-size: 13px;
}
.ld-lesson-list {
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--track) transparent;
}
.ld-lesson-link {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px;
    border-radius: 14px;
    font-size: 15px;
    line-height: 1.65;
    transition: background .2s;
}
.ld-lesson-link > span:last-child {
    min-width: 0;
    overflow-wrap: anywhere;
}
.ld-lesson-link:hover { background: var(--soft); }
.ld-lesson-link.active {
    color: #ffffff;
    background: #3069ac;
}
.ld.dark .ld-lesson-link.active {
    color: #e2e7ef;
    background: #3b526d;
}
.ld-lesson-number {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 31px;
    height: 31px;
    border-radius: 50%;
    color: var(--accent);
    background: var(--soft);
    font-size: 12px;
    font-weight: 500;
}
.ld-lesson-number.done {
    color: #29644e;
    background: #e0efe6;
}
.ld.dark .ld-lesson-number.done {
    color: #b5d8c3;
    background: #334d43;
}
.ld-lesson-link.active .ld-lesson-number {
    color: #2f5e95;
    background: #edf2f8;
}
.ld.dark .ld-lesson-link.active .ld-lesson-number {
    color: #d3dfed;
    background: #53677f;
}
/* ---------- Reading ---------- */
.ld-reading {
    position: relative;
    min-width: 0;
    min-height: calc(100svh - 116px);
    padding: 22px 36px 34px;
}
.ld-reading-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    padding-bottom: 18px;
    margin-bottom: 26px;
    border-bottom: 1px solid var(--line);
}
.ld-sidebar-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 39px;
    padding: 8px 12px;
    border: 0;
    border-radius: 99px;
    color: var(--accent);
    background: var(--soft);
    font-size: 13px !important;
}
.ld-reading-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--muted);
    font-size: 13px;
}
.ld-article {
    display: flex;
    flex-direction: column;
    gap: .85em;
}
.ld-content-block {
    display: flex;
    flex-direction: column;
    gap: .85em;
    min-width: 0;
}
.ld-content-block + .ld-content-block {
    padding-top: 0;
    border-top: none;
}
.ld-example {
    display: flex;
    flex-direction: column;
    gap: 15px;
}
.ld-subheading {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 17px;
}
.ld-subheading > span {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 11px;
    color: var(--accent);
    background: var(--soft);
}
/* ---------- Rich content ---------- */
.ld-rich-content {
    color: var(--ink);
    font-family: 'Prompt', sans-serif;
    font-size: 18px;
    line-height: 2;
    overflow-wrap: anywhere;
}
.ld-rich-content p { margin: .85em 0; }
.ld-rich-content > :first-child { margin-top: 0; }
.ld-rich-content > :last-child { margin-bottom: 0; }
.ld-rich-content h1,
.ld-rich-content h2,
.ld-rich-content h3,
.ld-rich-content h4 {
    margin: 1.3em 0 .6em;
    color: var(--ink);
    font-weight: 600;
    line-height: 1.65;
}
.ld-rich-content h1,
.ld-rich-content h2 { font-size: 1.5em; }
.ld-rich-content h3 { font-size: 1.25em; }
.ld-rich-content h4 { font-size: 1.1em; }
.ld-rich-content ul,
.ld-rich-content ol {
    margin: .8em 0;
    padding-left: 1.6em;
}
.ld-rich-content ul { list-style: disc; }
.ld-rich-content ol { list-style: decimal; }
.ld-rich-content li { margin: .35em 0; }
.ld-rich-content li::marker { color: var(--accent); }
.ld-rich-content strong { font-weight: 600; }
.ld-rich-content a {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 4px;
}
.ld-rich-content mark {
    padding: .08em .3em;
    border-radius: 5px;
    color: #3e361e;
    background: #f5e3ad;
}
.ld-rich-content code {
    padding: .15em .45em;
    border-radius: 6px;
    color: var(--accent);
    background: var(--soft);
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-size: .87em;
}
.ld-rich-content pre {
    max-width: 100%;
    padding: 18px;
    overflow-x: auto;
    border-radius: 13px;
    background: var(--soft);
    white-space: pre;
    font-family: 'JetBrains Mono', Consolas, monospace;
}
.ld-rich-content pre code {
    padding: 0;
    background: transparent;
}
.ld-rich-content blockquote {
    margin: 1em 0;
    padding: 14px 20px;
    border-left: 3px solid var(--accent);
    border-radius: 0 10px 10px 0;
    color: var(--muted);
    background: var(--soft);
}
.ld-rich-content img {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: 12px;
}
.ld-rich-content table {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
}
.ld-rich-content th,
.ld-rich-content td {
    padding: 10px 14px;
    border: 1px solid var(--line);
}
.ld-rich-content th { background: var(--soft); }
.ld.dark .ld-rich-content mark {
    color: #e1d6ad;
    background-color: #494332;
}
.ld.dark .ld-rich-content a {
    color: var(--accent);
}
.ld.dark .ld-rich-content code {
    color: #c3cfdf;
    background-color: #2c3745;
}
/* ---------- Code examples ---------- */
.ld-codebox {
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 17px;
    background: var(--solid);
}
.ld-codebar {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 43px;
    padding: 10px 16px;
    border-bottom: 1px solid var(--line);
    color: var(--muted);
    background: var(--soft);
    font-size: 12px;
}
.ld-dots { display: flex; gap: 6px; }
.ld-dots i { width: 9px; height: 9px; border-radius: 50%; background: #d7a3af; }
.ld-dots i:nth-child(2) { background: #dbc58e; }
.ld-dots i:nth-child(3) { background: #96c3ad; }
.ld-readonly {
    margin-left: auto;
    font-size: 11px;
}
.ld-editor-loading {
    padding: 28px;
    color: var(--muted);
    font-size: 14px;
}
/* ---------- Images ---------- */
.ld-images {
    display: grid;
    grid-template-columns: repeat(2,minmax(0,1fr));
    align-items: start;
    gap: 18px;
}
.ld-images.single { grid-template-columns: minmax(0,1fr); }
.ld-figure {
    min-width: 0;
    margin: 0;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 17px;
    background: var(--solid);
}
.ld-figure img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 560px;
    padding: 14px;
    object-fit: contain;
    background: #ffffff;
}
.ld-figure figcaption {
    padding: 13px 17px;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 14px;
    line-height: 1.8;
    overflow-wrap: anywhere;
}
.ld-no-image {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 150px;
    color: var(--muted);
    font-size: 14px;
}
/* ---------- Practice section ---------- */
.ld-practice {
    margin-top: 40px;
    padding: 28px;
    border: 1px solid var(--line);
    border-radius: 21px;
}
.ld-practice h2 { font-size: 24px; }
.ld-practice > p { margin-top: 9px; color: var(--muted); font-size: 15px; }
.ld-exercise-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 18px;
    margin-top: 26px;
}
/* ---------- Button -> progress -> circle -> check ---------- */
.ld-launch-slot {
    position: relative;
    flex: 0 1 260px;
    width: 260px;
    max-width: 100%;
    height: 76px;
}
.ld-launch {
    --launch-bg: #253c52;
    --launch-accent: #77d7b9;
    --launch-check: #1e3531;
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    height: 76px;
    border-radius: 13px;
}
.ld.dark .ld-launch {
    --launch-bg: #303c48;
    --launch-accent: #8bcbb6;
    --launch-check: #263e36;
}
.ld-launch.challenge {
    --launch-bg: #354264;
    --launch-accent: #bdc6f3;
    --launch-check: #303b5b;
}
.ld.dark .ld-launch.challenge {
    --launch-bg: #343f55;
    --launch-accent: #b4bfdf;
    --launch-check: #303c53;
}
.ld-launch-surface {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100%;
    height: 62px;
    border-radius: 12px;
    background: var(--launch-bg);
    transform: translate(-50%,-50%);
    transition: background .25s,box-shadow .25s;
}
.ld-launch-label {
    position: relative;
    z-index: 1;
    padding: 0 14px;
    color: var(--launch-accent);
    font-size: 16px;
    font-weight: 500;
    text-align: center;
}
.ld-launch-progress {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 10px;
    border-radius: 99px;
    background: var(--launch-accent);
    transform: translate(-50%,-50%);
}
.ld-launch-check {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 24px;
    height: 29px;
    opacity: 0;
    transform: translate(-50%,-50%);
}
.ld-launch-check path {
    fill: none;
    stroke: var(--launch-check);
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
}
.ld-launch.is-disabled {
    opacity: .45;
    cursor: default;
}
@media (hover:hover) and (pointer:fine) {
    .ld-launch:not(.is-launching):not(.is-disabled):hover .ld-launch-surface {
        background: #304c65;
        box-shadow: 0 5px 0 rgba(24,47,67,.12);
    }
    .ld.dark .ld-launch:not(.is-launching):not(.is-disabled):hover .ld-launch-surface {
        background: #3b4b5c;
        box-shadow: none;
    }
}
.ld-launch:not(.is-launching):not(.is-disabled):active .ld-launch-surface {
    transform: translate(-50%,-50%) scale(.97);
}
/* Timeline รวมประมาณ 3 วินาที */
.ld-launch.is-launching .ld-launch-label {
    opacity: 0;
}
.ld-launch.is-launching .ld-launch-surface {
    animation: ld-launch-track 2.4s var(--ease) forwards;
}
.ld-launch.is-launching .ld-launch-progress {
    animation:
        ld-launch-fill 1.2s .65s linear forwards,
        ld-launch-circle .5s 2.1s var(--ease) forwards;
}
.ld-launch.is-launching .ld-launch-check {
    animation: ld-check-appear .1s 2.55s forwards;
}
.ld-launch.is-launching .ld-launch-check path {
    animation: ld-check-draw .25s 2.6s ease-in-out forwards;
}
@keyframes ld-launch-track {
    0% {
        height: 62px;
        opacity: 1;
        border-radius: 12px;
    }
    27%, 87% {
        height: 10px;
        opacity: 1;
        border-radius: 99px;
    }
    100% {
        height: 10px;
        opacity: 0;
        border-radius: 99px;
    }
}
@keyframes ld-launch-fill {
    from { width: 0; }
    to { width: 100%; }
}
@keyframes ld-launch-circle {
    from {
        width: 100%;
        height: 10px;
    }
    to {
        width: 68px;
        height: 68px;
    }
}
@keyframes ld-check-appear {
    to { opacity: 1; }
}
@keyframes ld-check-draw {
    to { stroke-dashoffset: 0; }
}
/* ---------- Standard navigation buttons ---------- */
.ld-simple-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 48px;
    padding: 11px 19px;
    border: 1px solid var(--line);
    border-radius: 99px;
    color: var(--accent) !important;
    background: var(--soft);
    font-size: 15px;
}
.ld-next {
    position: fixed;
    right: 24px;
    bottom: 24px;
    z-index: 25;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 22px;
    max-width: min(420px,calc(100vw - 48px));
    padding: 14px 21px;
    border: 1px solid var(--line);
    border-radius: 19px;
    color: #fff !important;
    background: #3069ac;
    transition: transform .25s var(--ease);
}
.ld.dark .ld-next {
    color: #e1e7ee !important;
    background: #3b526d;
}
.ld-next:hover { transform: translateY(-2px); }
.ld-next > span { display: flex; flex-direction: column; min-width: 0; }
.ld-next small { font-size: 12px; opacity: .85; }
.ld-next strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 16px;
    font-weight: 500;
}
.ld-bottom-marker { height: 1px; }
.ld-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    max-width: 1440px;
    margin: 25px auto 0;
    padding-top: 20px;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 13px;
}
.ld-footer a { color: var(--ink); font-size: 19px; font-weight: 600; }
/* ---------- Page states ---------- */
.ld-state-layout {
    display: grid;
    place-items: center;
    min-height: 100svh;
    padding: 110px 22px 35px;
}
.ld-state-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 22px;
    width: 100%;
    max-width: 490px;
    padding: 40px 30px;
    border: 1px solid var(--line);
    border-radius: 25px;
    background: var(--card);
    text-align: center;
}
.ld-state-card h1 { font-size: 25px; font-weight: 500; }
.ld-state-card p { color: var(--muted); font-size: 16px; }
.ld-state-icon {
    display: grid;
    place-items: center;
    width: 66px;
    height: 66px;
    border-radius: 19px;
    color: var(--accent);
    background: var(--soft);
}
.ld-spinner {
    width: 34px;
    height: 34px;
    border: 3px solid var(--track);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: ld-spin .8s linear infinite;
}
@keyframes ld-spin {
    to { transform: rotate(360deg); }
}
/* ---------- Responsive ---------- */
@media (max-width:1100px) {
    .ld-layout {
        grid-template-columns: 260px minmax(0,1fr);
        gap: 18px;
    }
    .ld-reading { padding: 22px 26px 30px; }
}
@media (max-width:1000px) {
    .ld-layout,
    .ld-layout.collapsed {
        grid-template-columns: minmax(0,1fr);
    }
    .ld-sidebar {
        position: static;
        max-height: 340px;
    }
}
@media (max-width:720px) {
    .ld-nav {
        top: 12px;
        left: 16px;
        right: 16px;
        min-height: 58px;
        padding-left: 13px;
        gap: 8px;
    }
    .ld-brand { gap: 7px; font-size: 20px; }
    .ld-brand-mark { width: 32px; height: 32px; }
    .ld-nav-caption { display: none; }
    .ld-nav-actions { gap: 5px; }
    .ld-back { padding: 7px 9px; font-size: 12px; }
    .ld-body {
        padding: 84px 16px 110px;
    }
    .ld-layout { gap: 16px; }
    .ld-reading { padding: 19px 18px 26px; border-radius: 21px; }
    .ld-reading-label { display: none; }
    .ld-reading-toolbar { margin-bottom: 22px; padding-bottom: 16px; }
    .ld-rich-content {
        font-size: 17px;
        line-height: 1.95;
    }
    .ld-images { grid-template-columns: minmax(0,1fr); }
    .ld-practice { padding: 23px 17px; }
    .ld-practice h2 { font-size: 22px; }
    .ld-practice > p { font-size: 14px; }
    .ld-exercise-list {
        flex-direction: column;
        align-items: stretch;
        gap: 14px;
    }
    .ld-launch-slot {
        flex: none;
        width: 100%;
    }
    .ld-readonly { font-size: 10px; }
    .ld-next {
        left: 14px;
        right: 14px;
        bottom: 14px;
        max-width: none;
        padding: 13px 18px;
    }
    .ld-footer {
        flex-direction: column;
        gap: 5px;
        text-align: center;
    }
}
@media (max-width:380px) {
    .ld-back span { display: none; }
    .ld-nav-actions { gap: 3px; }
    .ld-reading { padding-left: 15px; padding-right: 15px; }
    .ld-sidebar-toggle { font-size: 12px !important; }
}
@media (prefers-reduced-motion:reduce) {
    .ld *,
    .ld *::before,
    .ld *::after {
        animation: none !important;
        transition: none !important;
    }
}
    .ld-theme-image {
    display: block;
    width: 22px;
    height: 22px;
    object-fit: contain;
}
    /* ---------- One font across the page ---------- */
.ld {
    font-family: 'Prompt', sans-serif;
}
/* ---------- Center exercise buttons ---------- */
.ld-exercise-list {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: center;
    gap: 28px;
    margin-top: 26px;
}
.ld-exercise-option {
    display: flex;
    flex: 0 1 280px;
    flex-direction: column;
    align-items: center;
    width: 280px;
    max-width: 100%;
}
.ld-exercise-option .ld-launch-slot {
    flex: none;
    width: 100%;
    height: 76px;
}
/* ---------- Minimal button colors ---------- */
.ld .ld-launch {
    --launch-bg: #edf3fa;
    --launch-hover: #e2ecf7;
    --launch-text: #315b87;
    --launch-accent: #7298bf;
    --launch-check: #ffffff;
    --launch-border: #cfdeed;
}
.ld .ld-launch.challenge {
    --launch-bg: #eff0f8;
    --launch-hover: #e5e7f3;
    --launch-text: #555f8b;
    --launch-accent: #8991b8;
    --launch-check: #ffffff;
    --launch-border: #d9dced;
}
.ld.dark .ld-launch {
    --launch-bg: #2a3543;
    --launch-hover: #344252;
    --launch-text: #c0d0e2;
    --launch-accent: #8ba6bf;
    --launch-check: #202c38;
    --launch-border: #415063;
}
.ld.dark .ld-launch.challenge {
    --launch-bg: #303443;
    --launch-hover: #3a3f50;
    --launch-text: #cbd0e4;
    --launch-accent: #a0a8c5;
    --launch-check: #292d3a;
    --launch-border: #484e63;
}
.ld .ld-launch-surface {
    border: 1px solid var(--launch-border);
    border-radius: 12px;
    background: var(--launch-bg);
    box-shadow: none;
}
.ld .ld-launch-label {
    color: var(--launch-text);
    font-size: 16px;
    font-weight: 500;
}
.ld .ld-launch-progress {
    background: var(--launch-accent);
}
.ld .ld-launch-check path {
    stroke: var(--launch-check);
}
.ld .ld-launch.is-launching .ld-launch-surface {
    border-color: transparent;
}
/* ทับสี hover เดิมทั้งกลางวันและกลางคืน */
@media (hover: hover) and (pointer: fine) {
    .ld .ld-launch:not(.is-launching):not(.is-disabled):hover
        .ld-launch-surface,
    .ld.dark .ld-launch:not(.is-launching):not(.is-disabled):hover
        .ld-launch-surface {
        background: var(--launch-hover);
        box-shadow: none;
    }
}
/* ---------- Red notes below each button ---------- */
.ld .ld-exercise-note {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    width: 100%;
    margin-top: 8px;
    color: #b7353d;
    font-size: 13px;
    line-height: 1.85;
    text-align: center;
    overflow-wrap: anywhere;
}
.ld-exercise-note strong {
    font-weight: 500;
}
.ld.dark .ld-exercise-note {
    color: #eda6aa;
}
/* ---------- Mobile ---------- */
@media (max-width: 720px) {
    .ld-exercise-list {
        flex-direction: column;
        align-items: center;
        gap: 25px;
    }
    .ld-exercise-option {
        flex: none;
        width: 280px;
        max-width: 100%;
    }
    .ld .ld-exercise-note {
        font-size: 13px;
    }
}
/* ===== Latest CodeLab theme; solid surfaces for long reading ===== */
.ld.ld-v2 {
 --ink:#19264e; --muted:#59658a; --accent:#335fc6; --page:#e2edff; --card:#f9fbff;
 --solid:#f3f6fd; --soft:#edf2fc; --line:#d5dff0; --track:#dce3f3; --nav:#315ba8;
 overflow-x:clip; color-scheme:light;
 background:radial-gradient(ellipse at 90% 10%,#b9cef466,transparent 45%),linear-gradient(160deg,#c9dcfb 0%,#e2edff 35%,#eef3ff 100%);
}
.ld.ld-v2.dark {
 --ink:#dcdced; --muted:#b7b8d0; --accent:#c0b2ff; --page:#13133c; --card:#202044;
 --solid:#252549; --soft:#29294e; --line:#454568; --track:#353559; --nav:#282953;
 color-scheme:dark;
 background:radial-gradient(ellipse at 100% 0%,#53357533,transparent 45%),linear-gradient(160deg,#101432,#181743 45%,#10132e 100%);
}
.ld-v2 .ld-nav {
 top:30px; left:max(28px,calc((100% - 1610px)/2)); right:max(28px,calc((100% - 1610px)/2));
 min-height:78px; padding:12px 14px 12px 20px; border:1px solid #ffffff47; border-radius:32px;
 color:#fff; background:rgba(49,91,168,.95); box-shadow:none;
 backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px);
}
.ld-v2.dark .ld-nav { background:rgba(40,41,83,.97); border-color:#ffffff38; }
.ld-v2 .ld-nav .ld-back { color:#fff!important; padding:10px 17px; font-size:15px; }
.ld-v2 .ld-nav .ld-back:hover { background:#ffffff20; }
.ld-v2 .ld-nav .ld-icon-button { width:50px; height:50px; background:#ffffff33; transition:background .25s,transform .25s; }
.ld-v2 .ld-nav .ld-icon-button:hover { background:#ffffff44; transform:rotate(8deg); }
.ld-v2 .ld-nav :where(a,button):focus-visible { outline-color:#ffe68a; }
.ld-v2 .ld-body { padding:124px max(28px,calc((100% - 1504px)/2)) 110px; }
.ld-v2 .ld-layout { max-width:1504px; gap:22px; }
.ld-v2 .ld-card { border-radius:28px; background:var(--card); box-shadow:0 12px 35px #111d5409; }
.ld-v2.dark .ld-card { box-shadow:none; }
.ld-v2 .ld-sidebar { top:124px; max-height:calc(100svh - 142px); }
.ld-v2 .ld-sidebar-heading h2 { font-weight:600; }
.ld-v2 .ld-lesson-link { transition:background .2s,transform .2s; }
.ld-v2 .ld-lesson-link:hover { background:var(--soft); }
.ld-v2 .ld-lesson-link.active { color:var(--accent); background:#e6edff; }
.ld-v2.dark .ld-lesson-link.active { color:#e1d8ff; background:#353562; }
.ld-v2 .ld-lesson-number { background:var(--soft); color:var(--muted); }
.ld-v2 .ld-lesson-link.active .ld-lesson-number { color:#fff; background:#335fc6; }
.ld-v2.dark .ld-lesson-link.active .ld-lesson-number { color:#211e40; background:#c8baf7; }
.ld-v2 .ld-lesson-number.done { color:#246149; background:#dfefe5; }
.ld-v2.dark .ld-lesson-number.done { color:#b9e6cc; background:#30443f; }
.ld-v2 .ld-reading { padding:26px 36px 34px; }
.ld-v2 .ld-rich-content { color:var(--ink); font-size:18px; line-height:1.95; }
.ld-v2 .ld-rich-content :where(h1,h2,h3,h4) { color:var(--ink); line-height:1.7; }
.ld-v2.dark .ld-rich-content code { color:#d6ccef; background-color:#303053; }
.ld-v2 .ld-codebox,.ld-v2 .ld-figure { border-radius:19px; }
.ld-v2 .ld-codebar { background:var(--soft); }
.ld-v2 .ld-reading-toolbar { border-color:var(--line); }
.ld-v2 .ld-sidebar-toggle,.ld-v2 .ld-simple-button { background:var(--soft); color:var(--accent)!important; border-color:var(--line); border-radius:99px; }
.ld-v2 .ld-practice { background:var(--solid); border-color:var(--line); border-radius:24px; }
.ld-v2 .ld-practice h2 { font-weight:600; }
.ld-v2 .ld-launch {
 --launch-bg:#e6edff; --launch-hover:#dce5fc; --launch-text:#294e99;
 --launch-accent:#4776cb; --launch-check:#fff; --launch-border:#cedaf1;
}
.ld-v2 .ld-launch.challenge {
 --launch-bg:#edeafa; --launch-hover:#e3ddf6; --launch-text:#65528f;
 --launch-accent:#8772b8; --launch-check:#fff; --launch-border:#d9d1ed;
}
.ld-v2.dark .ld-launch {
 --launch-bg:#353562; --launch-hover:#414170; --launch-text:#f1edff;
 --launch-accent:#a694eb; --launch-check:#211e40; --launch-border:#55517d;
}
.ld-v2.dark .ld-launch.challenge {
 --launch-bg:#403252; --launch-hover:#4b3c60; --launch-text:#f0e4fc;
 --launch-accent:#c0a3d9; --launch-check:#2b203a; --launch-border:#625071;
}
.ld-v2 .ld-launch-surface { border-radius:99px; }
.ld-v2 .ld-launch.is-launching .ld-launch-surface { animation-name:ld-v2-launch-track; }
@keyframes ld-v2-launch-track { 0% { height:62px; opacity:1; border-radius:99px; } 27%,87% { height:10px; opacity:1; border-radius:99px; } 100% { height:10px; opacity:0; border-radius:99px; } }
.ld-v2 .ld-exercise-note { color:#b7353d; }
.ld-v2.dark .ld-exercise-note { color:#eda6aa; }
.ld-v2 .ld-next { background:#254fa7; color:#fff!important; border-radius:22px; border-color:#ffffff26; }
.ld-v2.dark .ld-next { background:#c8baf7; color:#211e40!important; border-color:#d7ccff; }
.ld-v2 .ld-state-card { border-radius:28px; }
.ld-v2 .ld-state-layout { padding-top:130px; }
@media(max-width:1000px) { .ld-v2 .ld-sidebar { position:static; max-height:340px; } .ld-v2 .ld-reading { padding:24px 28px 30px; } }
@media(max-width:720px) {
 .ld-v2 .ld-nav { top:12px; left:12px; right:12px; min-height:60px; padding:8px 9px 8px 12px; border-radius:24px; gap:8px; }
 .ld-v2 .ld-nav .ld-icon-button { width:36px; height:36px; } .ld-v2 .ld-nav .ld-back { padding:8px 10px; font-size:13px; }
 .ld-v2 .ld-body { padding:86px 16px 110px; } .ld-v2 .ld-card { border-radius:24px; }
 .ld-v2 .ld-reading { padding:20px 19px 28px; } .ld-v2 .ld-rich-content { font-size:17px; }
 .ld-v2 .ld-practice { padding:23px 17px; } .ld-v2 .ld-practice h2 { font-size:22px; }
 .ld-v2 .ld-state-layout { padding-top:96px; }
}
@media(max-width:380px) { .ld-v2 .ld-reading { padding-left:15px; padding-right:15px; } }

.ld-live-example{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:stretch}
.ld-live-example .ld-codebox{min-width:0;overflow:hidden}
.ld-live-result{min-width:0;overflow:hidden;border:1px solid var(--border, #ded8ee);border-radius:19px;background:#fff}
.ld-live-result-head{padding:13px 16px;background:var(--soft, #f1effa);color:var(--text, #312b45);font-size:14px;font-weight:500}
.ld-live-result-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.ld-result-expand { border:1px solid currentColor; border-radius:7px; padding:4px 8px; background:transparent; color:inherit; font:inherit; cursor:pointer; }
.ld-result-expand:hover { background:rgba(125,125,160,.15); }
.ld.ld-v2.dark .ld-result-expand { color:#f5f3ff; background:#353559; border-color:#9288c5; }
.ld.ld-v2.dark .ld-result-expand:hover { background:#45456f; }
.ld-result-expand:focus-visible { outline:2px solid #75bfff; outline-offset:2px; }
.ld-result-dialog:not([open]) { display:contents; }
.ld-result-dialog:not([open]) .ld-result-dialog-bar { display:none; }
.ld-result-dialog[open] { padding:0; width:min(95vw,1400px); max-height:92dvh; border:1px solid var(--line); border-radius:14px; background:var(--solid); color:var(--ink); overflow:auto; }
.ld-result-dialog::backdrop { background:rgba(0,0,0,.7); }
.ld-result-dialog[open] .ld-live-frame { height:78dvh; }
.ld-result-dialog[open] .ld-console-output { height:72dvh; max-height:none; }
.ld-live-frame{display:block;width:100%;height:320px;border:0;background:#fff}
@media(max-width:850px){.ld-live-example{grid-template-columns:minmax(0,1fr)}}

.ld-example-tabs{display:flex;align-items:center;gap:5px;min-height:47px;padding:7px 11px;background:var(--soft,#f1effa);border-bottom:1px solid #9d8fb52b}
.ld-example-tabs button{border:0;border-radius:8px;padding:6px 14px;font:500 13px 'Prompt',sans-serif;color:inherit;background:transparent;cursor:pointer}
.ld-example-tabs button[aria-selected="true"]{background:#7d63e8;color:#fff}
.ld-example-tabs button:focus-visible{outline:3px solid #b4a0f2;outline-offset:2px}
.ld-example-tabs>span{margin-left:auto;font-size:11px;opacity:.75}
.ld-preview-empty{display:flex;align-items:center;justify-content:center;min-height:250px;padding:25px;color:#6f6685;font:400 14px/1.8 'Prompt',sans-serif;text-align:center}


/* A consistent VS Code appearance in both page themes. */
.ld-codebox-dark{background:#1e1e1e!important;border-color:#3e3e42!important}
.ld-codebox-dark .ld-codebar,.ld-codebox-dark .ld-example-tabs{background:#252526;color:#d4d4d4;border-color:#3e3e42}
.ld-codebox-dark .ld-example-tabs button[aria-selected="true"]{background:#37373d;color:#fff}
.ld-code-controls{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:9px 12px;background:#252526;color:#d4d4d4;font:13px/1.5 'Prompt',sans-serif}
.ld-code-controls button{border:1px solid #555;border-radius:7px;background:#333;color:#eee;padding:5px 10px;font:inherit;cursor:pointer}
.ld-code-controls button:hover{background:#454545}
.ld-code-controls button:disabled{opacity:.4;cursor:default}
.ld-code-controls button:focus-visible{outline:2px solid #75bfff;outline-offset:2px}
.ld-code-controls .ld-code-expand{margin-left:auto}
.ld-code-dialog{padding:0;width:95vw;max-width:1400px;max-height:92dvh;border:1px solid #555;border-radius:14px;background:#1e1e1e;color:#eee;overflow:hidden}
.ld-code-dialog::backdrop{background:rgba(0,0,0,.7)}
.ld-content-block>.ld-rich-content:first-child>:first-child{margin-top:0}
.ld-content-block>.ld-rich-content:last-child>:last-child{margin-bottom:0}

.ld-live-frame-js{height:450px}

.ld-content-block.ld-has-description + .ld-content-block{margin-top:1.7em}
.ld-result-tabs{display:flex;gap:6px;padding:8px 12px;background:var(--soft);border-bottom:1px solid var(--line)}
.ld-result-tabs button,.ld-console-actions button{padding:7px 14px;border:1px solid var(--line);border-radius:8px;background:var(--solid);color:var(--ink);font:inherit;cursor:pointer}
.ld-result-tabs button[aria-selected="true"]{background:#7656bd;color:#fff}
.ld-result-tabs button:focus-visible,.ld-console-actions button:focus-visible{outline:2px solid #8f73dc;outline-offset:2px}
.ld-live-result [hidden]{display:none!important}
.ld-console-actions{display:flex;justify-content:flex-end;gap:8px;padding:8px;background:#252526;color:#eee}
.ld-console-actions button{background:#333;color:#eee;border-color:#555;font-size:12px}
.ld-console-output{height:270px;overflow:auto;background:#1e1e1e;color:#d4d4d4;padding:12px;font:14px/1.7 Consolas,monospace}
.ld-console-output pre{margin:0;padding:4px 0;white-space:pre-wrap;overflow-wrap:anywhere;border-bottom:1px solid #333;font:inherit}
.ld-console-output p{color:#aaa;font:inherit}
.ld-console-output .ld-console-error{color:#ff9e9e}.ld-console-output .ld-console-warn{color:#f5d07b}.ld-console-output .ld-console-info{color:#9cdcfe}


.ld-result-stage{position:relative;min-height:320px}
.ld-inline-prompt-backdrop{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:16px;box-sizing:border-box;background:rgba(0,0,0,.12);overflow:auto}
.ld-inline-prompt{box-sizing:border-box;width:min(340px,100%);max-height:100%;overflow:auto;padding:20px;border:1px solid #aaa;border-radius:14px;background:#fff;color:#30263e;box-shadow:0 8px 28px #0002;font:14px/1.65 'Prompt',sans-serif}
.ld-inline-prompt h3{font-size:15px;margin:0 0 10px;font-weight:500}.ld-inline-prompt label{display:block;white-space:pre-wrap;overflow-wrap:anywhere}
.ld-inline-prompt input{box-sizing:border-box;width:100%;padding:9px 10px;margin:12px 0 16px;border:1px solid #a99ab8;border-radius:7px;font:inherit;color:inherit;background:#fff}
.ld-inline-prompt-actions{display:flex;justify-content:flex-end;gap:8px}.ld-inline-prompt button{padding:7px 14px;border:1px solid #baacc7;border-radius:7px;background:#f4eff8;color:#30263e;font:inherit;cursor:pointer}
.ld-inline-prompt button[type="submit"]{background:#7656bd;border-color:#7656bd;color:#fff}.ld-inline-prompt input:focus-visible,.ld-inline-prompt button:focus-visible{outline:2px solid #7656bd;outline-offset:2px}
.ld.dark .ld-inline-prompt{background:#292332;color:#eee6f7;border-color:#766484}.ld.dark .ld-inline-prompt input{background:#362d42;color:#eee6f7}

/* Topbar inside the lesson card */
.ld.ld-v2 .ld-body {
    padding: 20px max(20px, calc((100% - 1504px) / 2)) 110px;
}
.ld.ld-v2 .ld-layout {
    grid-template-columns: clamp(210px, 22vw, 290px) minmax(0, 1fr);
    align-items: start;
    gap: 14px;
}
.ld.ld-v2 .ld-layout.collapsed {
    grid-template-columns: minmax(0, 1fr);
}
.ld.ld-v2 .ld-sidebar {
    position: sticky;
    top: 20px;
    max-height: calc(100svh - 40px);
}
.ld.ld-v2 .ld-reading {
    padding: 16px 18px 30px;
    min-height: calc(100svh - 40px);
}
.ld.ld-v2 .ld-inline-topbar {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding-bottom: 14px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--line);
}
.ld.ld-v2 .ld-inline-back,
.ld.ld-v2 .ld-inline-theme {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    flex: 0 0 44px;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: var(--accent);
    background: #e4ecff;
    cursor: pointer;
    transition: background .2s;
}
.ld.ld-v2 .ld-inline-back:hover,
.ld.ld-v2 .ld-inline-theme:hover {
    background: #d4e2ff;
}
.ld.ld-v2.dark .ld-inline-back,
.ld.ld-v2.dark .ld-inline-theme {
    background: #30305a;
}
.ld.ld-v2.dark .ld-inline-back:hover,
.ld.ld-v2.dark .ld-inline-theme:hover {
    background: #41416c;
}
.ld.ld-v2 .ld-inline-theme .ld-theme-image {
    display: block;
    width: 20px;
    height: 20px;
    object-fit: contain;
}
.ld.ld-v2 .ld-breadcrumb {
    flex: 1 1 0;
    min-width: 0;
    color: var(--muted);
    font-size: 13px;
}
.ld.ld-v2 .ld-breadcrumb ol {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
    min-width: 0;
}
.ld.ld-v2 .ld-breadcrumb li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    white-space: nowrap;
}
.ld.ld-v2 .ld-breadcrumb li + li::before {
    content: "›";
    color: var(--muted);
}
.ld.ld-v2 .ld-breadcrumb li:last-child {
    flex: 1;
    color: var(--ink);
    font-weight: 500;
}
.ld.ld-v2 .ld-breadcrumb li:last-child > span {
    overflow: hidden;
    text-overflow: ellipsis;
}
.ld.ld-v2 .ld-breadcrumb a:hover {
    text-decoration: underline;
}
.ld.ld-v2 .ld-inline-topbar :is(a, button):focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
}
.ld.ld-v2 .ld-state-layout {
    padding-top: 20px;
}
.ld.ld-v2 .ld-state-card .ld-inline-topbar {
    width: 100%;
    text-align: left;
}
@media (max-width: 760px) {
    .ld.ld-v2 .ld-body {
        padding: 12px 12px 90px;
    }
    .ld.ld-v2 .ld-layout {
        grid-template-columns: minmax(0, 1fr);
    }
    .ld.ld-v2 .ld-sidebar {
        position: static;
        max-height: 300px;
    }
    .ld.ld-v2 .ld-reading {
        padding: 14px;
    }
    .ld.ld-v2 .ld-inline-topbar {
        gap: 8px;
    }
    .ld.ld-v2 .ld-breadcrumb ol,
    .ld.ld-v2 .ld-breadcrumb li {
        gap: 6px;
    }
    .ld.ld-v2 .ld-breadcrumb {
        font-size: 12px;
    }
}
@media (max-width: 480px) {
    .ld.ld-v2 .ld-breadcrumb li:not(:last-child) {
        display: none;
    }
    .ld.ld-v2 .ld-breadcrumb li:last-child::before {
        content: none;
    }
}

/* Icon toggle in the sidebar heading */
.ld.ld-v2 .ld-sidebar-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    padding: 0 0 16px;
}
.ld.ld-v2 .ld-sidebar-heading-info {
    flex: 1;
    min-width: 0;
}
.ld.ld-v2 .ld-sidebar-heading-info h2 {
    margin: 0;
    font-size: 18px;
}
.ld.ld-v2 .ld-sidebar-heading-toggle {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    flex: 0 0 36px;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: 12px;
    color: var(--accent);
    background: var(--soft);
    cursor: pointer;
}
.ld.ld-v2 .ld-sidebar-heading-toggle:hover {
    background: var(--track);
}
.ld.ld-v2 .ld-sidebar-heading-toggle:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
}
.ld.ld-v2 .ld-lesson-list[hidden] {
    display: none;
}

/* Collapse the complete sidebar and expand the reading card */
.ld.ld-v2 .ld-layout {
    --sidebar-width: clamp(210px, 22vw, 290px);
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
    transition: grid-template-columns .28s ease, gap .28s ease;
}
.ld.ld-v2 .ld-layout.collapsed {
    grid-template-columns: 0 minmax(0, 1fr);
    gap: 0;
}
.ld.ld-v2 .ld-sidebar {
    box-sizing: border-box;
    width: var(--sidebar-width);
    min-width: 0;
    opacity: 1;
    visibility: visible;
    transform: translateX(0);
    transition: transform .28s ease, opacity .28s ease, visibility 0s;
}
.ld.ld-v2 .ld-layout.collapsed .ld-sidebar {
    opacity: 0;
    visibility: hidden;
    transform: translateX(calc(-100% - 24px));
    pointer-events: none;
    transition: transform .28s ease, opacity .28s ease, visibility 0s .28s;
}
.ld.ld-v2 .ld-sidebar-reopen {
    position: fixed;
    left: 16px;
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));
    z-index: 40;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 15px;
    color: var(--accent);
    background: var(--card);
    box-shadow: 0 8px 24px #111d5426;
    cursor: pointer;
}
.ld.ld-v2 .ld-sidebar-reopen:hover {
    background: var(--soft);
}
.ld.ld-v2 .ld-sidebar-reopen:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
}
@media (max-width: 760px) {
    .ld.ld-v2 .ld-layout,
    .ld.ld-v2 .ld-layout.collapsed {
        grid-template-columns: minmax(0, 1fr);
    }
    .ld.ld-v2 .ld-sidebar {
        width: 100%;
    }
    .ld.ld-v2 .ld-layout.collapsed .ld-sidebar {
        display: none;
    }
}
@media (prefers-reduced-motion: reduce) {
    .ld.ld-v2 .ld-layout,
    .ld.ld-v2 .ld-sidebar {
        transition: none;
    }
}

.ld.ld-v2 .ld-body.ld-sidebar-closed { padding-inline: 20px; }
.ld.ld-v2 .ld-layout.collapsed { max-width: none; width: 100%; }
@media (max-width: 760px) {
    .ld.ld-v2 .ld-body.ld-sidebar-closed { padding-inline: 12px; }
}

/* Use the same text layout as the admin editor. Saved inline styles take precedence. */
.ld-v2 .ld-rich-content {
    font-family: 'Prompt', sans-serif;
    font-size: 16px;
    line-height: 1.85;
    white-space: break-spaces;
    tab-size: 4;
}

.ld-v2 .ld-rich-content p { margin: 0 0 8px; }
.ld-v2 .ld-rich-content :is(h1, h2) {
    margin: 12px 0 8px;
    font-size: 1.5em;
    line-height: 1.5;
}
.ld-v2 .ld-rich-content h3 {
    margin: 10px 0 8px;
    font-size: 1.25em;
    line-height: 1.5;
}
.ld-v2 .ld-rich-content :is(ul, ol) {
    margin: 8px 0;
    padding-left: 28px;
}
.ld-v2 .ld-rich-content li,
.ld-v2 .ld-rich-content li > p,
.ld-v2 .ld-rich-content :is(td, th) > p { margin: 0; }
.ld-v2 .ld-rich-content strong { font-weight: 700; }
.ld-v2 .ld-rich-content > :first-child { margin-top: 0; }
.ld-v2 .ld-rich-content > :last-child { margin-bottom: 0; }

.ld.ld-v2 .ld-body { padding-block: 12px; }
.ld.ld-v2 .ld-layout { height: calc(100dvh - 24px); grid-template-rows: minmax(0, 1fr); }
.ld.ld-v2 .ld-reading {
    display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
    height: 100%; min-height: 0; min-width: 0; padding-bottom: 14px;
}
.ld-page-content { overflow: auto; min-height: 0; overscroll-behavior: contain; }
.ld-page-slide { animation: ld-page-enter .2s ease-out both; }
@keyframes ld-page-enter { from { opacity: .55; transform: translateX(var(--ld-slide-offset)); } }
.ld-page-controls {
    justify-self: end; display: flex; align-items: center; gap: 8px;
    max-width: 100%; margin-top: 10px; padding: 4px;
    border: 1px solid var(--line); border-radius: 99px;
}
.ld-page-controls button, .ld-page-controls a {
    border: 0; border-radius: 99px; padding: 8px 12px; background: transparent;
    color: inherit; font: inherit; font-size: .85rem; cursor: pointer; text-decoration: none;
}
.ld-page-controls button:disabled { opacity: .45; cursor: default; }
.ld-page-controls .ld-page-primary { min-width: 80px; text-align: center; background: #3954c7; color: white; font-weight: 600; }
.ld-page-controls .ld-page-practice { background: #137449; }
.ld-page-dots { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; }
.ld-page-dots span[aria-hidden] { width: 6px; height: 6px; border-radius: 99px; background: #a7b4e6; }
.ld-page-dots span.active { width: 16px; background: #4765dc; }
@media (max-width: 760px) {
    .ld.ld-v2 .ld-layout:not(.collapsed) { grid-template-rows: minmax(0, 29%) minmax(0, 1fr); }
    .ld.ld-v2 .ld-layout:not(.collapsed) .ld-sidebar { height: 100%; min-height: 0; }
}
@media (prefers-reduced-motion: reduce) {
    .ld-page-slide { animation: none; }
}
/* ===== Sky Night: dark mode ===== */
.ld.ld-v2.dark {
 --ink:#ffffff; --muted:#c5cbe8; --accent:#9fb4ff; --page:#04050a; --card:#0d0f1a;
 --solid:#0a0c16; --soft:#182052; --line:#2a3566; --track:#222a5c; --nav:#0d0f1a;
 --blue:#3b5bff; --violet:#6a48f0; --sky:#38bdf8; --glow:rgba(59,91,255,.55);
 background:#04050a;
}
.ld-v2.dark .ld-nav { background:#0d0f1a; border:2px solid #2a3566; }
.ld-v2.dark .ld-card { border:2px solid #2a3566; border-radius:26px; box-shadow:0 8px 28px rgba(0,0,0,.6); }
.ld-v2.dark .ld-sidebar-heading h2 { color:#fff; }
.ld-v2.dark .ld-lesson-link { border:2px solid transparent; border-radius:16px; color:#fff; }
.ld-v2.dark .ld-lesson-link:hover { background:#182052; }
.ld-v2.dark .ld-lesson-link.active { color:#fff; font-weight:600; background:#182052; border-color:#3b5bff; box-shadow:0 4px 16px var(--glow); }
.ld-v2.dark .ld-lesson-number { color:#c5cbe8; background:#182052; }
.ld-v2.dark .ld-lesson-number.done { color:#b9e6cc; background:#12301f; }
.ld-v2.dark .ld-lesson-link.active .ld-lesson-number { color:#fff; background:#3b5bff; }
.ld.ld-v2.dark .ld-sidebar-heading-toggle { color:#fff; background:#182052; border:2px solid #2a3566; border-radius:50%; flex-basis:40px; width:40px; height:40px; }
.ld.ld-v2.dark .ld-sidebar-heading-toggle:hover { background:#222a5c; }
.ld.ld-v2.dark .ld-sidebar-reopen { color:#fff; background:#0d0f1a; border:2px solid #2a3566; }
.ld.ld-v2.dark .ld-inline-back { color:#fff; background:#3b5bff; box-shadow:0 4px 14px var(--glow); }
.ld.ld-v2.dark .ld-inline-back:hover { background:#5573ff; }
.ld.ld-v2.dark .ld-inline-theme { color:#fff; background:#182052; border:2px solid #2a3566; }
.ld.ld-v2.dark .ld-inline-theme:hover { background:#222a5c; }
.ld-v2.dark .ld-rich-content, .ld-v2.dark .ld-rich-content :where(h1,h2,h3,h4) { color:#fff; }
.ld-v2.dark .ld-rich-content code { color:#9fb4ff; background-color:#182052; }
.ld-v2.dark .ld-sidebar-toggle, .ld-v2.dark .ld-simple-button { color:#fff!important; background:#182052; border:2px solid #2a3566; }
.ld-v2.dark .ld-practice { background:#0a0c16; border:2px solid #2a3566; }

/* Code example and live result */
.ld-v2.dark .ld-codebox-dark { background:#080a14!important; border:2px solid #6a48f0!important; }
.ld-v2.dark .ld-codebox-dark .ld-codebar, .ld-v2.dark .ld-codebox-dark .ld-example-tabs { color:#c5cbe8; background:#0d0f1a; border-color:#2a3566; }
.ld-v2.dark .ld-codebox-dark .ld-example-tabs button[aria-selected="true"], .ld-v2.dark .ld-example-tabs button[aria-selected="true"] { color:#fff; background:#3b5bff; }
.ld-v2.dark .ld-live-result { border:2px solid #38bdf8; }
.ld-v2.dark .ld-live-result-head { color:#c5cbe8; background:#0d0f1a; }
.ld.ld-v2.dark .ld-result-expand { color:#fff; background:#182052; border:2px solid #2a3566; border-radius:999px; }
.ld.ld-v2.dark .ld-result-expand:hover { background:#222a5c; }
.ld-v2.dark .monaco-editor, .ld-v2.dark .monaco-editor-background, .ld-v2.dark .monaco-editor .margin,
.ld-v2.dark .monaco-editor .inputarea.ime-input { background-color:#080a14!important; }
.ld-v2.dark .monaco-editor .line-numbers { color:#c5cbe8!important; }
.ld-v2.dark .ld-console-actions { background:#0d0f1a; }
.ld-v2.dark .ld-console-output { background:#080a14; }
.ld-v2.dark .ld-result-dialog[open] { border:2px solid #2a3566; background:#0a0c16; }

/* Practice buttons, next button and pager */
.ld-v2.dark .ld-launch {
 --launch-bg:#182052; --launch-hover:#222a5c; --launch-text:#ffffff;
 --launch-accent:#3b5bff; --launch-check:#ffffff; --launch-border:#2a3566;
}
.ld-v2.dark .ld-launch.challenge {
 --launch-bg:#1d1744; --launch-hover:#2a2160; --launch-text:#ffffff;
 --launch-accent:#6a48f0; --launch-check:#ffffff; --launch-border:#3b2f7a;
}
.ld-v2.dark .ld-next { color:#fff!important; background:#3b5bff; border-color:#3b5bff; box-shadow:0 6px 18px var(--glow); }
.ld-v2.dark .ld-page-controls { border:2px solid #2a3566; background:#04050a; color:#c5cbe8; }
.ld-v2.dark .ld-page-controls .ld-page-primary { color:#fff; background:#3b5bff; box-shadow:0 6px 18px var(--glow); }
.ld-v2.dark .ld-page-controls .ld-page-practice { color:#fff; background:#137449; box-shadow:none; }
.ld-v2.dark .ld-page-dots span[aria-hidden] { background:#2a3566; }
.ld-v2.dark .ld-page-dots span.active { background:#3b5bff; }

/* Prompt box inside the live result */
.ld.ld-v2.dark .ld-inline-prompt { color:#fff; background:#0d0f1a; border:2px solid #2a3566; }
.ld.ld-v2.dark .ld-inline-prompt input { color:#fff; background:#080a14; border-color:#2a3566; }
.ld.ld-v2.dark .ld-inline-prompt button { color:#fff; background:#182052; border-color:#2a3566; }
.ld.ld-v2.dark .ld-inline-prompt button[type="submit"] { background:#3b5bff; border-color:#3b5bff; }

/* No line highlight in code examples (both modes) */
.ld-v2 .monaco-editor .current-line, .ld-v2 .monaco-editor .current-line-exact,
.ld-v2 .monaco-editor .current-line-margin, .ld-v2 .monaco-editor .current-line-margin-both { background:transparent!important; border:0!important; box-shadow:none!important; }

/* ===== Sky Light: clearer borders and depth (light mode only) ===== */
.ld.ld-v2:not(.dark) {
 --ink:#1b2559; --muted:#4a5594; --accent:#3b5bff; --page:#e8f1ff; --card:#ffffff;
 --solid:#f5f7ff; --soft:#eaf0ff; --line:#c9d9fb; --track:#d6e2fb;
 --glow:rgba(59,91,255,.4); background:#e8f1ff;
}
.ld-v2:not(.dark) .ld-nav { background:#ffffff; border:2px solid #c9d9fb; color:#1b2559; }
.ld-v2:not(.dark) .ld-card { border:2px solid #c9d9fb; border-radius:26px; box-shadow:0 10px 28px rgba(59,91,255,.16), 0 3px 0 #c9d9fb; }
.ld-v2:not(.dark) .ld-sidebar-heading h2 { color:#1b2559; }
.ld-v2:not(.dark) .ld-lesson-link { border:2px solid transparent; border-radius:16px; color:#1b2559; }
.ld-v2:not(.dark) .ld-lesson-link:hover { background:#eaf0ff; }
.ld-v2:not(.dark) .ld-lesson-link.active { color:#1b2559; font-weight:600; background:#eaf0ff; border-color:#3b5bff; box-shadow:0 4px 14px var(--glow); }
.ld-v2:not(.dark) .ld-lesson-number { color:#4a5594; background:#eaf0ff; border:1px solid #c9d9fb; }
.ld-v2:not(.dark) .ld-lesson-number.done { color:#1d6a46; background:#dff3e8; border-color:#b8e0c8; }
.ld-v2:not(.dark) .ld-lesson-link.active .ld-lesson-number { color:#fff; background:#3b5bff; border-color:#3b5bff; }
.ld.ld-v2:not(.dark) .ld-sidebar-heading-toggle { color:#1b2559; background:#fff; border:2px solid #c9d9fb; border-radius:50%; flex-basis:40px; width:40px; height:40px; }
.ld.ld-v2:not(.dark) .ld-sidebar-heading-toggle:hover { background:#eaf0ff; }
.ld.ld-v2:not(.dark) .ld-sidebar-reopen { color:#1b2559; background:#fff; border:2px solid #c9d9fb; }
.ld.ld-v2:not(.dark) .ld-inline-back { color:#fff; background:#3b5bff; box-shadow:0 4px 14px var(--glow); }
.ld.ld-v2:not(.dark) .ld-inline-back:hover { background:#2f4de0; }
.ld.ld-v2:not(.dark) .ld-inline-theme { color:#1b2559; background:#fff; border:2px solid #c9d9fb; }
.ld.ld-v2:not(.dark) .ld-inline-theme:hover { background:#eaf0ff; }
.ld-v2:not(.dark) .ld-rich-content, .ld-v2:not(.dark) .ld-rich-content :where(h1,h2,h3,h4) { color:#1b2559; }
.ld-v2:not(.dark) .ld-rich-content code { color:#3b5bff; background-color:#eaf0ff; border:1px solid #c9d9fb; }
/* ช่องโค้ดในกล่องไฮไลท์ (pre): ไม่มีเส้นบน/ล่าง/ข้าง */
.ld-v2:not(.dark) .ld-rich-content pre,
.ld-v2:not(.dark) .ld-rich-content pre code,
.ld-v2:not(.dark) .ld-rich-content pre * { border:0 !important; border-top:0 !important; border-bottom:0 !important; box-shadow:none !important; text-decoration:none !important; background-image:none !important; outline:0 !important; }
.ld-v2:not(.dark) .ld-rich-content pre code { background-color:transparent; }
/* ช่องโค้ดแบบอินไลน์: ไม่ให้ถูกกลืน ขยับลงให้สมส่วน */
.ld-v2 .ld-rich-content :not(pre) > code { display:inline-block; line-height:1.5; margin:.12em 0 .02em; vertical-align:baseline; position:relative; top:.1em; }
.ld-v2:not(.dark) .ld-sidebar-toggle, .ld-v2:not(.dark) .ld-simple-button { color:#1b2559!important; background:#fff; border:2px solid #c9d9fb; }
.ld-v2:not(.dark) .ld-practice { background:#f5f7ff; border:2px solid #c9d9fb; box-shadow:0 6px 18px rgba(59,91,255,.1); }

/* Code example and live result */
.ld-v2:not(.dark) .ld-codebox-dark { border:2px solid #6a48f0!important; box-shadow:0 8px 22px rgba(106,72,240,.22); }
.ld-v2:not(.dark) .ld-live-result { border:2px solid #38bdf8; box-shadow:0 8px 22px rgba(56,189,248,.22); }
.ld-v2:not(.dark) .ld-live-result-head { color:#1b2559; background:#eaf0ff; border-bottom:2px solid #c9d9fb; }
.ld.ld-v2:not(.dark) .ld-result-expand { color:#1b2559; background:#fff; border:2px solid #c9d9fb; border-radius:999px; }
.ld.ld-v2:not(.dark) .ld-result-expand:hover { background:#eaf0ff; }
.ld-v2:not(.dark) .ld-example-tabs button[aria-selected="true"] { color:#fff; background:#3b5bff; }
.ld-v2:not(.dark) .ld-result-dialog[open] { border:2px solid #c9d9fb; }

/* Practice buttons, next button and pager */
.ld-v2:not(.dark) .ld-launch {
 --launch-bg:#eaf0ff; --launch-hover:#dce6ff; --launch-text:#1b2559;
 --launch-accent:#3b5bff; --launch-check:#ffffff; --launch-border:#b9ccf7;
}
.ld-v2:not(.dark) .ld-launch.challenge {
 --launch-bg:#efeaff; --launch-hover:#e4dcff; --launch-text:#3b2a8f;
 --launch-accent:#6a48f0; --launch-check:#ffffff; --launch-border:#cfc3fb;
}
.ld-v2:not(.dark) .ld-next { color:#fff!important; background:#3b5bff; border-color:#3b5bff; box-shadow:0 6px 18px var(--glow); }
.ld-v2:not(.dark) .ld-page-controls { border:2px solid #c9d9fb; background:#fff; color:#4a5594; box-shadow:0 4px 14px rgba(59,91,255,.12); }
.ld-v2:not(.dark) .ld-page-controls .ld-page-primary { color:#fff; background:#3b5bff; box-shadow:0 6px 16px var(--glow); }
.ld-v2:not(.dark) .ld-page-controls .ld-page-practice { color:#fff; background:#137449; box-shadow:none; }
.ld-v2:not(.dark) .ld-page-dots span[aria-hidden] { background:#c9d9fb; }
.ld-v2:not(.dark) .ld-page-dots span.active { background:#3b5bff; }
.ld.ld-v2:not(.dark) .ld-inline-prompt { border:2px solid #c9d9fb; }
.ld.ld-v2:not(.dark) .ld-inline-prompt button[type="submit"] { background:#3b5bff; border-color:#3b5bff; }

`;
export default LessonDetail;
