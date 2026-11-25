import { API_BASE_URL } from "../../utils/apiBase";
import { adminFetch } from "../../utils/adminFetch";
import { useEffect, useState } from "react";
import ContentPublication from "../../components/admin/ContentPublication";
import Sidebar from "../../components/admin/Sidebar";
import Exercises from "./Exercises";
import Lessons from "./Lessons";
import TestCases from "./TestCases";
import DashboardHome from "../../components/admin/DashboardHome";
import Members from "../../components/admin/Members";
import LessonOverview from "../../components/admin/LessonOverview";
import AiUsageDashboard from "../../components/admin/AdminAiUsage";
import ActivityLogs from "./ActivityLogs";

const stripHtml = (html) => {
    if (!html) return "";

    const temp = document.createElement("div");
    temp.innerHTML = html;

    return (temp.textContent || "")
        .replace(/\s+/g, " ")
        .trim();
};

function AdminDashboard() {
    const [page, setPage] = useState("home");

    const [categories, setCategories] = useState([]);
    const [lessons, setLessons] = useState([]);


    const [editingLesson, setEditingLesson] = useState(null);
    const [deletingLesson, setDeletingLesson] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);

    const [exercises, setExercises] = useState([]);
    const [editingExercise, setEditingExercise] = useState(null);
    const [deletingExercise, setDeletingExercise] = useState(null);

    const [testCases, setTestCases] = useState([]);
    const [editingTestCase, setEditingTestCase] = useState(null);
    const [deletingTestCase, setDeletingTestCase] = useState(null);

    const [exercisePreset, setExercisePreset] = useState(null);
    const [testCasePreset, setTestCasePreset] = useState(null);

    const [dashboardNotice, setDashboardNotice] = useState("");
    const [theme, setTheme] = useState(() => {
        try { return localStorage.getItem("theme") === "dark" ? "dark" : "light"; }
        catch { return "light"; }
    });
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [focusSection, setFocusSection] = useState(null);
    const isDark = theme === "dark";
    const adminUser = (() => {
        try { return JSON.parse(localStorage.getItem("user") || "null") || {}; }
        catch { return {}; }
    })();
    const adminName = String(adminUser.name || "Admin");

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        try { localStorage.setItem("theme", theme); } catch { /* Theme still works without storage. */ }
    }, [theme]);

    useEffect(() => {
        const sync = () => setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
        const onStorage = (event) => {
            if (event.key === "theme") setTheme(event.newValue === "dark" ? "dark" : "light");
        };
        const observer = new MutationObserver(sync);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        window.addEventListener("storage", onStorage);
        return () => { observer.disconnect(); window.removeEventListener("storage", onStorage); };
    }, []);

    const navigateAdmin = (nextPage) => {
        setFocusSection(null);
        setPage(nextPage);
    };

    // เมื่อเลือกแก้ไขจากตาราง ให้เปิดแท็บฟอร์ม
    // =====================================================
    // เปิดฟอร์มแบบฝึกหัดจากแดชบอร์ด
    // =====================================================
    const openExercises = (type = "basic", lessonId = "") => {
        setEditingExercise(null);

        setExercisePreset({
            lesson_id: lessonId,
            type,
            lockLesson: Boolean(lessonId),
        });

        setDashboardNotice("");
        setPage("exercise");
    };

    // =====================================================
    // รายการที่ต้องตรวจสอบ
    // =====================================================
    const handleWarning = (warning) => {
        if (warning.type === "lesson_no_exercise") {
            const lessonId =
                warning.target_id ??
                warning.lesson_id ??
                warning.lessonId;

            const lesson = lessons.find(
                (item) => String(item.id) === String(lessonId)
            );

            if (!lesson) {
                setDashboardNotice(
                    "ยังเปิดฟอร์มไม่ได้: รายการแจ้งเตือนต้องมี lesson_id ของบทเรียนที่ตรงกับข้อมูลในระบบ"
                );
                return;
            }

            openExercises("basic", lesson.id);
            return;
        }

        if (warning.type === "exercise_no_testcase") {
            const exerciseId = warning.target_id;

            const exercise = exercises.find(
                (item) => String(item.id) === String(exerciseId)
            );

            if (!exercise) {
                setDashboardNotice(
                    "ไม่พบแบบฝึกหัดของรายการนี้ กรุณาโหลดข้อมูลใหม่อีกครั้ง"
                );
                return;
            }

            setEditingTestCase(null);

            setTestCasePreset({
                exercise_id: exercise.id,
                lockExercise: true,
            });

            setDashboardNotice("");
            setPage("testcase");
            return;
        }

        setDashboardNotice(
            "ยังไม่รองรับรายการตรวจสอบประเภทนี้"
        );
    };

    // =====================================================
    // โหลดข้อมูล
    // =====================================================
    const loadCategories = async () => {
        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/publication/categories`
            );

            const data = await response.json();
            setCategories(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadLessons = async () => {
        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/lessons`
            );
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();
            setLessons(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadExercises = async () => {
        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/exercises`
            );
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();
            setExercises(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadTestCases = async () => {
        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/testcases`
            );
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();
            setTestCases(data);
        } catch (err) {
            console.error(err);
        }
    };

    // =====================================================
    // ลบข้อมูล
    // =====================================================
    const deleteLesson = async () => {
        if (!deletingLesson) return;

        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/lessons/${deletingLesson.id}`,
                { method: "DELETE" }
            );
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            setDeletingLesson(null);
            await loadLessons();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteExercise = async () => {
        if (!deletingExercise) return;

        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/exercises/${deletingExercise.id}`,
                { method: "DELETE" }
            );
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            setDeletingExercise(null);
            await loadExercises();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTestCase = async () => {
        if (!deletingTestCase) return;

        try {
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/testcases/${deletingTestCase.id}`,
                { method: "DELETE" }
            );
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            setDeletingTestCase(null);
            await loadTestCases();
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadCategories();
        loadLessons();
        loadExercises();
        loadTestCases();
    }, []);

    return (
        <div className={`min-h-screen w-full px-3 py-5 text-[var(--ka-ink)] [font-family:Prompt,sans-serif] sm:px-5 sm:py-7 [--ka-html:#ff8b5d] [--ka-css:#8467e8] [--ka-js:#f6c453] ${isDark
            ? "dark bg-linear-to-br from-[#14112e] via-[#1d1745] to-[#2a1546] [--ka-card:#231f4b] [--ka-ink:#f1efff] [--ka-muted:#b9b4d8] [--ka-line:#383268] [--ka-accent:#a594f3] [--ka-soft:#a594f329] [--ka-shadow:0_12px_32px_#00000035]"
            : "bg-linear-to-br from-[#e7e3fb] via-[#d6d1f3] to-[#f0e2f3] [--ka-card:#ffffff] [--ka-ink:#1d1a33] [--ka-muted:#7a7794] [--ka-line:#e5e2f3] [--ka-accent:#8068e6] [--ka-soft:#ece9fb] [--ka-shadow:0_12px_32px_#5a46aa1f]"
        }`}>
            <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&display=swap" />
            <div className="mx-auto w-full max-w-[1320px]">
                <Sidebar
                    page={page}
                    setPage={navigateAdmin}
                    theme={theme}
                    setTheme={setTheme}
                    adminName={adminName}
                    searchOpen={page === "home" && searchOpen}
                    onToggleSearch={() => {
                        setPage("home");
                        setFocusSection(null);
                        setSearchOpen((current) => !current);
                    }}
                    onShowWarnings={() => {
                        setPage("home");
                        setFocusSection({ id: "ka-warnings", requestedAt: Date.now() });
                    }}
                />

                {page === "home" && searchOpen && (
                    <div id="ka-dashboard-search" className="mb-5 flex items-center gap-3 rounded-2xl bg-[var(--ka-card)] px-4 py-3 shadow-[var(--ka-shadow)]">
                        <label htmlFor="ka-admin-query" className="sr-only">ค้นหาผู้เรียน รายการตรวจสอบ และกิจกรรม</label>
                        <input id="ka-admin-query" type="search" autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="ค้นหาผู้เรียน รายการตรวจสอบ หรือกิจกรรม..." className="min-w-0 flex-1 bg-transparent text-base text-[var(--ka-ink)] outline-none placeholder:text-[var(--ka-muted)] sm:text-sm" />
                        <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(""); }} className="rounded-lg px-3 py-1 text-sm text-[var(--ka-accent)] focus-visible:outline-2 focus-visible:outline-[var(--ka-accent)]">ปิดค้นหา</button>
                    </div>
                )}

                <main id="ka-admin-main" className="min-w-0">
                    <div className="w-full">
                        {/* ภาพรวมแดชบอร์ด */}
                        {page === "home" && (
                            <>
                                {dashboardNotice && (
                                    <p
                                        role="alert"
                                        className="mb-4 rounded-xl bg-amber-50 p-4 text-amber-900"
                                    >
                                        {dashboardNotice}
                                    </p>
                                )}

                                <DashboardHome
                                    adminName={adminName}
                                    adminId={adminUser.id}
                                    searchQuery={searchOpen ? searchQuery : ""}
                                    focusSection={focusSection}
                                    navigation={{
                                        lessons: (language) => {
                                            setSelectedLesson(null);
                                            setPage(language.toLowerCase());
                                        },
                                        exercises: (type) => openExercises(type),
                                        members: () => setPage("members"),
                                    }}
                                    onEditWarning={handleWarning}
                                />
                                <ContentPublication />
                            </>
                        )}

                        {page === "ai-usage" && (
                            <AiUsageDashboard />
                        )}

                        {/* ระบบจัดการบทเรียน */}
                        {page === "lesson" && (
                            <Lessons
                                embedded
                                lessons={lessons}
                                categories={categories}
                                loadLessons={loadLessons}
                                editingLesson={editingLesson}
                                setEditingLesson={setEditingLesson}
                                onDelete={(id) => {
                                    const lesson = lessons.find(item => String(item.id) === String(id));
                                    if (lesson) setDeletingLesson(lesson);
                                }}
                            />
                        )}

                        {/* ภาพรวมแต่ละภาษา */}
                        {(page === "html" ||
                            page === "css" ||
                            page === "javascript") && (
                            <LessonOverview
                                language={
                                    page === "html"
                                        ? "HTML"
                                        : page === "css"
                                          ? "CSS"
                                          : "JavaScript"
                                }
                                lessons={lessons}
                                categories={categories}
                                exercises={exercises}
                                testCases={testCases}
                                selectedLesson={selectedLesson}
                                setSelectedLesson={setSelectedLesson}
                                onBack={() => {
                                    setSelectedLesson(null);
                                    setPage("home");
                                }}
                            />
                        )}

                        {/* ระบบจัดการแบบฝึกหัด */}
                        {page === "exercise" && (
                            <Exercises
                                embedded
                                lessons={lessons}
                                exercises={exercises}
                                loadExercises={loadExercises}
                                editingExercise={editingExercise}
                                setEditingExercise={setEditingExercise}
                                initialValues={exercisePreset}
                                onDelete={(id) => {
                                    const exercise = exercises.find(item => String(item.id) === String(id));
                                    if (exercise) setDeletingExercise(exercise);
                                }}
                            />
                        )}

                        {/* ระบบจัดการเงื่อนไขตรวจ */}
                        {page === "testcase" && (
                            <TestCases
                                embedded
                                exercises={exercises}
                                testCases={testCases}
                                loadTestCases={loadTestCases}
                                editingTestCase={editingTestCase}
                                setEditingTestCase={setEditingTestCase}
                                initialValues={testCasePreset}
                                onDelete={(id) => {
                                    const testCase = testCases.find(item => String(item.id) === String(id));
                                    if (testCase) setDeletingTestCase(testCase);
                                }}
                            />
                        )}

                        {page === "members" && <Members />}
                        {/* ประวัติการทำงานของผู้ดูแลระบบ */}
{page === "activity-logs" && (
    <ActivityLogs />
)}
                        
                    </div>
                </main>
            </div>

            {/* ยืนยันการลบ */}
            {(deletingLesson ||
                deletingExercise ||
                deletingTestCase) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
                    <div className="w-full max-w-md space-y-4 rounded-3xl border border-[var(--ka-line)] bg-[var(--ka-card)] p-6 text-[var(--ka-ink)] shadow-2xl" role="dialog" aria-modal="true" aria-label="ยืนยันการลบข้อมูล">
                        <h3 className="m-0 flex items-center gap-2 text-lg font-bold text-red-500">
                            <span>⚠️</span>
                            ยืนยันการลบข้อมูล
                        </h3>

                        <p className="m-0 text-sm leading-relaxed text-[var(--ka-muted)]">
                            {deletingLesson && (
                                <>
                                    คุณต้องการลบบทเรียน{" "}
                                    <b>"{deletingLesson.title}"</b>{" "}
                                    ใช่หรือไม่?
                                </>
                            )}

                            {deletingExercise && (
                                <>
                                    คุณต้องการลบแบบฝึกหัด{" "}
                                    <b>
                                        "{stripHtml(deletingExercise.question)}"
                                    </b>{" "}
                                    ใช่หรือไม่?
                                </>
                            )}

                            {deletingTestCase && (
                                <>คุณต้องการลบ Test Case นี้ใช่หรือไม่?</>
                            )}
                        </p>

                        <div className="flex items-center justify-end gap-3 border-t border-[var(--ka-line)] pt-4">
                            <button
                                type="button"
                                className="cursor-pointer rounded-xl border border-[var(--ka-line)] bg-transparent px-4 py-2 text-xs font-medium text-[var(--ka-ink)] hover:bg-[var(--ka-soft)]"
                                onClick={() => {
                                    setDeletingLesson(null);
                                    setDeletingExercise(null);
                                    setDeletingTestCase(null);
                                }}
                            >
                                ยกเลิก
                            </button>

                            <button
                                type="button"
                                className="cursor-pointer rounded-xl border-none bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
                                onClick={() => {
                                    if (deletingLesson) {
                                        deleteLesson();
                                    }

                                    if (deletingExercise) {
                                        deleteExercise();
                                    }

                                    if (deletingTestCase) {
                                        deleteTestCase();
                                    }
                                }}
                            >
                                ยืนยันการลบ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
