
import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../../utils/apiBase";

const API_URL = `${API_BASE_URL}/api/admin/ai-usage`;
const MODELS = [
    { category: "basic", title: "Basic", model: "openai/gpt-oss-20b", provider: "Groq", color: "#8b5cf6", badge: "bg-violet-500/10 text-violet-500" },
    { category: "challenge", title: "Challenge", model: "qwen/qwen3.8-27b", provider: "Groq", color: "#f97316", badge: "bg-orange-500/10 text-orange-500" },
    { category: "chat", title: "AI Chat", model: "gemini-3.5-flash-lite", provider: "Gemini", color: "#0ea5e9", badge: "bg-sky-500/10 text-sky-500" },
];
const panel = "rounded-2xl border border-[var(--ka-line,#e5e2f3)] bg-[var(--ka-card,#fff)] p-5";
const muted = "text-[var(--ka-muted,#7a7794)]";
const button = "rounded-xl border border-[var(--ka-line,#e5e2f3)] px-3 py-2 text-sm transition hover:bg-[var(--ka-soft,#ece9fb)] disabled:cursor-not-allowed disabled:opacity-40";
const number = value => new Intl.NumberFormat("en-US").format(Number(value) || 0);
const time = value => value ? new Intl.DateTimeFormat("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
const shortDate = value => new Intl.DateTimeFormat("th-TH", { timeZone: "Asia/Bangkok", day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00+07:00`));
async function requestJSON(url, signal) {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("กรุณาเข้าสู่ระบบอีกครั้ง");
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "ไม่สามารถโหลดข้อมูลได้");
    return data;
}
function Stat({ label, value }) {
    return <div><p className={`text-xs ${muted}`}>{label}</p><p className="mt-1 text-xl font-semibold tabular-nums">{number(value)}</p></div>;
}
function ModelCard({ model }) {
    const q = model.quota;

    const unit =
        q?.unit === "requests"
            ? "ครั้ง"
            : "Tokens";

    const used =
        q?.unit === "requests"
            ? q.used_requests
            : q?.used_tokens;

    return (
        <article className={panel}>
            <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">
                    {model.title}
                </h3>

                <span
                    className={`rounded-full px-3 py-1 text-xs ${model.badge}`}
                >
                    {model.provider}
                </span>
            </div>

            <p
                className={`mt-2 break-all font-mono text-xs ${muted}`}
            >
                {model.model}
            </p>

            <p className={`mt-6 text-xs ${muted}`}>
                Tokens ที่ใช้วันนี้ · เวลาไทย
            </p>

            <p className="mt-1 text-3xl font-semibold tabular-nums">
                {number(model.total_tokens_today)}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--ka-line,#e5e2f3)] pt-4">
                <Stat
                    label="คำขอวันนี้"
                    value={model.requests_today}
                />

                <Stat
                    label="Input"
                    value={model.input_tokens_today}
                />

                <Stat
                    label="Output"
                    value={model.output_tokens_today}
                />
            </div>

            <div className="mt-5 rounded-xl bg-[var(--ka-soft,#ece9fb)] p-3 text-sm">
                <p className="font-medium">
                    โควต้า API ต่อวัน
                </p>

                {q?.configured ? (
                    <>
                        <p className="mt-1 text-lg font-semibold tabular-nums">
                            {number(q.limit)} {unit}/วัน
                        </p>

                        {q.tpm !== null &&
                            q.tpm !== undefined && (
                                <p
                                    className={`mt-2 text-xs ${muted}`}
                                >
                                    ลิมิต Tokens ต่อนาที:{" "}
                                    {number(q.tpm)} Tokens/นาที
                                </p>
                            )}

                        {q.window_configured ? (
                            <>
                                <p
                                    className={`mt-2 text-xs ${muted}`}
                                >
                                    ใช้จากเว็บไซต์ในรอบนี้:{" "}
                                    {number(used)} {unit}
                                </p>

                                <p
                                    className={`mt-1 text-xs ${muted}`}
                                >
                                    {q.mode === "rolling24h"
                                        ? "นับย้อนหลัง 24 ชั่วโมง · ยอดทยอยออกจากรอบ"
                                        : `รีเซตเที่ยงคืน ${q.timezone}`}
                                </p>

                                {q.resets_at && (
                                    <p
                                        className={`mt-1 text-xs ${muted}`}
                                    >
                                        รีเซตครั้งถัดไป (เวลาไทย):{" "}
                                        {time(q.resets_at)}
                                    </p>
                                )}
                            </>
                        ) : (
                            <p
                                className={`mt-2 text-xs leading-5 ${muted}`}
                            >
                                ยืนยันลิมิตแล้ว
                                แต่ยังไม่ยืนยันรอบรีเซต
                                จึงยังไม่แสดงยอดใช้ในรอบโควต้า
                            </p>
                        )}

                        <p
                            className={`mt-2 text-xs leading-5 ${muted}`}
                        >
                            ลิมิตตามบัญชีที่ตรวจสอบ ·
                            ยอดเว็บไซต์ไม่ใช่ยอดคงเหลือทั้งหมดของผู้ให้บริการ
                        </p>
                    </>
                ) : (
                    <p className={`mt-2 text-xs ${muted}`}>
                        ค่าโควต้าไม่ถูกต้อง
                        กรุณาตรวจ Environment ของ backend
                    </p>
                )}
            </div>
        </article>
    );
}
function HistoryChart({ model, days }) {
    const history = model.history || [];
    const max = Math.max(1, ...history.map(row => Number(row.total_tokens) || 0));
    const total = history.reduce((sum, row) => sum + Number(row.total_tokens || 0), 0);
    const chartWidth = 680, chartHeight = 170, left = 58, plotWidth = 610;
    const step = plotWidth / Math.max(history.length, 1);
    return <article className={panel}>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{model.title}</h3><p className={`mt-1 break-all font-mono text-xs ${muted}`}>{model.model}</p></div><div className="text-right"><p className="text-xl font-semibold tabular-nums">{number(total)}</p><p className={`text-xs ${muted}`}>Tokens / {days} วัน</p></div></div>
        {history.length === 0 ? <p className={`py-12 text-center text-sm ${muted}`}>ยังไม่มีข้อมูลกราฟ กรุณาอัปเดต API พร้อมกัน</p> : <>
            <div className="mt-5 overflow-x-auto">
                <svg viewBox={`0 0 ${chartWidth} 215`} className="w-full min-w-[420px]" role="img" aria-label={`กราฟ Tokens ของ ${model.title} ย้อนหลัง ${days} วัน`}>
                    {[0, 0.5, 1].map(tick => <g key={tick}>
                        <line x1={left} x2={chartWidth - 8} y1={chartHeight - tick * 140} y2={chartHeight - tick * 140} stroke="currentColor" opacity="0.12" />
                        <text x={left - 8} y={chartHeight - tick * 140 + 4} fill="currentColor" opacity="0.65" textAnchor="end" fontSize="10">{number(Math.round(max * tick))}</text>
                    </g>)}
                    {history.map((row, index) => {
                        const value = Number(row.total_tokens) || 0;
                        const height = value / max * 140;
                        const showLabel = days === 7 || index % 5 === 0 || index === history.length - 1;
                        return <g key={row.date}>
                            <rect x={left + index * step + step * 0.18} y={chartHeight - height} width={step * 0.64} height={height} rx="3" fill={model.color}>
                                <title>{shortDate(row.date)}: {number(value)} Tokens · {number(row.requests)} คำขอ</title>
                            </rect>
                            {showLabel && <text x={left + index * step + step / 2} y="195" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.65">{shortDate(row.date)}</text>}
                        </g>;
                    })}
                </svg>
            </div>
            {total === 0 && <p className={`text-center text-xs ${muted}`}>ไม่มีการใช้งานในช่วงนี้</p>}
            <details className={`mt-3 text-xs ${muted}`}><summary className="cursor-pointer">ดูตัวเลขรายวัน</summary><div className="mt-3 max-h-48 overflow-auto"><table className="w-full text-left"><thead><tr><th className="py-2">วันที่</th><th>Tokens</th><th>คำขอ</th></tr></thead><tbody>{history.map(row => <tr key={row.date}><td className="py-1">{shortDate(row.date)}</td><td>{number(row.total_tokens)}</td><td>{number(row.requests)}</td></tr>)}</tbody></table></div></details>
        </>}
    </article>;
}
function UserLogsModal({ user, days, onClose }) {
    const [page, setPage] = useState(1);
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const dialog = useRef(null);
    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { element.close(); document.body.style.overflow = overflow; };
    }, []);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true); setError(""); setData(null);
        requestJSON(`${API_URL}/users/${encodeURIComponent(user.user_id)}/logs?days=${days}&page=${page}`, controller.signal)
            .then(result => { if (!controller.signal.aborted) setData(result); })
            .catch(err => { if (!controller.signal.aborted) setError(err.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [user.user_id, days, page]);
    const logs = (data?.logs || []).filter(log => String(log.user_id) === String(user.user_id));
    const totalPages = Math.max(1, Number(data?.total_pages) || 1);
    return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }} aria-labelledby="ai-user-logs-title" className="m-auto max-h-[85vh] w-[min(960px,94vw)] overflow-auto rounded-2xl border border-[var(--ka-line,#e5e2f3)] bg-[var(--ka-card,#fff)] p-6 text-[var(--ka-ink,#1d1a33)] shadow-xl backdrop:bg-black/50">
        <div className="flex items-start justify-between gap-4"><div><h2 id="ai-user-logs-title" className="text-lg font-semibold">ประวัติการใช้ AI · {user.name}</h2><p className={`mt-1 text-sm ${muted}`}>ย้อนหลัง {days} วัน · เวลาไทย</p></div><button type="button" onClick={onClose} className={button} autoFocus aria-label="ปิดประวัติ">ปิด</button></div>
        {loading ? <p role="status" className="py-12 text-center">กำลังโหลดประวัติ…</p> : error ? <p role="alert" className="py-8 text-red-500">{error}</p> : <>
            <p className={`my-4 text-sm ${muted}`}>ทั้งหมด {number(data?.total)} รายการ</p>
            <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className={muted}><tr>{["เวลา", "โมเดล / ประเภท", "แบบฝึกหัด", "Input", "Output", "รวม"].map(label => <th key={label} className="px-2 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{logs.map(log => <tr key={log.id} className="border-t border-[var(--ka-line,#e5e2f3)]"><td className="px-2 py-3">{time(log.created_at)}</td><td className="px-2 py-3"><p className="break-all font-mono text-xs">{log.model}</p><p className={`mt-1 text-xs ${muted}`}>{log.usage_type} · {log.language || "—"}</p></td><td className="px-2 py-3">{log.exercise_id ?? "—"}</td><td className="px-2 py-3">{number(log.prompt_tokens)}</td><td className="px-2 py-3">{number(log.completion_tokens)}</td><td className="px-2 py-3 font-medium">{number(log.total_tokens)}</td></tr>)}</tbody></table></div>
            {!logs.length && <p className={`py-8 text-center ${muted}`}>ไม่มีรายการในหน้านี้</p>}
            <div className="mt-5 flex items-center justify-end gap-3"><button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className={button}>ก่อนหน้า</button><span className="text-sm">{page} / {totalPages}</span><button type="button" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className={button}>ถัดไป</button></div>
        </>}
    </dialog>;
}
export default function AiUsageDashboard() {
    const [days, setDays] = useState(7);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedUser, setSelectedUser] = useState(null);
    useEffect(() => {
        const controller = new AbortController();
        let inFlight = false;
        setData(null); setError(""); setLoading(true);
        async function load() {
            if (inFlight || controller.signal.aborted) return;
            inFlight = true;
            try {
                const result = await requestJSON(`${API_URL}?days=${days}`, controller.signal);
                if (!controller.signal.aborted) { setData(result); setError(""); }
            } catch (err) {
                if (!controller.signal.aborted) setError(err.message);
            } finally {
                inFlight = false;
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        load();
        const interval = setInterval(() => { if (!document.hidden) load(); }, 60000);
        const onVisible = () => { if (!document.hidden) load(); };
        document.addEventListener("visibilitychange", onVisible);
        return () => { controller.abort(); clearInterval(interval); document.removeEventListener("visibilitychange", onVisible); };
    }, [days, refreshKey]);
    const models = MODELS.map(config => ({ ...config, ...(data?.models || []).find(model => model.category === config.category) }));
    const users = data?.users || [];
    return <div className="space-y-6 text-[var(--ka-ink,#1d1a33)]">
        <header className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">ภาพรวมการใช้งาน AI</h1><p className={`mt-2 text-sm ${muted}`}>แยกการใช้ Tokens ของทั้งสามโมเดล</p></div><button type="button" onClick={() => setRefreshKey(key => key + 1)} disabled={loading} className={button}>↻ อัปเดตข้อมูล</button></header>
        {error && <div role="alert" className="rounded-xl bg-red-500/10 p-4 text-sm text-red-500">{error}{data && " · กำลังแสดงข้อมูลจากการอัปเดตครั้งก่อน"}</div>}
        {loading ? <p role="status" className={`py-16 text-center ${muted}`}>กำลังโหลดข้อมูล AI…</p> : data && <>
            <section aria-labelledby="ai-today-title"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 id="ai-today-title" className="font-semibold">การใช้งานวันนี้</h2><p className={`text-xs ${muted}`}>ยอดวันนี้เริ่มใหม่ 00:00 น. เวลาไทย</p></div><div className="grid gap-4 xl:grid-cols-3">{models.map(model => <ModelCard key={model.category} model={model} />)}</div>
                <p className={`mt-3 text-xs leading-6 ${muted}`}>จำนวนคำขอนับจากรายการที่บันทึก usage ไม่รวมการกดที่ล้มเหลวโดยไม่มี usage · โควต้า API อาจใช้รอบรีเซตต่างจากวันไทย ตัวเลขใช้ในรอบมาจากเว็บไซต์นี้เท่านั้น และอาจต่างจากยอดผู้ให้บริการ เช่น การใช้งานร่วมจากแอปอื่นหรือการนับ cached tokens</p>
            </section>
            <section aria-labelledby="ai-history-title"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 id="ai-history-title" className="font-semibold">กราฟการใช้ Tokens ย้อนหลัง</h2><p className={`mt-1 text-xs ${muted}`}>แยกโมเดล · รวมวันนี้ · แบ่งวันตามเวลาไทย</p></div><div className="flex gap-2">{[7,30].map(value => <button key={value} type="button" aria-pressed={days === value} onClick={() => { setDays(value); setSelectedUser(null); }} className={`${button} ${days === value ? "bg-[var(--ka-soft,#ece9fb)] font-semibold" : ""}`}>{value} วัน</button>)}</div></div><div className="grid gap-4 2xl:grid-cols-3">{models.map(model => <HistoryChart key={model.category} model={model} days={days} />)}</div></section>
            <section className={panel} aria-labelledby="ai-users-title"><h2 id="ai-users-title" className="font-semibold">การใช้ AI ของผู้เรียน</h2><p className={`mt-1 text-xs ${muted}`}>ย้อนหลัง {days} วัน · เรียงตาม Tokens มากที่สุด</p><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[500px] text-left text-sm"><thead className={muted}><tr>{["ผู้เรียน", "คำขอ", "Tokens", "ประวัติ"].map(label => <th key={label} className="px-3 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{users.map(user => <tr key={user.user_id} className="border-t border-[var(--ka-line,#e5e2f3)]"><td className="px-3 py-4"><p className="font-medium">{user.name}</p><p className={`mt-1 text-xs ${muted}`}>ID: {user.user_id}</p></td><td className="px-3 py-4">{number(user.requests)}</td><td className="px-3 py-4 font-semibold">{number(user.tokens)}</td><td className="px-3 py-4"><button type="button" onClick={() => setSelectedUser(user)} className={button}>รายละเอียด</button></td></tr>)}</tbody></table></div>{!users.length && <p className={`py-10 text-center text-sm ${muted}`}>ยังไม่มีประวัติการใช้งานในช่วงนี้</p>}</section>
            <p className={`text-right text-xs ${muted}`}>อัปเดตล่าสุด {time(data.updated_at)} · อัปเดตอัตโนมัติทุก 1 นาที</p>
        </>}
        {selectedUser && <UserLogsModal key={`${selectedUser.user_id}-${days}`} user={selectedUser} days={days} onClose={() => setSelectedUser(null)} />}
    </div>;
}



