
import { useState } from "react";

// Kept as Sidebar.jsx so existing imports continue to work.
// This component now renders the top navigation using Tailwind only.
export function AdminIcon({ name, size = 20, className = "" }) {
    const paths = {
        home: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
        lesson: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
        exercise: <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>,
        testcase: <><path d="m3 6 2 2 3-3M3 13l2 2 3-3M12 7h8M12 14h8M4 20h.01M12 20h5" /></>,
        "ai-usage": <path d="M12 3c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z" />,
        members: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2.2.7 3.5 2.3 3.5 5.2" /></>,
        code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />,
        search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
        bell: <><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0" /></>,
        sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
        moon: <path d="M21 12.8A9 9 0 0 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
        logout: <><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 8l4 4-4 4M20 12H9" /></>,
        refresh: <><path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4" /></>,
        plus: <path d="M12 5v14M5 12h14" />,
        check: <path d="m5 12 4 4L19 6" />,
        alert: <><path d="M12 3 2 21h20zM12 9v5M12 18h.01" /></>,
        close: <path d="m6 6 12 12M18 6 6 18" />,
        arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
        history: (
        <>
        <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
        </>
        ),
    };
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">{paths[name] || paths.code}</svg>;
}

const menus = [
    { id: "home", label: "ภาพรวมระบบ", short: "ภาพรวม" },
    { id: "lesson", label: "ระบบจัดการบทเรียน", short: "บทเรียน" },
    { id: "exercise", label: "ระบบจัดการแบบฝึกหัด", short: "แบบฝึกหัด" },
    { id: "testcase", label: "ระบบจัดการเงื่อนไขการตรวจ", short: "เงื่อนไขการตรวจ" },
    { id: "ai-usage", label: "การใช้งาน AI และ Tokens", short: "AI / Tokens" },
    { id: "members", label: "ระบบจัดการสมาชิก", short: "สมาชิก" },    
    { id: "activity-logs", label: "ประวัติการทำงาน", short: "ประวัติการทำงาน" },

];
const languages = [{ id: "html", label: "HTML" }, { id: "css", label: "CSS" }, { id: "javascript", label: "JavaScript" }];
const toolButton = "grid size-10 shrink-0 place-items-center rounded-full bg-[var(--ka-card)] text-[var(--ka-ink)] shadow-[var(--ka-shadow)] transition-colors hover:bg-[var(--ka-soft)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ka-accent)] sm:size-11";

