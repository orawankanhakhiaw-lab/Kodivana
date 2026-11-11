import { useEffect, useState } from "react";
import { adminFetch } from "../../utils/adminFetch";
import { API_BASE_URL } from "../../utils/apiBase";

const endpoint = `${API_BASE_URL}/api/admin/publication`;

export default function ContentPublication() {
    const [content, setContent] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [loadAttempt, setLoadAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setError("");

        async function load() {
            try {
                const response = await adminFetch(endpoint, { signal: controller.signal, cache: "no-store" });
                if (!response.ok) throw new Error("โหลดสถานะเผยแพร่ไม่สำเร็จ");
                const data = await response.json();
                if (!controller.signal.aborted) setContent(data);
            } catch (err) {
                if (!controller.signal.aborted) setError(err.message);
            }
        }

        load();
        return () => controller.abort();
    }, [loadAttempt]);

    async function toggle(kind, item) {
        setSaving(true);
        setError("");
        try {
            const response = await adminFetch(`${endpoint}/${kind}/${item.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_published: !item.is_published }),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.message || "บันทึกสถานะไม่สำเร็จ");
            setContent((current) => ({
                ...current,
                [kind]: current[kind].map((row) => row.id === item.id ? { ...row, ...data } : row),
            }));
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function status(kind, item, name, parentStatus) {
        const label = !item.is_published ? "ปิดเอง" : parentStatus || "เปิดอยู่";
        return (
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.is_published && !parentStatus
                    ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
                    : "bg-[var(--ka-soft)] text-[var(--ka-muted)]"}`}>{label}</span>
                <button type="button" disabled={saving}
                    aria-label={`${item.is_published ? "ปิด" : "เปิด"} ${name}`}
                    onClick={() => toggle(kind, item)}
                    className="rounded-xl border border-[var(--ka-line)] bg-[var(--ka-soft)] px-3 py-2 text-sm font-semibold text-[var(--ka-ink)] transition-colors hover:border-[var(--ka-accent)] focus-visible:outline-2 focus-visible:outline-[var(--ka-accent)] disabled:opacity-50">
                    {item.is_published ? "ปิด" : "เปิด"}
                </button>
            </div>
        );
    }

    return (
        <section aria-labelledby="ka-publication-title"
            className="mb-4 mt-6 rounded-3xl border border-[var(--ka-line)] bg-[var(--ka-card)] p-5 shadow-[var(--ka-shadow)] sm:p-6">
            <h2 id="ka-publication-title" className="text-xl font-semibold">จัดการการเผยแพร่เนื้อหา</h2>
            <p className="mb-3 mt-2 text-sm text-[var(--ka-muted)]">
                ปิดหมวดภาษาเพื่อปิดบทเรียนและแบบฝึกหัดทั้งหมดในหมวดนั้น
            </p>
            {error && <p className="my-2 text-sm" role="alert">{error}</p>}
            {!content && (error
                ? <button type="button" onClick={() => setLoadAttempt((value) => value + 1)} className="underline">ลองใหม่</button>
                : <p role="status">กำลังโหลดสถานะเผยแพร่…</p>)}
            {content?.categories.map((category) => (
                <div key={category.id} className="mb-3 rounded-2xl border border-[var(--ka-line)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-base font-semibold">{category.name}</h3>
                        {status("categories", category, `หมวด ${category.name}`)}
                    </div>
                    <details className="mt-3 rounded-xl bg-[var(--ka-soft)] px-3 py-2">
                        <summary className="cursor-pointer text-sm font-medium">บทเรียนและแบบฝึกหัด</summary>
                    {content.lessons.filter((lesson) => lesson.category_id === category.id).map((lesson) => (
                        <div key={lesson.id} className="mt-3 border-t border-[var(--ka-line)] pt-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{lesson.title}</span>
                                {status("lessons", lesson, lesson.title, !category.is_published && "ปิดตามหมวดภาษา")}
                            </div>
                            {content.exercises.filter((exercise) => exercise.lesson_id === lesson.id).map((exercise) => {
                                const name = exercise.type === "challenge" ? "แบบฝึกหัดท้าทาย" : "แบบฝึกหัดพื้นฐาน";
                                const inherited = !category.is_published
                                    ? "ปิดตามหมวดภาษา"
                                    : !lesson.is_published && "ปิดตามบทเรียน";
                                return (
                                    <div key={exercise.id} className="mt-2 flex flex-wrap items-center justify-between gap-2 pl-4">
                                        <span className="text-sm">{name} #{exercise.id}</span>
                                        {status("exercises", exercise, `${name} ${lesson.title} #${exercise.id}`, inherited)}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                    </details>
                </div>
            ))}
        </section>
    );
}
