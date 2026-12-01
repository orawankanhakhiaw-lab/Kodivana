import { API_BASE_URL } from "../utils/apiBase";
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";

// แปลงวินาทีเป็น นาที:วินาที เฉพาะการแสดงผล
function formatCountdown(value) {
    const numericValue = Number(value);
    const seconds = Number.isFinite(numericValue)
        ? Math.max(0, Math.floor(numericValue))
        : 0;
    const minutes = Math.floor(seconds / 60);
    return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/* ---------- Icons ---------- */
const Icon = ({ children, size = 18 }) => (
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

const htmlCompletionEditors = new WeakSet();
const htmlPairedTags = "a abbr address article aside audio b blockquote body button canvas caption code colgroup data datalist dd details dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header html i iframe label legend li main mark menu nav noscript ol optgroup option p picture pre q samp script section select small span strong style sub summary sup table tbody td template textarea tfoot th thead time title tr u ul video".split(" ");

function registerExerciseHtmlCompletions(monaco) {
    if (htmlCompletionEditors.has(monaco)) return;
    htmlCompletionEditors.add(monaco);

    monaco.languages.registerCompletionItemProvider("html", {
        triggerCharacters: ["<"],
        provideCompletionItems(model, position) {
            if (!/exercise-[^/]+-html$/.test(model.uri.path)) return { suggestions: [] };
            const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
            const opening = /<([a-z][a-z0-9-]*|)$/i.exec(before);
            if (!opening) return { suggestions: [] };

            const prefix = opening[1].toLowerCase();
            const range = new monaco.Range(
                position.lineNumber, position.column - opening[1].length - 1,
                position.lineNumber, position.column
            );

            return {
                suggestions: htmlPairedTags.filter((tag) => tag.startsWith(prefix)).map((tag) => ({
                    label: { label: tag, description: "แท็กเปิดและแท็กปิด" },
                    kind: monaco.languages.CompletionItemKind.Snippet,
                    filterText: `<${tag}`,
                    sortText: `0${tag}`,
                    insertText: `<${tag}>\${1}</${tag}>$0`,
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    range,
                })),
            };
        },
    });
}

const I = {
    back: <path d="M19 12H5M11 18l-6-6 6-6" />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    moon: <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />,
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
    ),
    panel: (
        <>
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M9 4v16" />
        </>
    ),
    play: <path d="M7 4l13 8-13 8z" />,
    reset: (
        <>
            <path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" />
            <path d="M3 3v5h5" />
        </>
    ),
    expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
    compress: <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />,
    bot: (
        <>
            <rect x="4" y="8" width="16" height="12" rx="4" />
            <path d="M12 8V4M9 14h.01M15 14h.01" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6L6 18" />,
    send: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />,
    check: <path d="M5 13l4 4L19 7" />,
    alert: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
        </>
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    desktop: (
        <>
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4" />
        </>
    ),
    mobile: (
        <>
            <rect x="7" y="3" width="10" height="18" rx="3" />
            <path d="M11 18h2" />
        </>
    ),
    terminal: <path d="M4 17l6-5-6-5M12 19h8" />,
    trophy: (
        <>
            <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z" />
            <path d="M7 6H4a3 3 0 004 4M17 6h3a3 3 0 01-3 4" />
        </>
    ),
};

/* ---------- Preview console hook ---------- */
const CONSOLE_HOOK = `<script>(function(){var s=function(t,a){try{parent.postMessage({__ep:true,type:t,text:Array.prototype.map.call(a,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')}catch(e){}};['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);o.apply(console,arguments)}});window.addEventListener('error',function(e){s('error',[e.message])});})();</script>`;

const ALERT_PREVIEW_HOOK = `<script>
(function () {
    var queue = [];
    var activeDialog = null;
    var style = document.createElement('style');
    style.textContent = '.codelab-preview-alert{box-sizing:border-box;width:360px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);padding:22px;border:1px solid #d5dff0;border-radius:16px;background:#fff;color:#19264e;box-shadow:0 12px 40px #0003;font:15px/1.7 system-ui,sans-serif;overflow:auto}.codelab-preview-alert::backdrop{background:#0f172a66}.codelab-preview-alert h2{margin:0 0 10px;font-size:16px}.codelab-preview-alert p{margin:0 0 20px;white-space:pre-wrap;overflow-wrap:anywhere}.codelab-preview-alert button{display:block;min-width:72px;min-height:38px;margin-left:auto;border:0;border-radius:9px;background:#254fa7;color:#fff;font:inherit;cursor:pointer}.codelab-preview-alert button:focus-visible{outline:3px solid #759aee;outline-offset:3px}';
    document.head.appendChild(style);
    function showNext() {
        if (activeDialog || !queue.length) return;
        var dialog = document.createElement('dialog');
        dialog.className = 'codelab-preview-alert';
        dialog.setAttribute('aria-labelledby', 'codelab-alert-title');
        dialog.setAttribute('aria-describedby', 'codelab-alert-message');
        var title = document.createElement('h2');
        title.id = 'codelab-alert-title';
        title.textContent = 'ข้อความแจ้งเตือน';
        var message = document.createElement('p');
        message.id = 'codelab-alert-message';
        message.textContent = queue.shift();
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'OK';
        button.addEventListener('click', function () { dialog.close(); });
        dialog.addEventListener('close', function () {
            dialog.remove();
            activeDialog = null;
            showNext();
        }, { once: true });
        dialog.appendChild(title);
        dialog.appendChild(message);
        dialog.appendChild(button);
        document.body.appendChild(dialog);
        activeDialog = dialog;
        dialog.showModal();
        button.focus();
    }
    // จำลองเฉพาะการแสดงผล: ไม่หยุดการทำงาน JavaScript เหมือน native alert
    window.alert = function (value) {
        queue.push(arguments.length ? String(value) : '');
        showNext();
    };
})();
</script>`;

const withHook = (html) =>
    /<!doctype[^>]*>/i.test(html)
        ? html.replace(/<!doctype[^>]*>/i, (m) => m + CONSOLE_HOOK)
        : CONSOLE_HOOK + html;

function cleanErrorMessage(message) {
    if (typeof message !== "string") {
        return message;
    }

    return message.replace(/<[^>]*>/g, "").trim();
}

function getChallengeStorageKey(exerciseId) {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return `kodivana:challenge:${user?.id ?? "guest"}:${exerciseId}`;
}

function readChallengeAttempt(key) {
    try {
        const attempt = JSON.parse(localStorage.getItem(key));
        if (Number.isFinite(attempt?.deadline) && typeof attempt.code === "string") {
            return attempt;
        }
    } catch (error) {
        console.warn("Could not restore Challenge attempt:", error);
    }
    return null;
}

function remainingChallengeSeconds(deadline) {
    return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

const PREVIEW_SIZES = {
    desktop: [1024, 1280, 1440],
    mobile: [320, 375, 430],
};

function PanelResizeHandle({ axis, label, weights, minimums, onResize }) {
    const drag = useRef(null);
    const horizontal = axis === "x";

    function measure(handle) {
        const dimension = horizontal ? "width" : "height";
        return {
            before: handle.previousElementSibling.getBoundingClientRect()[dimension],
            after: handle.nextElementSibling.getBoundingClientRect()[dimension],
            weights,
        };
    }

    function resize(snapshot, delta) {
        const { before, after } = snapshot;
        const total = before + after;
        if (total <= minimums[0] + minimums[1]) return;
        const next = Math.max(minimums[0], Math.min(total - minimums[1], before + delta));
        onResize(snapshot.weights, (next - before) / total);
    }

    function stop(event) {
        if (drag.current?.pointerId === event.pointerId) drag.current = null;
    }

    return (
        <div
            className={`ex-resize-handle ex-resize-${axis}`}
            role="separator"
            tabIndex={0}
            aria-label={label}
            aria-orientation={horizontal ? "vertical" : "horizontal"}
            aria-valuenow={Math.round(weights[0] / (weights[0] + weights[1]) * 100)}
            onPointerDown={(event) => {
                if (event.button !== 0 || drag.current) return;
                event.currentTarget.focus({ preventScroll: true });
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = {
                    ...measure(event.currentTarget),
                    pointerId: event.pointerId,
                    origin: horizontal ? event.clientX : event.clientY,
                };
            }}
            onPointerMove={(event) => {
                if (drag.current?.pointerId !== event.pointerId) return;
                resize(drag.current, (horizontal ? event.clientX : event.clientY) - drag.current.origin);
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            onKeyDown={(event) => {
                const previous = horizontal ? "ArrowLeft" : "ArrowUp";
                const next = horizontal ? "ArrowRight" : "ArrowDown";
                if (event.key !== previous && event.key !== next) return;
                event.preventDefault();
                resize(measure(event.currentTarget), event.key === next ? 24 : -24);
            }}
        />
    );
}

function Exercise() {
    const { id } = useParams();
    return <ExerciseWorkspace key={id} id={id} />;
}

function ExerciseWorkspace({ id }) {
    const navigate = useNavigate();

    const [exercise, setExercise] = useState(null);
    const [exerciseLoadError, setExerciseLoadError] = useState("");
    const [isExpectedImageOpen, setIsExpectedImageOpen] = useState(false);
    const expectedImageDialogRef = useRef(null);

    useEffect(() => {
        setIsExpectedImageOpen(false);
    }, [id, exercise?.expected_output]);

    useEffect(() => {
        const dialog = expectedImageDialogRef.current;
        if (!isExpectedImageOpen || !dialog) return;
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = "hidden";
        return () => {
            if (dialog.open) dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, [isExpectedImageOpen]);

    
const expectedOutputImage =
    typeof exercise?.expected_output === "string" &&
    exercise.expected_output.trim()
        ? exercise.expected_output.startsWith("http")
            ? exercise.expected_output
            : `${API_BASE_URL}/${exercise.expected_output.replace(
                  /^\/+/,
                  ""
              )}`
        : null;


    /* ================= SAME LESSON EXERCISES ================= */
    const [lessonExercises, setLessonExercises] = useState([]);
    const [currentExercisePassed, setCurrentExercisePassed] = useState(false);
    const [lessonCompleted, setLessonCompleted] = useState(false);
    const [savedExerciseResults, setSavedExerciseResults] = useState({});
    const [progressNotice, setProgressNotice] = useState("");

    /* ================= TABS ================= */
    const [sidebarTab, setSidebarTab] = useState("question");
    const [scoreTab, setScoreTab] = useState("score");
    const [bottomTab, setBottomTab] = useState("console");

    const [code, setCode] = useState("");
    const [jsPreviewRun, setJsPreviewRun] = useState({ code: "", sequence: 0 });
    useEffect(() => {
        setJsPreviewRun({ code: "", sequence: 0 });
    }, [id]);
    const [defaultCode, setDefaultCode] = useState("");
    const codeTouchedRef = useRef(false);
    const [defaultHtml, setDefaultHtml] = useState("<h1>Hello World</h1>");

    const [latestSubmittedCode, setLatestSubmittedCode] = useState(null);

    const [diagnostics, setDiagnostics] = useState([]);
    const [markerEditor, setMarkerEditor] = useState(null);
    const [errors, setErrors] = useState([]);
    const [successMessage, setSuccessMessage] = useState("");
    const [aiFeedback, setAiFeedback] = useState("");
    const submitBusyRef = useRef(false);
    const resultBoxRef = useRef(null);
    const [scrollResultTick, setScrollResultTick] = useState(0);
    useEffect(() => {
        if (!scrollResultTick) return;
        const timer = setTimeout(() => {
            const box = resultBoxRef.current;
            const scroller = box?.closest(".ex-scroll");
            /* เลื่อนเฉพาะเนื้อหาภายในพาเนลซ้าย ไม่ขยับหน้าเว็บหรือกล่องอื่น */
            if (!box || !scroller || scroller.scrollHeight <= scroller.clientHeight) return;
            const top = box.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 17;
            scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }, 150);
        return () => clearTimeout(timer);
    }, [scrollResultTick]);
    const [submitting, setSubmitting] = useState(false);
    const [submissionId, setSubmissionId] = useState(null);
    const [requestingAI, setRequestingAI] = useState(false);
    const aiClickRef = useRef(false);
    const [aiRequestId, setAiRequestId] = useState(null);
    const [aiStatus, setAiStatus] = useState("not_needed");
    const [aiError, setAiError] = useState("");
    const [quota, setQuota] = useState(null);
    const [quotaError, setQuotaError] = useState("");
    const [retryLoading, setRetryLoading] = useState(false);
    const submissionVersionRef = useRef(0);
    const quotaRefresh = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/ai/quota`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!response.ok) throw new Error("โหลดโควต้าไม่สำเร็จ");
            const data = await response.json();
            setQuota(data.quotas);
            setQuotaError("");
        } catch (error) {
            setQuotaError(error.message);
        }
    };
    useEffect(() => { quotaRefresh(); }, []);
    useEffect(() => {
        if (!aiRequestId || !["pending", "processing"].includes(aiStatus)) return;
        let cancelled = false;
        const poll = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`${API_BASE_URL}/api/submit/ai/${aiRequestId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.status === 404) {
                    if (!cancelled) {
                        setAiRequestId(null);
                        setAiStatus("available");
                        setAiError("คำขอ AI เดิมหมดอายุแล้ว สามารถกดขอคำแนะนำใหม่ได้");
                    }
                    return;
                }
                if (!response.ok) throw new Error("ไม่พบคำขอ AI");
                const data = await response.json();
                if (cancelled) return;
                setAiStatus(data.aiStatus);
                setAiFeedback(data.aiFeedback || "");
                setAiError(data.aiError || "");
                if (["completed", "failed"].includes(data.aiStatus)) quotaRefresh();
            } catch (error) {
                if (!cancelled) { setAiStatus("failed"); setAiError(error.message); }
            }
        };
        poll();
        const interval = setInterval(poll, 2000);
        return () => { cancelled = true; clearInterval(interval); };
    }, [aiRequestId, aiStatus]);
    const requestAIFeedback = async () => {
        if (!submissionId || aiClickRef.current) return;
        aiClickRef.current = true;
        setRequestingAI(true);
        setAiError("");
        const version = submissionVersionRef.current;
        try {
            const response = await fetch(`${API_BASE_URL}/api/submit/ai`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
                body: JSON.stringify({ exercise_id: exercise.id, submissionId })
            });
            const data = await response.json();
            if (version !== submissionVersionRef.current) return;
            if (!response.ok) throw new Error(data.message || "ไม่สามารถขอคำแนะนำ AI ได้");
            setAiRequestId(data.aiRequestId || null);
            setAiStatus(data.aiStatus);
            setAiFeedback(data.aiFeedback || "");
            setAiError(data.aiError || "");
        } catch (error) {
            if (version === submissionVersionRef.current) setAiError(error.message);
        } finally { aiClickRef.current = false; setRequestingAI(false); }
    };
    const retryAIFeedback = async () => {
        if (!aiRequestId || retryLoading) return;
        setRetryLoading(true);
        const version = submissionVersionRef.current;
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/api/submit/ai/${aiRequestId}/retry`, {
                method: "POST", headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (version !== submissionVersionRef.current) return;
            if (!response.ok) throw new Error(data.message || "Retry ไม่สำเร็จ");
            setAiStatus(data.aiStatus);
            setAiFeedback(data.aiFeedback || "");
            setAiError(data.aiError || "");
            if (data.aiStatus === "completed") quotaRefresh();
        } catch (error) { if (version === submissionVersionRef.current) setAiError(error.message); }
        finally { setRetryLoading(false); }
    };

    useEffect(() => { submissionVersionRef.current += 1; }, [id]);

    /* ================= SCORE ================= */
    const [score, setScore] = useState(null);
    const [maxScore, setMaxScore] = useState(5);
    const [totalConditions, setTotalConditions] = useState(null);
    const [passedConditions, setPassedConditions] = useState(0);
    const [failedConditions, setFailedConditions] = useState(0);

    /* ================= THEME ================= */
    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "light"
    );
    const isDark = theme === "dark";

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () =>
        setTheme((prev) => (prev === "light" ? "dark" : "light"));

    /* ================= AI CHAT ================= */
    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState("");
    const [chatLoading, setChatLoading] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    /* ================= CHALLENGE ================= */
    const [timeLeft, setTimeLeft] = useState(0);
    const [deadline, setDeadline] = useState(null);
    const started = deadline !== null;
    const challengeAttemptRef = useRef(null);
    const challengeStorageKeyRef = useRef(null);

    const saveChallengeAttempt = (attempt) => {
        challengeAttemptRef.current = attempt;
        if (!challengeStorageKeyRef.current) return;
        try {
            localStorage.setItem(challengeStorageKeyRef.current, JSON.stringify(attempt));
        } catch (error) {
            console.warn("Could not save Challenge attempt:", error);
        }
    };
    const [timeUp, setTimeUp] = useState(false);
    const [completed, setCompleted] = useState(false);

    const [editorLanguage, setEditorLanguage] = useState("html");
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLeftOpen, setIsLeftOpen] = useState(true);
    const [editorFontSize, setEditorFontSize] = useState(14);
    const [nextLesson, setNextLesson] = useState(null);

    /* ================= PREVIEW / CONSOLE ================= */
    const [previewSize, setPreviewSize] = useState({ device: "desktop", width: null });
    const [previewExpanded, setPreviewExpanded] = useState(false);
    const [previewMenu, setPreviewMenu] = useState(null);
    const previewDialogRef = useRef(null);
    const [columnWeights, setColumnWeights] = useState([27, 43, 30]);
    const [resultWeights, setResultWeights] = useState([64, 36]);
    const [consoleLogs, setConsoleLogs] = useState([]);
    const iframeRef = useRef(null);

    /* ================= HTML / CSS ================= */
    const [htmlCode, setHtmlCode] = useState(`<h1>Hello World</h1>`);
    const [cssCode, setCssCode] = useState(`/* Write your CSS here */`);

    const editorDisabled =
        exercise?.type === "challenge" && (!started || timeUp || completed);

    /* ================= EDITOR ================= */
    const handleEditorMount = (editor, monaco) => {
        registerExerciseHtmlCompletions(monaco);
        const model = editor.getModel();
        if (!(editorLanguage === "css" && model?.getLanguageId() === "html")) {
            setMarkerEditor({ editor, monaco });
        }
        const domNode = editor.getDomNode();

        if (!domNode) return;

        // On touch devices, keep the cursor away from the bottom edge while
        // code suggestions are open so the suggestion list remains visible.
        const isTouchLayout =
            window.matchMedia?.("(pointer: coarse)").matches ||
            window.innerWidth <= 860;

        if (isTouchLayout) {
            const suggestionObserver = new MutationObserver(() => {
                if (!editor.hasTextFocus()) return;

                const suggestionWidget = domNode.querySelector(
                    ".suggest-widget.visible"
                );
                if (!suggestionWidget) return;

                const position = editor.getPosition();
                if (!position) return;

                const visiblePosition = editor.getScrolledVisiblePosition(position);
                if (!visiblePosition) return;

                const editorHeight = domNode.clientHeight;
                const cursorBottom = visiblePosition.top + visiblePosition.height;

                if (cursorBottom > editorHeight - 190) {
                    editor.revealPositionInCenter(position);
                }
            });

            suggestionObserver.observe(domNode, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["class"],
            });

            editor.onDidDispose(() => suggestionObserver.disconnect());
        }

        const blockPaste = (event) => {
            event.preventDefault();
            event.stopPropagation();
        };

        domNode.addEventListener("paste", blockPaste, true);

        editor.addCommand(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyV,
            () => {}
        );
    };

    useEffect(() => {
        if (!markerEditor) return;
        const { editor, monaco } = markerEditor;
        const model = editor.getModel();
        if (!model || model.isDisposed()) return;
        const currentCode = editorLanguage === "css" ? cssCode : code;
        const markers = currentCode === latestSubmittedCode ? diagnostics.map(item => ({
            startLineNumber: item.line, startColumn: item.column,
            endLineNumber: item.endLine || item.line,
            endColumn: Math.max(item.column + 1, item.endColumn || item.column + 1),
            message: item.kind === "syntax" ? item.message : `โค้ดที่เกี่ยวข้อง: ${item.message}`,
            severity: item.kind === "syntax" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
            source: "CodeLab"
        })) : [];
        monaco.editor.setModelMarkers(model, "codelab-judge", markers);

        // รวมหลายข้อผิดพลาดในบรรทัดเดียวให้เป็นจุดเดียว พร้อมข้อความ Hover
        const byLine = new Map();
        for (const item of markers) {
            if (!Number.isInteger(item.startLineNumber) ||
                item.startLineNumber < 1 || item.startLineNumber > model.getLineCount()) continue;
            if (!byLine.has(item.startLineNumber)) byLine.set(item.startLineNumber, new Set());
            byLine.get(item.startLineNumber).add(item.message);
        }
        const decorationIds = editor.deltaDecorations([], Array.from(byLine, ([line, messages]) => ({
            range: new monaco.Range(line, 1, line, 1),
            options: {
                isWholeLine: true,
                glyphMarginClassName: "codelab-error-glyph",
                glyphMarginHoverMessage: Array.from(messages, message => ({
                    value: String(message).replace(/[\\`*_{}\[\]()<>#+.!|~-]/g, "\\$&"),
                    isTrusted: false,
                    supportHtml: false
                }))
            }
        })));
        return () => {
            if (!model.isDisposed()) monaco.editor.setModelMarkers(model, "codelab-judge", []);
            if (!editor.getModel()?.isDisposed()) editor.deltaDecorations(decorationIds, []);
        };
    }, [markerEditor, diagnostics, code, cssCode, latestSubmittedCode, editorLanguage]);

    /* ================= LIVE PREVIEW ================= */
    const cssPreviewHtml = `
        <style>${cssCode}</style>
        ${htmlCode}
    `;

    const previewHtml = withHook(
        editorLanguage === "html"
            ? code
            : editorLanguage === "css"
            ? cssPreviewHtml
            : `
                <!DOCTYPE html>
                <html>
                    <body>
                        ${ALERT_PREVIEW_HOOK}
                        <script>
                            ${jsPreviewRun.code}
                        </script>
                    </body>
                </html>
            `
    );

    useEffect(() => {
        setConsoleLogs([]);
    }, [previewHtml]);

    useEffect(() => {
        const handleMessage = (event) => {
            if (
                !event.data?.__ep ||
                event.source !== iframeRef.current?.contentWindow
            ) {
                return;
            }

            setConsoleLogs((prev) =>
                [
                    ...prev,
                    {
                        type: event.data.type,
                        text: event.data.text,
                    },
                ].slice(-200)
            );
        };

        window.addEventListener("message", handleMessage);

        return () => {
            window.removeEventListener("message", handleMessage);
        };
    }, []);

    /* ================= LOAD EXERCISE ================= */
    useEffect(() => {
        let cancelled = false;

        const loadExercise = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/exercises/${id}`
                );

                const data = await response.json();

                if (cancelled) return;

                if (!response.ok) throw new Error(data.message || "ไม่สามารถโหลดแบบฝึกหัดได้");
                setExercise(data);

                /* Reset current exercise state */
                setCurrentExercisePassed(false);
                setLessonCompleted(false);
                setSavedExerciseResults({});
                setProgressNotice("");

                const challengeKey = data.type === "challenge"
                    ? getChallengeStorageKey(id)
                    : null;
                const attempt = challengeKey ? readChallengeAttempt(challengeKey) : null;
                challengeStorageKeyRef.current = challengeKey;
                challengeAttemptRef.current = attempt;

                const remaining = attempt
                    ? remainingChallengeSeconds(attempt.deadline)
                    : Number(data.time_limit) || 0;
                setDeadline(attempt?.deadline ?? null);
                setTimeUp(Boolean(attempt && !attempt.completed && remaining === 0));
                setCompleted(attempt?.completed === true);

                setLessonExercises([]);
                setNextLesson(null);

                setTimeLeft(challengeKey ? remaining : 0);

                const language = (data.language || "html").toLowerCase();

                setEditorLanguage(language);

                let template = "";

                switch (language) {
                    case "html":
                        template = `<h1>Hello World</h1>`;
                        break;

                    case "css":
                        template = `/* Write your CSS here */`;
                        break;

                    case "javascript":
                        template = `// Write your JavaScript here`;
                        break;

                    default:
                        template = "";
                }

                // Explicit empty string means an intentionally empty starter; null keeps old exercises compatible.
                if (typeof data.starter_code === "string") template = data.starter_code;
                const htmlTemplate = typeof data.starter_html === "string" ? data.starter_html : "<h1>Hello World</h1>";
                codeTouchedRef.current = Boolean(attempt);
                setDefaultHtml(htmlTemplate);
                setDefaultCode(template);
                setCode(language === "css" ? template : (attempt?.code ?? template));

                setDiagnostics([]);
                setSubmissionId(null);
                setLatestSubmittedCode(null);

                setScore(null);
                setMaxScore(5);
                setTotalConditions(null);
                setPassedConditions(0);
                setFailedConditions(0);

                setErrors([]);
                setSuccessMessage("");
                setAiFeedback("");
                setAiRequestId(null);
                setAiStatus("not_needed");
                setAiError("");
                setScoreTab("score");

                if (language === "css") {
                    setHtmlCode(htmlTemplate);
                    setCssCode(attempt?.code ?? template);
                }

                /* ================= LOAD LESSON INFO ================= */
                if (data.lesson_id) {
                    try {
                        const lessonResponse = await fetch(
                            `${API_BASE_URL}/api/lessons/${data.lesson_id}`
                        );

                        const currentLesson = await lessonResponse.json();

                        if (cancelled) return;

                        if (currentLesson.category_id) {
                            const lessonsResponse = await fetch(
                                `${API_BASE_URL}/api/categories/${currentLesson.category_id}/lessons`
                            );

                            const lessons = await lessonsResponse.json();

                            if (cancelled) return;

                            const currentIndex = lessons.findIndex(
                                (lesson) =>
                                    Number(lesson.id) ===
                                    Number(data.lesson_id)
                            );

                            if (
                                currentIndex !== -1 &&
                                currentIndex < lessons.length - 1
                            ) {
                                setNextLesson(lessons[currentIndex + 1]);
                            } else {
                                setNextLesson(null);
                            }
                        }
                    } catch (error) {
                        console.error(error);
                    }

                    /* ================= LOAD SAME LESSON EXERCISES ================= */
                    try {
                        const exercisesResponse = await fetch(
                            `${API_BASE_URL}/api/lessons/${data.lesson_id}/exercises`
                        );

                        const exercisesData = await exercisesResponse.json();

                        if (cancelled) return;

                        const exercises = Array.isArray(exercisesData)
                            ? exercisesData
                            : Array.isArray(exercisesData?.exercises)
                            ? exercisesData.exercises
                            : [];

                        setLessonExercises(exercises);
                    } catch (error) {
                        console.error(error);
                        setLessonExercises([]);
                    }
                }
            } catch (error) {
                if (!cancelled) setExerciseLoadError(error.message);
            }
        };

        loadExercise();

        return () => {
            cancelled = true;
        };
    }, [id]);

    /* ================= LOAD USER PROGRESS ================= */
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));

        if (!user?.id || !exercise?.lesson_id) return;

        let cancelled = false;
        const loadVersion = submissionVersionRef.current;
        const loadProgress = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/progress/${user.id}`
                );

                const data = await response.json();

                if (
    cancelled ||
    loadVersion !== submissionVersionRef.current
) {
    return;
}

const progress = Array.isArray(data.progress)
                    ? data.progress
                    : [];

                const currentLessonProgress = progress.find(
                    (item) =>
                        Number(item.lesson_id) ===
                        Number(exercise.lesson_id)
                );

                const submittedCodes =
                    currentLessonProgress?.submitted_codes || {};
                setSavedExerciseResults(submittedCodes);

                const submittedExercise =
                    submittedCodes?.[String(exercise.id)];

                /* ================= CHECK CURRENT EXERCISE ================= */
                const currentPassed =
                    submittedExercise &&
                    typeof submittedExercise === "object" &&
                    !Array.isArray(submittedExercise)
                        ? submittedExercise.passed === true
                        : false;

                setCurrentExercisePassed(currentPassed);

                /* completed = สถานะของ Exercise ปัจจุบัน ไม่ใช่ทั้ง Lesson */
                const attempt = challengeAttemptRef.current;
                setCompleted(attempt ? attempt.completed === true : currentPassed);

                if (currentPassed) {
                    setSuccessMessage("คุณได้ทำแบบฝึกหัดนี้ผ่านเรียบร้อยแล้ว");
                } else {
                    setSuccessMessage("");
                }

                /* ================= CHECK ALL LESSON EXERCISES ================= */
                const allExercises = Array.isArray(lessonExercises)
                    ? lessonExercises
                    : [];

                let allPassed = false;

                if (allExercises.length === 0) {
                    /* ถ้ายังโหลดรายการ Exercise ไม่ทัน ใช้ completed จาก backend แทน */
                    allPassed = currentLessonProgress?.completed === true;
                } else {
                    allPassed = allExercises.every((item) => {
                        const submitted = submittedCodes?.[String(item.id)];

                        return (
                            submitted &&
                            typeof submitted === "object" &&
                            submitted.passed === true
                        );
                    });
                }

                setLessonCompleted(allPassed);

                /* ================= LOAD CURRENT SCORE ================= */
                let latestCode = null;

                if (
                    submittedExercise &&
                    typeof submittedExercise === "object" &&
                    !Array.isArray(submittedExercise)
                ) {
                    latestCode = submittedExercise.code ?? null;

                    setScore(
                        submittedExercise.score !== undefined &&
                            submittedExercise.score !== null
                            ? Number(submittedExercise.score)
                            : null
                    );

                    setMaxScore(
                        submittedExercise.maxScore !== undefined &&
                            submittedExercise.maxScore !== null
                            ? Number(submittedExercise.maxScore)
                            : 5
                    );

                    setTotalConditions(
                        submittedExercise.totalConditions !== undefined &&
                            submittedExercise.totalConditions !== null
                            ? Number(submittedExercise.totalConditions)
                            : null
                    );

                    setPassedConditions(
                        submittedExercise.passedConditions !== undefined &&
                            submittedExercise.passedConditions !== null
                            ? Number(submittedExercise.passedConditions)
                            : 0
                    );

                    setFailedConditions(
                        submittedExercise.failedConditions !== undefined &&
                            submittedExercise.failedConditions !== null
                            ? Number(submittedExercise.failedConditions)
                            : 0
                    );

                    setDiagnostics(submittedExercise.diagnostics ?? []);
                    setErrors(submittedExercise.errors ?? []);

setAiFeedback(
    typeof submittedExercise.aiFeedback === "string"
        ? submittedExercise.aiFeedback
        : ""
);

setSubmissionId(submittedExercise.submissionId ?? null);
setAiRequestId(
    submittedExercise.aiRequestId ?? null
);

setAiStatus(
    submittedExercise.aiStatus ??
    (submittedExercise.aiFeedback
        ? "completed"
        : "not_needed")
);

setAiError(
    submittedExercise.aiError ?? ""
);
                } else {
                    latestCode = submittedExercise ?? null;
                }

                if (latestCode !== undefined && latestCode !== null) {
                    setLatestSubmittedCode(latestCode);

                    if (!codeTouchedRef.current) {
                        if (editorLanguage === "css") setCssCode(latestCode);
                        else setCode(latestCode);
                    }
                } else {
                    setLatestSubmittedCode(null);
                }
            } catch (error) {
                console.error(error);
            }
        };

        loadProgress();

        return () => {
            cancelled = true;
        };
    }, [exercise, editorLanguage, lessonExercises]);

    /* ================= CHALLENGE TIMER ================= */
    useEffect(() => {
        if (deadline === null || completed || timeUp) return;

        const updateTimer = () => {
            const remaining = remainingChallengeSeconds(deadline);
            setTimeLeft(remaining);
            if (remaining === 0) setTimeUp(true);
        };

        updateTimer();
        const timer = setInterval(updateTimer, 250);
        window.addEventListener("focus", updateTimer);
        return () => {
            clearInterval(timer);
            window.removeEventListener("focus", updateTimer);
        };
    }, [deadline, completed, timeUp]);

    const challengeGateRef = useRef(null);
    const needsChallengeStart = exercise?.type === "challenge" && !started && !currentExercisePassed;
    useEffect(() => {
        const dialog = challengeGateRef.current;
        if (!needsChallengeStart || !dialog) return;
        dialog.showModal();
        return () => dialog.close();
    }, [needsChallengeStart]);

    /* ================= LOADING ================= */
    if (!exercise) {
        return (
            <div className={`hp ex-page ex-v2 ex-center ${isDark ? "dark" : ""}`}>
                <style>{css}</style>

                <div className="ex-state">
                    {exerciseLoadError ? (
                        <><p role="alert">{exerciseLoadError}</p>
                        <button type="button" className="hp-btn soft" onClick={() => navigate(-1)}>ย้อนกลับ</button></>
                    ) : <><div className="ex-spinner" />กำลังโหลดแบบฝึกหัด...</>}
                </div>
            </div>
        );
    }

    /* ================= EDITOR ZOOM ================= */
    const zoomOut = () => setEditorFontSize((prev) => Math.max(10, prev - 2));

    const zoomIn = () => setEditorFontSize((prev) => Math.min(24, prev + 2));

    const resetZoom = () => setEditorFontSize(14);

    const startChallenge = (draft) => {
        const duration = Number(exercise.time_limit) || 0;
        const newDeadline = Date.now() + duration * 1000;
        codeTouchedRef.current = true;
        saveChallengeAttempt({ deadline: newDeadline, code: draft, completed: false });
        setDeadline(newDeadline);
        setTimeLeft(remainingChallengeSeconds(newDeadline));
        setTimeUp(duration <= 0);
        setCompleted(false);
    };

    const changeCode = (value) => {
        const draft = value ?? "";
        const attempt = challengeAttemptRef.current;
        if (exercise.type === "challenge") {
            if (!attempt || attempt.completed || remainingChallengeSeconds(attempt.deadline) === 0) return;
            saveChallengeAttempt({ ...attempt, code: draft });
        }
        codeTouchedRef.current = true;
        if (editorLanguage === "css") setCssCode(draft);
        else setCode(draft);
    };

    /* ================= RETRY CHALLENGE ================= */
    const handleRetryChallenge = () => {
        if (submitBusyRef.current) return;
        startChallenge(defaultCode);

        setProgressNotice("");

        setScore(null);
        setMaxScore(5);
        setTotalConditions(null);
        setPassedConditions(0);
        setFailedConditions(0);

        setErrors([]);
        setSuccessMessage("");
        setAiFeedback("");
        setAiRequestId(null);
        setAiStatus("not_needed");
        setLatestSubmittedCode(null);

        setScoreTab("score");

        if (editorLanguage === "css") {
            codeTouchedRef.current = true;
            setHtmlCode(defaultHtml);
            setCssCode(defaultCode);
        } else {
            setCode(defaultCode);
        }
    };

    /* ================= RESET CODE ================= */
    const resetCode = () => {
        setJsPreviewRun(prev => ({ code: "", sequence: prev.sequence + 1 }));
        submissionVersionRef.current += 1;
        setDiagnostics([]);
        setSubmissionId(null);
        changeCode(defaultCode);
        if (editorLanguage === "css") setHtmlCode(defaultHtml);

        setErrors([]);
        setSuccessMessage("");
        setAiFeedback("");
        setAiRequestId(null);
        setAiStatus("not_needed");

        setScore(null);
        setMaxScore(5);
        setTotalConditions(null);
        setPassedConditions(0);
        setFailedConditions(0);

        setScoreTab("score");

        if (exercise.type !== "challenge") {
            setCompleted(false);
        }
    };

    /* ================= SUBMIT CODE ================= */
    const submitCode = async () => {
        if (submitBusyRef.current || editorDisabled) return;
        const attempt = challengeAttemptRef.current;
        if (attempt && remainingChallengeSeconds(attempt.deadline) === 0) {
            setTimeUp(true);
            setTimeLeft(0);
            return;
        }
        submitBusyRef.current = true;
        setSubmitting(true);
        submissionVersionRef.current += 1;
        const version = submissionVersionRef.current;
        setSubmissionId(null);
        setAiRequestId(null);
        setAiStatus("not_needed");
        try {
            setProgressNotice("");

            const submittedCode = editorLanguage === "css" ? cssCode : code;

            const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

if (!token) {
    setErrors(["กรุณาเข้าสู่ระบบใหม่อีกครั้ง"]);
    setScoreTab("recommendation");
    return;
}

            const response = await fetch(`${API_BASE_URL}/api/submit`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    },
                body: JSON.stringify({
                    exercise_id: exercise.id,
                    code: submittedCode,
                    user_id: user?.id,
                }),
            });

            const data = await response.json();
            if (version !== submissionVersionRef.current) return;
            if (!response.ok) {
    throw new Error(data.message || "ไม่สามารถตรวจคำตอบได้");
}

            // รันสำเนาโค้ดที่ส่งตรวจ แม้ไม่ผ่าน Rules ก็แสดง Output ของโค้ดได้
            if (editorLanguage === "javascript") {
                setConsoleLogs([]);
                setJsPreviewRun(prev => ({ code: submittedCode, sequence: prev.sequence + 1 }));
            }

            setScore(
                data.score !== undefined && data.score !== null
                    ? Number(data.score)
                    : null
            );

            setMaxScore(
                data.maxScore !== undefined && data.maxScore !== null
                    ? Number(data.maxScore)
                    : 5
            );

            setTotalConditions(
                data.totalConditions !== undefined &&
                    data.totalConditions !== null
                    ? Number(data.totalConditions)
                    : null
            );

            setPassedConditions(
                data.passedConditions !== undefined &&
                    data.passedConditions !== null
                    ? Number(data.passedConditions)
                    : 0
            );

            setFailedConditions(
                data.failedConditions !== undefined &&
                    data.failedConditions !== null
                    ? Number(data.failedConditions)
                    : 0
            );

            setDiagnostics(data.diagnostics || []);
            setSubmissionId(data.submissionId || null);
            setAiFeedback(data.aiFeedback || "");
            setAiRequestId(data.aiRequestId || null);
            setAiStatus(data.aiStatus || "not_needed");
            setAiError("");
            quotaRefresh();
            setLatestSubmittedCode(submittedCode);

            if (data.success) {
                if (attempt && readChallengeAttempt(challengeStorageKeyRef.current)?.deadline === attempt.deadline) {
                    saveChallengeAttempt({ ...challengeAttemptRef.current, completed: true });
                }
                /* Exercise ปัจจุบันผ่าน */
                setCurrentExercisePassed(true);
                setCompleted(true);

                setSuccessMessage(data.message || "ผ่านการทดสอบทั้งหมดแล้ว!");

                setErrors([]);
                setScoreTab("score");

                /* โหลด progress ล่าสุดเพื่อเช็กว่าผ่านครบทุกข้อใน Lesson หรือยัง */
                try {
                    const progressResponse = await fetch(
                        `${API_BASE_URL}/api/progress/${user?.id}`
                    );

                    const progressData = await progressResponse.json();

                    const progress = Array.isArray(progressData.progress)
                        ? progressData.progress
                        : [];

                    const currentLessonProgress = progress.find(
                        (item) =>
                            Number(item.lesson_id) ===
                            Number(exercise.lesson_id)
                    );

                    const submittedCodes =
                        currentLessonProgress?.submitted_codes || {};
                    setSavedExerciseResults(submittedCodes);

                    const allPassed =
                        lessonExercises.length > 0
                            ? lessonExercises.every((item) => {
                                  const submitted =
                                      submittedCodes?.[String(item.id)];

                                  return (
                                      submitted &&
                                      typeof submitted === "object" &&
                                      submitted.passed === true
                                  );
                              })
                            : currentLessonProgress?.completed === true;

                    setLessonCompleted(allPassed);
                } catch (progressError) {
                    console.error(progressError);
                    setLessonCompleted(false);
                }
            } else {
                /* Exercise ปัจจุบันไม่ผ่าน */
                setCurrentExercisePassed(false);
                setSuccessMessage("");
                setErrors(data.errors || []);

                setCompleted(false);

                setScoreTab("recommendation");

                setLessonCompleted(false);
            }
        } catch (error) {
            if (version !== submissionVersionRef.current) return;
            console.error(error);

            setCurrentExercisePassed(false);
            setSuccessMessage("");
            setErrors(["ไม่สามารถเชื่อมต่อกับระบบตรวจคำตอบได้"]);

            setScore(null);
            setTotalConditions(null);
            setPassedConditions(0);
            setFailedConditions(0);

            setCompleted(false);
            setScoreTab("recommendation");
        } finally {
            submitBusyRef.current = false;
            setSubmitting(false);
            if (version === submissionVersionRef.current) setScrollResultTick((tick) => tick + 1);
        }
    };

    /* ================= AI CHAT ================= */
    const sendChatMessage = async () => {
    if (!chatInput.trim()) return;

    const token = localStorage.getItem("token");

    if (!token) {
        setChatMessages((prev) => [
            ...prev,
            {
                role: "ai",
                content: "กรุณาเข้าสู่ระบบใหม่อีกครั้ง",
            },
        ]);
        return;
    }

        const message = chatInput.trim();

        setChatMessages((prev) => [
            ...prev,
            {
                role: "user",
                content: message,
            },
        ]);

        setChatInput("");
        setChatLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
                method: "POST",
                headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
},
                body: JSON.stringify({
                    message,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "AI Chat Error");
            }

            setChatMessages((prev) => [
                ...prev,
                {
                    role: "ai",
                    content: data.reply,
                },
            ]);
        } catch (error) {
            console.error(error);

            setChatMessages((prev) => [
                ...prev,
                {
                    role: "ai",
                    content: "ไม่สามารถเชื่อมต่อ AI ได้ในขณะนี้",
                },
            ]);
        } finally {
            setChatLoading(false);
            quotaRefresh();
        }
    };

    /* ================= NAVIGATION ================= */

    /* กลับไป Lesson Detail โดยตรง */
    const goBackToLesson = () => {
        if (!exercise?.lesson_id) return;

        navigate(`/lesson/${exercise.lesson_id}`);

        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        }, 100);
    };

    /* เปลี่ยนไป Exercise อื่นใน Lesson เดียวกัน */
    const goToExercise = (exerciseId) => {
        if (!exerciseId) return;

        if (Number(exerciseId) === Number(exercise.id)) {
            return;
        }

        navigate(`/exercise/${exerciseId}`);

        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        }, 100);
    };

    /* ตรวจว่า Exercise ที่ยังไม่ผ่านมีอะไรบ้าง */
    const getMissingExercises = async () => {
        const user = JSON.parse(localStorage.getItem("user"));

        if (!user?.id || !exercise?.lesson_id) {
            return [];
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/progress/${user.id}`
            );

            const data = await response.json();

            const progress = Array.isArray(data.progress) ? data.progress : [];

            const currentLessonProgress = progress.find(
                (item) =>
                    Number(item.lesson_id) === Number(exercise.lesson_id)
            );

            const submittedCodes =
                currentLessonProgress?.submitted_codes || {};

            return lessonExercises.filter((item) => {
                const submitted = submittedCodes?.[String(item.id)];

                return !(
                    submitted &&
                    typeof submitted === "object" &&
                    submitted.passed === true
                );
            });
        } catch (error) {
            console.error(error);

            /* ถ้าโหลดไม่ได้ ใช้ local state เท่าที่มี */
            return lessonExercises.filter((item) =>
                Number(item.id) === Number(exercise.id)
                    ? !currentExercisePassed
                    : true
            );
        }
    };

    /* ไปบทเรียนถัดไปได้เมื่อ Exercise ทุกข้อผ่านแล้วเท่านั้น */
    const goToNextLesson = async () => {
        if (!nextLesson) return;

        setProgressNotice("");

        const missingExercises = await getMissingExercises();

        if (missingExercises.length > 0) {
            const missingLabels = missingExercises.map((item) =>
                item.type === "challenge"
                    ? "แบบฝึกหัดท้าทาย"
                    : "แบบฝึกหัดพื้นฐาน"
            );

            const uniqueLabels = [...new Set(missingLabels)];

            setProgressNotice(
                `กรุณาทำ${uniqueLabels.join(
                    " และ "
                )}ให้เสร็จก่อน จึงจะไปบทเรียนถัดไปได้`
            );

            return;
        }

        setLessonCompleted(true);

        navigate(`/lesson/${nextLesson.id}`);

        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        }, 100);
    };

    /* ================= TEST RESULT ================= */
    const hasTestResult = Boolean(
        successMessage || errors.length > 0 || score !== null
    );

    /* passed หมายถึง Exercise ปัจจุบัน ไม่ใช่ Lesson ทั้งหมด */
    const passed = currentExercisePassed;

    const totalTests =
        exercise.total_test_cases ??
        exercise.test_case_count ??
        exercise.testCasesCount ??
        null;

    const scorePercent =
        score !== null && maxScore
            ? Math.min(100, Math.round((score / maxScore) * 100))
            : 0;

    const isChallenge = exercise.type === "challenge";
    const isCssMode = editorLanguage === "css";

    const languageLabel =
        {
            html: "HTML",
            css: "CSS",
            javascript: "JavaScript",
        }[editorLanguage] || editorLanguage;

    const editorOptions = {
        glyphMargin: true,
        readOnly: editorDisabled,
        fontSize: editorFontSize,
        fontFamily: "Prompt, sans-serif",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 14, bottom: 14 },
        // Allow completion widgets to escape the editor's clipped area.
        fixedOverflowWidgets: true,
        suggestFontSize: 15,
        suggestLineHeight: 24,
        quickSuggestionsDelay: 80,
        snippetSuggestions: "bottom",
    };

    const workspaceClass = `ex-ws ${isLeftOpen ? "" : "no-left"} ${
        isFullscreen ? "full" : ""
    }`;

    const workspaceColumns = [
        isLeftOpen && `minmax(240px, ${columnWeights[0]}fr) 14px`,
        `minmax(300px, ${columnWeights[1]}fr)`,
        !isFullscreen && `14px minmax(260px, ${columnWeights[2]}fr)`,
    ].filter(Boolean).join(" ");

    function resizeColumns(index, weights, delta) {
        const movement = delta * (weights[0] + weights[1]);
        setColumnWeights((current) => current.map((weight, position) => {
            if (position === index) return Math.max(1, weights[0] + movement);
            if (position === index + 1) return Math.max(1, weights[1] - movement);
            return weight;
        }));
    }

    /* แยก Basic / Challenge */
    const basicExercise = lessonExercises.find((item) => item.type === "basic");

    const challengeExercise = lessonExercises.find(
        (item) => item.type === "challenge"
    );

    const pendingExercise = lessonExercises.find((item) =>
        Number(item.id) !== Number(exercise.id) &&
        savedExerciseResults[String(item.id)]?.passed !== true
    );

    return (
        <div className={`hp ex-page ex-v2 ex ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            {isExpectedImageOpen && expectedOutputImage && (
                <dialog
                    ref={expectedImageDialogRef}
                    className="ex-image-dialog"
                    aria-labelledby="ex-image-dialog-title"
                    onCancel={(event) => {
                        event.preventDefault();
                        setIsExpectedImageOpen(false);
                    }}
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsExpectedImageOpen(false);
                        }
                    }}
                >
                    <div className="ex-image-dialog-panel">
                        <div className="ex-image-dialog-head">
                            <h2 id="ex-image-dialog-title">ผลลัพธ์ที่คาดหวัง</h2>
                            <button
                                type="button"
                                className="ex-image-dialog-close"
                                aria-label="ปิดภาพขยาย"
                                autoFocus
                                onClick={() => setIsExpectedImageOpen(false)}
                            >
                                ×
                            </button>
                        </div>
                        <img src={expectedOutputImage} alt="ภาพขยายผลลัพธ์ที่คาดหวัง" />
                    </div>
                </dialog>
            )}


            {/* ===== Header ===== */}
            <header className={`ex-header ${isChallenge && (started || completed || timeUp) ? "ex-header-timed" : ""}`}>
                <div className="ex-header-left">
                    <button
                        type="button"
                        className="hp-btn soft small"
                        onClick={goBackToLesson}
                    >
                        <Icon>{I.back}</Icon>
                        <span className="hide-sm">กลับบทเรียน</span>
                    </button>

                    {lessonExercises.length > 0 && (
                        <div className="ex-exercise-nav">
                            {basicExercise && (
                                <button
                                    type="button"
                                    className={`ex-nav-btn ${
                                        Number(basicExercise.id) ===
                                        Number(exercise.id)
                                            ? "on"
                                            : ""
                                    }`}
                                    onClick={() => goToExercise(basicExercise.id)}
                                    disabled={
                                        Number(basicExercise.id) ===
                                        Number(exercise.id)
                                    }
                                >
                                    แบบฝึกหัดพื้นฐาน
                                </button>
                            )}

                            {challengeExercise && (
                                <button
                                    type="button"
                                    className={`ex-nav-btn ${
                                        Number(challengeExercise.id) ===
                                        Number(exercise.id)
                                            ? "on"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        goToExercise(challengeExercise.id)
                                    }
                                    disabled={
                                        Number(challengeExercise.id) ===
                                        Number(exercise.id)
                                    }
                                >
                                    แบบฝึกหัดท้าทาย
                                </button>
                            )}
                        </div>
                    )}
                </div>

            {isChallenge && (started || completed || timeUp) && (
                <div className="ex-challenge-status">
                    {completed ? (
                        <span role="status">ทำแบบฝึกหัดท้าทายสำเร็จแล้ว</span>
                    ) : timeUp ? (
                        <span role="status">รอบนี้หมดเวลาแล้ว</span>
                    ) : (
                        <span role="timer"><Icon>{I.clock}</Icon> เหลือเวลา <b>{formatCountdown(timeLeft)}</b></span>
                    )}
                    {(timeUp || completed) && (
                        <button type="button" className="hp-btn soft small"
                            onClick={handleRetryChallenge} disabled={submitting}>
                            <Icon>{I.reset}</Icon> {completed ? "ทำอีกครั้ง" : "รีเซตเวลา"}
                        </button>
                    )}
                </div>
            )}
                <div className="ex-header-right">
                    <div className="ex-quota-list">
                        {Object.entries({ basic: "Basic", challenge: "Challenge", chat: "Chat" }).map(([category, label]) => {
                            const item = quota?.[category];
                            const ratio = Number(item?.limit) > 0 && item.remaining != null
                                ? (Number(item.remaining) / Number(item.limit)) * 100
                                : Number(item?.remainingPercentage ?? item?.percentage);
                            const remaining = Number.isFinite(ratio) ? Math.max(0, Math.min(100, ratio)) : null;
                            return (
                                <div key={category} className="ex-quota-item"
                                    title={item ? `${Number(item.remaining).toLocaleString()} / ${Number(item.limit).toLocaleString()} Tokens คงเหลือ` : undefined}>
                                    <div className="ex-quota-label">
                                        <strong>{label}</strong>
                                        <span>{remaining === null ? "—" : `${remaining.toLocaleString("th-TH", { maximumFractionDigits: 2 })}%`}</span>
                                    </div>
                                    {remaining === null ? (
                                        <div className="ex-quota-track" aria-hidden="true" />
                                    ) : (
                                        <progress className="ex-quota-track" data-category={category}
                                            aria-label={`โควต้า ${label} คงเหลือ`} value={remaining} max={100} />
                                    )}
                                </div>
                            );
                        })}
                        {quotaError && <small>{quotaError}</small>}
                    </div>
                    <button
                        type="button"
                        className="hp-iconbtn"
                        onClick={toggleTheme}
                        aria-label="สลับโหมดสว่าง/มืด"
                        title={
                            isDark
                                ? "เปลี่ยนเป็นโหมดสว่าง"
                                : "เปลี่ยนเป็นโหมดมืด"
                        }
                    >
                        <img className="ex-theme-image" src={isDark ? "/assets/icon/Register/sun.png" : "/assets/icon/LessonDetail/moon.png"} alt="" />
                    </button>
                </div>
            </header>

            {needsChallengeStart && (
                <dialog ref={challengeGateRef} className="ex-challenge-gate"
                    aria-labelledby="ex-challenge-gate-title" onCancel={(event) => event.preventDefault()}>
                    <h2 id="ex-challenge-gate-title">พร้อมเริ่มจับเวลาหรือยัง?</h2>
                    <p>เวลาจะเริ่มนับถอยหลังเมื่อกดเริ่มทำแบบฝึกหัด</p>
                    <button type="button" className="hp-btn primary"
                        onClick={() => startChallenge(editorLanguage === "css" ? cssCode : code)}>
                        <Icon>{I.play}</Icon> เริ่มจับเวลา
                    </button>
                    <button type="button" className="hp-btn soft" onClick={goBackToLesson}>
                        กลับบทเรียน
                    </button>
                </dialog>
            )}
            {/* ===== Workspace ===== */}
            <main className={workspaceClass} style={{ "--ex-workspace-columns": workspaceColumns }}>
                {/* ---------- COLUMN 1 : โจทย์ ---------- */}
                {isLeftOpen && (
                    <section className="ex-panel ex-left">
                        <div className="ex-scroll">
                            {/* Question / Hint */}
                            <div className="ex-box">
                                <div className="ex-seg-row">
                                    <div className="ex-seg">
                                        <button
                                            type="button"
                                            className={
                                                sidebarTab === "question"
                                                    ? "on"
                                                    : ""
                                            }
                                            onClick={() =>
                                                setSidebarTab("question")
                                            }
                                        >
                                            โจทย์
                                        </button>

                                        <button
                                            type="button"
                                            className={
                                                sidebarTab === "hint" ? "on" : ""
                                            }
                                            onClick={() => setSidebarTab("hint")}
                                        >
                                            คำใบ้
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        className="hp-btn soft small"
                                        onClick={() => setIsLeftOpen(false)}
                                        title="ซ่อนพาเนลโจทย์"
                                    >
                                        <Icon>{I.panel}</Icon>
                                        <span className="hide-md">
                                            ย่อพาเนลโจทย์
                                        </span>
                                    </button>
                                </div>

                                


{sidebarTab === "question" ? (
    <div
        className="ex-rich"
        dangerouslySetInnerHTML={{
            __html: exercise.question || "",
        }}
    />
) : (
    <>
        <div
            className="ex-rich"
            dangerouslySetInnerHTML={{
                __html:
                    exercise.hint ||
                    "<p>ไม่มีคำใบ้สำหรับข้อนี้</p>",
            }}
        />

        {expectedOutputImage && (
            <div className="ex-expected-output">
                <h3>ผลลัพธ์ที่คาดหวัง</h3>
                <div className="ex-expected-image-wrap">
                    <img src={expectedOutputImage} alt="ผลลัพธ์ที่คาดหวัง" />
                    <button type="button" className="ex-expected-expand"
                        onClick={() => setIsExpectedImageOpen(true)}
                        aria-label="ขยายภาพผลลัพธ์ที่คาดหวัง" aria-haspopup="dialog" title="ขยายภาพ">
                        <Icon>{I.expand}</Icon>
                    </button>
                </div>
            </div>
        )}
    </>
)}


                            </div>

                            {/* Actions */}
                            <div className="ex-actions">
                                <button
                                    type="button"
                                    className="hp-btn primary"
                                    onClick={submitCode}
                                    disabled={editorDisabled}
                                >
                                    <Icon>{I.send}</Icon>
                                    ส่งตรวจคำตอบ
                                </button>

                                <button
                                    type="button"
                                    className="hp-btn pink"
                                    onClick={() => setIsChatOpen(true)}
                                >
                                    <Icon>{I.bot}</Icon>
                                    Ask AI
                                </button>
                            </div>

                            {/* Score / Recommendation */}
                            <div className="ex-box" ref={resultBoxRef}>
                                <div className="ex-seg">
                                    <button
                                        type="button"
                                        className={scoreTab === "score" ? "on" : ""}
                                        onClick={() => setScoreTab("score")}
                                    >
                                        คะแนน
                                    </button>

                                    <button
                                        type="button"
                                        className={
                                            scoreTab === "recommendation"
                                                ? "on"
                                                : ""
                                        }
                                        onClick={() =>
                                            setScoreTab("recommendation")
                                        }
                                    >
                                        คำแนะนำ
                                    </button>
                                </div>

                                {scoreTab === "score" && (
                                    <div className="ex-score">
                                        {!hasTestResult ? (
                                            <p className="ex-empty">
                                                กดปุ่ม "ส่งตรวจคำตอบ"
                                                เพื่อตรวจคำตอบและดูคะแนน
                                            </p>
                                        ) : (
                                            <>
                                                <div className="ex-score-main">
                                                    <small>คะแนนที่ได้</small>

                                                    <div className="ex-score-num">
                                                        {score !== null
                                                            ? score
                                                            : "-"}
                                                        <span>/{maxScore}</span>
                                                    </div>
                                                </div>

                                                <div className="ex-bar">
                                                    <div
                                                        style={{
                                                            width: `${scorePercent}%`,
                                                        }}
                                                    />
                                                </div>

                                                <div
                                                    className={`ex-status ${
                                                        passed ? "pass" : "fail"
                                                    }`}
                                                >
                                                    <Icon>
                                                        {passed
                                                            ? I.check
                                                            : I.alert}
                                                    </Icon>

                                                    {passed
                                                        ? "ผ่านแบบฝึกหัด"
                                                        : "ยังไม่ผ่านแบบฝึกหัด"}
                                                </div>

                                                {totalConditions !== null && (
                                                    <div className="ex-cond">
                                                        <span>เงื่อนไขที่ผ่าน</span>

                                                        <strong>
                                                            <b className="pass">
                                                                {passedConditions}
                                                            </b>{" "}
                                                            / {totalConditions}
                                                        </strong>

                                                        {failedConditions > 0 && (
                                                            <em>
                                                                ไม่ผ่าน{" "}
                                                                {failedConditions}{" "}
                                                                เงื่อนไข
                                                            </em>
                                                        )}
                                                    </div>
                                                )}

                                                {totalConditions === null &&
                                                    totalTests && (
                                                        <div className="ex-cond">
                                                            <span>Test Cases</span>

                                                            <strong>
                                                                <b className="pass">
                                                                    {passed
                                                                        ? `${totalTests}/${totalTests} ผ่าน`
                                                                        : "ดูรายละเอียดในคำแนะนำ"}
                                                                </b>
                                                            </strong>
                                                        </div>
                                                    )}
                                            </>
                                        )}
                                    </div>
                                )}

                                {scoreTab === "recommendation" && (
                                    <div className="ex-reco">
                                        {passed && (
                                            <div className="ex-reco-sec">
                                                <div className="ex-alert ok">
                                                    <Icon>{I.check}</Icon>
                                                    ไม่พบข้อผิดพลาด
                                                    {successMessage && (
                                                        <span>
                                                            {" "}
                                                            · {successMessage}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {errors.length > 0 && (
                                            <div className="ex-reco-sec">
                                                <h3>พบข้อผิดพลาด</h3>

                                                <ol>
                                                    {errors.map((err, idx) => {
                                                        const message =
                                                            err?.message || err;

                                                        return (
                                                            <li key={idx}>
                                                                {cleanErrorMessage(
                                                                    message
                                                                )}
                                                            </li>
                                                        );
                                                    })}
                                                </ol>
                                            </div>
                                        )}

                                        {errors.length > 0 && !passed && !aiFeedback &&
                                            !["pending", "processing", "completed"].includes(aiStatus) && !aiRequestId && (
                                            <div className="ex-reco-sec">
                                                <button type="button" className="hp-btn primary small"
                                                    onClick={requestAIFeedback} disabled={!submissionId || requestingAI}>
                                                    <Icon>{I.bot}</Icon>
                                                    {requestingAI ? "กำลังส่งคำขอ..." : "ขอคำแนะนำจาก AI"}
                                                </button>
                                                <p className="ex-empty">AI จะอธิบายโค้ดฉบับที่ส่งตรวจล่าสุด หากแก้โค้ดแล้วให้ส่งตรวจอีกครั้ง</p>
                                                {!submissionId && <p className="ex-empty">กรุณาส่งตรวจคำตอบใหม่เพื่อเปิดใช้ปุ่มนี้</p>}
                                                {aiError && <p role="alert" className="ex-empty">{aiError}</p>}
                                            </div>
                                        )}
                                        <div className="ex-reco-sec">
                                            <div className="ex-ai-head">
                                                <span className="ex-ai-dot">
                                                    <Icon size={15}>{I.bot}</Icon>
                                                </span>

                                                <h3>คำแนะนำจาก AI</h3>
                                            </div>

                                             {["pending", "processing"].includes(aiStatus) && (
                                                <p className="ex-empty">กำลังสร้างคำแนะนำจาก AI... คุณสามารถดูคะแนนได้ทันที</p>
                                             )}
                                             {aiStatus === "failed" && (
                                                <div>
                                                    <p className="ex-empty">{aiError || "AI ยังไม่สามารถตอบได้"}</p>
                                                    {aiRequestId && <button type="button" className="hp-btn soft small" onClick={retryAIFeedback} disabled={retryLoading}>
                                                        {retryLoading ? "กำลังลองใหม่..." : "ลองขอคำแนะนำ AI อีกครั้ง"}
                                                    </button>}
                                                </div>
                                             )}
                                            {aiFeedback ? (
    <p className="ex-ai-text">
        {aiFeedback}
    </p>
) : !["pending", "processing", "failed"].includes(
    aiStatus
) ? (
    <p className="ex-empty">
        {hasTestResult
            ? "ยังไม่มีคำแนะนำเพิ่มเติมจาก AI"
            : 'กดปุ่ม "ส่งตรวจคำตอบ" เพื่อดูเงื่อนไขที่ไม่ผ่าน'}
    </p>
) : null}
                                        </div>

                                        {!hasTestResult && (
                                            <p className="ex-empty">
                                                เมื่อส่งคำตอบแล้ว
                                                ข้อผิดพลาดและคำแนะนำจะแสดงที่นี่
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Progress Notice */}
                            {progressNotice && (
                                <div className="ex-progress-notice">
                                    <Icon>{I.alert}</Icon>
                                    <span>{progressNotice}</span>
                                </div>
                            )}

                            {/* Next lesson */}
                            {currentExercisePassed && (
                                <div className="ex-next">
                                    <span className="ex-next-ico">
                                        <Icon size={24}>{I.trophy}</Icon>
                                    </span>

                                    <h4>เก่งมาก! คุณผ่านแบบฝึกหัดนี้แล้ว</h4>

                                    {!lessonCompleted && pendingExercise ? (
                                        <button type="button" className="hp-btn primary block"
                                            onClick={() => goToExercise(pendingExercise.id)}>
                                            {pendingExercise.type === "challenge"
                                                ? "ไปทำแบบฝึกหัดท้าทาย"
                                                : "ไปทำแบบฝึกหัดพื้นฐาน"}
                                            <Icon>{I.arrow}</Icon>
                                        </button>
                                    ) : lessonCompleted && nextLesson ? (
                                        <button type="button" className="hp-btn primary block" onClick={goToNextLesson}>
                                            ไปบทเรียนถัดไป <Icon>{I.arrow}</Icon>
                                        </button>
                                    ) : lessonCompleted ? (
                                        <p>คุณทำแบบฝึกหัดทุกข้อในบทนี้ผ่านครบแล้ว</p>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* ---------- COLUMN 2 : Editor ---------- */}
                {isLeftOpen && (
                    <PanelResizeHandle axis="x" label="ปรับความกว้างโจทย์และช่องเขียนโค้ด"
                        weights={columnWeights.slice(0, 2)} minimums={[240, 300]}
                        onResize={(weights, delta) => resizeColumns(0, weights, delta)} />
                )}

                <section className={`ex-panel ex-editor ${isCssMode ? "split" : ""}`}>
                    <div className="ex-bar-top">
                        <div className="ex-bar-left">
                            {!isLeftOpen && (
                                <button
                                    type="button"
                                    className="hp-btn soft small"
                                    onClick={() => setIsLeftOpen(true)}
                                    title="แสดงพาเนลโจทย์"
                                >
                                    <Icon>{I.panel}</Icon>
                                    <span className="hide-md">แสดงพาเนลโจทย์</span>
                                </button>
                            )}

                            <span className="ex-lang-chip">
                                {isCssMode ? "HTML + CSS" : languageLabel}
                            </span>
                        </div>

                        <div className="ex-tools">
                            <button
                                type="button"
                                className="ex-tool"
                                onClick={zoomOut}
                                disabled={editorDisabled || submitting || requestingAI}
                            >
                                A-
                            </button>

                            <button
                                type="button"
                                className="ex-tool"
                                onClick={resetZoom}
                            >
                                {editorFontSize}px
                            </button>

                            <button
                                type="button"
                                className="ex-tool"
                                onClick={zoomIn}
                                disabled={editorDisabled || submitting || requestingAI}
                            >
                                A+
                            </button>

                            <button
                                type="button"
                                className="ex-tool"
                                onClick={resetCode}
                                disabled={editorDisabled}
                                title="รีเซ็ตโค้ด"
                            >
                                <Icon size={15}>{I.reset}</Icon>
                            </button>

                            <button
                                type="button"
                                className="ex-tool"
                                onClick={() => setIsFullscreen((prev) => !prev)}
                                title={
                                    isFullscreen
                                        ? "แสดง Preview"
                                        : "ขยายเต็มพื้นที่"
                                }
                            >
                                <Icon size={15}>
                                    {isFullscreen ? I.compress : I.expand}
                                </Icon>
                            </button>

                            <button
                                type="button"
                                className="hp-btn primary small"
                                onClick={submitCode}
                                disabled={editorDisabled || submitting || requestingAI}
                            >
                                <Icon>{I.play}</Icon>
                                ส่งตรวจคำตอบ
                            </button>
                        </div>
                    </div>

                    {isCssMode ? (
                        <div className="ex-editor-body split">
                            {/* ครึ่งบน : HTML */}
                            <div className="ex-pane">
                                <div className="ex-pane-label">
                                    <i />
                                    HTML · อ่านอย่างเดียว
                                </div>

                                <div className="ex-pane-editor">
                                    <Editor
                                        height="100%"
                                        path={`exercise-${exercise.id}-html`}
                                        language="html"
                                        theme={isDark ? "vs-dark" : "light"}
                                        value={htmlCode}
                                        onMount={handleEditorMount}
                                        options={{ ...editorOptions, readOnly: true, domReadOnly: true, ariaLabel: "HTML ประกอบโจทย์ อ่านอย่างเดียว" }}
                                    />
                                </div>
                            </div>

                            {/* ครึ่งล่าง : CSS */}
                            <div className="ex-pane">
                                <div className="ex-pane-label">
                                    <i className="css" />
                                    CSS
                                </div>

                                <div className="ex-pane-editor">
                                    <Editor
                                        height="100%"
                                        path={`exercise-${exercise.id}-css`}
                                        language="css"
                                        theme={isDark ? "vs-dark" : "light"}
                                        value={cssCode}
                                        onMount={handleEditorMount}
                                        onChange={changeCode}
                                        options={editorOptions}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="ex-editor-body">
                            <Editor
                                height="100%"
                                path={`exercise-${exercise.id}-${editorLanguage}`}
                                language={editorLanguage}
                                theme={isDark ? "vs-dark" : "light"}
                                value={code}
                                onMount={handleEditorMount}
                                onChange={changeCode}
                                options={editorOptions}
                            />
                        </div>
                    )}
                </section>

                {/* ---------- COLUMN 3 : Preview & Console ---------- */}
                {!isFullscreen && (
                    <>
                    <PanelResizeHandle axis="x" label="ปรับความกว้างช่องเขียนโค้ดและผลลัพธ์"
                        weights={columnWeights.slice(1)} minimums={[300, 260]}
                        onResize={(weights, delta) => resizeColumns(1, weights, delta)} />
                    <section className="ex-right" style={{
                        "--ex-result-rows": `minmax(110px, ${resultWeights[0]}fr) 14px minmax(100px, ${resultWeights[1]}fr)`,
                    }}>
                        <div className="ex-preview">
                            <dialog ref={previewDialogRef} className="ex-preview-dialog"
                                role={previewExpanded ? undefined : "presentation"}
                                aria-label={previewExpanded ? "ผลลัพธ์แบบเต็มหน้าต่าง" : undefined}
                                onClose={() => {
                                    setPreviewMenu(null);
                                    setPreviewExpanded(false);
                                }}>
                            <div className="ex-panel ex-preview-panel">
                            <div className="ex-bar-top">
                                <span className="ex-live">
                                    <i /> Live Preview
                                </span>

                                <div className="ex-tools">
                                    {previewSize.width && <span className="ex-preview-size">{previewSize.width} px</span>}
                                    <button type="button" className="ex-tool"
                                        aria-label={previewExpanded ? "ปิดผลลัพธ์แบบเต็มหน้าต่าง" : "ขยายผลลัพธ์เต็มหน้าต่าง"}
                                        title={previewExpanded ? "ปิดผลลัพธ์แบบเต็มหน้าต่าง" : "ขยายผลลัพธ์เต็มหน้าต่าง"}
                                        onClick={(event) => {
                                            const dialog = previewDialogRef.current;
                                            if (dialog.open) {
                                                dialog.close();
                                                return;
                                            }
                                            dialog.showModal();
                                            event.currentTarget.focus();
                                            setPreviewMenu(null);
                                            setPreviewExpanded(true);
                                        }}>
                                        <Icon size={15}>{previewExpanded ? I.compress : I.expand}</Icon>
                                    </button>
                                    {Object.entries(PREVIEW_SIZES).map(([device, widths]) => {
                                        const label = device === "desktop" ? "คอมพิวเตอร์" : "โทรศัพท์";
                                        const active = previewSize.device === device;
                                        const open = previewMenu === device;
                                        return (
                                            <div key={device} className="ex-device-picker"
                                                onBlur={(event) => {
                                                    if (open && !event.currentTarget.contains(event.relatedTarget)) setPreviewMenu(null);
                                                }}
                                                onKeyDown={(event) => {
                                                    if (event.key !== "Escape" || !open) return;
                                                    event.preventDefault();
                                                    event.currentTarget.firstElementChild.focus();
                                                    setPreviewMenu(null);
                                                }}>
                                                <button type="button" className={`ex-tool ${active ? "on" : ""}`}
                                                    title={`เลือกขนาด${label}`} aria-label={`เลือกขนาด${label}`}
                                                    aria-expanded={open}
                                                    onClick={() => setPreviewMenu(open ? null : device)}>
                                                    <Icon size={15}>{I[device]}</Icon>
                                                </button>
                                                {open && (
                                                    <div className="ex-device-options" role="group" aria-label={`ขนาดหน้าจอ${label}`}>
                                                        <strong>ขนาดหน้าจอ{label}</strong>
                                                        {widths.map((width) => {
                                                            const selected = active && previewSize.width === width;
                                                            return (
                                                                <button key={width} type="button" aria-pressed={selected}
                                                                    onClick={(event) => {
                                                                        event.currentTarget.closest(".ex-device-picker").firstElementChild.focus();
                                                                        setPreviewSize({ device, width });
                                                                        setPreviewMenu(null);
                                                                    }}>
                                                                    <span>{width} px</span>
                                                                    {selected && <span aria-hidden="true">✓</span>}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="ex-frame">
                                <iframe
                                    key={editorLanguage === "javascript" ? `js-preview-${id}-${jsPreviewRun.sequence}` : `preview-${id}`}
                                    ref={iframeRef}
                                    title="preview"
                                    srcDoc={previewHtml}
                                    sandbox="allow-scripts"
                                    style={{ width: previewSize.width ?? "100%" }}
                                />
                            </div>
                            </div>
                            </dialog>
                        </div>

                        <PanelResizeHandle axis="y" label="ปรับความสูงผลลัพธ์และ Console"
                            weights={resultWeights} minimums={[110, 100]}
                            onResize={(weights, delta) => {
                                const movement = delta * (weights[0] + weights[1]);
                                setResultWeights([Math.max(1, weights[0] + movement), Math.max(1, weights[1] - movement)]);
                            }} />
                        <div className="ex-panel ex-console">
                            <div className="ex-bar-top">
                                <div className="ex-tabs">
                                    <button
                                        type="button"
                                        className={
                                            bottomTab === "console" ? "on" : ""
                                        }
                                        onClick={() => setBottomTab("console")}
                                    >
                                        <Icon size={14}>{I.terminal}</Icon>
                                        Console
                                        {consoleLogs.length > 0 && (
                                            <em>{consoleLogs.length}</em>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        className={
                                            bottomTab === "submitted" ? "on" : ""
                                        }
                                        onClick={() => setBottomTab("submitted")}
                                    >
                                        โค้ดที่ส่งล่าสุด
                                    </button>
                                </div>

                                {bottomTab === "console" && (
                                    <button
                                        type="button"
                                        className="ex-tool"
                                        onClick={() => setConsoleLogs([])}
                                        title="ล้างคอนโซล"
                                    >
                                        ล้าง
                                    </button>
                                )}
                            </div>

                            <div className="ex-console-body">
                                {bottomTab === "console" ? (
                                    consoleLogs.length === 0 ? (
                                        <div className="ex-log mute">
                                            {
                                                "// ผลลัพธ์จาก console.log ของ JavaScript จะแสดงที่นี่"
                                            }
                                        </div>
                                    ) : (
                                        consoleLogs.map((log, idx) => (
                                            <div
                                                key={idx}
                                                className={`ex-log ${log.type}`}
                                            >
                                                {log.text}
                                            </div>
                                        ))
                                    )
                                ) : latestSubmittedCode ? (
                                    <pre className="ex-submitted">
                                        {latestSubmittedCode}
                                    </pre>
                                ) : (
                                    <div className="ex-log mute">
                                        ยังไม่มีการส่งโค้ดสำหรับแบบฝึกหัดนี้
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                    </>
                )}
            </main>

            {/* ===== AI Chat ===== */}
            {isChatOpen && (
                <div className="ex-chat">
                    <div className="ex-chat-head">
                        <span className="ex-ai-dot light">
                            <Icon size={18}>{I.bot}</Icon>
                        </span>

                        <div>
                            <strong>AI Tutor</strong>
                            <small>สอบถามเกี่ยวกับการเขียนโค้ดได้ตลอดเวลา</small>
                        </div>

                        <button
                            type="button"
                            className="hp-iconbtn"
                            onClick={() => setIsChatOpen(false)}
                            aria-label="ปิดแชท"
                        >
                            <Icon size={16}>{I.close}</Icon>
                        </button>
                    </div>

                    <div className="ex-chat-body">
                        {chatMessages.length === 0 && (
                            <p className="ex-chat-hello">
                                สวัสดีครับ 👋
                                มีอะไรเกี่ยวกับการเขียนโปรแกรมที่อยากให้ช่วยอธิบายไหมครับ?
                            </p>
                        )}

                        {chatMessages.map((msg, idx) => (
                            <div key={idx} className={`ex-msg ${msg.role}`}>
                                <div>{msg.content}</div>
                            </div>
                        ))}

                        {chatLoading && (
                            <div className="ex-msg ai">
                                <div className="pulse">กำลังคิดคำตอบ...</div>
                            </div>
                        )}
                    </div>

                    <div className="ex-chat-input">
                        <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === "Enter" && sendChatMessage()
                            }
                            placeholder="พิมพ์คำถามของคุณ..."
                            disabled={chatLoading}
                        />

                        <button
                            type="button"
                            className="hp-iconbtn primary"
                            onClick={sendChatMessage}
                            disabled={chatLoading || !chatInput.trim()}
                            aria-label="ส่ง"
                        >
                            <Icon size={18}>{I.send}</Icon>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

const css = `
/* ปุ่มขยายภาพมุมขวาบน */
.ex-expected-image-wrap { position:relative; width:100%; overflow:hidden; border:1px solid var(--cardline); border-radius:12px; background:var(--field); }
.ex-expected-image-wrap > img { display:block; max-width:100%; height:auto; margin:0 auto; }
.ex-expected-expand { position:absolute; top:10px; right:10px; z-index:2; display:grid; place-items:center; width:36px; height:36px; padding:0; border:1px solid var(--cardline); border-radius:10px; background:var(--card); color:var(--accent); box-shadow:0 2px 8px #0002; cursor:pointer; }
.ex-expected-expand:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
/* Expected output: clickable image and accessible native dialog */
.ex-expected-zoom-trigger {
    display: block; width: 100%; padding: 0; overflow: hidden;
    border: 1px solid var(--cardline); border-radius: 12px;
    background: var(--field); color: var(--muted); cursor: zoom-in;
    font: inherit; text-align: center;
}
.ex-expected-zoom-trigger img { display: block; max-width: 100%; margin: 0 auto; }
.ex-expected-zoom-trigger span { display: block; padding: 8px 12px; font-size: 12px; }
.ex-expected-zoom-trigger:focus-visible,
.ex-image-dialog-close:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.ex-image-dialog {
    position: fixed; inset: 0; margin: auto; height: fit-content; width: fit-content;
    max-width: 96vw; max-height: 94vh; max-height: 94dvh;
    padding: 0; border: 0; border-radius: 18px; overflow: auto;
    color: var(--ink); background: var(--card);
    box-shadow: 0 24px 80px #0006;
}
.ex-image-dialog::backdrop { background: rgba(8, 14, 30, .82); }
.ex-image-dialog-panel { max-width: 96vw; }
.ex-image-dialog-head {
    position: sticky; top: 0; z-index: 1; display: flex; align-items: center;
    justify-content: space-between; gap: 16px; padding: 10px 16px;
    background: var(--card); border-bottom: 1px solid var(--cardline);
}
.ex-image-dialog-head h2 { margin: 0; font-size: 16px; font-weight: 500; }
.ex-image-dialog-close {
    flex-shrink: 0; display: grid; place-items: center; width: 40px; height: 40px;
    padding: 0; border: 1px solid var(--cardline); border-radius: 50%;
    background: var(--soft); color: var(--ink); font: inherit; font-size: 28px;
    line-height: 1; cursor: pointer;
}
.ex-image-dialog-panel > img {
    display: block; width: auto; height: auto; max-width: 96vw;
    max-height: calc(94vh - 65px); max-height: calc(94dvh - 65px);
    object-fit: contain; margin: 0 auto; background: #fff;
}

/* จุดเตือนหน้าบรรทัดที่ไม่ผ่านเงื่อนไขจากผลตรวจล่าสุด */
.ex-page .monaco-editor .codelab-error-glyph {
    background: radial-gradient(circle at center, #ef4444 0 5px, transparent 5.5px) !important;
    cursor: help;
}

@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&display=swap');

body:has(.ex-page) { margin: 0; }
.ex-page, .ex-page * { box-sizing: border-box; }
.ex-page {
  --ink: #203a54; --muted: #556b80; --accent: #2865b5;
  --card: #ffffff; --cardline: #dce5ee; --soft: #eaf1f9;
  --track: #dbe5ef; --field: #f5f8fc; --page: #eaf2f9;
  --primary: #2866b3; --primary-hover: #205898;
  --success: #286d52; --success-bg: #e4f1e9;
  --danger: #af3549; --danger-bg: #f9e9ed;
  --warm: #85551c; --warm-bg: #f6eedf;
  --ease: cubic-bezier(.22,1,.36,1);
  width: 100%; min-height: 100vh; padding: 16px;
  font-family: 'Prompt', sans-serif; font-size: 15px; line-height: 1.85;
  color: var(--ink); background: var(--page); color-scheme: light;
}
.ex-page.dark {
  --ink: #d4d9e1; --muted: #aab4c1; --accent: #abc0e3;
  --card: #202630; --cardline: #36404d; --soft: #2b3543;
  --track: #35414e; --field: #252d39; --page: #171c24;
  --primary: #3b526d; --primary-hover: #48617e;
  --success: #b5d8c3; --success-bg: #2c4138;
  --danger: #e5a7b0; --danger-bg: #433039;
  --warm: #dbc397; --warm-bg: #40392e;
  color-scheme: dark;
}
.ex-page :where(button,input,textarea,select) { font: inherit; }
.ex-page :where(h1,h2,h3,h4,p) { margin: 0; }
.ex-page :where(h1,h2,h3,h4) { font-weight: 500; }
.ex-page svg { flex-shrink: 0; }
.ex-page button { -webkit-tap-highlight-color: transparent; }
.ex-page button:focus-visible, .ex-page input:focus-visible {
  outline: 3px solid #d7a742; outline-offset: 3px;
}
.ex-page button:disabled { cursor: not-allowed; opacity: .55; }
.ex-page.dark * { text-shadow: none !important; }
.ex-page .hp-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 45px; height: auto; padding: 10px 19px; border: 1px solid transparent;
  border-radius: 99px; cursor: pointer; font-size: 15px; font-weight: 500;
  line-height: 1.6; color: var(--ink); background: var(--soft);
  transition: transform .25s var(--ease), background .25s;
}
.ex-page .hp-btn.small { min-height: 38px; padding: 8px 12px; font-size: 13px; }
.ex-page .hp-btn.block { width: 100%; }
.ex-page .hp-btn.primary { color: #fff; background: var(--primary); }
.ex-page .hp-btn.soft { color: var(--accent); background: var(--soft); border-color: var(--cardline); }
.ex-page .hp-btn.pink { color: var(--accent); background: var(--soft); border-color: var(--cardline); }
.ex-page .hp-btn.warm { color: var(--warm); background: var(--warm-bg); border-color: var(--cardline); }
.ex-page .hp-btn:active:not(:disabled) { transform: scale(.97); }
.ex-page .hp-iconbtn {
  display: grid; place-items: center; flex-shrink: 0; width: 40px; height: 40px;
  padding: 0; border: 1px solid var(--cardline); border-radius: 50%; cursor: pointer;
  color: var(--accent); background: var(--soft); transition: transform .25s var(--ease);
}
.ex-page .hp-iconbtn.primary { color: #fff; background: var(--primary); }
.ex-page .hp-iconbtn:active:not(:disabled) { transform: scale(.94); }

/* Compact workspace: preserve all original panel modes */
.ex-page.ex { display: flex; flex-direction: column; gap: 14px; height: 100vh; height: 100svh; min-height: 0; overflow: hidden; }
.ex-header {
  flex-shrink: 0; display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 10px 18px; padding: 10px 12px; border-radius: 26px;
  background: var(--card); border: 1px solid var(--cardline);
}
.ex-header-left, .ex-header-right { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ex-header-right { margin-left: auto; }
.ex-quota-list { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex-wrap: wrap; font-size: 11px; }
.ex-quota-item { padding: 5px 9px; border: 1px solid var(--cardline); border-radius: 10px; background: var(--field); }
.ex-quota-item strong { color: var(--accent); font-weight: 500; }
.ex-quota-item span { color: var(--muted); }
.ex-quota-item { min-width: 96px; }
.ex-quota-label { display: flex; align-items: center; justify-content: space-between; gap: 8px; white-space: nowrap; }
.ex-quota-track {
    --quota-fill: #93e8b8;
    display: block;
    appearance: none;
    width: 100%;
    height: 6px;
    margin-top: 4px;
    border: 0;
    border-radius: 999px;
    background: #10153580;
    overflow: hidden;
}
.ex-quota-track[data-category="challenge"] { --quota-fill: #ffda91; }
.ex-quota-track[data-category="chat"] { --quota-fill: #9ed8ff; }
.ex-quota-track::-webkit-progress-bar { background: transparent; }
.ex-quota-track::-webkit-progress-value { background: var(--quota-fill); border-radius: 999px; }
.ex-quota-track::-moz-progress-bar { background: var(--quota-fill); border-radius: 999px; }
.ex-quota-list > small { color: var(--danger); }
.ex-exercise-nav { display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 99px; background: var(--soft); min-width: 0; }
.ex-nav-btn { min-height: 35px; padding: 7px 14px; border: 0; border-radius: 99px; background: transparent; color: var(--muted); cursor: pointer; font-size: 13px; white-space: nowrap; }
.ex-nav-btn.on { color: #fff; background: var(--primary); }
.ex-nav-btn:disabled { opacity: 1 !important; cursor: default; }
.ex-ws { flex: 1; min-height: 0; display: grid; grid-template-columns: var(--ex-workspace-columns); }
.ex-resize-handle { display: grid; place-items: center; touch-action: none; user-select: none; color: var(--accent); }
.ex-resize-handle::after { content: ""; background: currentColor; opacity: .55; border-radius: 999px; }
.ex-resize-handle:hover::after, .ex-resize-handle:focus-visible::after { opacity: 1; }
.ex-resize-handle:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.ex-resize-x { cursor: col-resize; }
.ex-resize-x::after { width: 3px; height: 36px; }
.ex-resize-y { cursor: row-resize; }
.ex-resize-y::after { width: 36px; height: 3px; }
.ex-panel { display: flex; flex-direction: column; min-height: 0; min-width: 0; overflow: hidden; background: var(--card); border: 1px solid var(--cardline); border-radius: 22px; }
.ex-right { display: grid; grid-template-rows: var(--ex-result-rows); min-height: 0; min-width: 0; }
.ex-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 17px; display: flex; flex-direction: column; gap: 17px; scrollbar-width: thin; scrollbar-color: var(--track) transparent; }
.ex-box { padding: 16px; border: 1px solid var(--cardline); border-radius: 17px; background: var(--field); }
.ex-seg { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; margin-bottom: 16px; border-radius: 99px; background: var(--soft); }
.ex-seg button { padding: 7px 15px; border: 0; border-radius: 99px; background: transparent; cursor: pointer; font-size: 14px; color: var(--muted); }
.ex-seg button.on { color: #fff; background: var(--primary); }
.ex-seg-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
.ex-seg-row .ex-seg { margin-bottom: 0; }

/* Question, hints and feedback: consistent readable typography */
.ex-rich { font-size: 17px; line-height: 1.95; overflow-wrap: anywhere; }
.ex-rich, .ex-rich * { font-family: 'Prompt', sans-serif !important; }
.ex-rich p { margin: .7em 0; }
.ex-rich > :first-child { margin-top: 0; }
.ex-rich > :last-child { margin-bottom: 0; }
.ex-rich :where(h1,h2,h3,h4) { margin: 1em 0 .5em; line-height: 1.65; font-weight: 500; }
.ex-rich h1, .ex-rich h2 { font-size: 1.2em; }
.ex-rich h3 { font-size: 1.1em; }
.ex-rich ul { list-style: disc; padding-left: 1.5em; }
.ex-rich ol { list-style: decimal; padding-left: 1.5em; }
.ex-rich li { margin: .35em 0; }
.ex-rich li::marker { color: var(--accent); }
.ex-rich a { color: var(--accent); text-underline-offset: 3px; }
.ex-rich code { padding: .12em .4em; border-radius: 6px; color: var(--accent); background: var(--soft); font-size: .95em; }
.ex-rich pre { max-width: 100%; padding: 12px; overflow-x: auto; background: var(--soft); border-radius: 10px; }
.ex-rich img { max-width: 100%; height: auto; }
.ex-rich table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; }
.ex-rich td, .ex-rich th { border: 1px solid var(--cardline); padding: 8px; }
.ex-page.dark .ex-rich [style*="color"] { color: inherit !important; background-color: transparent !important; }
.ex-page.dark .ex-rich code { color: var(--accent) !important; background: var(--soft) !important; }
.ex-expected-output { width: 100%; margin-top: 18px; }
.ex-expected-output h3 { margin-bottom: 12px; font-size: 16px; font-weight: 500; }
.ex-expected-output img { display: block; width: 100%; max-width: 100%; height: auto; max-height: 360px; object-fit: contain; object-position: top center; border: 1px solid var(--cardline); border-radius: 12px; background: #fff; }
.ex-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.ex-actions .hp-btn { flex: 1; padding-left: 10px; padding-right: 10px; }
.ex-challenge { display: flex; flex-direction: column; gap: 10px; }
.ex-timer { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 7px; padding: 13px; border-radius: 14px; font-size: 15px; }
.ex-timer b { font-size: 22px; font-weight: 500; font-variant-numeric: tabular-nums; }
.ex-timer.run { color: var(--accent); background: var(--soft); }
.ex-timer.ok, .ex-status.pass, .ex-alert.ok { color: var(--success); background: var(--success-bg); }
.ex-timer.bad, .ex-status.fail { color: var(--danger); background: var(--danger-bg); }
.ex-score { display: flex; flex-direction: column; gap: 15px; }
.ex-empty { font-size: 15px; line-height: 1.9; color: var(--muted); }
.ex-score-main small { font-size: 14px; color: var(--muted); }
.ex-score-num { margin-top: 8px; font-size: 44px; line-height: 1.3; font-weight: 600; color: var(--ink); }
.ex-score-num span { margin-left: 5px; font-size: 20px; font-weight: 400; color: var(--muted); }
.ex-bar { height: 8px; border-radius: 99px; background: var(--track); overflow: hidden; }
.ex-bar > div { height: 100%; border-radius: inherit; background: #6c9dcc; transition: width .4s ease; }
.ex-status { display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; padding: 8px 13px; border-radius: 12px; font-size: 15px; }
.ex-cond { display: flex; flex-direction: column; gap: 3px; padding-top: 14px; border-top: 1px solid var(--cardline); color: var(--muted); font-size: 14px; }
.ex-cond strong { color: var(--ink); font-size: 18px; font-weight: 500; }
.ex-cond .pass { color: var(--success); }
.ex-cond em { color: var(--danger); font-style: normal; }
.ex-reco { display: flex; flex-direction: column; gap: 20px; font-size: 16px; line-height: 1.95; overflow-wrap: anywhere; }
.ex-reco h3 { margin-bottom: 8px; font-size: 17px; font-weight: 500; }
.ex-reco ol { margin: 0; padding-left: 22px; }
.ex-reco li { margin-bottom: 9px; }
.ex-alert { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 12px; border-radius: 13px; }
.ex-ai-head { display: flex; align-items: center; gap: 9px; margin-bottom: 10px; }
.ex-ai-head h3 { margin: 0; }
.ex-ai-dot { display: grid; place-items: center; flex-shrink: 0; width: 31px; height: 31px; border-radius: 50%; color: var(--accent); background: var(--soft); }
.ex-ai-dot.light { width: 38px; height: 38px; color: #fff; background: rgba(255,255,255,.12); }
.ex-ai-text { white-space: pre-wrap; font-size: 16px; line-height: 1.95; }
.ex-progress-notice { display: flex; align-items: flex-start; gap: 9px; padding: 14px; border: 1px solid var(--cardline); border-radius: 14px; color: var(--warm); background: var(--warm-bg); font-size: 14px; }
.ex-progress-notice svg { margin-top: 4px; }
.ex-next { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px 17px; border: 1px solid var(--cardline); border-radius: 18px; background: var(--success-bg); text-align: center; }
.ex-next-ico { display: grid; place-items: center; width: 49px; height: 49px; border-radius: 15px; color: var(--success); background: var(--card); }
.ex-next h4 { color: var(--success); font-size: 17px; }
.ex-next p { color: var(--muted); font-size: 14px; }

/* Editor, preview and console */
.ex-bar-top { flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; min-height: 54px; padding: 9px 12px; border-bottom: 1px solid var(--cardline); background: var(--field); }
.ex-bar-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ex-lang-chip { padding: 5px 11px; border-radius: 99px; color: var(--accent); background: var(--soft); font-size: 13px; white-space: nowrap; }
.ex-tabs { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 16px; background: var(--soft); }
.ex-tabs button { display: inline-flex; align-items: center; gap: 6px; padding: 7px 10px; border: 0; border-radius: 99px; background: transparent; color: var(--muted); cursor: pointer; font-size: 12px; }
.ex-tabs button.on { color: #fff; background: var(--primary); }
.ex-tabs em { padding: 0 6px; border-radius: 99px; font-style: normal; font-size: 10px; background: rgba(255,255,255,.15); }
.ex-tools { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-left: auto; }
.ex-tool { display: grid; place-items: center; min-width: 32px; min-height: 32px; padding: 5px 8px; border: 1px solid var(--cardline); border-radius: 10px; color: var(--accent); background: var(--card); cursor: pointer; font-size: 12px; }
.ex-tool.on { color: #fff; background: var(--primary); border-color: transparent; }
.ex-editor-body { flex: 1; min-height: 0; background: var(--card); }
.ex-editor-body.split { display: flex; flex-direction: column; }
.ex-pane { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; }
.ex-pane + .ex-pane { border-top: 2px solid var(--cardline); }
.ex-pane-label { flex-shrink: 0; display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; color: var(--muted); background: var(--field); font-size: 12px; }
.ex-pane-label i { width: 7px; height: 7px; border-radius: 50%; background: #de9456; }
.ex-pane-label i.css { background: #479fc4; }
.ex-pane-editor { flex: 1; min-height: 0; }
.ex-live { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; }
.ex-live i { width: 7px; height: 7px; border-radius: 50%; background: #529f7d; }
.ex-frame { flex: 1; min-height: 0; overflow: auto; background: #fff; color-scheme: light; }
.ex-frame iframe { display: block; height: 100%; margin-inline: auto; border: 0; background: #fff; }
.ex-preview-size { color: var(--muted); font-size: 12px; white-space: nowrap; }
.ex-preview { min-width: 0; min-height: 0; }
.ex-preview-dialog:not([open]) { display: contents; }
.ex-preview-dialog[open] {
    position: fixed; inset: 0; box-sizing: border-box; width: 100%; height: 100%;
    max-width: none; max-height: none; margin: 0; padding: 0;
    border: 0; background: var(--page); color: var(--ink);
}
.ex-preview-dialog::backdrop { background: #111329bb; }
.ex-preview-panel { height: 100%; overflow: visible; }
.ex-preview-panel .ex-bar-top { border-radius: 23px 23px 0 0; }
.ex-preview-panel .ex-frame { border-radius: 0 0 23px 23px; }
.ex-preview-dialog[open] .ex-preview-panel,
.ex-preview-dialog[open] .ex-bar-top,
.ex-preview-dialog[open] .ex-frame { border-radius: 0; }
.ex-preview-dialog[open] .ex-preview-panel { border: 0; }
.ex-preview-dialog[open] .ex-frame { background: var(--page); }
.ex-device-picker { position: relative; }
.ex-device-options {
    position: absolute; z-index: 20; inset-inline-end: 0; top: calc(100% + 7px);
    width: 176px; padding: 6px; border: 1px solid var(--cardline); border-radius: 13px;
    background: var(--card); color: var(--ink); box-shadow: 0 10px 26px #14183d38;
}
.ex-device-options strong { display: block; padding: 5px 8px; font-size: 13px; }
.ex-device-options button {
    display: flex; justify-content: space-between; width: 100%; min-height: 34px;
    padding: 5px 9px; border: 0; border-radius: 8px;
    background: transparent; color: var(--ink); font: inherit; text-align: start; cursor: pointer;
}
.ex-device-options button:hover, .ex-device-options button:focus-visible { background: var(--soft); }
.ex-device-options button[aria-pressed="true"] { background: var(--primary); color: var(--primary-ink); }
.ex-console-body { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 16px; font-size: 14px; line-height: 1.85; background: var(--field); }
.ex-log { padding: 4px 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.ex-log.mute { color: var(--muted); font-size: 13px; }
.ex-log.warn { color: var(--warm); }
.ex-log.error { color: var(--danger); }
.ex-submitted { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font-family: 'Prompt', sans-serif; }

/* AI chat: preserve all message and quota behavior */
.ex-chat { position: fixed; right: 24px; bottom: 24px; z-index: 60; display: flex; flex-direction: column; width: 410px; max-width: calc(100vw - 32px); height: 560px; max-height: calc(100svh - 40px); overflow: hidden; border-radius: 24px; border: 1px solid var(--cardline); background: var(--card); box-shadow: 0 15px 45px rgba(20,40,65,.16); }
.ex-chat-head { display: flex; align-items: center; gap: 11px; padding: 15px; color: #fff; background: var(--primary); }
.ex-chat-head > div { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.ex-chat-head strong { font-size: 16px; font-weight: 500; }
.ex-chat-head small { font-size: 11px; opacity: .9; }
.ex-chat-head .hp-iconbtn { color: #fff; background: rgba(255,255,255,.1); border-color: rgba(255,255,255,.2); }
.ex-chat-body { flex: 1; min-height: 0; overflow-y: auto; padding: 17px; display: flex; flex-direction: column; gap: 13px; }
.ex-chat-hello { padding: 26px 8px; text-align: center; font-size: 15px; color: var(--muted); }
.ex-msg { display: flex; }
.ex-msg.user { justify-content: flex-end; }
.ex-msg > div { max-width: 90%; padding: 12px 15px; border-radius: 16px; font-size: 15px; line-height: 1.9; white-space: pre-wrap; overflow-wrap: anywhere; }
.ex-msg.user > div { color: #fff; background: var(--primary); border-bottom-right-radius: 5px; }
.ex-msg.ai > div { color: var(--ink); background: var(--soft); border-bottom-left-radius: 5px; }
.ex-msg .pulse { color: var(--muted); animation: ex-pulse 1.3s ease-in-out infinite; }
.ex-chat-input { display: flex; align-items: center; gap: 8px; padding: 13px; border-top: 1px solid var(--cardline); }
.ex-chat-input input { flex: 1; min-width: 0; height: 44px; padding: 0 15px; border: 1px solid var(--cardline); border-radius: 99px; color: var(--ink); background: var(--field); font-size: 15px; }
.ex-chat-input input::placeholder { color: var(--muted); }
.ex-center { display: grid; place-items: center; }
.ex-state { display: flex; flex-direction: column; align-items: center; gap: 14px; color: var(--muted); }
.ex-spinner { width: 34px; height: 34px; border: 3px solid var(--track); border-top-color: var(--accent); border-radius: 50%; animation: ex-spin .8s linear infinite; }
@keyframes ex-spin { to { transform: rotate(360deg); } }
@keyframes ex-pulse { 50% { opacity: .6; } }
@media (hover:hover) and (pointer:fine) {
  .ex-page .hp-btn:hover:not(:disabled) { transform: translateY(-2px); }
  .ex-page .hp-btn.primary:hover:not(:disabled) { background: var(--primary-hover); }
}
@media (max-width:1180px) {
  .ex-ws, .ex-ws.no-left, .ex-ws.full, .ex-ws.no-left.full { grid-template-columns: minmax(0,1fr); }
  .ex-page.ex { height: auto; min-height: 100svh; overflow: visible; }
  .ex-ws { flex: none; gap: 14px; }
  .ex-resize-x { display: none; }
  .ex-right { height: 674px; }
  .ex-scroll { overflow: visible; }
  .ex-editor { height: 560px; }
  .ex-editor.split { height: 780px; }
  .ex-header { position: sticky; top: 10px; z-index: 30; border-radius: 23px; }
}
@media (max-width:860px) {
  .hide-md { display: none; }
  .ex-header-left { flex-wrap: wrap; }
  .ex-header-right { width: 100%; justify-content: space-between; }
  .ex-quota-list { justify-content: flex-start; }
  .ex-exercise-nav { overflow-x: auto; max-width: 100%; }
}
@media (max-width:600px) {
  .ex-page { padding: 10px; }
  .ex-header { padding: 10px; top: 7px; }
  .ex-header-left { width: 100%; gap: 6px; }
  .ex-exercise-nav { flex: 1; }
  .ex-nav-btn { flex: 1; font-size: 12px; padding: 7px 9px; }
  .hide-sm { display: none; }
  .ex-quota-list { gap: 4px; }
  .ex-quota-item { font-size: 10px; padding: 4px 6px; }
  .ex-scroll { padding: 13px; }
  .ex-box { padding: 14px; }
  .ex-rich { font-size: 16px; }
  .ex-tools { gap: 5px; }
  .ex-editor .ex-bar-top { align-items: flex-start; }
  .ex-editor .ex-tools { width: 100%; margin-left: 0; }
  .ex-editor .ex-tools .hp-btn { margin-left: auto; }
  .ex-editor { height: 540px; }
  .ex-editor.split { height: 780px; }
  .ex-right { height: 600px; }
  .ex-chat { right: 10px; bottom: 10px; max-width: calc(100vw - 20px); max-height: calc(100svh - 20px); }
  .ex-chat-input input { font-size: 16px; }
}
@media (prefers-reduced-motion:reduce) {
  .ex-page *, .ex-page *::before, .ex-page *::after { animation: none !important; transition: none !important; }
}

/* ===== CodeLab workspace: Sky theme (light) / Sky Night (dark) ===== */
.ex-page.ex-v2 {
 --ink:#1b2559; --muted:#4a5594; --accent:#3b5bff; --card:#ffffff; --cardline:#c9d9fb;
 --soft:#eaf0ff; --track:#d6e2fb; --field:#f5f7ff; --page:#e8f1ff;
 --primary:#3b5bff; --primary-hover:#2f4de0; --primary-ink:#ffffff;
 --violet:#7c5cff; --sky:#38bdf8; --line-hl:#e7e0ff; --glow:rgba(59,91,255,.4);
 --shadow:0 8px 24px rgba(59,91,255,.12); --blob1:#cfe0ff; --blob2:#ddd3ff;
 --success:#236149; --success-bg:#e3f2e9; --danger:#a12e47; --danger-bg:#fbe9ee;
 --warm:#85551c; --warm-bg:#f6eedf;
 position:relative; isolation:isolate; overflow-x:clip; background:var(--page);
}
.ex-page.ex-v2.dark {
 --ink:#ffffff; --muted:#c5cbe8; --accent:#9fb4ff; --card:#0d0f1a; --cardline:#2a3566;
 --soft:#182052; --track:#222a5c; --field:#080a14; --page:#04050a;
 --primary:#3b5bff; --primary-hover:#5573ff; --primary-ink:#ffffff;
 --violet:#6a48f0; --sky:#38bdf8; --line-hl:#1a2150; --glow:rgba(59,91,255,.55);
 --shadow:0 8px 28px rgba(0,0,0,.6); --blob1:#14226e; --blob2:#2a1a6e;
 --success:#b9e6cc; --success-bg:#12301f; --danger:#f5b5c4; --danger-bg:#3a1a2a;
 --warm:#dbc397; --warm-bg:#40392e;
}
.ex-v2::before, .ex-v2::after { content:""; position:absolute; z-index:-1; border-radius:50%; pointer-events:none; }
.ex-v2::before { width:340px; height:340px; right:-100px; top:-130px; background:var(--blob1); }
.ex-v2::after { width:280px; height:280px; left:-90px; bottom:-120px; background:var(--blob2); }
.ex-v2 .ex-header, .ex-v2 .ex-ws { position:relative; z-index:1; }

/* Header: separate pills, no wrapper panel */
.ex-v2 .ex-header { padding:0; min-height:0; top:auto; background:transparent; border:0; box-shadow:none; backdrop-filter:none; color:var(--ink); }
.ex-v2 .ex-header-left, .ex-v2 .ex-header-right { padding:0; border:0; border-radius:0; background:transparent; backdrop-filter:none; }
.ex-v2.dark .ex-header-left, .ex-v2.dark .ex-header-right { background:transparent; }
.ex-v2 .ex-header .hp-btn.soft, .ex-v2 .ex-header .hp-iconbtn { color:var(--ink); background:var(--card); border:2px solid var(--cardline); }
.ex-v2 .ex-header .hp-iconbtn { width:46px; height:46px; }
.ex-v2 .ex-theme-image { display:block; width:22px; height:22px; object-fit:contain; }

.ex-v2 .ex-exercise-nav { gap:10px; padding:0; background:transparent; }
.ex-v2 .ex-nav-btn { padding:8px 18px; color:var(--ink); background:var(--card); border:2px solid var(--cardline); }
.ex-v2 .ex-nav-btn.on { color:var(--primary-ink); font-weight:600; background:var(--primary); border-color:var(--primary); box-shadow:0 4px 14px var(--glow); }
.ex-v2 .ex-quota-item { min-width:112px; padding:8px 16px; color:var(--ink); background:var(--card); border:2px solid var(--cardline); border-radius:26px; }
.ex-v2 .ex-quota-item strong { color:var(--ink); font-weight:600; }
.ex-v2 .ex-quota-item span { color:var(--ink); }
.ex-v2 .ex-quota-track { --quota-fill:#3b5bff; height:6px; margin-top:6px; background:var(--track); }
.ex-v2 .ex-quota-track[data-category="challenge"] { --quota-fill:#7c5cff; }
.ex-v2 .ex-quota-track[data-category="chat"] { --quota-fill:#38bdf8; }
.ex-v2 .ex-quota-list > small { color:var(--danger); }

/* Cards */
.ex-v2 .ex-panel { border:2px solid var(--cardline); border-radius:26px; background:var(--card); box-shadow:var(--shadow); }
.ex-v2 .ex-editor { border-color:var(--violet); }
.ex-v2 .ex-preview-panel { border-color:var(--sky); }
.ex-v2 .ex-box { border:2px solid var(--cardline); border-radius:20px; background:var(--field); }
.ex-v2 .ex-rich, .ex-v2 .ex-ai-text, .ex-v2 .ex-reco { line-height:1.95; }
.ex-v2 .ex-rich code { color:var(--accent); background:var(--soft); }

/* ช่องโค้ดในเนื้อหา: ไม่ให้ถูกกลืน และไม่มีเส้นบน/ล่าง */
.ex-rich code { display:inline-block; line-height:1.5; margin:.12em 0 .02em; padding:.12em .45em; vertical-align:baseline; position:relative; top:.1em; }
.ex-rich pre code { display:block; margin:0; padding:0; top:0; background:transparent; }
.ex-rich code, .ex-rich pre, .ex-rich code *, .ex-rich pre * { border:0 !important; border-top:0 !important; border-bottom:0 !important; box-shadow:none !important; text-decoration:none !important; background-image:none !important; outline:0 !important; }
.ex-rich code::before, .ex-rich code::after, .ex-rich pre::before, .ex-rich pre::after { content:none !important; border:0 !important; background:none !important; }
.ex-v2 .ex-rich td, .ex-v2 .ex-rich th { border-color:var(--cardline); }

/* Tabs, buttons, tools */
.ex-v2 .ex-seg { gap:10px; padding:0; background:transparent; }
.ex-v2 .ex-seg button { padding:7px 18px; color:var(--ink); background:var(--card); border:2px solid var(--cardline); }
.ex-v2 .hp-btn.primary, .ex-v2 .hp-iconbtn.primary,
.ex-v2 .ex-seg button.on, .ex-v2 .ex-tabs button.on, .ex-v2 .ex-tool.on { color:var(--primary-ink); background:var(--primary); border-color:var(--primary); }
.ex-v2 .hp-btn.primary { font-weight:600; box-shadow:0 6px 18px var(--glow); }
.ex-v2 .hp-btn.soft, .ex-v2 .hp-btn.pink { color:var(--accent); background:var(--soft); border:2px solid var(--cardline); }
.ex-v2 .ex-tabs { padding:0; gap:8px; background:transparent; }
.ex-v2 .ex-tabs button { color:var(--ink); background:var(--card); border:2px solid var(--cardline); }
.ex-v2 .ex-tool { min-width:36px; min-height:36px; color:var(--ink); background:var(--card); border:2px solid var(--cardline); border-radius:999px; }
.ex-v2 .ex-lang-chip { padding:5px 13px; color:#fff; font-weight:600; letter-spacing:.04em; background:linear-gradient(135deg,#6a48f0,#3b5bff); transform:rotate(-3deg); }
.ex-v2 .ex-bar > div { background:#3b5bff; }

/* Editor, preview, console */
.ex-v2 .ex-bar-top { padding:14px 16px 10px; border-bottom:0; background:transparent; }
.ex-v2 .ex-editor-body { margin:0 16px 16px; border-radius:16px; overflow:hidden; background:var(--field); }
.ex-v2 .ex-editor-body.split { overflow:hidden; }
.ex-v2 .ex-pane-label { background:var(--soft); color:var(--muted); }
.ex-v2 .ex-pane + .ex-pane { border-top:2px solid var(--cardline); }
.ex-v2 .monaco-editor, .ex-v2 .monaco-editor-background, .ex-v2 .monaco-editor .margin,
.ex-v2 .monaco-editor .inputarea.ime-input { background-color:var(--field) !important; }
.ex-v2 .monaco-editor .current-line { background-color:var(--line-hl) !important; border:0 !important; border-radius:10px; }
.ex-v2 .monaco-editor .line-numbers { color:var(--muted) !important; }
.ex-v2 .monaco-editor .line-numbers.active-line-number { color:var(--ink) !important; }
.ex-v2.dark .monaco-editor .mtk1 { color:#ffffff !important; }
.ex-v2 .ex-frame { background:#fff; }
.ex-v2 .ex-console-body { background:transparent; color:var(--muted); }
.ex-v2 .ex-live i { background:var(--violet); }
.ex-v2 .ex-device-options { border:2px solid var(--cardline); }

/* AI chat */
.ex-v2 .ex-chat { border:2px solid var(--cardline); border-radius:26px; box-shadow:var(--shadow); }
.ex-v2 .ex-chat-head { color:#fff; background:#3b5bff; }
.ex-v2 .ex-msg.user > div { color:var(--primary-ink); background:var(--primary); }
.ex-v2 .ex-msg.ai > div { color:var(--ink); background:var(--soft); }
.ex-v2 .ex-chat-head .hp-iconbtn { color:#fff; background:#ffffff1a; border:1px solid #ffffff33; }
.ex-v2 .ex-chat-input input { font-family:'Prompt',sans-serif; border:2px solid var(--cardline); }
@media(hover:hover) and (pointer:fine) {
 .ex-v2 .ex-tool:hover:not(:disabled), .ex-v2 .ex-nav-btn:hover:not(:disabled) { border-color:var(--accent); }
 .ex-v2 .hp-iconbtn:hover:not(:disabled) { transform:translateY(-1px); }
}
@media(max-width:600px) {
 .ex-v2 .ex-header .hp-iconbtn { width:38px; height:38px; }
 .ex-v2 .ex-panel { border-radius:22px; }
 .ex-v2 .ex-quota-item { min-width:0; padding:4px 8px; border-radius:16px; }
 .ex-v2 .ex-editor-body { margin:0 10px 10px; }
}

/* Responsive code editor toolbar and touch-friendly suggestions */
.ex-v2 .ex-editor { min-width:0; min-height:0; }
.ex-v2 .ex-editor .ex-bar-top { gap:10px; }
.ex-v2 .ex-editor .ex-tools { min-width:0; }
.ex-v2 .ex-editor .ex-tool,
.ex-v2 .ex-editor .ex-tools .hp-btn {
    min-height:40px;
}
.ex-v2 .monaco-editor .suggest-widget {
    z-index:1000 !important;
    max-height:min(250px, 38dvh) !important;
}
.ex-v2 .monaco-editor .suggest-widget .monaco-list {
    max-height:min(250px, 38dvh) !important;
}
@media (max-width:860px), (pointer:coarse) {
    .ex-v2 .ex-editor .ex-bar-top {
        align-items:stretch;
        flex-direction:column;
        padding:10px 12px;
    }
    .ex-v2 .ex-editor .ex-bar-left {
        width:100%;
        justify-content:space-between;
    }
    .ex-v2 .ex-editor .ex-tools {
        width:100%;
        margin-left:0;
        display:grid;
        grid-template-columns:repeat(5, minmax(38px, 1fr));
        gap:7px;
    }
    .ex-v2 .ex-editor .ex-tools .ex-tool {
        width:100%;
        min-width:0;
        min-height:42px;
        padding:6px 4px;
        font-size:13px;
    }
    .ex-v2 .ex-editor .ex-tools .hp-btn {
        grid-column:1 / -1;
        width:100%;
        min-height:44px;
        justify-content:center;
        margin:0;
    }
    .ex-v2 .ex-editor-body { min-height:300px; }
    .ex-v2 .monaco-editor .suggest-widget {
        max-height:min(220px, 32dvh) !important;
        font-size:14px !important;
    }
    .ex-v2 .monaco-editor .suggest-widget .monaco-list {
        max-height:min(220px, 32dvh) !important;
    }
}
@media (max-width:600px) {
    .ex-v2 .ex-editor { height:min(620px, 72dvh); min-height:480px; }
    .ex-v2 .ex-editor.split { height:min(780px, 88dvh); min-height:620px; }
    .ex-v2 .ex-editor .ex-tools {
        grid-template-columns:repeat(4, minmax(0, 1fr));
    }
    .ex-v2 .ex-editor .ex-tools .hp-btn { grid-column:1 / -1; }
    .ex-v2 .ex-editor-body { margin:0 8px 8px; }
    .ex-v2 .ex-editor-body.split { min-height:0; }
}
@media (max-width:380px) {
    .ex-v2 .ex-editor .ex-bar-top { padding:8px; }
    .ex-v2 .ex-editor .ex-tools { gap:5px; }
    .ex-v2 .ex-editor .ex-tools .ex-tool { min-height:40px; }
}

/* ===== End responsive code editor adjustments ===== */


.ex-page.ex .ex-challenge-gate {
    position: fixed; inset: 0; margin: auto; height: fit-content;
    width: min(420px, calc(100% - 32px)); max-height: calc(100dvh - 32px);
    padding: 28px; border: 1px solid var(--line); border-radius: 24px;
    background: #fff; color: #20244a; text-align: center;
    box-shadow: 0 20px 60px #14183840;
}
.ex-page.ex.dark .ex-challenge-gate { background: #24213f; color: #f8f6ff; }
.ex-challenge-gate::backdrop { background: #18193955; backdrop-filter: blur(7px); }
.ex-challenge-gate h2 { margin: 0 0 8px; }
.ex-challenge-gate p { margin: 0 0 18px; }
.ex-challenge-gate .hp-btn { margin: 4px; }
.ex-challenge-status, .ex-challenge-status span {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px;
}
.ex-header-timed .ex-challenge-status {
    padding: 8px 14px; border: 1px solid var(--cardline); border-radius: 22px;
    background: var(--card); min-height: 44px;
}
@media (min-width: 1001px) {
    .ex-page.ex .ex-header-timed { display: grid; grid-template-columns: 1fr auto 1fr; }
    .ex-header-timed .ex-header-left { justify-self: start; }
    .ex-header-timed .ex-header-right { justify-self: end; }
}
@media (max-width: 1000px) {
    .ex-header-timed .ex-challenge-status { margin-inline: auto; }
}
.ex-challenge-status b { font-variant-numeric: tabular-nums; }
`;

export default Exercise;