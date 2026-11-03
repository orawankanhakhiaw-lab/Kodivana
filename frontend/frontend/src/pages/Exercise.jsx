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

function Exercise() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [exercise, setExercise] = useState(null);
    
const expectedOutputImage =
    typeof exercise?.expected_output === "string" &&
    exercise.expected_output.trim()
        ? exercise.expected_output.startsWith("http")
            ? exercise.expected_output
            : `https://codelab-api-b0no.onrender.com/${exercise.expected_output.replace(
                  /^\/+/,
                  ""
              )}`
        : null;


    /* ================= SAME LESSON EXERCISES ================= */
    const [lessonExercises, setLessonExercises] = useState([]);
    const [currentExercisePassed, setCurrentExercisePassed] = useState(false);
    const [lessonCompleted, setLessonCompleted] = useState(false);
    const [progressNotice, setProgressNotice] = useState("");

    /* ================= TABS ================= */
    const [sidebarTab, setSidebarTab] = useState("question");
    const [scoreTab, setScoreTab] = useState("score");
    const [bottomTab, setBottomTab] = useState("console");

    const [code, setCode] = useState("");
    const [defaultCode, setDefaultCode] = useState("");
    const codeTouchedRef = useRef(false);
    const [defaultHtml, setDefaultHtml] = useState("<h1>Hello World</h1>");

    const [latestSubmittedCode, setLatestSubmittedCode] = useState(null);

    const [errors, setErrors] = useState([]);
    const [successMessage, setSuccessMessage] = useState("");
    const [aiFeedback, setAiFeedback] = useState("");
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
            const response = await fetch("https://codelab-api-b0no.onrender.com/api/ai/quota", {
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
                const response = await fetch(`https://codelab-api-b0no.onrender.com/api/submit/ai/${aiRequestId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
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
    const retryAIFeedback = async () => {
        if (!aiRequestId || retryLoading) return;
        setRetryLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`https://codelab-api-b0no.onrender.com/api/submit/ai/${aiRequestId}/retry`, {
                method: "POST", headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Retry ไม่สำเร็จ");
            setAiStatus(data.aiStatus);
            setAiFeedback(data.aiFeedback || "");
            setAiError(data.aiError || "");
            if (data.aiStatus === "completed") quotaRefresh();
        } catch (error) { setAiError(error.message); }
        finally { setRetryLoading(false); }
    };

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
    const [started, setStarted] = useState(false);
    const [timeUp, setTimeUp] = useState(false);
    const [completed, setCompleted] = useState(false);

    const [editorLanguage, setEditorLanguage] = useState("html");
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLeftOpen, setIsLeftOpen] = useState(true);
    const [editorFontSize, setEditorFontSize] = useState(14);
    const [nextLesson, setNextLesson] = useState(null);

    /* ================= PREVIEW / CONSOLE ================= */
    const [device, setDevice] = useState("desktop");
    const [consoleLogs, setConsoleLogs] = useState([]);
    const iframeRef = useRef(null);

    /* ================= HTML / CSS ================= */
    const [htmlCode, setHtmlCode] = useState(`<h1>Hello World</h1>`);
    const [cssCode, setCssCode] = useState(`/* Write your CSS here */`);

    const editorDisabled =
        exercise?.type === "challenge" && (!started || timeUp || completed);

    /* ================= EDITOR ================= */
    const handleEditorMount = (editor, monaco) => {
        const domNode = editor.getDomNode();

        if (!domNode) return;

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
                        <script>
                            ${code}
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
                    `https://codelab-api-b0no.onrender.com/api/exercises/${id}`
                );

                const data = await response.json();

                if (cancelled) return;

                setExercise(data);

                /* Reset current exercise state */
                setCurrentExercisePassed(false);
                setLessonCompleted(false);
                setProgressNotice("");

                setStarted(false);
                setTimeUp(false);
                setCompleted(false);

                setLessonExercises([]);
                setNextLesson(null);

                if (data.type === "challenge") {
                    setTimeLeft(data.time_limit || 0);
                } else {
                    setTimeLeft(0);
                }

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
                codeTouchedRef.current = false;
                setDefaultHtml(htmlTemplate);
                setDefaultCode(template);
                setCode(template);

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
                    setCssCode(template);
                }

                /* ================= LOAD LESSON INFO ================= */
                if (data.lesson_id) {
                    try {
                        const lessonResponse = await fetch(
                            `https://codelab-api-b0no.onrender.com/api/lessons/${data.lesson_id}`
                        );

                        const currentLesson = await lessonResponse.json();

                        if (cancelled) return;

                        if (currentLesson.category_id) {
                            const lessonsResponse = await fetch(
                                `https://codelab-api-b0no.onrender.com/api/categories/${currentLesson.category_id}/lessons`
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
                            `https://codelab-api-b0no.onrender.com/api/lessons/${data.lesson_id}/exercises`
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
                console.error(error);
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
                    `https://codelab-api-b0no.onrender.com/api/progress/${user.id}`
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
                setCompleted(currentPassed);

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

                    setErrors(submittedExercise.errors ?? []);

setAiFeedback(
    typeof submittedExercise.aiFeedback === "string"
        ? submittedExercise.aiFeedback
        : ""
);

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
        if (
            !exercise ||
            exercise.type !== "challenge" ||
            !started ||
            completed ||
            timeLeft <= 0
        ) {
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    setTimeUp(true);
                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [exercise, started, completed, timeLeft]);

    /* ================= LOADING ================= */
    if (!exercise) {
        return (
            <div className={`hp ex-page ex-v2 ex-center ${isDark ? "dark" : ""}`}>
                <style>{css}</style>

                <div className="ex-state">
                    <div className="ex-spinner" />
                    กำลังโหลดแบบฝึกหัด...
                </div>
            </div>
        );
    }

    /* ================= EDITOR ZOOM ================= */
    const zoomOut = () => setEditorFontSize((prev) => Math.max(10, prev - 2));

    const zoomIn = () => setEditorFontSize((prev) => Math.min(24, prev + 2));

    const resetZoom = () => setEditorFontSize(14);

    /* ================= RETRY CHALLENGE ================= */
    const handleRetryChallenge = () => {
        if (!exercise || exercise.type !== "challenge") return;

        setTimeLeft(exercise.time_limit || 0);
        setStarted(true);
        setTimeUp(false);
        setCompleted(false);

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
        codeTouchedRef.current = true;
        if (editorLanguage === "css") {
            setHtmlCode(defaultHtml);
            setCssCode(defaultCode);
        } else {
            setCode(defaultCode);
        }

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
        submissionVersionRef.current += 1;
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

            const response = await fetch("https://codelab-api-b0no.onrender.com/api/submit", {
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
            if (!response.ok) {
    throw new Error(data.message || "ไม่สามารถตรวจคำตอบได้");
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

            setAiFeedback(data.aiFeedback || "");
            setAiRequestId(data.aiRequestId || null);
            setAiStatus(data.aiStatus || "not_needed");
            setAiError("");
            quotaRefresh();
            setLatestSubmittedCode(submittedCode);

            if (data.success) {
                /* Exercise ปัจจุบันผ่าน */
                setCurrentExercisePassed(true);
                setCompleted(true);

                setSuccessMessage(data.message || "ผ่านการทดสอบทั้งหมดแล้ว!");

                setErrors([]);
                setScoreTab("score");

                /* โหลด progress ล่าสุดเพื่อเช็กว่าผ่านครบทุกข้อใน Lesson หรือยัง */
                try {
                    const progressResponse = await fetch(
                        `https://codelab-api-b0no.onrender.com/api/progress/${user?.id}`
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
            const response = await fetch("https://codelab-api-b0no.onrender.com/api/ai/chat", {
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
                `https://codelab-api-b0no.onrender.com/api/progress/${user.id}`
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
        readOnly: editorDisabled,
        fontSize: editorFontSize,
        fontFamily: "Prompt, sans-serif",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 14, bottom: 14 },
    };

    const workspaceClass = `ex-ws ${isLeftOpen ? "" : "no-left"} ${
        isFullscreen ? "full" : ""
    }`;

    /* แยก Basic / Challenge */
    const basicExercise = lessonExercises.find((item) => item.type === "basic");

    const challengeExercise = lessonExercises.find(
        (item) => item.type === "challenge"
    );

    return (
        <div className={`hp ex-page ex-v2 ex ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            {/* ===== Header ===== */}
            <header className="ex-header">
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

                <div className="ex-header-right">
                    <div className="ex-quota-list">
                        {(["basic","challenge","chat"]).map((category) => {
                            const item = quota?.[category];
                            return <div key={category} title={item ? `ใช้ไป ${item.used} / ${item.limit} Tokens` : "กำลังโหลดโควต้า"}
                                className="ex-quota-item">
                                <strong>{category === "basic" ? "Basic" : category === "challenge" ? "Challenge" : "Chat"}</strong>
                                <span> {item ? `${item.remaining.toLocaleString()} Tokens · ใช้ ${item.usedPercentage ?? Math.round(item.used/item.limit*100)}%` : "..."}</span>
                            </div>;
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
                        <img className="ex-theme-image" src={isDark ? "/assets/icon/Register/sun.png" : "/assets/icon/Register/moon.png"} alt="" />
                    </button>
                </div>
            </header>

            {/* ===== Workspace ===== */}
            <main className={workspaceClass}>
                {/* ---------- COLUMN 1 : โจทย์ ---------- */}
                {isLeftOpen && (
                    <section className="ex-panel ex-left">
                        <div className="ex-scroll">
                            {/* Challenge timer */}
                            {isChallenge && (
                                <div className="ex-challenge">
                                    {!started &&
                                        !timeUp &&
                                        !currentExercisePassed && (
                                            <button
                                                type="button"
                                                className="hp-btn warm block"
                                                onClick={() => {
                                                    setTimeLeft(
                                                        exercise.time_limit || 0
                                                    );
                                                    setStarted(true);
                                                    setTimeUp(false);
                                                    setCompleted(false);
                                                }}
                                            >
                                                <Icon>{I.play}</Icon>
                                                เริ่มทำแบบฝึกหัด Challenge
                                            </button>
                                        )}

                                    {started && !completed && !timeUp && (
                                        <div className="ex-timer run">
                                            <Icon>{I.clock}</Icon>
                                            เหลือเวลาอีก <b>{formatCountdown(timeLeft)}</b>
                                        </div>
                                    )}

                                    {currentExercisePassed && completed && (
                                        <>
                                            <div className="ex-timer ok">
                                                <Icon>{I.check}</Icon>
                                                ทำแบบฝึกหัด Challenge สำเร็จแล้ว
                                            </div>

                                            <button
                                                type="button"
                                                className="hp-btn soft block"
                                                onClick={handleRetryChallenge}
                                            >
                                                <Icon>{I.reset}</Icon>
                                                ทำแบบฝึกหัดอีกครั้ง
                                            </button>
                                        </>
                                    )}

                                    {timeUp && !currentExercisePassed && (
                                        <>
                                            <div className="ex-timer bad">
                                                <Icon>{I.clock}</Icon>
                                                รอบนี้หมดเวลาแล้ว
                                            </div>

                                            <button
                                                type="button"
                                                className="hp-btn soft block"
                                                onClick={handleRetryChallenge}
                                            >
                                                <Icon>{I.reset}</Icon>
                                                เริ่มใหม่
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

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
                <img
                    src={expectedOutputImage}
                    alt="ผลลัพธ์ที่คาดหวัง"
                    onError={(event) => {
                        console.error(
                            "โหลดรูปภาพไม่สำเร็จ:",
                            expectedOutputImage
                        );
                        event.currentTarget.style.display = "none";
                    }}
                />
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
                            <div className="ex-box">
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
            : 'กดปุ่ม "ส่งตรวจคำตอบ" เพื่อรับคำแนะนำจาก AI'}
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

                                    {nextLesson ? (
                                        <>
                                            {lessonCompleted ? (
                                                <p>
                                                    คุณทำแบบฝึกหัดทุกข้อในบทนี้ผ่านครบแล้ว
                                                </p>
                                            ) : (
                                                <p>
                                                    ยังมีแบบฝึกหัดที่ต้องทำให้ผ่านก่อนจึงจะไปบทเรียนถัดไปได้
                                                </p>
                                            )}

                                            <button
                                                type="button"
                                                className="hp-btn primary block"
                                                onClick={goToNextLesson}
                                            >
                                                {lessonCompleted
                                                    ? "ไปบทเรียนถัดไป"
                                                    : "ตรวจสอบและไปบทเรียนถัดไป"}
                                                <Icon>{I.arrow}</Icon>
                                            </button>
                                        </>
                                    ) : (
                                        <p>
                                            คุณเรียนจบบทเรียนสุดท้ายของหมวดนี้แล้ว
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* ---------- COLUMN 2 : Editor ---------- */}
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
                                disabled={editorDisabled}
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
                                disabled={editorDisabled}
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
                                disabled={editorDisabled}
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
                                        onChange={(val) => { codeTouchedRef.current = true; setCssCode(val ?? ""); }}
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
                                onChange={(val) => { codeTouchedRef.current = true; setCode(val ?? ""); }}
                                options={editorOptions}
                            />
                        </div>
                    )}
                </section>

                {/* ---------- COLUMN 3 : Preview & Console ---------- */}
                {!isFullscreen && (
                    <section className="ex-right">
                        <div className="ex-panel ex-preview">
                            <div className="ex-bar-top">
                                <span className="ex-live">
                                    <i /> Live Preview
                                </span>

                                <div className="ex-tools">
                                    <button
                                        type="button"
                                        className={`ex-tool ${
                                            device === "desktop" ? "on" : ""
                                        }`}
                                        onClick={() => setDevice("desktop")}
                                        title="มุมมอง Desktop"
                                    >
                                        <Icon size={15}>{I.desktop}</Icon>
                                    </button>

                                    <button
                                        type="button"
                                        className={`ex-tool ${
                                            device === "mobile" ? "on" : ""
                                        }`}
                                        onClick={() => setDevice("mobile")}
                                        title="มุมมอง Mobile"
                                    >
                                        <Icon size={15}>{I.mobile}</Icon>
                                    </button>
                                </div>
                            </div>

                            <div className="ex-frame">
                                <iframe
                                    ref={iframeRef}
                                    title="preview"
                                    srcDoc={previewHtml}
                                    sandbox="allow-scripts"
                                    className={device === "mobile" ? "mobile" : ""}
                                />
                            </div>
                        </div>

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
.ex-quota-list > small { color: var(--danger); }
.ex-exercise-nav { display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 99px; background: var(--soft); min-width: 0; }
.ex-nav-btn { min-height: 35px; padding: 7px 14px; border: 0; border-radius: 99px; background: transparent; color: var(--muted); cursor: pointer; font-size: 13px; white-space: nowrap; }
.ex-nav-btn.on { color: #fff; background: var(--primary); }
.ex-nav-btn:disabled { opacity: 1 !important; cursor: default; }
.ex-ws { flex: 1; min-height: 0; display: grid; gap: 14px; grid-template-columns: minmax(295px,27%) minmax(0,1fr) minmax(280px,30%); }
.ex-ws.no-left { grid-template-columns: minmax(0,1fr) minmax(280px,34%); }
.ex-ws.full { grid-template-columns: minmax(295px,27%) minmax(0,1fr); }
.ex-ws.no-left.full { grid-template-columns: minmax(0,1fr); }
.ex-panel { display: flex; flex-direction: column; min-height: 0; min-width: 0; overflow: hidden; background: var(--card); border: 1px solid var(--cardline); border-radius: 22px; }
.ex-right { display: flex; flex-direction: column; gap: 14px; min-height: 0; min-width: 0; }
.ex-preview { flex: 1 1 60%; }
.ex-console { flex: 0 0 34%; }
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
.ex-frame { flex: 1; min-height: 0; display: flex; justify-content: center; align-items: stretch; background: #fff; color-scheme: light; }
.ex-frame iframe { width: 100%; height: 100%; border: 0; background: #fff; transition: width .25s ease; }
.ex-frame iframe.mobile { width: 375px; max-width: 100%; border-left: 1px solid #dde4eb; border-right: 1px solid #dde4eb; }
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
  .ex-ws { flex: none; }
  .ex-scroll { overflow: visible; }
  .ex-editor { height: 560px; }
  .ex-editor.split { height: 780px; }
  .ex-preview { flex: none; height: 400px; }
  .ex-console { flex: none; height: 260px; }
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
  .ex-preview { height: 360px; }
  .ex-chat { right: 10px; bottom: 10px; max-width: calc(100vw - 20px); max-height: calc(100svh - 20px); }
  .ex-chat-input input { font-size: 16px; }
}
@media (prefers-reduced-motion:reduce) {
  .ex-page *, .ex-page *::before, .ex-page *::after { animation: none !important; transition: none !important; }
}

/* ===== CodeLab workspace: latest blue / indigo theme ===== */
.ex-page.ex-v2 {
 --ink:#19264e; --muted:#59658a; --accent:#335fc6; --card:#f9fbff; --cardline:#d5dff0;
 --soft:#edf2fc; --track:#dce3f3; --field:#f1f5fd; --page:#e2edff;
 --primary:#254fa7; --primary-hover:#305cb8; --primary-ink:#fff;
 --success:#236149; --success-bg:#e3f2e9; --danger:#a12e47; --danger-bg:#fbe9ee;
 --warm:#85551c; --warm-bg:#f6eedf;
 background:radial-gradient(ellipse at 90% 10%,#b9cef466,transparent 45%),linear-gradient(160deg,#c9dcfb 0%,#e2edff 35%,#eef3ff 100%);
}
.ex-page.ex-v2.dark {
 --ink:#dcdced; --muted:#b7b8d0; --accent:#c0b2ff; --card:#202044; --cardline:#454568;
 --soft:#29294e; --track:#353559; --field:#252549; --page:#13133c;
 --primary:#c8baf7; --primary-hover:#d7ccff; --primary-ink:#211e40;
 --success:#b9e6cc; --success-bg:#2b403d; --danger:#f5b5c4; --danger-bg:#432c42;
 --warm:#dbc397; --warm-bg:#40392e;
 background:radial-gradient(ellipse at 100% 0%,#53357533,transparent 45%),linear-gradient(160deg,#101432,#181743 45%,#10132e);
}
.ex-v2 .ex-header { padding:12px 14px; min-height:74px; border-radius:28px; background:#315ba8; border-color:#ffffff47; color:#fff; }
.ex-v2.dark .ex-header { background:#282953; border-color:#ffffff38; }
.ex-v2 .ex-header .hp-btn.soft { background:#ffffff1a; color:#fff; border-color:#ffffff38; }
.ex-v2 .ex-header .hp-iconbtn { width:46px; height:46px; background:#ffffff33; color:#fff; border-color:transparent; }
.ex-v2 .ex-theme-image { display:block; width:22px; height:22px; object-fit:contain; }
.ex-v2 .ex-exercise-nav { background:#ffffff1a; }
.ex-v2 .ex-nav-btn { color:#f1f3ff; }
.ex-v2 .ex-nav-btn.on { color:#171735; background:#fff; }
.ex-v2 .ex-quota-item { background:#ffffff12; border-color:#ffffff38; border-radius:13px; }
.ex-v2 .ex-quota-item strong,.ex-v2 .ex-quota-item span { color:#f1f3ff; }
.ex-v2 .ex-quota-item strong { font-weight:600; }
.ex-v2 .ex-quota-list > small { color:#ffdbdf; }
.ex-v2 .ex-header button:focus-visible { outline-color:#ffe68a; }
.ex-v2 .ex-panel { border-radius:24px; background:var(--card); }
.ex-v2 .ex-box { border-radius:19px; }
.ex-v2 .ex-rich,.ex-v2 .ex-ai-text,.ex-v2 .ex-reco { line-height:1.95; }
.ex-v2 .hp-btn.primary,.ex-v2 .hp-iconbtn.primary,
.ex-v2 .ex-seg button.on,.ex-v2 .ex-tabs button.on,.ex-v2 .ex-tool.on {
 color:var(--primary-ink); background:var(--primary);
}
.ex-v2 .hp-btn.pink { color:var(--accent); background:var(--soft); border-color:var(--cardline); }
.ex-v2 .ex-lang-chip { font-weight:500; }
.ex-v2 .ex-tool { border-radius:11px; }
.ex-v2 .ex-tool.on { border-color:transparent; }
.ex-v2 .ex-bar > div { background:#4776cb; }
.ex-v2.dark .ex-bar > div { background:#a694eb; }
.ex-v2 .ex-chat { border-radius:26px; box-shadow:0 18px 50px #111d5426; }
.ex-v2.dark .ex-chat { box-shadow:0 18px 50px #08082040; }
.ex-v2 .ex-chat-head { background:#254fa7; color:#fff; }
.ex-v2.dark .ex-chat-head { background:#353562; color:#f1edff; }
.ex-v2 .ex-msg.user > div { background:var(--primary); color:var(--primary-ink); }
.ex-v2 .ex-msg.ai > div { background:var(--soft); color:var(--ink); }
.ex-v2 .ex-chat-head .hp-iconbtn { background:#ffffff1a; color:#fff; border-color:#ffffff33; }
.ex-v2 .ex-chat-input input { font-family:'Prompt',sans-serif; }
@media(hover:hover) and (pointer:fine) {
 .ex-v2 .ex-tool:hover:not(:disabled) { border-color:var(--accent); }
 .ex-v2 .hp-iconbtn:hover:not(:disabled) { transform:translateY(-1px); }
}
@media(max-width:1180px) { .ex-v2 .ex-header { border-radius:25px; } }
@media(max-width:600px) {
 .ex-v2 .ex-header { padding:10px; min-height:60px; border-radius:23px; }
 .ex-v2 .ex-header .hp-iconbtn { width:38px; height:38px; }
 .ex-v2 .ex-panel { border-radius:22px; } .ex-v2 .ex-quota-item { border-radius:10px; }
}

`;

export default Exercise;
