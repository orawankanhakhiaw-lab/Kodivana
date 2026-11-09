import { useEffect, useRef, useState } from "react";
import { AdminIcon } from "./Sidebar";
import { adminFetch } from "../../utils/adminFetch";
import { API_BASE_URL } from "../../utils/apiBase";

const API = API_BASE_URL;
const cardClass = "min-w-0 rounded-3xl bg-[var(--ka-card)] p-5 shadow-[var(--ka-shadow)] transition-colors sm:p-[22px]";
const smallButton = "inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--ka-accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--ka-accent)] transition-colors hover:bg-[var(--ka-soft)] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ka-accent)]";
const languages = [
    { name: "HTML", key: "html", fill: "fill-[#ff8b5d]", stroke: "stroke-[#ff8b5d]", bg: "bg-[#ff8b5d]" },
    { name: "CSS", key: "css", fill: "fill-[#8467e8]", stroke: "stroke-[#8467e8]", bg: "bg-[#8467e8]" },
    { name: "JavaScript", key: "javascript", fill: "fill-[#f6c453]", stroke: "stroke-[#f6c453]", bg: "bg-[#f6c453]" },
];
const toCount = (value) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
const percentage = (value) => value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? null : Math.min(100, Math.max(0, Number(value)));
const formatPercent = (value) => value === null ? "—" : `${Math.round(value)}%`;
const activityText = (activity) => String(activity.message ?? activity.description ?? activity.title ?? "มีกิจกรรมใหม่");

function timeAgo(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "เมื่อสักครู่";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} นาทีที่แล้ว`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} ชั่วโมงที่แล้ว`;
    return `${Math.floor(seconds / 86400)} วันที่แล้ว`;
}

function CountUp({ value }) {
    const target = toCount(value);
    const [shown, setShown] = useState(target);
    useEffect(() => {
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            setShown(target);
            return undefined;
        }
        let frame;
        const start = performance.now();
        const tick = (now) => {
            const progress = Math.min(1, (now - start) / 650);
            setShown(Math.round(target * (1 - Math.pow(1 - progress, 3))));
            if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target]);
    return <><span className="sr-only">{target.toLocaleString("en-US")}</span><span aria-hidden="true">{shown.toLocaleString("en-US")}</span></>;
}

function SectionHeading({ title, description, children }) {
    return <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="text-base font-semibold leading-snug">{title}</h2>{description && <p className="mt-1 text-xs leading-relaxed text-[var(--ka-muted)]">{description}</p>}</div>{children}</div>;
}

function EmptyState({ icon = "check", children }) {
    return <div className="grid min-h-36 place-content-center justify-items-center gap-3 px-3 py-5 text-center text-sm text-[var(--ka-muted)]"><span className="grid size-14 place-items-center rounded-full bg-[var(--ka-soft)] text-[var(--ka-accent)]"><AdminIcon name={icon} size={27} /></span><p>{children}</p></div>;
}

function ProgressBar({ value, className = "fill-[var(--ka-accent)]", label }) {
    return <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="h-1.5 w-full overflow-hidden rounded-full" role="img" aria-label={`${label} ${formatPercent(value)}`}><rect width="100" height="6" rx="3" className="fill-[var(--ka-line)]" /><rect width={value ?? 0} height="6" rx="3" className={className} /></svg>;
}