export default function Sidebar({ page, setPage, theme = "light", setTheme, adminName = "Admin", searchOpen = false, onToggleSearch, onShowWarnings }) {
    const [languagesOpen, setLanguagesOpen] = useState(false);
    const isLanguage = languages.some((item) => item.id === page);
    const navigate = (next) => { setLanguagesOpen(false); setPage(next); };
    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "/login";
    };
    const navButton = (active) => `group flex h-11 shrink-0 items-center justify-center rounded-full px-3 text-sm transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ka-accent)] ${active ? "bg-linear-to-br from-[#a594f3] to-[#8068e6] text-white shadow-[0_6px_18px_#8068e650]" : "text-[var(--ka-muted)] hover:bg-[var(--ka-soft)] hover:text-[var(--ka-ink)]"}`;
    const labelClass = (active) => `overflow-hidden whitespace-nowrap transition-all duration-300 motion-reduce:transition-none ${active ? "ml-2 max-w-40 opacity-100" : "max-w-0 opacity-0 group-hover:ml-2 group-hover:max-w-40 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-40 group-focus-visible:opacity-100"}`;

    return (
        <header className="mb-6" onKeyDown={(event) => { if (event.key === "Escape") { setLanguagesOpen(false); event.currentTarget.querySelector('[aria-controls="ka-language-menu"]')?.focus(); } }}>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-4 xl:flex-nowrap">
                <button type="button" onClick={() => navigate("home")} className="flex shrink-0 items-center gap-3 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ka-accent)]" aria-label="Kodivana ภาพรวมผู้ดูแลระบบ">
                    <img
    src="/assets/logo/logo.png"
    alt=""
    className="size-11 shrink-0 object-contain sm:size-12"
/>
                    <span className="hidden sm:block"><strong className="block text-lg font-semibold leading-tight">Kodivana</strong><span className="text-xs text-[var(--ka-muted)]">พื้นที่ผู้ดูแลระบบ</span></span>
                </button>

                <nav className="order-3 flex w-full min-w-0 overflow-x-auto py-1 xl:order-0 xl:w-auto xl:flex-1 xl:justify-center" aria-label="เมนูผู้ดูแลระบบ">
                    <div className="flex w-max items-center gap-0.5 rounded-full bg-[var(--ka-card)] p-1.5 shadow-[var(--ka-shadow)]">
                        {menus.map((menu) => <button key={menu.id} type="button" className={navButton(page === menu.id)} onClick={() => navigate(menu.id)} aria-label={menu.label} title={menu.label} aria-current={page === menu.id ? "page" : undefined}><AdminIcon name={menu.id} /><span className={labelClass(page === menu.id)}>{menu.short}</span></button>)}
                        <button type="button" className={navButton(isLanguage || languagesOpen)} onClick={() => setLanguagesOpen((current) => !current)} aria-label="เลือกข้อมูลภาษา" title="ข้อมูลภาษา" aria-expanded={languagesOpen} aria-controls="ka-language-menu" aria-current={isLanguage ? "page" : undefined}><AdminIcon name="code" /><span className={labelClass(isLanguage || languagesOpen)}>ข้อมูลภาษา</span></button>
                    </div>
                </nav>

                <div className="flex shrink-0 items-center gap-2">
                    <button type="button" className={toolButton} onClick={onToggleSearch} aria-label="ค้นหาภายในภาพรวมระบบ" title="ค้นหา" aria-expanded={searchOpen} aria-controls={searchOpen ? "ka-dashboard-search" : undefined}><AdminIcon name="search" /></button>
                    <button type="button" className={toolButton} onClick={onShowWarnings} aria-label="ดูรายการที่ต้องตรวจสอบ" title="รายการที่ต้องตรวจสอบ"><AdminIcon name="bell" /></button>
                    <button type="button" className={toolButton} onClick={() => setTheme?.((current) => current === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "เปลี่ยนเป็นโหมดกลางวัน" : "เปลี่ยนเป็นโหมดกลางคืน"} title={theme === "dark" ? "เปลี่ยนเป็นโหมดกลางวัน" : "เปลี่ยนเป็นโหมดกลางคืน"}><AdminIcon name={theme === "dark" ? "sun" : "moon"} /></button>
                    <span className="hidden size-11 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#a594f3] to-[#7a62e3] font-semibold text-white sm:grid" title={adminName} aria-label={adminName}>{Array.from(adminName.trim() || "A")[0].toUpperCase()}</span>
                    <button type="button" className={toolButton} onClick={handleLogout} aria-label="ออกจากระบบ" title="ออกจากระบบ"><AdminIcon name="logout" /></button>
                </div>
            </div>

            {languagesOpen && <div id="ka-language-menu" className="mt-3 flex flex-wrap justify-center gap-2 rounded-2xl bg-[var(--ka-card)] p-3 shadow-[var(--ka-shadow)]" aria-label="เลือกภาษาที่ต้องการจัดการ">{languages.map((language) => <button key={language.id} type="button" onClick={() => navigate(language.id)} aria-current={page === language.id ? "page" : undefined} className={`rounded-full px-5 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-[var(--ka-accent)] ${page === language.id ? "bg-[var(--ka-accent)] text-white" : "bg-[var(--ka-soft)] text-[var(--ka-accent)] hover:bg-[var(--ka-line)]"}`}>{language.label}</button>)}</div>}
        </header>
    );
}



