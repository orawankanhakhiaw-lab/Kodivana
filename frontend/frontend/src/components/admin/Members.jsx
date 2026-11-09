import { API_BASE_URL } from "../../utils/apiBase";
import {
    useEffect,
    useState
} from "react";
import { adminFetch } from "../../utils/adminFetch";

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
    users: (
        <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
            <path d="M16 4.6a3.5 3.5 0 010 6.8M18.5 14.4c1.9.8 3 2.6 3 5.6" />
        </>
    ),
    refresh: <path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5" />,
    pencil: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
        </>
    ),
    trash: <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />,
    warn: (
        <>
            <path d="M12 3l10 18H2z" />
            <path d="M12 10v5M12 18v.01" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6L6 18" />,
    check: <path d="M5 13l4 4L19 7" />,
};


/* =====================================================
   STYLES (ธีมเดียวกับหน้าอื่น ๆ ของระบบ)
===================================================== */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.ef {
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
:root[data-theme="dark"] .ef,
.ef[data-theme="dark"] {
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
.ef, .ef * { box-sizing: border-box; }
.ef h1, .ef h2, .ef h3, .ef p { margin: 0; }
.ef button, .ef input, .ef select, .ef textarea { font-family: inherit; }
.ef button:focus-visible, .ef input:focus-visible, .ef select:focus-visible, .ef textarea:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.ef-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.ef-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.ef-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.ef-head h1 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.ef-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }

/* Count */
.ef-count { min-width: 140px; padding: 12px 20px; border-radius: 22px; text-align: center; background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); }
.ef-count .l { font-size: 12px; color: var(--muted); }
.ef-count .n { margin-top: 2px; font-size: 26px; line-height: 1.2; font-weight: 700; color: #7c3aed; }
:root[data-theme="dark"] .ef-count .n, .ef[data-theme="dark"] .ef-count .n { color: #d8ceff; }

/* Cards */
.ef-card {
    margin-bottom: 22px; overflow: hidden; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.ef-card-head { display: flex; align-items: center; gap: 12px; padding: 16px 22px; border-bottom: 1px solid var(--track); }
.ef-card-head > div:first-child { flex: 1; min-width: 0; }
.ef-card-head h2 { font-size: 17px; font-weight: 600; }
.ef-card-head p { margin-top: 2px; font-size: 12.5px; color: var(--muted); }

/* Fields */
.ef-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ef-label { font-size: 14px; font-weight: 600; line-height: 1.4; }
.ef-input {
    width: 100%; height: 48px; padding: 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.ef-input::placeholder { color: var(--muted); opacity: .8; }
.ef-input:focus { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }
.ef-input:disabled { opacity: .55; cursor: not-allowed; }
.ef-error { font-size: 13px; font-weight: 500; color: #ec4899; }

/* Buttons */
.ef-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.ef-btn:hover:not(:disabled) { transform: translateY(-2px); }
.ef-btn:disabled { opacity: .5; cursor: not-allowed; }
.ef-btn.primary { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35); }
.ef-btn.soft { color: #5b4bc4; background: var(--soft); }
.ef-btn.danger { color: #fff; background: linear-gradient(135deg, #f472b6, #ec4899); box-shadow: 0 8px 18px rgba(236,72,153,.32), inset 0 1px 0 rgba(255,255,255,.35); }
.ef-btn.sm { height: 38px; padding: 0 16px; font-size: 13px; }
:root[data-theme="dark"] .ef-btn.soft, .ef[data-theme="dark"] .ef-btn.soft { color: #d8ceff; }
.ef-iconbtn {
    display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%;
    cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
:root[data-theme="dark"] .ef-iconbtn, .ef[data-theme="dark"] .ef-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.ef-iconbtn:hover { transform: translateY(-1px); }

/* States */
.ef-state { padding: 56px 24px; text-align: center; }
.ef-state-ico { display: grid; place-items: center; width: 56px; height: 56px; margin: 0 auto 14px; border-radius: 20px; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff); }
.ef-state-ico.err { color: #ec4899; background: linear-gradient(145deg, #ffe4f1, #ffd0e6); }
:root[data-theme="dark"] .ef-state-ico, .ef[data-theme="dark"] .ef-state-ico { color: #d8ceff; background: #3a3478; }
.ef-state h3 { font-size: 15px; font-weight: 600; }
.ef-state p { margin-top: 4px; font-size: 13px; color: var(--muted); }
.ef-state .ef-btn { margin-top: 16px; }
.ef-spinner { display: inline-block; width: 36px; height: 36px; border-radius: 50%; border: 4px solid var(--track); border-top-color: #8b5cf6; animation: ef-spin .8s linear infinite; }
@keyframes ef-spin { to { transform: rotate(360deg); } }

/* Table */
.ef-table-wrap { overflow-x: auto; }
.ef-table { width: 100%; min-width: 850px; border-collapse: collapse; font-size: 14px; }
.ef-table th { padding: 13px 22px; text-align: left; font-size: 12.5px; font-weight: 600; color: var(--muted); white-space: nowrap; background: var(--field); }
.ef-table td { padding: 14px 22px; vertical-align: middle; border-bottom: 1px solid var(--track); }
.ef-table tbody tr { transition: background .15s; }
.ef-table tbody tr:hover { background: var(--field); }
.ef-table tbody tr:last-child td { border-bottom: 0; }
.ef-id { font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: var(--muted); }
.ef-user { display: flex; align-items: center; gap: 12px; }
.ef-avatar {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 14px;
    font-size: 15px; font-weight: 700; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff);
    box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12);
}
:root[data-theme="dark"] .ef-avatar, .ef[data-theme="dark"] .ef-avatar { color: #d8ceff; background: #3a3478; box-shadow: none; }
.ef-uname { font-weight: 600; white-space: nowrap; }
.ef-muted { color: var(--muted); font-size: 13.5px; }
.ef-nowrap { white-space: nowrap; }
.ef-role { display: inline-block; padding: 4px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.ef-role.admin { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); }
.ef-role.user { color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .ef-role.user, .ef[data-theme="dark"] .ef-role.user { color: #d8ceff; }
.ef-actions { display: flex; align-items: center; gap: 8px; white-space: nowrap; }

/* Modal */
.ef-overlay { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(30,25,80,.4); backdrop-filter: blur(6px); }
.ef-modal {
    display: flex; flex-direction: column; width: 100%; max-width: 480px; max-height: 88vh; overflow: hidden; border-radius: 28px;
    background: var(--solid); color: var(--ink); border: 1px solid var(--cardline); box-shadow: 0 24px 60px rgba(60,40,160,.3);
}
.ef-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 18px 24px; border-bottom: 1px solid var(--track); }
.ef-modal-head h3 { font-size: 20px; font-weight: 600; }
.ef-modal-head p { margin-top: 3px; font-size: 12.5px; color: var(--muted); }
.ef-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px 24px; display: flex; flex-direction: column; gap: 16px; }
.ef-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 24px; border-top: 1px solid var(--track); }
.ef-summary-box { padding: 14px 16px; border-radius: 18px; background: var(--field); }
.ef-summary-box span { display: block; }
.ef-summary-box .l { margin-bottom: 3px; font-size: 12px; color: var(--muted); }
.ef-summary-box .v { font-size: 14.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .ef * { transition: none !important; animation: none !important; } }
@media (max-width: 640px) {
    .ef-head { flex-direction: column; align-items: flex-start; }
    .ef-count { width: 100%; text-align: left; }
    .ef-card-head { padding: 14px 16px; flex-wrap: wrap; }
    .ef-table th, .ef-table td { padding-left: 14px; padding-right: 14px; }
    .ef-modal-foot { flex-direction: column-reverse; align-items: stretch; }
    .ef-modal-head, .ef-modal-body, .ef-modal-foot { padding-left: 16px; padding-right: 16px; }
}
`;


function Members({
    theme = "light"
}) {

    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // =====================================================
    // EDIT MEMBER STATE
    // =====================================================

    const [editingMember, setEditingMember] = useState(null);
    const [editName, setEditName] = useState("");
    const [editLoading, setEditLoading] = useState(false);
    const [editError, setEditError] = useState("");


    // =====================================================
    // DELETE MEMBER STATE
    // =====================================================

    const [deletingMember, setDeletingMember] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState("");


    // =====================================================
    // LOAD MEMBERS
    // =====================================================

    const loadMembers = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/dashboard/users`
            );

            if (!response.ok) {
                throw new Error(
                    "ไม่สามารถโหลดข้อมูลสมาชิกได้"
                );
            }

            const data = await response.json();

            setMembers(data);

        } catch (err) {

            console.error(
                "Load Members Error:",
                err
            );

            setError(
                "ไม่สามารถโหลดข้อมูลสมาชิกได้"
            );

        } finally {

            setLoading(false);

        }

    };


    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {

        loadMembers();

    }, []);


    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleDateString(
            "th-TH",
            {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            }
        );

    };


    // =====================================================
    // OPEN EDIT MODAL
    // =====================================================

    const openEditModal = (member) => {

        setEditingMember(member);
        setEditName(member.name || "");
        setEditError("");

    };


    // =====================================================
    // CLOSE EDIT MODAL
    // =====================================================

    const closeEditModal = () => {

        if (editLoading) return;

        setEditingMember(null);
        setEditName("");
        setEditError("");

    };


    // =====================================================
    // UPDATE MEMBER NAME
    // =====================================================

    const handleUpdateName = async () => {

        const trimmedName = editName.trim();

        if (!trimmedName) {

            setEditError(
                "กรุณากรอกชื่อสมาชิก"
            );

            return;

        }

        if (!editingMember) return;

        try {

            setEditLoading(true);
            setEditError("");

            const response = await fetch(
                `${API_BASE_URL}/api/account/${editingMember.id}/name`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: trimmedName
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "ไม่สามารถแก้ไขชื่อสมาชิกได้"
                );

            }

            // อัปเดตข้อมูลสมาชิกในตารางทันที
            setMembers((currentMembers) =>
                currentMembers.map((member) =>
                    member.id === editingMember.id
                        ? {
                            ...member,
                            name: data.user?.name || trimmedName
                        }
                        : member
                )
            );

            closeEditModal();

        } catch (err) {

            console.error(
                "Update Member Name Error:",
                err
            );

            setEditError(
                err.message ||
                "ไม่สามารถแก้ไขชื่อสมาชิกได้"
            );

        } finally {

            setEditLoading(false);

        }

    };


    // =====================================================
    // OPEN DELETE MODAL
    // =====================================================

    const openDeleteModal = (member) => {

        setDeletingMember(member);
        setDeleteError("");

    };


    // =====================================================
    // CLOSE DELETE MODAL
    // =====================================================

    const closeDeleteModal = () => {

        if (deleteLoading) return;

        setDeletingMember(null);
        setDeleteError("");

    };


    // =====================================================
    // DELETE MEMBER
    // =====================================================

    const handleDeleteMember = async () => {

        if (!deletingMember) return;

        try {

            setDeleteLoading(true);
            setDeleteError("");
            const response = await adminFetch(
                `${API_BASE_URL}/api/admin/dashboard/users/${deletingMember.id}`,
                { method: "DELETE" }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "ไม่สามารถลบสมาชิกได้"
                );

            }

            // นำสมาชิกที่ลบออกจากตารางทันที
            setMembers((currentMembers) =>
                currentMembers.filter(
                    (member) =>
                        member.id !== deletingMember.id
                )
            );

            closeDeleteModal();

        } catch (err) {

            console.error(
                "Delete Member Error:",
                err
            );

            setDeleteError(
                err.message ||
                "ไม่สามารถลบสมาชิกได้"
            );

        } finally {

            setDeleteLoading(false);

        }

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div
            className="ef"
            data-theme={theme}
        >

            <style>{css}</style>


            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="ef-head">

                <div className="ef-head-left">

                    <div className="ef-head-ico">
                        <Icon size={24}>{I.users}</Icon>
                    </div>

                    <div>

                        <h1>
                            จัดการสมาชิก
                        </h1>

                        <p>
                            จัดการและตรวจสอบข้อมูลสมาชิกของระบบ
                        </p>

                    </div>

                </div>


                {/* MEMBER COUNT */}

                <div className="ef-count">

                    <p className="l">
                        สมาชิกทั้งหมด
                    </p>

                    <p className="n">
                        {members.length}
                    </p>

                </div>

            </div>


            {/* =================================================
                MEMBER TABLE PANEL
            ================================================= */}

            <div className="ef-card">


                {/* =================================================
                    PANEL HEADER
                ================================================= */}

                <div className="ef-card-head">

                    <div>

                        <h2>
                            รายชื่อสมาชิก
                        </h2>

                        <p>
                            รายละเอียดบัญชีสมาชิกที่ลงทะเบียนในระบบ
                        </p>

                    </div>


                    {/* REFRESH */}

                    <button
                        type="button"
                        onClick={loadMembers}
                        disabled={loading}
                        className="ef-btn soft sm"
                    >

                        <Icon>{I.refresh}</Icon>

                        รีเฟรช

                    </button>

                </div>


                {/* =================================================
                    LOADING
                ================================================= */}

                {loading && (

                    <div className="ef-state">

                        <span className="ef-spinner" />

                        <p>
                            กำลังโหลดข้อมูลสมาชิก...
                        </p>

                    </div>

                )}


                {/* =================================================
                    ERROR
                ================================================= */}

                {!loading && error && (

                    <div className="ef-state">

                        <div className="ef-state-ico err">
                            <Icon size={26}>{I.warn}</Icon>
                        </div>

                        <h3>
                            {error}
                        </h3>

                        <button
                            type="button"
                            onClick={loadMembers}
                            className="ef-btn primary sm"
                        >

                            ลองอีกครั้ง

                        </button>

                    </div>

                )}


                {/* =================================================
                    EMPTY
                ================================================= */}

                {!loading &&
                    !error &&
                    members.length === 0 && (

                        <div className="ef-state">

                            <div className="ef-state-ico">
                                <Icon size={26}>{I.users}</Icon>
                            </div>

                            <h3>
                                ยังไม่มีสมาชิกในระบบ
                            </h3>

                            <p>
                                เมื่อมีผู้สมัครสมาชิก ข้อมูลจะแสดงที่นี่
                            </p>

                        </div>

                    )}


                {/* =================================================
                    TABLE
                ================================================= */}

                {!loading &&
                    !error &&
                    members.length > 0 && (

                        <div className="ef-table-wrap">

                            <table className="ef-table">

                                <thead>

                                    <tr>

                                        <th>
                                            ID
                                        </th>

                                        <th>
                                            ชื่อ
                                        </th>

                                        <th>
                                            Email
                                        </th>

                                        <th>
                                            Role
                                        </th>

                                        <th>
                                            วันที่สมัคร
                                        </th>

                                        <th>
                                            การจัดการ
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {members.map(
                                        (member) => (

                                            <tr
                                                key={
                                                    member.id
                                                }
                                            >

                                                {/* ID */}

                                                <td>

                                                    <span className="ef-id">
                                                        #{member.id}
                                                    </span>

                                                </td>


                                                {/* NAME */}

                                                <td>

                                                    <div className="ef-user">

                                                        <div className="ef-avatar">

                                                            {member.name
                                                                ? member.name
                                                                    .charAt(0)
                                                                    .toUpperCase()
                                                                : "?"}

                                                        </div>

                                                        <span className="ef-uname">

                                                            {member.name ||
                                                                "-"}

                                                        </span>

                                                    </div>

                                                </td>


                                                {/* EMAIL */}

                                                <td>

                                                    <span className="ef-muted">

                                                        {member.email}

                                                    </span>

                                                </td>


                                                {/* ROLE */}

                                                <td>

                                                    <span
                                                        className={
                                                            member.role ===
                                                            "admin"
                                                                ? "ef-role admin"
                                                                : "ef-role user"
                                                        }
                                                    >
                                                        {
                                                            member.role ||
                                                            "user"
                                                        }
                                                    </span>

                                                </td>


                                                {/* CREATED DATE */}

                                                <td>

                                                    <span className="ef-muted ef-nowrap">

                                                        {formatDate(
                                                            member.created_at
                                                        )}

                                                    </span>

                                                </td>


                                                {/* ACTIONS */}

                                                <td>

                                                    <div className="ef-actions">

                                                        <button
                                                            type="button"
                                                            className="ef-btn soft sm"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    member
                                                                )
                                                            }
                                                        >

                                                            <Icon>{I.pencil}</Icon>

                                                            แก้ไข

                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="ef-btn danger sm"
                                                            onClick={() =>
                                                                openDeleteModal(
                                                                    member
                                                                )
                                                            }
                                                        >

                                                            <Icon>{I.trash}</Icon>

                                                            ลบ

                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

            </div>


            {/* =================================================
                EDIT NAME MODAL
            ================================================= */}

            {editingMember && (

                <div
                    className="ef-overlay"
                    onMouseDown={(event) => {

                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeEditModal();
                        }

                    }}
                >

                    <div className="ef-modal">

                        {/* HEADER */}

                        <div className="ef-modal-head">

                            <div>

                                <h3>
                                    แก้ไขชื่อสมาชิก
                                </h3>

                                <p>
                                    แก้ไขได้เฉพาะชื่อ ส่วน Email และ Password จะไม่ถูกเปลี่ยนแปลง
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={closeEditModal}
                                className="ef-iconbtn"
                                aria-label="ปิด"
                            >

                                <Icon>{I.close}</Icon>

                            </button>

                        </div>


                        {/* BODY */}

                        <div className="ef-modal-body">

                            <div className="ef-summary-box">

                                <span className="l">
                                    {editingMember.email}
                                </span>

                                <span className="v">
                                    {editingMember.name ||
                                        "-"}
                                </span>

                            </div>


                            <div className="ef-field">

                                <label className="ef-label">
                                    ชื่อสมาชิก
                                </label>

                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(event) =>
                                        setEditName(
                                            event.target.value
                                        )
                                    }
                                    className="ef-input"
                                    placeholder="กรอกชื่อสมาชิก"
                                    autoFocus
                                    disabled={editLoading}
                                />

                                {editError && (

                                    <span className="ef-error">
                                        {editError}
                                    </span>

                                )}

                            </div>

                        </div>


                        {/* FOOTER */}

                        <div className="ef-modal-foot">

                            <button
                                type="button"
                                className="ef-btn soft"
                                onClick={closeEditModal}
                                disabled={editLoading}
                            >

                                ยกเลิก

                            </button>

                            <button
                                type="button"
                                className="ef-btn primary"
                                onClick={handleUpdateName}
                                disabled={editLoading}
                            >

                                {editLoading
                                    ? "กำลังบันทึก..."
                                    : (
                                        <>
                                            <Icon>{I.check}</Icon>
                                            บันทึกการแก้ไข
                                        </>
                                    )}

                            </button>

                        </div>

                    </div>

                </div>

            )}


            {/* =================================================
                DELETE CONFIRM MODAL
            ================================================= */}

            {deletingMember && (

                <div
                    className="ef-overlay"
                    onMouseDown={(event) => {

                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeDeleteModal();
                        }

                    }}
                >

                    <div className="ef-modal">

                        {/* HEADER */}

                        <div className="ef-modal-head">

                            <div>

                                <h3>
                                    ยืนยันการลบสมาชิก
                                </h3>

                                <p>
                                    การดำเนินการนี้ไม่สามารถย้อนกลับได้
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                className="ef-iconbtn"
                                aria-label="ปิด"
                            >

                                <Icon>{I.close}</Icon>

                            </button>

                        </div>


                        {/* BODY */}

                        <div className="ef-modal-body">

                            <div className="ef-summary-box">

                                <span className="l">
                                    {deletingMember.email}
                                </span>

                                <span className="v">
                                    {deletingMember.name ||
                                        "-"}
                                </span>

                            </div>


                            {deleteError && (

                                <span className="ef-error">
                                    {deleteError}
                                </span>

                            )}

                        </div>


                        {/* FOOTER */}

                        <div className="ef-modal-foot">

                            <button
                                type="button"
                                className="ef-btn soft"
                                onClick={closeDeleteModal}
                                disabled={deleteLoading}
                            >

                                ยกเลิก

                            </button>

                            <button
                                type="button"
                                className="ef-btn danger"
                                onClick={handleDeleteMember}
                                disabled={deleteLoading}
                            >

                                {deleteLoading
                                    ? "กำลังลบ..."
                                    : (
                                        <>
                                            <Icon>{I.trash}</Icon>
                                            ยืนยันการลบ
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


export default Members;