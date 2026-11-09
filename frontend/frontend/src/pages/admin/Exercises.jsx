
import { API_BASE_URL } from "../../utils/apiBase";
import { useEffect, useId, useState } from "react";
import ExerciseForm from "../../components/admin/ExerciseForm";
import ExerciseTable from "../../components/admin/ExerciseTable";
import { adminFetch } from "../../utils/adminFetch";

// Embedded in AdminDashboard: reuse its data and delete confirmation.
// Direct /admin/exercises route: load data and confirm deletion locally.
function Exercises({
    embedded = false,
    lessons: parentLessons = [],
    exercises: parentExercises = [],
    loadExercises: parentLoadExercises,
    editingExercise: parentEditingExercise = null,
    setEditingExercise: parentSetEditingExercise,
    initialValues = null,
    onDelete,
}) {
    const [ownLessons, setOwnLessons] = useState([]);
    const [ownExercises, setOwnExercises] = useState([]);
    const [ownEditingExercise, setOwnEditingExercise] = useState(null);
    const [activeTab, setActiveTab] = useState("form");
    const [loading, setLoading] = useState(!embedded);
    const [error, setError] = useState("");
    const tabId = useId();

    const lessons = embedded ? parentLessons : ownLessons;
    const exercises = embedded ? parentExercises : ownExercises;
    const editingExercise = embedded ? parentEditingExercise : ownEditingExercise;
    const setEditingExercise = embedded ? parentSetEditingExercise : setOwnEditingExercise;

    const loadOwnExercises = async () => {
        const response = await adminFetch(`${API_BASE_URL}/api/admin/exercises`);
        if (!response.ok) throw new Error("ไม่สามารถโหลดแบบฝึกหัดได้");
        const data = await response.json();
        setOwnExercises(data);
    };
    const loadExercises = embedded ? parentLoadExercises : loadOwnExercises;

    useEffect(() => {
        if (embedded) return;
        let cancelled = false;
        const load = async () => {
            try {
                setLoading(true);
                const [lessonResponse, exerciseResponse] = await Promise.all([
                    adminFetch(`${API_BASE_URL}/api/admin/lessons`),
                    adminFetch(`${API_BASE_URL}/api/admin/exercises`),
                ]);
                if (!lessonResponse.ok || !exerciseResponse.ok) throw new Error("ไม่สามารถโหลดข้อมูลแบบฝึกหัดได้");
                const [lessonData, exerciseData] = await Promise.all([lessonResponse.json(), exerciseResponse.json()]);
                if (!cancelled) {
                    setOwnLessons(lessonData);
                    setOwnExercises(exerciseData);
                }
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [embedded]);

    useEffect(() => {
        if (editingExercise) setActiveTab("form");
    }, [editingExercise]);

    useEffect(() => {
        if (initialValues) setActiveTab("form");
    }, [initialValues]);

    const handleEdit = (exercise) => {
        setEditingExercise(exercise);
        setActiveTab("form");
    };

    const handleDelete = async (id) => {
        if (embedded) {
            onDelete?.(id);
            return;
        }
        const exercise = exercises.find(item => String(item.id) === String(id));
        const text = document.createElement("div");
        text.innerHTML = exercise?.question || "";
        const question = (text.textContent || "").replace(/\s+/g, " ").trim();
        if (!window.confirm(`คุณต้องการลบแบบฝึกหัด "${question}" ใช่หรือไม่?`)) return;
        try {
            const response = await adminFetch(`${API_BASE_URL}/api/admin/exercises/${id}`, { method: "DELETE" });
            if (!response.ok) throw new Error("ไม่สามารถลบแบบฝึกหัดได้");
            await loadOwnExercises();
            window.alert("ลบแบบฝึกหัดเรียบร้อยแล้ว");
        } catch (err) {
            setError(err.message);
        }
    };

    const tabs = [
        { key: "form", label: editingExercise ? "แก้ไขแบบฝึกหัด" : "เพิ่มแบบฝึกหัด" },
        { key: "data", label: "แบบฝึกหัดทั้งหมด" },
    ];

    return (
        <section className="ex-page" aria-labelledby={`${tabId}-title`}>
            <style>{pageCss}</style>
            <header className="ex-page-header">
                <div className="ex-page-heading">
                    <span className="ex-page-symbol" aria-hidden="true">✎</span>
                    <div>
                        <p className="ex-page-eyebrow">จัดการเนื้อหา</p>
                        <h1 id={`${tabId}-title`}>ระบบจัดการแบบฝึกหัด</h1>
                        <p>เพิ่มโจทย์ใหม่ หรือค้นหาและแก้ไขแบบฝึกหัดที่มีอยู่</p>
                    </div>
                </div>

                <div className="ex-page-tabs" role="tablist" aria-label="หน้าจัดการแบบฝึกหัด">
                    {tabs.map((tab, index) => <button
                        type="button" role="tab" key={tab.key}
                        id={`${tabId}-tab-${tab.key}`} aria-controls={`${tabId}-panel-${tab.key}`}
                        aria-selected={activeTab === tab.key} tabIndex={activeTab === tab.key ? 0 : -1}
                        onClick={() => setActiveTab(tab.key)}
                        onKeyDown={event => {
                            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                            event.preventDefault();
                            const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[1] : tabs[1 - index];
                            setActiveTab(next.key);
                            document.getElementById(`${tabId}-tab-${next.key}`)?.focus();
                        }}
                    >
                        <span aria-hidden="true">{tab.key === "form" ? "+" : "▦"}</span>{tab.label}
                    </button>)}
                </div>

                <span className="ex-page-count">{exercises.length.toLocaleString()} แบบฝึกหัด</span>
            </header>

            {error && <p className="ex-page-error" role="alert">{error}</p>}
            {loading ? <p className="ex-page-loading" role="status">กำลังโหลดข้อมูล…</p> : <>
                <div className="ex-page-panel" role="tabpanel" id={`${tabId}-panel-form`} aria-labelledby={`${tabId}-tab-form`} hidden={activeTab !== "form"} tabIndex={0}>
                    <ExerciseForm
                        showHeader={false}
                        lessons={lessons}
                        loadExercises={loadExercises}
                        editingExercise={editingExercise}
                        setEditingExercise={setEditingExercise}
                        initialValues={initialValues}
                    />
                </div>
                <div className="ex-page-panel" role="tabpanel" id={`${tabId}-panel-data`} aria-labelledby={`${tabId}-tab-data`} hidden={activeTab !== "data"} tabIndex={0}>
                    <ExerciseTable
                        showHeader={false}
                        exercises={exercises}
                        setEditingExercise={handleEdit}
                        deleteExercise={handleDelete}
                        initialType={initialValues?.type || ""}
                    />
                </div>
            </>}
        </section>
    );
}

const pageCss = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600&display=swap');
.ex-page{--ex-ink:#2c2842;--ex-muted:#807b9c;--ex-line:rgba(255,255,255,.75);width:100%;min-width:0;color:var(--ex-ink);font-family:'Prompt',sans-serif}
html[data-theme="dark"] .ex-page{--ex-ink:#eee8fa;--ex-muted:#b3a8cc;--ex-line:rgba(244,232,255,.12)}
.ex-page-header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
    padding: 0 2px;
}

.ex-page-heading {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
}

.ex-page-header .ex-page-tabs {
    justify-self: center;
    margin-bottom: 0;
}

.ex-page-header .ex-page-count {
    justify-self: end;
    margin-left: 0;
}
.ex-page-header h1{margin:3px 0 6px;font-size:clamp(22px,2.5vw,29px);font-weight:500;line-height:1.5;color:var(--ex-ink)}
.ex-page-header p{margin:0;font-size:13px;color:var(--ex-muted)}
.ex-page-header .ex-page-eyebrow{font-size:11px;letter-spacing:.5px}
.ex-page-symbol{display:grid;place-items:center;width:52px;height:52px;flex-shrink:0;border-radius:18px;background:linear-gradient(135deg,#a18af4,#7356da);color:#fff;font-size:28px;box-shadow:0 6px 18px #7d63e820}
.ex-page-count{margin-left:auto;white-space:nowrap;font-size:12px;color:var(--ex-muted);padding:8px 13px;border:1px solid var(--ex-line);border-radius:99px;background:#bda8f416}
.ex-page-tabs{display:flex;gap:5px;padding:5px;margin-bottom:22px;width:fit-content;max-width:100%;border:1px solid var(--ex-line);border-radius:18px;background:linear-gradient(120deg,#eee7fb90,#fbe8dd70)}
.ex-page-tabs button{display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:10px 18px;border:0;border-radius:13px;background:transparent;color:var(--ex-muted);font:400 13px/1.6 'Prompt',sans-serif;cursor:pointer;transition:background .2s,color .2s}
.ex-page-tabs button>span{font-size:19px;line-height:1}
.ex-page-tabs button:hover{background:#bda8f425;color:var(--ex-ink)}
.ex-page-tabs button[aria-selected="true"]{background:linear-gradient(135deg,#8f78f2,#6a50dc);color:#fff}
.ex-page-tabs button:focus-visible{outline:3px solid #a18af4;outline-offset:3px}
.ex-page-panel[hidden]{display:none!important}
.ex-page-error{border-radius:14px;padding:13px 16px;color:#ab3555;background:#f5bac52b;font-size:14px}
.ex-page-loading{padding:24px;color:var(--ex-muted);font-size:14px}
html[data-theme="dark"] .ex-page-tabs{background:linear-gradient(120deg,#382c4bbf,#49333d80)}
html[data-theme="dark"] .ex-page-error{color:#ffb8c9}
@media (max-width: 1000px) {
    .ex-page-header {
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 12px;
    }

    .ex-page-header .ex-page-count {
        grid-column: 2;
        grid-row: 1;
    }

    .ex-page-header .ex-page-tabs {
        grid-column: 1 / -1;
        grid-row: 2;
    }
}

@media (max-width: 640px) {
    .ex-page-heading {
        gap: 12px;
    }

    .ex-page-symbol {
        width: 44px;
        height: 44px;
    }

    .ex-page-header .ex-page-tabs {
        width: 100%;
        box-sizing: border-box;
    }

    .ex-page-tabs button {
        flex: 1;
        min-width: 0;
        padding: 10px;
        font-size: 12px;
    }
}
@media(prefers-reduced-motion:reduce){.ex-page-tabs button{transition:none}}
 * {
    font-family: 'Prompt', sans-serif !important;
}
`;

export default Exercises;
