
import { API_BASE_URL } from "../../utils/apiBase";
import { useEffect, useId, useState } from "react";
import TestCaseForm from "../../components/admin/TestCaseForm";
import TestCaseTable from "../../components/admin/TestCaseTable";
import { adminFetch } from "../../utils/adminFetch";

// Embedded in AdminDashboard: reuse its data and delete confirmation.
// Direct /admin/testcases route: load data and confirm deletion locally.
function TestCases({
    embedded = false,
    exercises: parentExercises = [],
    testCases: parentTestCases = [],
    loadTestCases: parentLoadTestCases,
    editingTestCase: parentEditingTestCase = null,
    setEditingTestCase: parentSetEditingTestCase,
    initialValues = null,
    onDelete,
}) {
    const [ownExercises, setOwnExercises] = useState([]);
    const [ownTestCases, setOwnTestCases] = useState([]);
    const [ownEditingTestCase, setOwnEditingTestCase] = useState(null);
    const [activeTab, setActiveTab] = useState("form");
    const [loading, setLoading] = useState(!embedded);
    const [error, setError] = useState("");
    const tabId = useId();

    const exercises = embedded ? parentExercises : ownExercises;
    const testCases = embedded ? parentTestCases : ownTestCases;
    const editingTestCase = embedded ? parentEditingTestCase : ownEditingTestCase;
    const setEditingTestCase = embedded ? parentSetEditingTestCase : setOwnEditingTestCase;

    const loadOwnTestCases = async () => {
        const response = await adminFetch(`${API_BASE_URL}/api/admin/testcases`);
        if (!response.ok) throw new Error("ไม่สามารถโหลดเงื่อนไขตรวจได้");
        const data = await response.json();
        setOwnTestCases(data);
    };
    const loadTestCases = embedded ? parentLoadTestCases : loadOwnTestCases;

    useEffect(() => {
        if (embedded) return;
        let cancelled = false;
        const load = async () => {
            try {
                setLoading(true);
                const [exerciseResponse, testCaseResponse] = await Promise.all([
                    adminFetch(`${API_BASE_URL}/api/admin/exercises`),
                    adminFetch(`${API_BASE_URL}/api/admin/testcases`),
                ]);
                if (!exerciseResponse.ok || !testCaseResponse.ok) throw new Error("ไม่สามารถโหลดข้อมูลเงื่อนไขตรวจได้");
                const [exerciseData, testCaseData] = await Promise.all([exerciseResponse.json(), testCaseResponse.json()]);
                if (!cancelled) {
                    setOwnExercises(exerciseData);
                    setOwnTestCases(testCaseData);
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
        if (editingTestCase) setActiveTab("form");
    }, [editingTestCase]);

    useEffect(() => {
        if (initialValues) setActiveTab("form");
    }, [initialValues]);

    const handleEdit = (testCase) => {
        setEditingTestCase(testCase);
        setActiveTab("form");
    };

    const handleDelete = async (id) => {
        if (embedded) {
            onDelete?.(id);
            return;
        }
        if (!window.confirm("คุณต้องการลบเงื่อนไขตรวจนี้ใช่หรือไม่?")) return;
        try {
            const response = await adminFetch(`${API_BASE_URL}/api/admin/testcases/${id}`, { method: "DELETE" });
            if (!response.ok) throw new Error("ไม่สามารถลบเงื่อนไขตรวจได้");
            await loadOwnTestCases();
            window.alert("ลบเงื่อนไขตรวจเรียบร้อยแล้ว");
        } catch (err) {
            setError(err.message);
        }
    };

    const tabs = [
        { key: "form", label: editingTestCase ? "แก้ไขเงื่อนไขตรวจ" : "เพิ่มเงื่อนไขตรวจ" },
        { key: "data", label: "เงื่อนไขตรวจทั้งหมด" },
    ];

    return (
        <section className="tc-page" aria-labelledby={`${tabId}-title`}>
            <style>{pageCss}</style>
            <header className="tc-page-header">
                <div className="tc-page-heading">
                    <span className="tc-page-symbol" aria-hidden="true">✓</span>
                    <div>
                        <p className="tc-page-eyebrow">จัดการเนื้อหา</p>
                        <h1 id={`${tabId}-title`}>ระบบจัดการเงื่อนไขการตรวจ</h1>
                        <p>เพิ่มเงื่อนไขตรวจคำตอบ หรือค้นหาและแก้ไขเงื่อนไขที่มีอยู่</p>
                    </div>
                </div>

                <div className="tc-page-tabs" role="tablist" aria-label="หน้าจัดการเงื่อนไขตรวจ">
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

                <span className="tc-page-count">{testCases.length.toLocaleString()} เงื่อนไข</span>
            </header>

            {error && <p className="tc-page-error" role="alert">{error}</p>}
            {loading ? <p className="tc-page-loading" role="status">กำลังโหลดข้อมูล…</p> : <>
                <div className="tc-page-panel" role="tabpanel" id={`${tabId}-panel-form`} aria-labelledby={`${tabId}-tab-form`} hidden={activeTab !== "form"} tabIndex={0}>
                    <TestCaseForm
                        showHeader={false}
                        exercises={exercises}
                        loadTestCases={loadTestCases}
                        editingTestCase={editingTestCase}
                        setEditingTestCase={setEditingTestCase}
                        initialValues={initialValues}
                    />
                </div>
                <div className="tc-page-panel" role="tabpanel" id={`${tabId}-panel-data`} aria-labelledby={`${tabId}-tab-data`} hidden={activeTab !== "data"} tabIndex={0}>
                    <TestCaseTable
                        showHeader={false}
                        testCases={testCases}
                        exercises={exercises}
                        setEditingTestCase={handleEdit}
                        onDelete={handleDelete}
                        
                    />
                </div>
            </>}
        </section>
    );
}

const pageCss = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600&display=swap');
.tc-page{--ex-ink:#2c2842;--ex-muted:#807b9c;--ex-line:rgba(255,255,255,.75);width:100%;min-width:0;color:var(--ex-ink);font-family:'Prompt',sans-serif}
html[data-theme="dark"] .tc-page{--ex-ink:#eee8fa;--ex-muted:#b3a8cc;--ex-line:rgba(244,232,255,.12)}
.tc-page-header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
    padding: 0 2px;
}

.tc-page-heading {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
}

.tc-page-header .tc-page-tabs {
    justify-self: center;
    margin-bottom: 0;
}

.tc-page-header .tc-page-count {
    justify-self: end;
    margin-left: 0;
}
.tc-page-header h1{margin:3px 0 6px;font-size:clamp(22px,2.5vw,29px);font-weight:500;line-height:1.5;color:var(--ex-ink)}
.tc-page-header p{margin:0;font-size:13px;color:var(--ex-muted)}
.tc-page-header .tc-page-eyebrow{font-size:11px;letter-spacing:.5px}
.tc-page-symbol{display:grid;place-items:center;width:52px;height:52px;flex-shrink:0;border-radius:18px;background:linear-gradient(135deg,#a18af4,#7356da);color:#fff;font-size:28px;box-shadow:0 6px 18px #7d63e820}
.tc-page-count{margin-left:auto;white-space:nowrap;font-size:12px;color:var(--ex-muted);padding:8px 13px;border:1px solid var(--ex-line);border-radius:99px;background:#bda8f416}
.tc-page-tabs{display:flex;gap:5px;padding:5px;margin-bottom:22px;width:fit-content;max-width:100%;border:1px solid var(--ex-line);border-radius:18px;background:linear-gradient(120deg,#eee7fb90,#fbe8dd70)}
.tc-page-tabs button{display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:10px 18px;border:0;border-radius:13px;background:transparent;color:var(--ex-muted);font:400 13px/1.6 'Prompt',sans-serif;cursor:pointer;transition:background .2s,color .2s}
.tc-page-tabs button>span{font-size:19px;line-height:1}
.tc-page-tabs button:hover{background:#bda8f425;color:var(--ex-ink)}
.tc-page-tabs button[aria-selected="true"]{background:linear-gradient(135deg,#8f78f2,#6a50dc);color:#fff}
.tc-page-tabs button:focus-visible{outline:3px solid #a18af4;outline-offset:3px}
.tc-page-panel[hidden]{display:none!important}
.tc-page-error{border-radius:14px;padding:13px 16px;color:#ab3555;background:#f5bac52b;font-size:14px}
.tc-page-loading{padding:24px;color:var(--ex-muted);font-size:14px}
html[data-theme="dark"] .tc-page-tabs{background:linear-gradient(120deg,#382c4bbf,#49333d80)}
html[data-theme="dark"] .tc-page-error{color:#ffb8c9}
@media (max-width: 1000px) {
    .tc-page-header {
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 12px;
    }

    .tc-page-header .tc-page-count {
        grid-column: 2;
        grid-row: 1;
    }

    .tc-page-header .tc-page-tabs {
        grid-column: 1 / -1;
        grid-row: 2;
    }
}

@media (max-width: 640px) {
    .tc-page-heading {
        gap: 12px;
    }

    .tc-page-symbol {
        width: 44px;
        height: 44px;
    }

    .tc-page-header .tc-page-tabs {
        width: 100%;
        box-sizing: border-box;
    }

    .tc-page-tabs button {
        flex: 1;
        min-width: 0;
        padding: 10px;
        font-size: 12px;
    }
}
@media(prefers-reduced-motion:reduce){.tc-page-tabs button{transition:none}}
`;

export default TestCases;