function StatCard({ title, value, unit, icon, hero = false, actions = [], children }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const panelId = `ka-stat-${icon}`;
    return (
        <article className={`${cardClass} group relative flex h-full min-h-48 flex-col gap-3 ${hero ? "bg-linear-to-br from-[#a99af5] to-[#7c63e2] text-white" : ""}`}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
            onKeyDown={(event) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } }}>
            <div className="flex items-center gap-3 pr-8"><span className={`grid size-10 shrink-0 place-items-center rounded-full ${hero ? "bg-white/20" : "bg-[var(--ka-soft)] text-[var(--ka-accent)]"}`}><AdminIcon name={icon} /></span><h2 className={`text-sm font-bold ${hero ? "text-white/90" : "text-[var(--ka-muted)]"}`}>{title}</h2></div>
            <div className="flex items-baseline gap-2"><strong className="text-[40px] font-semibold leading-tight tracking-tight"><CountUp value={value} /></strong><span className={`text-sm ${hero ? "text-white/85" : "text-[var(--ka-muted)]"}`}>{unit}</span></div>
            {actions.length > 0 && <>
                <button ref={trigger} type="button" onClick={() => setOpen((current) => !current)} aria-expanded={open} aria-controls={panelId} aria-label={`เลือกหน้าจัดการ${title}`} className={`absolute right-4 top-4 grid size-8 place-items-center rounded-full text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${hero ? "bg-white/15 text-white hover:bg-white/25" : "bg-[var(--ka-soft)] text-[var(--ka-accent)]"}`}>···</button>
                <div id={panelId} className={`absolute inset-x-4 top-16 z-20 flex flex-wrap gap-2 rounded-2xl border border-[var(--ka-line)] bg-[var(--ka-card)] p-3 text-[var(--ka-ink)] shadow-xl transition-all motion-reduce:transition-none ${open ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"}`} aria-label={`ทางลัด${title}`}>
                    {actions.map((action) => <button key={action.label} type="button" disabled={!action.onClick} onClick={() => { action.onClick?.(); setOpen(false); }} className="flex min-h-10 flex-1 items-center justify-between gap-3 rounded-xl bg-[var(--ka-soft)] px-3 py-2 text-xs text-[var(--ka-accent)] hover:bg-[var(--ka-line)] focus-visible:outline-2 focus-visible:outline-[var(--ka-accent)] disabled:opacity-50">{action.label}<AdminIcon name="arrow" size={14} /></button>)}
                </div>
            </>}
            <div className="mt-auto">{children}</div>
        </article>
    );
}

