import { useEffect, useState } from "react";
import Sidebar from "../../components/admin/Sidebar";
import Exercises from "./Exercises";
import Lessons from "./Lessons";
import TestCases from "./TestCases";
import DashboardHome from "../../components/admin/DashboardHome";
import Members from "../../components/admin/Members";
import LessonOverview from "../../components/admin/LessonOverview";
import AiUsageDashboard from "../../components/admin/AdminAiUsage";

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
    const [collapsed, setCollapsed] = useState(false);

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
            const response = await fetch(
                "https://codelab-api-b0no.onrender.com/api/categories"
            );

            const data = await response.json();
            setCategories(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadLessons = async () => {
        try {
            const response = await fetch(
                "https://codelab-api-b0no.onrender.com/api/admin/lessons"
            );

            const data = await response.json();
            setLessons(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadExercises = async () => {
        try {
            const response = await fetch(
                "https://codelab-api-b0no.onrender.com/api/admin/exercises"
            );

            const data = await response.json();
            setExercises(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadTestCases = async () => {
        try {
            const response = await fetch(
                "https://codelab-api-b0no.onrender.com/api/admin/testcases"
            );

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
            await fetch(
                `https://codelab-api-b0no.onrender.com/api/admin/lessons/${deletingLesson.id}`,
                { method: "DELETE" }
            );

            setDeletingLesson(null);
            await loadLessons();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteExercise = async () => {
        if (!deletingExercise) return;

        try {
            await fetch(
                `https://codelab-api-b0no.onrender.com/api/admin/exercises/${deletingExercise.id}`,
                { method: "DELETE" }
            );

            setDeletingExercise(null);
            await loadExercises();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTestCase = async () => {
        if (!deletingTestCase) return;

        try {
            await fetch(
                `https://codelab-api-b0no.onrender.com/api/admin/testcases/${deletingTestCase.id}`,
                { method: "DELETE" }
            );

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
        <div className="w-full min-h-screen bg-[#fbfcff] text-slate-800 font-sans">

            <div className="w-full min-h-screen flex items-start">
                <Sidebar
                    page={page}
                    setPage={setPage}
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                />

                <main className="flex-1 min-w-0 min-h-screen">
                    <div className="w-full px-4 py-5 md:px-6 md:py-6">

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
                    </div>
                </main>
            </div>

            {/* ยืนยันการลบ */}
            {(deletingLesson ||
                deletingExercise ||
                deletingTestCase) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
                    <div className="w-full max-w-md space-y-4 rounded-xl border-2 border-slate-900 bg-white p-6 text-slate-900 shadow-[7px_7px_0_#182233]">
                        <h3 className="m-0 flex items-center gap-2 text-lg font-bold text-red-500">
                            <span>⚠️</span>
                            ยืนยันการลบข้อมูล
                        </h3>

                        <p className="m-0 text-sm leading-relaxed text-slate-600">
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

                        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                            <button
                                type="button"
                                className="cursor-pointer rounded-xl border border-slate-300 bg-transparent px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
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