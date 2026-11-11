
import { API_BASE_URL } from "../../utils/apiBase";
import { useEffect, useId, useState } from "react";
import LessonForm from "../../components/admin/LessonForm";
import LessonTable from "../../components/admin/LessonTable";
import { adminFetch } from "../../utils/adminFetch";

function Lessons({
    embedded = false,
    lessons: parentLessons = [],
    categories: parentCategories = [],
    loadLessons: parentLoadLessons,
    editingLesson: parentEditingLesson = null,
    setEditingLesson: parentSetEditingLesson,
    onDelete,
}) {
    const [ownLessons, setOwnLessons] = useState([]);
    const [ownCategories, setOwnCategories] = useState([]);
    const [ownEditingLesson, setOwnEditingLesson] = useState(null);
    const [activeTab, setActiveTab] = useState("form");
    const [loading, setLoading] = useState(!embedded);
    const [error, setError] = useState("");
    const tabId = useId();

    const lessons = embedded ? parentLessons : ownLessons;
    const categories = embedded ? parentCategories : ownCategories;
    const editingLesson = embedded ? parentEditingLesson : ownEditingLesson;
    const setEditingLesson = embedded ? parentSetEditingLesson : setOwnEditingLesson;

    const loadOwnLessons = async () => {
        const response = await adminFetch(`${API_BASE_URL}/api/admin/lessons`);
        if (!response.ok) throw new Error("ไม่สามารถโหลดบทเรียนได้");
        const data = await response.json();
        setOwnLessons(Array.isArray(data) ? data : []);
    };
    const loadLessons = embedded ? parentLoadLessons : loadOwnLessons;

    useEffect(() => {
        if (embedded) return;
        let cancelled = false;
        const load = async () => {
            try {
                setLoading(true);
                const [lessonResponse, categoryResponse] = await Promise.all([
                    adminFetch(`${API_BASE_URL}/api/admin/lessons`),
                    adminFetch(`${API_BASE_URL}/api/admin/publication/categories`),
                ]);
                if (!lessonResponse.ok || !categoryResponse.ok) throw new Error("ไม่สามารถโหลดข้อมูลบทเรียนได้");
                const [lessonData, categoryData] = await Promise.all([lessonResponse.json(), categoryResponse.json()]);
                if (!cancelled) {
                    setOwnLessons(Array.isArray(lessonData) ? lessonData : []);
                    setOwnCategories(Array.isArray(categoryData) ? categoryData : []);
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
        if (editingLesson) setActiveTab("form");
    }, [editingLesson]);

    const handleEdit = (lesson) => {
        setEditingLesson(lesson);
        setActiveTab("form");
    };

    const handleSaved = async () => {
        try {
            await loadLessons();
            setEditingLesson(null);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (id) => {
        if (embedded) {
            onDelete?.(id);
            return;
        }
        const lesson = lessons.find(item => String(item.id) === String(id));
        if (!window.confirm(`คุณต้องการลบบทเรียน "${lesson?.title || ""}" ใช่หรือไม่?`)) return;
        try {
            const response = await adminFetch(`${API_BASE_URL}/api/admin/lessons/${id}`, { method: "DELETE" });
            if (!response.ok) throw new Error("ไม่สามารถลบบทเรียนได้");
            await loadOwnLessons();
        } catch (err) {
            setError(err.message);
        }
    };

    const tabs = [
        { key: "form", label: editingLesson ? "แก้ไขบทเรียน" : "เพิ่มข้อมูลบทเรียน" },
        { key: "data", label: "ข้อมูลบทเรียนทั้งหมด" },
    ];

    return (
        <section className="ls-page" aria-labelledby={`${tabId}-title`}>
            <style>{pageCss}</style>
            <header className="ls-page-header">
                <div className="ls-page-heading">
                    <span className="ls-page-symbol" aria-hidden="true">▤</span>

                    <div>
                        <p className="ls-page-eyebrow">จัดการเนื้อหา</p>
                        <h1 id={`${tabId}-title`}>ระบบจัดการบทเรียน</h1>
                        <p>เพิ่มเนื้อหาใหม่ หรือค้นหาและแก้ไขบทเรียนที่มีอยู่</p>
                    </div>
                </div>

                <div className="ls-page-tabs" role="tablist" aria-label="หน้าจัดการบทเรียน">
                    {tabs.map((tab, index) => (
                        <button
                            type="button"
                            role="tab"
                            key={tab.key}
                            id={`${tabId}-tab-${tab.key}`}
                            aria-controls={`${tabId}-panel-${tab.key}`}
                            aria-selected={activeTab === tab.key}
                            tabIndex={activeTab === tab.key ? 0 : -1}
                            onClick={() => setActiveTab(tab.key)}
                            onKeyDown={event => {
                                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

                                event.preventDefault();

                                const next =
                                    event.key === "Home" ? tabs[0] :
                                    event.key === "End" ? tabs[1] :
                                    tabs[1 - index];

                                setActiveTab(next.key);
                                document.getElementById(`${tabId}-tab-${next.key}`)?.focus();
                            }}
                        >
                            <span aria-hidden="true">{tab.key === "form" ? "+" : "▦"}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                <span className="ls-page-count">
                    {lessons.length.toLocaleString()} บทเรียน
                </span>
            </header>

            {error && <p className="ls-page-error" role="alert">{error}</p>}
            {loading ? <p className="ls-page-loading" role="status">กำลังโหลดข้อมูล…</p> : <>
                <div className="ls-page-panel" role="tabpanel" id={`${tabId}-panel-form`} aria-labelledby={`${tabId}-tab-form`} hidden={activeTab !== "form"} tabIndex={0}>
                    <LessonForm
                        showHeader={false}
                        categories={categories}
                        editingLesson={editingLesson}
                        onSaved={handleSaved}
                        onCancel={() => setEditingLesson(null)}
                    />
                </div>
                <div className="ls-page-panel" role="tabpanel" id={`${tabId}-panel-data`} aria-labelledby={`${tabId}-tab-data`} hidden={activeTab !== "data"} tabIndex={0}>
                    <LessonTable showHeader={false} lessons={lessons} setEditingLesson={handleEdit} onDelete={handleDelete} />
                </div>
            </>}
        </section>
    );
}

const pageCss = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600&display=swap');
.ls-page{--ex-ink:#2c2842;--ex-muted:#807b9c;--ex-line:rgba(255,255,255,.75);width:100%;min-width:0;color:var(--ex-ink);font-family:'Prompt',sans-serif}
html[data-theme="dark"] .ls-page{--ex-ink:#eee8fa;--ex-muted:#b3a8cc;--ex-line:rgba(244,232,255,.12)}
.ls-page-header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
    padding: 0 2px;
}

.ls-page-heading {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
}

.ls-page-header .ls-page-tabs {
    justify-self: center;
    margin-bottom: 0;
}

.ls-page-header .ls-page-count {
    justify-self: end;
    margin-left: 0;
}
.ls-page-header h1{margin:3px 0 6px;font-size:clamp(22px,2.5vw,29px);font-weight:500;line-height:1.5;color:var(--ex-ink)}
.ls-page-header p{margin:0;font-size:13px;color:var(--ex-muted)}
.ls-page-header .ls-page-eyebrow{font-size:11px;letter-spacing:.5px}
.ls-page-symbol{display:grid;place-items:center;width:52px;height:52px;flex-shrink:0;border-radius:18px;background:linear-gradient(135deg,#a18af4,#7356da);color:#fff;font-size:28px;box-shadow:0 6px 18px #7d63e820}
.ls-page-count{margin-left:auto;white-space:nowrap;font-size:12px;color:var(--ex-muted);padding:8px 13px;border:1px solid var(--ex-line);border-radius:99px;background:#bda8f416}
.ls-page-tabs{display:flex;gap:5px;padding:5px;margin-bottom:22px;width:fit-content;max-width:100%;border:1px solid var(--ex-line);border-radius:18px;background:linear-gradient(120deg,#eee7fb90,#fbe8dd70)}
.ls-page-tabs button{display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:10px 18px;border:0;border-radius:13px;background:transparent;color:var(--ex-muted);font:400 13px/1.6 'Prompt',sans-serif;cursor:pointer;transition:background .2s,color .2s}
.ls-page-tabs button>span{font-size:19px;line-height:1}
.ls-page-tabs button:hover{background:#bda8f425;color:var(--ex-ink)}
.ls-page-tabs button[aria-selected="true"]{background:linear-gradient(135deg,#8f78f2,#6a50dc);color:#fff}
.ls-page-tabs button:focus-visible{outline:3px solid #a18af4;outline-offset:3px}
.ls-page-panel[hidden]{display:none!important}
.ls-page-error{border-radius:14px;padding:13px 16px;color:#ab3555;background:#f5bac52b;font-size:14px}
.ls-page-loading{padding:24px;color:var(--ex-muted);font-size:14px}
html[data-theme="dark"] .ls-page-tabs{background:linear-gradient(120deg,#382c4bbf,#49333d80)}
html[data-theme="dark"] .ls-page-error{color:#ffb8c9}
@media (max-width: 1000px) {
    .ls-page-header {
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 12px;
    }

    .ls-page-header .ls-page-count {
        grid-column: 2;
        grid-row: 1;
    }

    .ls-page-header .ls-page-tabs {
        grid-column: 1 / -1;
        grid-row: 2;
    }
}

@media (max-width: 640px) {
    .ls-page-heading {
        gap: 12px;
    }

    .ls-page-symbol {
        width: 44px;
        height: 44px;
    }

    .ls-page-header .ls-page-tabs {
        width: 100%;
        box-sizing: border-box;
    }

    .ls-page-tabs button {
        flex: 1;
        min-width: 0;
        padding: 10px;
        font-size: 12px;
    }
}
@media(prefers-reduced-motion:reduce){.ls-page-tabs button{transition:none}}
 * {
    font-family: 'Prompt', sans-serif !important;
}
`;

export default Lessons;