// Data and callbacks keep the same contract as the previous dashboard.
export default function DashboardHome({ learnerProgress = null, onEditWarning = null, navigation = {}, adminName = "Admin", searchQuery = "", focusSection = null } = {}) {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [refreshError, setRefreshError] = useState("");
    const [dismissedActivities, setDismissedActivities] = useState([]);
    const refreshRef = useRef(null);

    useEffect(() => {
        let disposed = false;
        let running = false;
        let hasData = false;
        let controller;
        const fetchDashboard = async () => {
            if (disposed || running) return;
            running = true;
            controller = new AbortController();
            setRefreshing(true);
            try {
                const response = await adminFetch(`${API}/api/admin/dashboard`, {
    cache: "no-store",
    signal: controller.signal
});
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid dashboard data");
                if (disposed) return;
                setDashboard(data);
                hasData = true;
                setError("");
                setRefreshError("");
            } catch (err) {
                if (disposed || err.name === "AbortError") return;
                console.error("Dashboard Fetch Error:", err);
                if (!hasData) setError("ไม่สามารถโหลดข้อมูลแดชบอร์ดได้");
                else setRefreshError("อัปเดตไม่สำเร็จ กำลังแสดงข้อมูลล่าสุดที่โหลดได้");
            } finally {
                running = false;
                if (!disposed) { setLoading(false); setRefreshing(false); }
            }
        };
        const refreshVisible = () => { if (document.visibilityState !== "hidden") fetchDashboard(); };
        refreshRef.current = fetchDashboard;
        fetchDashboard();
        const interval = window.setInterval(refreshVisible, 30000);
        window.addEventListener("focus", refreshVisible);
        document.addEventListener("visibilitychange", refreshVisible);
        return () => {
            disposed = true;
            controller?.abort();
            window.clearInterval(interval);
            window.removeEventListener("focus", refreshVisible);
            document.removeEventListener("visibilitychange", refreshVisible);
            refreshRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (loading || error || !focusSection?.id) return undefined;
        const frame = requestAnimationFrame(() => {
            const section = document.getElementById(focusSection.id);
            section?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
            section?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [focusSection, loading, error]);

    if (loading || error) return <section className={`${cardClass} grid min-h-72 place-content-center justify-items-center gap-4 text-center`} role={error ? "alert" : "status"}>{error ? <><AdminIcon name="alert" size={32} /><h1 className="text-lg font-semibold">โหลดข้อมูลไม่สำเร็จ</h1><p className="text-sm text-[var(--ka-muted)]">{error}</p><button type="button" className={smallButton} disabled={refreshing} onClick={() => refreshRef.current?.()}>{refreshing ? "กำลังลองใหม่…" : "ลองใหม่"}</button></> : <><span className="size-9 animate-spin rounded-full border-3 border-[var(--ka-line)] border-t-[var(--ka-accent)] motion-reduce:animate-none" /><p className="text-sm text-[var(--ka-muted)]">กำลังโหลดข้อมูลแดชบอร์ด...</p></>}</section>;
    if (!dashboard) return null;

    const summary = dashboard.summary || {};
    const lessonRows = Array.isArray(dashboard.lessons) ? dashboard.lessons : [];
    const activities = Array.isArray(dashboard.activities) ? dashboard.activities : [];
    const warnings = Array.isArray(dashboard.warnings) ? dashboard.warnings : [];
    const onlineMembers = Array.isArray(dashboard.onlineMembers) ? dashboard.onlineMembers : [];
    const totalLessons = toCount(summary.lessons ?? lessonRows.reduce((sum, item) => sum + toCount(item.total), 0));
    const basicExercises = toCount(summary.basicExercises);
    const challengeExercises = toCount(summary.challengeExercises);
    const totalExercises = toCount(summary.exercises ?? basicExercises + challengeExercises);
    const totalMembers = toCount(summary.members);
    const languageData = languages.map((language) => ({ ...language, value: toCount(lessonRows.find((item) => String(item.name).toLowerCase() === language.name.toLowerCase())?.total) }));
    const languageTotal = languageData.reduce((sum, item) => sum + item.value, 0);
    let donutOffset = 0;
    const shares = languageData.map((item) => {
        const share = languageTotal > 0 ? item.value / languageTotal * 100 : 0;
        const row = { ...item, share, offset: donutOffset };
        donutOffset += share;
        return row;
    });
    const learnerSource = learnerProgress ?? dashboard.learnerProgress;
    const rankedLearners = (Array.isArray(learnerSource) ? learnerSource : []).filter((item) => item && typeof item === "object").map((item, index) => {
        const html = percentage(item.html), css = percentage(item.css), javascript = percentage(item.javascript);
        const overall = percentage(item.overall) ?? ([html, css, javascript].every((value) => value !== null) ? (html + css + javascript) / 3 : null);
        return { ...item, id: item.id ?? `learner-${index}`, html, css, javascript, overall };
    }).sort((a, b) => (b.overall ?? -1) - (a.overall ?? -1));
    const knownProgress = rankedLearners.filter((item) => item.overall !== null);
    const average = knownProgress.length ? knownProgress.reduce((sum, item) => sum + item.overall, 0) / knownProgress.length : null;
    const highest = knownProgress.length ? Math.max(...knownProgress.map((item) => item.overall)) : null;
    const lowest = knownProgress.length ? Math.min(...knownProgress.map((item) => item.overall)) : null;
    const query = searchQuery.trim().toLocaleLowerCase();
    const includesQuery = (text) => String(text).toLocaleLowerCase().includes(query);
    const filteredWarnings = warnings.filter((item) => includesQuery(`${item.title || ""} ${item.message || ""} ${item.description || ""}`));
    const filteredLearners = rankedLearners.map((item, index) => ({ ...item, rank: index + 1 })).filter((item) => includesQuery(`${item.name || ""} ${item.username || ""} ${item.email || ""}`));
    const visibleActivities = activities.map((activity) => ({ activity, key: String(activity.id ?? `${activity.created_at || activity.createdAt || ""}:${activityText(activity)}`) })).filter(({ activity, key }) => !dismissedActivities.includes(key) && includesQuery(activityText(activity)));
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Bangkok" }).format(new Date()));
    const greeting = hour < 12 ? "สวัสดีตอนเช้า" : hour < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";
    const buildAction = (key, label, value) => ({ label, onClick: typeof navigation[key] === "function" ? () => navigation[key](value) : null });
    const lessonActions = languages.map(({ name }) => buildAction("lessons", name, name));
    const exerciseActions = [buildAction("exercises", "พื้นฐาน", "basic"), buildAction("exercises", "ท้าทาย", "challenge")];


    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
            <section className="min-w-0 md:col-span-2 xl:col-span-12">
                <h1 className="text-[clamp(22px,2.4vw,30px)] font-semibold leading-snug">{greeting}, {adminName}</h1>
                <p className="mt-1 text-sm text-[var(--ka-muted)]">ภาพรวมระบบเรียนเขียนโค้ดของคุณวันนี้</p>
                {refreshError && <p className="mt-3 rounded-xl bg-[var(--ka-soft)] p-3 text-xs text-[var(--ka-ink)]" role="status">{refreshError}</p>}
                {query && <p className="mt-3 text-xs text-[var(--ka-accent)]" role="status">ผลค้นหา “{searchQuery}” ในรายการตรวจสอบ ผู้เรียน และกิจกรรม</p>}
            </section>

            <div className="grid min-w-0 auto-rows-fr grid-cols-1 gap-4 md:col-span-2 xl:col-span-12 xl:grid-cols-3">
                <div className="min-w-0"><StatCard title="บทเรียนทั้งหมด" value={totalLessons} unit="บทเรียน" icon="lesson" hero actions={lessonActions}>
                    <svg viewBox="0 0 300 42" preserveAspectRatio="none" className="mt-1 h-10 w-full" role="img" aria-label={languageData.map((item) => `${item.name} ${item.value} บทเรียน`).join(", ")}>{languageData.map((item, index) => { const max = Math.max(1, ...languageData.map((row) => row.value)); const height = item.value / max * 40; return <rect key={item.key} x={index * 104} y={42 - height} width="92" height={height} rx="5" className={item.fill} />; })}</svg>
                    <div className="mt-1 grid grid-cols-3 gap-2 text-center text-[11px] text-white/90">{languageData.map((item) => <span key={item.key}>{item.key === "javascript" ? "JS" : item.name} {item.value}</span>)}</div>
                </StatCard></div>
                <div className="min-w-0"><StatCard title="แบบฝึกหัดทั้งหมด" value={totalExercises} unit="ข้อ" icon="exercise" actions={exerciseActions}><div className="flex flex-wrap gap-2"><span className="rounded-full bg-[var(--ka-soft)] px-3 py-1 text-xs text-[var(--ka-accent)]">พื้นฐาน {basicExercises}</span><span className="rounded-full bg-[var(--ka-soft)] px-3 py-1 text-xs text-[var(--ka-accent)]">ท้าทาย {challengeExercises}</span></div><p className="mt-2 text-xs text-[var(--ka-muted)]">{totalLessons ? `เฉลี่ย ${(totalExercises / totalLessons).toLocaleString("th-TH", { maximumFractionDigits: 1 })} ข้อต่อบทเรียน` : "ยังไม่มีบทเรียนสำหรับคำนวณค่าเฉลี่ย"}</p></StatCard></div>
                <div className="min-w-0"><StatCard title="สมาชิกทั้งหมด" value={totalMembers} unit="คน" icon="members" actions={[buildAction("members", "จัดการสมาชิก")]}><div className="flex items-center justify-between gap-2"><div className="flex -space-x-2">{rankedLearners.slice(0, 5).map((item) => <span key={item.id} className="grid size-8 place-items-center rounded-full border-2 border-[var(--ka-card)] bg-linear-to-br from-[#a594f3] to-[#7a62e3] text-xs font-medium text-white" title={item.name || "ผู้เรียน"}>{Array.from(String(item.name || "?").trim())[0]}</span>)}</div><span className="rounded-full bg-[var(--ka-soft)] px-3 py-1 text-xs text-[var(--ka-accent)]">ออนไลน์ {onlineMembers.length} คน</span></div></StatCard></div>
            </div>

            <section className={`${cardClass} xl:col-span-4`} aria-labelledby="ka-share-title"><SectionHeading title="สัดส่วนบทเรียนแต่ละภาษา" description={languageTotal ? "สัดส่วนจากจำนวนบทเรียนจริง" : "ยังไม่มีบทเรียนในสามภาษา"} /><div className="flex flex-wrap items-center justify-center gap-5">
                <div className="relative size-36 shrink-0" role="img" aria-label={shares.map((item) => `${item.name} ${Math.round(item.share)}%`).join(", ")}><svg viewBox="0 0 150 150" className="size-full" aria-hidden="true"><circle cx="75" cy="75" r="58" fill="none" strokeWidth="23" className="stroke-[var(--ka-line)]" />{shares.filter((item) => item.share > 0).map((item) => <circle key={item.key} cx="75" cy="75" r="58" fill="none" strokeWidth="23" pathLength="100" strokeDasharray={`${item.share} ${100 - item.share}`} strokeDashoffset={-item.offset} transform="rotate(-90 75 75)" className={item.stroke} />)}</svg><div className="absolute inset-0 grid place-content-center text-center"><strong className="text-2xl font-semibold">{languageTotal ? "100%" : "—"}</strong><span className="text-[11px] text-[var(--ka-muted)]">{languageTotal} บทเรียน</span></div></div>
                <ul className="grid min-w-36 flex-1 gap-3">{shares.map((item) => <li key={item.key} className="flex items-center gap-2 text-xs"><span className={`size-2.5 shrink-0 rounded-full ${item.bg}`} /><span>{item.name} · {item.value} บท</span><span className="ml-auto text-[var(--ka-muted)]">{Math.round(item.share)}%</span></li>)}</ul>
            </div></section>

            <section className={`${cardClass} xl:col-span-4`}><SectionHeading title="ความคืบหน้าเฉลี่ย" description={knownProgress.length ? `เฉลี่ยจากผู้เรียนที่มีข้อมูล ${knownProgress.length} คน` : "ยังไม่มีข้อมูลความคืบหน้า"} /><div className="relative mx-auto size-36" role="img" aria-label={`ความคืบหน้าเฉลี่ย ${formatPercent(average)}`}><svg viewBox="0 0 150 150" className="size-full" aria-hidden="true">{Array.from({ length: 60 }, (_, index) => { const angle = (index * 6 - 90) * Math.PI / 180; return <line key={index} x1={75 + Math.cos(angle) * 53} y1={75 + Math.sin(angle) * 53} x2={75 + Math.cos(angle) * 67} y2={75 + Math.sin(angle) * 67} strokeWidth="3.5" strokeLinecap="round" className={index < Math.round((average ?? 0) * .6) ? "stroke-[var(--ka-accent)]" : "stroke-[var(--ka-line)]"} />; })}</svg><div className="absolute inset-0 grid place-content-center text-center"><strong className="text-[32px] font-semibold leading-tight">{formatPercent(average)}</strong><span className="text-[11px] text-[var(--ka-muted)]">ทั้งระบบ</span></div></div><p className="mt-3 text-center text-xs text-[var(--ka-muted)]">{knownProgress.length ? `สูงสุด ${formatPercent(highest)} · ต่ำสุด ${formatPercent(lowest)}` : "รอผลการเรียนจากระบบ"}</p></section>

            <section id="ka-warnings" tabIndex={-1} className={`${cardClass} md:col-span-2 xl:col-span-4 focus:outline-2 focus:outline-[var(--ka-accent)]`}><SectionHeading title="รายการที่ต้องตรวจสอบ" description={warnings.length ? `พบ ${warnings.length} รายการที่ควรตรวจสอบ` : "ไม่พบรายการที่ต้องแก้ไข"} />
                {filteredWarnings.length ? <ul className="max-h-56 space-y-3 overflow-y-auto pr-1">{filteredWarnings.map((warning, index) => <li key={warning.id ?? `${warning.type}-${warning.target_id ?? index}`} className="rounded-2xl bg-[var(--ka-soft)] p-3"><div className="flex items-start gap-2"><span className="mt-0.5 text-[var(--ka-accent)]"><AdminIcon name="alert" size={17} /></span><div className="min-w-0 flex-1"><p className="text-[10px] text-[var(--ka-muted)]">{warning.type === "lesson_no_exercise" ? "ไม่มีแบบฝึกหัด" : warning.type === "exercise_no_testcase" ? "ไม่มีเงื่อนไขตรวจ" : "ต้องตรวจสอบ"}</p><p className="mt-0.5 break-words text-xs leading-relaxed">{warning.title || warning.message || warning.description}</p><button type="button" disabled={typeof onEditWarning !== "function"} onClick={() => onEditWarning?.(warning)} className="mt-2 rounded-lg border border-[var(--ka-line)] bg-[var(--ka-card)] px-3 py-1.5 text-[11px] text-[var(--ka-accent)] hover:border-[var(--ka-accent)] focus-visible:outline-2 focus-visible:outline-[var(--ka-accent)] disabled:opacity-50">แก้ไขทันที</button></div></div></li>)}</ul> : <EmptyState icon={warnings.length ? "search" : "check"}>{query && warnings.length ? "ไม่พบรายการตรวจสอบที่ตรงกับคำค้น" : "ไม่มีรายการที่ต้องตรวจสอบ"}</EmptyState>}
            </section>

            <section className={`${cardClass} md:col-span-2 xl:col-span-7`}><SectionHeading title="ความคืบหน้าของผู้เรียน" description="เรียงจากผู้ที่มีความคืบหน้าสูงสุด · อัปเดตทุก 30 วินาที"><button type="button" className={smallButton} disabled={refreshing} onClick={() => refreshRef.current?.()}><AdminIcon name="refresh" size={15} className={refreshing ? "animate-spin motion-reduce:animate-none" : ""} />{refreshing ? "กำลังอัปเดต…" : "รีเฟรชข้อมูล"}</button></SectionHeading>
                {filteredLearners.length ? <ol className="max-h-[390px] space-y-3 overflow-y-auto pr-1">{filteredLearners.map((item) => <li key={item.id} className="grid grid-cols-[20px_34px_minmax(0,1fr)_48px] items-center gap-x-2.5 gap-y-2 rounded-2xl bg-[var(--ka-soft)] p-3 sm:grid-cols-[20px_36px_minmax(90px,1fr)_minmax(150px,1.2fr)_48px]"><span className="text-center text-xs text-[var(--ka-muted)]">{item.rank}</span><span className="grid size-8 place-items-center rounded-full bg-linear-to-br from-[#a594f3] to-[#7a62e3] text-sm font-medium text-white">{Array.from(String(item.name || "?").trim())[0]}</span><div className="min-w-0"><strong className="block truncate text-sm font-medium">{item.name || "ไม่ระบุชื่อ"}</strong><span className="block truncate text-[11px] text-[var(--ka-muted)]">{item.username ? `@${String(item.username).replace(/^@/, "")}` : item.email || ""}</span></div><div className="col-span-2 col-start-3 row-start-2 grid gap-1 sm:col-span-1 sm:col-start-auto sm:row-start-auto">{languages.map((language) => <div key={language.key} className="grid grid-cols-[30px_1fr_32px] items-center gap-2 text-[10px] text-[var(--ka-muted)]"><span>{language.key === "javascript" ? "JS" : language.name}</span><ProgressBar value={item[language.key]} className={language.fill} label={language.name} /><span className="text-right">{formatPercent(item[language.key])}</span></div>)}</div><strong className="col-start-4 row-start-1 text-right text-lg font-semibold sm:col-start-5">{formatPercent(item.overall)}</strong></li>)}</ol> : <EmptyState icon={query ? "search" : "members"}>{query ? "ไม่พบผู้เรียนที่ตรงกับคำค้น" : "ยังไม่มีข้อมูลความคืบหน้าผู้เรียน"}</EmptyState>}
            </section>

            <section className={`${cardClass} md:col-span-2 xl:col-span-5`}><SectionHeading title="กิจกรรมล่าสุด" description="การเปลี่ยนแปลงฝั่งผู้ใช้และระบบ" />
                {visibleActivities.length ? <ul className="max-h-[390px] overflow-y-auto pr-1">{visibleActivities.map(({ activity, key }, index) => <li key={key} className="relative grid grid-cols-[34px_minmax(0,1fr)_24px] gap-3 pb-5 last:pb-0"><span className="relative z-1 grid size-8 place-items-center rounded-full bg-[var(--ka-soft)] text-[var(--ka-accent)]"><AdminIcon name={/สมาชิก|user|register/i.test(activityText(activity)) ? "members" : /บทเรียน|lesson/i.test(activityText(activity)) ? "lesson" : "exercise"} size={16} /></span>{index < visibleActivities.length - 1 && <span className="absolute bottom-0 left-4 top-8 w-px bg-[var(--ka-line)]" aria-hidden="true" />}<div className="min-w-0"><p className="break-words text-sm leading-relaxed">{activityText(activity)}</p><time className="mt-1 block text-[11px] text-[var(--ka-muted)]">{timeAgo(activity.createdAt ?? activity.created_at ?? activity.time ?? activity.date)}</time></div><button type="button" onClick={() => setDismissedActivities((current) => [...current, key])} className="grid size-6 place-items-center rounded-full text-[var(--ka-muted)] hover:bg-[var(--ka-soft)] focus-visible:outline-2 focus-visible:outline-[var(--ka-accent)]" aria-label="ซ่อนกิจกรรมนี้จากมุมมองปัจจุบัน"><AdminIcon name="close" size={13} /></button></li>)}</ul> : <EmptyState icon={query ? "search" : "lesson"}>{query ? "ไม่พบกิจกรรมที่ตรงกับคำค้น" : "ยังไม่มีกิจกรรมที่จะแสดง"}</EmptyState>}
            </section>


        </div>
    );
}
