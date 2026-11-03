import { useCallback, useEffect, useState } from "react";

const API_URL = "https://codelab-api-b0no.onrender.com/api/admin/ai-usage";

const numberTH = (value) =>
    Number(value || 0).toLocaleString("en-US");

const timeTH = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("th-TH", {
        timeZone: "Asia/Bangkok",
        dateStyle: "medium",
        timeStyle: "short"
    });
};

const dateTH = (value) => {
    if (!value) return "—";

    const date = new Date(`${value}T12:00:00+07:00`);

    return date.toLocaleDateString("th-TH", {
        timeZone: "Asia/Bangkok",
        day: "numeric",
        month: "short"
    });
};

const requestJSON = async (url, signal) => {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("กรุณาเข้าสู่ระบบใหม่");
    }

    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        },
        signal
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "ไม่สามารถโหลดข้อมูลได้"
        );
    }

    return result;
};

/* ---------- Icons ---------- */
const Icon = ({ children, size = 20 }) => (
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
    sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" />,
    bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
    chat: <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />,
    layers: (
        <>
            <path d="M12 3l9 5-9 5-9-5z" />
            <path d="M3 13l9 5 9-5" />
        </>
    ),
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    down: <path d="M12 4v14M6 12l6 6 6-6" />,
    up: <path d="M12 20V6M6 12l6-6 6 6" />,
    chart: <path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3M20 16V6" />,
    users: (
        <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" />
            <path d="M16 4.5a3.5 3.5 0 010 7M18 14.5c2.5.7 4 2.7 4 5.5" />
        </>
    ),
    refresh: (
        <>
            <path d="M21 12a9 9 0 11-3-6.7L21 8" />
            <path d="M21 3v5h-5" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6L6 18" />,
    alert: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
        </>
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    chevL: <path d="M15 6l-6 6 6 6" />,
    chevR: <path d="M9 6l6 6-6 6" />
};

const MODEL_DETAILS = {
    basic: {
        title: "Basic",
        subtitle: "AI Feedback สำหรับแบบฝึกหัด Basic",
        tone: "violet",
        icon: I.sparkle
    },
    challenge: {
        title: "Challenge",
        subtitle: "AI Feedback สำหรับแบบฝึกหัด Challenge",
        tone: "orange",
        icon: I.bolt
    },
    chat: {
        title: "AI Chat",
        subtitle: "AI สำหรับตอบคำถามผู้เรียน",
        tone: "sky",
        icon: I.chat
    }
};

const MODEL_ORDER = ["basic", "challenge", "chat"];

// =====================================================
// Model Statistics Card
// =====================================================

function ModelCard({ model, days }) {
    const detail = MODEL_DETAILS[model.category] || {
        title: model.category || "อื่น ๆ",
        subtitle: "การใช้งาน AI",
        tone: "slate",
        icon: I.sparkle
    };

    const stats = [
        {
            label: `Tokens รวม (${days} วัน)`,
            value: model.total_tokens,
            unit: "Tokens",
            icon: I.layers
        },
        {
            label: `จำนวนครั้ง (${days} วัน)`,
            value: model.requests,
            unit: "รายการ",
            icon: I.activity
        },
        {
            label: "Input Tokens วันนี้",
            value: model.input_tokens_today,
            unit: "Tokens",
            icon: I.down
        },
        {
            label: "Output Tokens วันนี้",
            value: model.output_tokens_today,
            unit: "Tokens",
            icon: I.up
        }
    ];

    return (
        <section className={`au-card au-model ${detail.tone}`}>
            <div className="au-model-head">
                <div className="au-model-top">
                    <span className="au-model-ico">
                        <Icon size={26}>{detail.icon}</Icon>
                    </span>

                    <div className="au-model-title">
                        <h3>{detail.title}</h3>
                        <p>{detail.subtitle}</p>
                    </div>

                    <span className="au-provider">
                        {model.provider}
                    </span>
                </div>

                <p className="au-model-name">
                    Model: {model.model}
                </p>
            </div>

            <div className="au-metric-group">
                <p className="au-metric-caption">ย้อนหลัง {days} วัน</p>
                <div className="au-stats">
                    {stats.slice(0, 2).map(stat => (
                        <div key={stat.label} className="au-stat">
                            <div className="au-stat-label"><Icon size={15}>{stat.icon}</Icon>{stat.unit === "Tokens" ? "Tokens รวม" : "จำนวนครั้ง"}</div>
                            <p className="au-stat-value">{numberTH(stat.value)}</p>
                            <p className="au-stat-unit">{stat.unit}</p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="au-metric-group au-today">
                <p className="au-metric-caption">วันนี้ · เวลาไทย</p>
                <div className="au-stats">
                    {stats.slice(2).map(stat => (
                        <div key={stat.label} className="au-stat">
                            <div className="au-stat-label"><Icon size={15}>{stat.icon}</Icon>{stat.label.replace(" วันนี้", "")}</div>
                            <p className="au-stat-value">{numberTH(stat.value)}</p>
                            <p className="au-stat-unit">{stat.unit}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// =====================================================
// History Chart
// =====================================================

function HistoryChart({ history, days }) {
    const rows = Array.isArray(history) ? history : [];

    const maxTokens = Math.max(
        1,
        ...rows.map((row) => Number(row.total_tokens || 0))
    );

    const totalTokens = rows.reduce(
        (sum, row) => sum + Number(row.total_tokens || 0),
        0
    );

    const totalRequests = rows.reduce(
        (sum, row) => sum + Number(row.requests || 0),
        0
    );

    return (
        <section className="au-card au-panel">
            <div className="au-panel-head">
                <div className="au-panel-title">
                    <span className="au-head-ico violet">
                        <Icon size={22}>{I.chart}</Icon>
                    </span>

                    <div>
                        <h2>กราฟการใช้ Tokens ย้อนหลัง</h2>
                        <p>Tokens รวมของทุกโมเดลในแต่ละวัน</p>
                    </div>
                </div>

                <span className="au-pill">ย้อนหลัง {days} วัน</span>
            </div>

            <div className="au-mini-grid">
                <div className="au-mini violet">
                    <p>Tokens รวมในช่วงนี้</p>
                    <b>{numberTH(totalTokens)}</b>
                </div>

                <div className="au-mini sky">
                    <p>จำนวนรายการในช่วงนี้</p>
                    <b>{numberTH(totalRequests)}</b>
                </div>
            </div>

            {rows.length === 0 ? (
                <p className="au-empty">ยังไม่มีข้อมูลกราฟ</p>
            ) : (
                <div className="au-chart-scroll">
                    <div
                        className="au-chart"
                        style={{
                            minWidth: `${Math.max(1, rows.length) * 84}px`
                        }}
                    >
                        {rows.map((row) => {
                            const tokens = Number(row.total_tokens || 0);

                            const height =
                                tokens === 0
                                    ? 0
                                    : Math.max(3, (tokens / maxTokens) * 100);

                            return (
                                <div
                                    key={row.date}
                                    className="au-col"
                                    title={
                                        `${row.date}\n` +
                                        `Tokens: ${numberTH(tokens)}\n` +
                                        `รายการ: ${numberTH(row.requests)}`
                                    }
                                >
                                    <span className="au-col-val">
                                        {tokens > 0 ? numberTH(tokens) : ""}
                                    </span>

                                    <div className="au-bar-track">
                                        <div
                                            className="au-bar"
                                            style={{ height: `${height}%` }}
                                        />
                                    </div>

                                    <span className="au-col-date">
                                        {dateTH(row.date)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <p className="au-note left">
                ข้อมูลจาก ai_usage_logs ตามเวลาไทย
                {" · เลื่อนกราฟด้านข้างเพื่อดูข้อมูลครบทุกวัน"}
            </p>
        </section>
    );
}

// =====================================================
// User Logs Modal
// =====================================================

function UserLogsModal({ user, days, onClose }) {
    const [page, setPage] = useState(1);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        setPage(1);
        setData(null);
    }, [user.user_id, days]);

    useEffect(() => {
        const controller = new AbortController();

        async function loadLogs() {
            setLoading(true);
            setError("");

            try {
                const url =
                    `${API_URL}/users/` +
                    `${encodeURIComponent(user.user_id)}/logs` +
                    `?days=${days}&page=${page}`;

                const result = await requestJSON(
                    url,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setData({
                        ...result,
                        logs: (
                            Array.isArray(result.logs)
                                ? result.logs
                                : []
                        ).filter(
                            (log) =>
                                String(log.user_id) ===
                                String(user.user_id)
                        )
                    });
                }
            } catch (err) {
                if (
                    err.name !== "AbortError" &&
                    !controller.signal.aborted
                ) {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadLogs();

        return () => controller.abort();
    }, [user.user_id, days, page]);

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKeyDown);

        return () =>
            window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    const logs = data?.logs || [];
    const totalPages = Math.max(
        1,
        Number(data?.total_pages || 1)
    );

    const pageInput = logs.reduce(
        (sum, log) =>
            sum + Number(log.prompt_tokens || 0),
        0
    );

    const pageOutput = logs.reduce(
        (sum, log) =>
            sum + Number(log.completion_tokens || 0),
        0
    );

    const getUsageLabel = (log) => {
        if (log.usage_type === "chat") {
            return "AI Chat";
        }

        if (
            log.usage_type === "feedback" &&
            log.model === "openai/gpt-oss-20b"
        ) {
            return "Basic";
        }

        if (
            log.usage_type === "feedback" &&
            log.model === "qwen/qwen3.8-27b"
        ) {
            return "Challenge";
        }

        return log.usage_type === "feedback"
            ? "AI Feedback"
            : log.usage_type || "ไม่ระบุ";
    };

    const getUsageTone = (label) =>
        label === "Basic"
            ? "violet"
            : label === "Challenge"
            ? "orange"
            : label === "AI Chat"
            ? "sky"
            : "slate";

    return (
        <div
            className="au-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="ai-logs-title"
                className="au-modal"
            >
                <div className="au-modal-head">
                    <div className="au-user-head">
                        <span className="au-avatar big">
                            {(user.name || "?").trim().charAt(0).toUpperCase()}
                        </span>

                        <div>
                            <h2 id="ai-logs-title">
                                ประวัติการใช้ AI ของผู้เรียน
                            </h2>

                            <p>
                                {user.name || "ไม่ทราบชื่อ"}
                                {" · "}User ID: {user.user_id}
                                {" · "}ย้อนหลัง {days} วัน
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="ปิดหน้าต่าง"
                        className="au-iconbtn"
                    >
                        <Icon>{I.close}</Icon>
                    </button>
                </div>

                <div className="au-modal-body">
                    <div className="au-modal-stats">
                        {[
                            { label: "รายการทั้งหมด", value: user.requests },
                            { label: "Tokens รวม", value: user.tokens },
                            { label: "Input หน้านี้", value: pageInput },
                            { label: "Output หน้านี้", value: pageOutput }
                        ].map((stat) => (
                            <div key={stat.label} className="au-mini violet">
                                <p>{stat.label}</p>
                                <b>{numberTH(stat.value)}</b>
                            </div>
                        ))}
                    </div>

                    {error && (
                        <div className="au-alert" role="alert">
                            <Icon size={18}>{I.alert}</Icon>
                            {error}
                        </div>
                    )}

                    {loading && (
                        <div className="au-state small">
                            <div className="au-spinner" />
                            กำลังโหลดประวัติ...
                        </div>
                    )}

                    {!loading && !error && logs.length === 0 && (
                        <p className="au-empty">ไม่พบประวัติการใช้งาน</p>
                    )}

                    {!loading && !error && (
                        <div className="au-logs">
                            {logs.map((log) => {
                                const label = getUsageLabel(log);

                                return (
                                    <div key={log.id} className="au-log">
                                        <div className="au-log-top">
                                            <div>
                                                <span className={`au-tag ${getUsageTone(label)}`}>
                                                    {label}
                                                </span>

                                                <p className="au-log-lang">
                                                    ภาษา: {log.language || "ไม่ระบุ"}
                                                </p>

                                                <p className="au-log-sub">
                                                    {log.exercise_id
                                                        ? `Exercise #${log.exercise_id}`
                                                        : "ไม่มี Exercise ID"}
                                                    {" · "}Log #{log.id}
                                                </p>
                                            </div>

                                            <div className="au-log-total">
                                                <b>{numberTH(log.total_tokens)}</b>
                                                <span>Tokens</span>
                                            </div>
                                        </div>

                                        <div className="au-log-io">
                                            <div>
                                                <span>Input Tokens</span>
                                                <b>{numberTH(log.prompt_tokens)}</b>
                                            </div>

                                            <div>
                                                <span>Output Tokens</span>
                                                <b>{numberTH(log.completion_tokens)}</b>
                                            </div>
                                        </div>

                                        <div className="au-log-foot">
                                            <span>
                                                <Icon size={14}>{I.clock}</Icon>
                                                {timeTH(log.created_at)}
                                            </span>

                                            <span className="au-break">
                                                {log.model || "ไม่ระบุโมเดล"}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="au-modal-foot">
                    <p>
                        หน้า {page} / {totalPages}
                        {" · "}ทั้งหมด {numberTH(data?.total)} รายการ
                    </p>

                    <div className="au-pager">
                        <button
                            type="button"
                            disabled={loading || page <= 1}
                            onClick={() => setPage((current) => current - 1)}
                            className="au-btn soft small"
                        >
                            <Icon size={16}>{I.chevL}</Icon>
                            ก่อนหน้า
                        </button>

                        <button
                            type="button"
                            disabled={loading || page >= totalPages}
                            onClick={() => setPage((current) => current + 1)}
                            className="au-btn primary small"
                        >
                            ถัดไป
                            <Icon size={16}>{I.chevR}</Icon>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// =====================================================
// Main Dashboard
// =====================================================

export default function AiUsageDashboard() {
    const [days, setDays] = useState(7);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedUser, setSelectedUser] = useState(null);

    const loadData = useCallback(
        async (signal) => {
            try {
                const result = await requestJSON(
                    `${API_URL}?days=${days}`,
                    signal
                );

                if (!signal?.aborted) {
                    setData(result);
                    setError("");
                }
            } catch (err) {
                if (
                    err.name !== "AbortError" &&
                    !signal?.aborted
                ) {
                    setError(
                        err.message || "โหลดข้อมูลไม่สำเร็จ"
                    );
                }
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                }
            }
        },
        [days]
    );

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setData(null);
        setError("");

        loadData(controller.signal);

        const timer = setInterval(() => {
            if (!document.hidden) {
                loadData(controller.signal);
            }
        }, 60000);

        return () => {
            clearInterval(timer);
            controller.abort();
        };
    }, [loadData, refreshKey]);

    const models = Array.isArray(data?.models)
        ? data.models
        : [];

    const history = Array.isArray(data?.history)
        ? data.history
        : [];

    const users = Array.isArray(data?.users)
        ? data.users
        : [];

    const sortedModels = MODEL_ORDER.map((category) => {
        const found = models.find(
            (model) => model.category === category
        );

        return (
            found || {
                category,
                provider:
                    category === "chat" ? "Gemini" : "Groq",
                model: "ไม่ระบุ",
                total_tokens: 0,
                requests: 0,
                input_tokens_today: 0,
                output_tokens_today: 0
            }
        );
    });

    const refresh = () => {
        setLoading(true);
        setRefreshKey((current) => current + 1);
    };

    const overallTokens = sortedModels.reduce(
        (sum, model) => sum + Number(model.total_tokens || 0),
        0
    );

    const overallRequests = sortedModels.reduce(
        (sum, model) => sum + Number(model.requests || 0),
        0
    );

    const summary = [
        {
            tone: "violet",
            icon: I.layers,
            label: `Tokens รวมทุกโมเดล (${days} วัน)`,
            value: overallTokens
        },
        {
            tone: "sky",
            icon: I.activity,
            label: `จำนวนครั้งรวม (${days} วัน)`,
            value: overallRequests
        },
        {
            tone: "pink",
            icon: I.users,
            label: "ผู้เรียนที่ใช้ AI",
            value: users.length
        }
    ];

    return (
        <div className="au">
            <style>{css}</style>

            <div className="au-in">
                {/* Header */}

                <header className="au-card au-header">
                    <div className="au-title">
                        <span className="au-title-ico">
                            <Icon size={26}>{I.sparkle}</Icon>
                        </span>

                        <div>
                            <h1>ภาพรวมการใช้งาน AI</h1>

                            <p>ติดตาม Tokens จำนวนครั้ง และประวัติการใช้งานของผู้เรียน</p>

                            {data && (
                                <span className="au-updated">
                                    <Icon size={13}>{I.clock}</Icon>
                                    อัปเดตล่าสุด: {timeTH(data.updated_at)}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="au-actions">
                        <div
                            className="au-seg"
                            role="group"
                            aria-label="ช่วงย้อนหลัง"
                        >
                            {[7, 30].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    className={days === value ? "on" : ""}
                                    aria-pressed={days === value}
                                    onClick={() => setDays(value)}
                                >
                                    {value} วัน
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            disabled={loading}
                            onClick={refresh}
                            className="au-btn primary"
                        >
                            <span className={loading ? "au-spin" : ""}>
                                <Icon size={18}>{I.refresh}</Icon>
                            </span>
                            {loading ? "กำลังโหลด..." : "รีเฟรช"}
                        </button>
                    </div>
                </header>

                {error && (
                    <div className="au-alert" role="alert">
                        <Icon size={18}>{I.alert}</Icon>
                        {error}
                    </div>
                )}

                {loading && !data && (
                    <div className="au-card au-state">
                        <div className="au-spinner" />
                        กำลังโหลดข้อมูล AI Usage...
                    </div>
                )}

                {data && (
                    <>
                        {/* Summary */}

                        <section className="au-summary">
                            {summary.map((item) => (
                                <div key={item.label} className="au-card au-sum">
                                    <span className={`au-sum-ico ${item.tone}`}>
                                        <Icon size={24}>{item.icon}</Icon>
                                    </span>

                                    <div>
                                        <p>{item.label}</p>
                                        <b>{numberTH(item.value)}</b>
                                    </div>
                                </div>
                            ))}
                        </section>

                        {/* Section 1: Three Model Blocks */}

                        <section className="au-section">
                            <div className="au-section-head">
                                <h2>การใช้งานแยกตามโมเดล</h2>

                                <p>
                                    Tokens รวมและจำนวนครั้งย้อนหลัง {days} วัน
                                    {" · "}
                                    Input / Output Tokens แสดงเฉพาะวันนี้
                                </p>
                            </div>

                            <div className="au-models">
                                {sortedModels.map((model) => (
                                    <ModelCard
                                        key={model.category}
                                        model={model}
                                        days={days}
                                    />
                                ))}
                            </div>
                        </section>

                        {/* Section 2: History */}

                        <HistoryChart history={history} days={days} />

                        {/* Section 3: Students */}

                        <section className="au-card au-panel">
                            <div className="au-panel-head">
                                <div className="au-panel-title">
                                    <span className="au-head-ico pink">
                                        <Icon size={22}>{I.users}</Icon>
                                    </span>

                                    <div>
                                        <h2>การใช้ AI ของผู้เรียน</h2>
                                        <p>ข้อมูลย้อนหลัง {days} วัน</p>
                                    </div>
                                </div>

                                <span className="au-pill">
                                    {numberTH(users.length)} ผู้เรียน
                                </span>
                            </div>

                            <div className="au-table-wrap">
                                <table className="au-table">
                                    <thead>
                                        <tr>
                                            <th>User ID</th>
                                            <th>ชื่อผู้เรียน</th>
                                            <th>จำนวนครั้ง</th>
                                            <th>Tokens รวม</th>
                                            <th>รายละเอียด</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.user_id}>
                                                <td className="au-muted">
                                                    #{user.user_id}
                                                </td>

                                                <td>
                                                    <div className="au-user">
                                                        <span className="au-avatar">
                                                            {(user.name || "?")
                                                                .trim()
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </span>

                                                        <b>{user.name || "ไม่ทราบชื่อ"}</b>
                                                    </div>
                                                </td>

                                                <td>{numberTH(user.requests)}</td>

                                                <td>
                                                    <span className="au-tokens">
                                                        {numberTH(user.tokens)}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedUser(user)}
                                                        className="au-btn soft small"
                                                    >
                                                        ดูรายละเอียด
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {users.length === 0 && (
                                    <p className="au-empty">
                                        ยังไม่มีข้อมูลผู้เรียนในช่วงเวลานี้
                                    </p>
                                )}
                            </div>
                        </section>

                        <p className="au-note">
                            สถิติอ้างอิงจาก ai_usage_logs ไม่ใช่โควต้าคงเหลือของผู้ให้บริการ AI
                            · เวลา Asia/Bangkok
                        </p>
                    </>
                )}
            </div>

            {selectedUser && (
                <UserLogsModal
                    key={selectedUser.user_id}
                    user={selectedUser}
                    days={days}
                    onClose={() => setSelectedUser(null)}
                />
            )}
        </div>
    );
}

/* =====================================================
   Styles (ธีมเดียวกับหน้าอื่น ๆ ของระบบ)
===================================================== */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap');

.au {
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
    min-height: 100%;
    padding: 26px;
    font-family: 'Prompt', 'Sarabun', sans-serif;
    color: var(--ink);
    background:
        radial-gradient(900px 500px at 100% 0%, #efe8ff 0%, transparent 60%),
        radial-gradient(800px 500px at 0% 100%, #e6f4ff 0%, transparent 60%),
        #f6f5ff;
}
:root[data-theme="dark"] .au {
    --ink: #eceeff;
    --muted: #a5aad4;
    --card: rgba(34,36,82,.78);
    --cardline: rgba(255,255,255,.08);
    --solid: #1d1f4a;
    --soft: #2b2e66;
    --track: #2b2e66;
    --field: #262a5c;
    --shadow: 0 10px 30px rgba(0,0,0,.35);
    background:
        radial-gradient(900px 500px at 100% 0%, #2c2470 0%, transparent 60%),
        radial-gradient(800px 500px at 0% 100%, #14335a 0%, transparent 60%),
        #12132e;
}
.au, .au * { box-sizing: border-box; }
.au h1, .au h2, .au h3, .au p { margin: 0; }
.au button:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }
.au-in { max-width: 1280px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }

.au-card {
    background: var(--card); border: 1px solid var(--cardline); border-radius: 28px;
    box-shadow: var(--shadow); backdrop-filter: blur(14px);
}

/* Buttons */
.au-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 46px; padding: 0 22px;
    border: 0; border-radius: 999px; cursor: pointer; font: inherit; font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.au-btn:hover:not(:disabled) { transform: translateY(-2px); }
.au-btn:disabled { opacity: .5; cursor: not-allowed; }
.au-btn.small { height: 38px; padding: 0 16px; font-size: 13px; }
.au-btn.primary { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35); }
.au-btn.soft { color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .au-btn.soft { color: #d8ceff; }
.au-iconbtn {
    display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%;
    cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
:root[data-theme="dark"] .au-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.au-iconbtn:hover { transform: translateY(-1px); }

/* Header */
.au-header { display: flex; align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap; padding: 24px 28px; }
.au-title { display: flex; align-items: center; gap: 16px; min-width: 0; }
.au-title-ico {
    display: grid; place-items: center; width: 56px; height: 56px; flex-shrink: 0; border-radius: 20px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #ec4899); box-shadow: 0 10px 22px rgba(139,92,246,.35), inset 0 1px 0 rgba(255,255,255,.4);
}
.au-title h1 {
    font-size: clamp(24px, 3.2vw, 32px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.au-title p { margin-top: 2px; font-size: 14px; color: var(--muted); }
.au-updated { display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; padding: 4px 12px; border-radius: 999px; font-size: 12px; color: var(--muted); background: var(--soft); }
.au-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.au-seg { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: var(--soft); }
.au-seg button { height: 38px; padding: 0 20px; border: 0; border-radius: 999px; cursor: pointer; font: inherit; font-size: 13.5px; font-weight: 500; color: var(--muted); background: transparent; transition: background .15s, color .15s; }
.au-seg button.on { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
.au-spin { display: inline-flex; animation: au-spin .9s linear infinite; }
@keyframes au-spin { to { transform: rotate(360deg); } }

/* Summary */
.au-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.au-sum { display: flex; align-items: center; gap: 16px; padding: 20px 22px; }
.au-sum p { font-size: 13.5px; color: var(--muted); }
.au-sum b { display: block; margin-top: 2px; font-size: 32px; line-height: 1.2; font-weight: 700; overflow-wrap: anywhere; }
.au-sum-ico, .au-head-ico {
    display: grid; place-items: center; flex-shrink: 0; border-radius: 18px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 4px 10px rgba(120,110,200,.12);
}
.au-sum-ico { width: 56px; height: 56px; }
.au-head-ico { width: 44px; height: 44px; border-radius: 16px; }
.au-sum-ico.violet, .au-head-ico.violet { color: #8b5cf6; background: linear-gradient(145deg, #ede4ff, #d9c8ff); }
.au-sum-ico.sky { color: #0ea5e9; background: linear-gradient(145deg, #d9f3ff, #b5e5fb); }
.au-sum-ico.pink, .au-head-ico.pink { color: #ec4899; background: linear-gradient(145deg, #ffe1ec, #ffc2d7); }
:root[data-theme="dark"] .au-sum-ico, :root[data-theme="dark"] .au-head-ico { box-shadow: none; }

/* Sections */
.au-section { display: flex; flex-direction: column; gap: 16px; }
.au-section-head h2 { font-size: 22px; font-weight: 600; }
.au-section-head p { margin-top: 4px; font-size: 13.5px; line-height: 1.7; color: var(--muted); }
.au-models { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 20px; }

/* Model card */
.au-model { overflow: hidden; }
.au-model-head { padding: 20px 22px; color: #fff; }
.au-model.violet .au-model-head { background: linear-gradient(135deg, #a78bfa, #7c3aed); }
.au-model.orange .au-model-head { background: linear-gradient(135deg, #fbbf24, #f97316); }
.au-model.sky .au-model-head { background: linear-gradient(135deg, #38bdf8, #6366f1); }
.au-model.slate .au-model-head { background: linear-gradient(135deg, #94a3b8, #64748b); }
.au-model-top { display: flex; align-items: center; gap: 14px; }
.au-model-ico { display: grid; place-items: center; width: 50px; height: 50px; flex-shrink: 0; border-radius: 18px; background: rgba(255,255,255,.25); box-shadow: inset 0 1px 0 rgba(255,255,255,.4); }
.au-model-title { flex: 1; min-width: 0; }
.au-model-title h3 { font-size: 20px; font-weight: 600; }
.au-model-title p { margin-top: 2px; font-size: 12.5px; opacity: .9; }
.au-provider { padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(255,255,255,.25); }
.au-model-name { margin-top: 14px; padding: 9px 14px; border-radius: 14px; font-size: 12px; background: rgba(255,255,255,.2); overflow-wrap: anywhere; }
.au-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 16px; }
.au-stat { min-width: 0; padding: 16px; border-radius: 20px; background: var(--field); }
.au-stat-label { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; line-height: 1.4; color: var(--muted); }
.au-stat-ico { display: grid; place-items: center; width: 28px; height: 28px; flex-shrink: 0; border-radius: 10px; color: #6d4de0; background: var(--solid); }
:root[data-theme="dark"] .au-stat-ico { color: #c9baff; }
.au-stat-value { margin-top: 12px; font-size: 26px; line-height: 1.2; font-weight: 700; overflow-wrap: anywhere; }
.au-stat-unit { margin-top: 2px; font-size: 12px; color: var(--muted); }

/* Panels */
.au-panel { padding: 24px 26px; }
.au-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
.au-panel-title { display: flex; align-items: center; gap: 14px; }
.au-panel-title h2 { font-size: 19px; font-weight: 600; }
.au-panel-title p { margin-top: 2px; font-size: 13px; color: var(--muted); }
.au-pill { padding: 7px 18px; border-radius: 999px; font-size: 13px; font-weight: 500; color: #5b4bc4; background: var(--soft); white-space: nowrap; }
:root[data-theme="dark"] .au-pill { color: #d8ceff; }
.au-mini-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 22px; }
.au-mini { padding: 16px 18px; border-radius: 20px; }
.au-mini p { font-size: 12.5px; color: var(--muted); }
.au-mini b { display: block; margin-top: 4px; font-size: 24px; font-weight: 700; overflow-wrap: anywhere; }
.au-mini.violet { background: linear-gradient(145deg, #f1ebff, #e6dcff); }
.au-mini.violet b { color: #6d28d9; }
.au-mini.sky { background: linear-gradient(145deg, #e8f7ff, #d6efff); }
.au-mini.sky b { color: #0369a1; }
:root[data-theme="dark"] .au-mini.violet { background: rgba(139,92,246,.18); }
:root[data-theme="dark"] .au-mini.violet b { color: #d8ceff; }
:root[data-theme="dark"] .au-mini.sky { background: rgba(14,165,233,.15); }
:root[data-theme="dark"] .au-mini.sky b { color: #7dd3fc; }

/* Chart */
.au-chart-scroll { overflow-x: auto; padding-bottom: 8px; }
.au-chart { display: flex; align-items: flex-end; gap: 10px; height: 280px; padding: 0 4px; border-bottom: 2px solid var(--track); }
.au-col { flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; }
.au-col-val { min-height: 14px; font-size: 10.5px; font-weight: 600; color: var(--muted); }
.au-bar-track { display: flex; align-items: flex-end; width: 100%; max-width: 56px; height: 196px; border-radius: 14px 14px 4px 4px; background: var(--field); }
.au-bar {
    width: 100%; border-radius: 14px 14px 4px 4px; transition: height .4s ease;
    background: linear-gradient(180deg, #8b5cf6, #38bdf8); box-shadow: inset 4px 0 6px rgba(255,255,255,.3), 0 6px 14px rgba(99,102,241,.25);
}
.au-col-date { margin-bottom: 8px; font-size: 11px; white-space: nowrap; color: var(--muted); }
.au-note { text-align: center; font-size: 12.5px; color: var(--muted); }
.au-note.left { margin-top: 14px; text-align: left; }

/* Table */
.au-table-wrap { overflow-x: auto; }
.au-table { width: 100%; min-width: 650px; border-collapse: separate; border-spacing: 0 6px; text-align: left; font-size: 14px; }
.au-table th { padding: 12px 16px; font-size: 13px; font-weight: 500; color: var(--muted); background: var(--field); white-space: nowrap; }
.au-table th:first-child { border-radius: 14px 0 0 14px; }
.au-table th:last-child { border-radius: 0 14px 14px 0; }
.au-table td { padding: 12px 16px; vertical-align: middle; }
.au-table tbody tr { transition: background .15s; }
.au-table tbody tr:hover td { background: var(--soft); }
.au-table tbody td:first-child { border-radius: 16px 0 0 16px; }
.au-table tbody td:last-child { border-radius: 0 16px 16px 0; }
.au-muted { color: var(--muted); }
.au-user { display: flex; align-items: center; gap: 12px; }
.au-user b { font-weight: 600; }
.au-avatar {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 50%;
    font-size: 15px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #a78bfa, #ec4899);
}
.au-avatar.big { width: 48px; height: 48px; font-size: 19px; }
.au-tokens { display: inline-block; padding: 4px 14px; border-radius: 999px; font-weight: 600; color: #6d28d9; background: #ede4ff; }
:root[data-theme="dark"] .au-tokens { color: #d8ceff; background: #3a3478; }
.au-empty { padding: 36px 16px; text-align: center; font-size: 14px; color: var(--muted); }

/* States */
.au-state { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 56px 20px; font-weight: 500; color: var(--muted); }
.au-state.small { padding: 32px 20px; }
.au-spinner { width: 36px; height: 36px; border: 4px solid var(--track); border-top-color: #8b5cf6; border-radius: 50%; animation: au-spin .8s linear infinite; }
.au-alert { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-radius: 20px; font-size: 14px; font-weight: 500; color: #be185d; background: #ffe4ee; }
:root[data-theme="dark"] .au-alert { color: #ffb3d1; background: rgba(236,72,153,.18); }

/* Modal */
.au-overlay { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 16px; background: rgba(30,25,80,.42); backdrop-filter: blur(6px); }
.au-modal {
    display: flex; flex-direction: column; width: 100%; max-width: 880px; max-height: 92vh; overflow: hidden; border-radius: 30px;
    background: var(--solid); border: 1px solid var(--cardline); box-shadow: 0 24px 60px rgba(60,40,160,.32);
}
.au-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 18px 24px; border-bottom: 1px solid var(--track); }
.au-user-head { display: flex; align-items: center; gap: 14px; min-width: 0; }
.au-user-head h2 { font-size: 19px; font-weight: 600; }
.au-user-head p { margin-top: 3px; font-size: 12.5px; color: var(--muted); overflow-wrap: anywhere; }
.au-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 20px 24px; background: var(--field); }
.au-modal-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
.au-modal-stats .au-mini { background: var(--solid) !important; }
.au-modal-stats .au-mini b { font-size: 21px; color: #6d28d9 !important; }
:root[data-theme="dark"] .au-modal-stats .au-mini b { color: #d8ceff !important; }
.au-logs { display: flex; flex-direction: column; gap: 12px; }
.au-log { padding: 16px 18px; border-radius: 22px; background: var(--solid); box-shadow: 0 2px 8px rgba(120,110,200,.08); }
.au-log-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
.au-tag { display: inline-block; padding: 3px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 600; }
.au-tag.violet { color: #6d28d9; background: #ede4ff; }
.au-tag.orange { color: #c2410c; background: #ffedd5; }
.au-tag.sky { color: #0369a1; background: #d9f3ff; }
.au-tag.slate { color: #475569; background: #e8ecf2; }
:root[data-theme="dark"] .au-tag.violet { color: #d8ceff; background: rgba(139,92,246,.25); }
:root[data-theme="dark"] .au-tag.orange { color: #fdba74; background: rgba(249,115,22,.2); }
:root[data-theme="dark"] .au-tag.sky { color: #7dd3fc; background: rgba(14,165,233,.2); }
:root[data-theme="dark"] .au-tag.slate { color: #cbd5e1; background: rgba(148,163,184,.2); }
.au-log-lang { margin-top: 8px; font-size: 13.5px; color: var(--muted); }
.au-log-sub { margin-top: 2px; font-size: 12px; color: var(--muted); }
.au-log-total { text-align: right; }
.au-log-total b { display: block; font-size: 28px; line-height: 1.2; font-weight: 700; color: #7c3aed; }
:root[data-theme="dark"] .au-log-total b { color: #c9baff; }
.au-log-total span { font-size: 12px; color: var(--muted); }
.au-log-io { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 14px; padding: 12px 16px; border-radius: 16px; background: var(--field); }
.au-log-io span { display: block; font-size: 12px; color: var(--muted); }
.au-log-io b { display: block; margin-top: 2px; font-weight: 600; }
.au-log-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--track); font-size: 12px; color: var(--muted); }
.au-log-foot span:first-child { display: inline-flex; align-items: center; gap: 6px; }
.au-break { overflow-wrap: anywhere; }
.au-modal-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 24px; border-top: 1px solid var(--track); }
.au-modal-foot p { font-size: 13px; color: var(--muted); }
.au-pager { display: flex; gap: 8px; }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .au * { transition: none !important; animation: none !important; } }
@media (max-width: 900px) {
    .au-summary { grid-template-columns: minmax(0, 1fr); }
    .au-modal-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
    .au { padding: 14px; }
    .au-header { padding: 18px; }
    .au-panel { padding: 18px; }
    .au-models { grid-template-columns: minmax(0, 1fr); }
    .au-mini-grid { grid-template-columns: minmax(0, 1fr); }
    .au-modal-head, .au-modal-body, .au-modal-foot { padding-left: 16px; padding-right: 16px; }
}
/* Readable lavender / peach theme, scoped to AI Usage only. */
.au{
    --ink:#2c2842;--muted:#6f6685;--card:rgba(255,255,255,.68);
    --cardline:rgba(255,255,255,.86);--solid:#faf7fd;--soft:#eee7f8;
    --track:rgba(112,87,162,.12);--field:rgba(255,255,255,.5);
    --accent:#7356ce;--shadow:0 5px 20px #64508607;
    padding:clamp(16px,2.5vw,30px);border-radius:30px;
    font-family:'Prompt',sans-serif;line-height:1.7;
    background:radial-gradient(circle at 4% 0%,#c9bbf65c,transparent 35%),radial-gradient(circle at 100% 95%,#ffd4bf80,transparent 40%),linear-gradient(135deg,#e9e6f7,#f4e9f2 55%,#fbe3d6);
}
:root[data-theme="dark"] .au{
    --ink:#eee8fa;--muted:#c0b6d1;--card:rgba(54,43,76,.82);
    --cardline:rgba(244,232,255,.12);--solid:#30273e;--soft:#40334f;
    --track:rgba(244,232,255,.12);--field:rgba(246,231,255,.045);
    --accent:#c2adff;--shadow:none;
    background:radial-gradient(circle at 0 0,#60439055,transparent 40%),radial-gradient(circle at 100% 100%,#89504b40,transparent 40%),linear-gradient(135deg,#252035,#32263c 55%,#3b2b32);
}
.au button,.au input,.au select{font-family:inherit}
.au-in{gap:24px;max-width:1440px}
.au-card{border-radius:24px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.au-header{padding:0 0 4px;border:0;border-radius:0;background:transparent;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
.au-title{gap:14px}.au-title-ico{width:50px;height:50px;border-radius:17px;background:linear-gradient(135deg,#a18af4,#7356da);box-shadow:0 5px 16px #7d63e81c}
.au-title h1{font-size:clamp(24px,2.5vw,31px);font-weight:500;line-height:1.5;letter-spacing:-.4px;background:none;color:var(--ink)}
.au-title p{font-size:14px;line-height:1.8}.au-updated{padding:0;margin-top:5px;border-radius:0;background:transparent;font-size:12px}
.au-actions{gap:10px}.au-seg{border:1px solid var(--cardline);background:var(--field);border-radius:15px;padding:4px}
.au-seg button{border-radius:11px;height:36px;padding:0 16px;color:var(--muted)}
.au-seg button.on{background:var(--solid);color:var(--accent);box-shadow:0 2px 7px #6450860d}
.au-btn{height:44px;padding:0 18px;border-radius:13px;font-size:14px}
.au-btn.primary{background:linear-gradient(135deg,#8f78f2,#6a50dc);box-shadow:0 3px 10px #7d63e81a}
.au-btn.soft{background:var(--soft);color:var(--accent)}
.au-btn:active:not(:disabled){transform:scale(.97)}
.au-iconbtn{background:var(--soft);color:var(--accent);box-shadow:none}
.au-summary{grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:16px}
.au-sum{padding:22px;gap:15px}.au-sum p{font-size:13px;line-height:1.8}.au-sum b{font-size:clamp(27px,2.7vw,36px);font-weight:600;margin-top:6px;font-variant-numeric:tabular-nums;line-height:1.35}
.au-sum-ico{width:46px;height:46px;border-radius:15px;box-shadow:none}.au-head-ico{width:42px;height:42px;border-radius:14px;box-shadow:none}
.au-sum-ico.violet,.au-head-ico.violet{color:#7653bc;background:#bda8f42e}
.au-sum-ico.sky,.au-head-ico.sky{color:#35768b;background:#99d0df30}
.au-sum-ico.pink,.au-head-ico.pink{color:#ad607e;background:#eeb4c530}
:root[data-theme="dark"] .au-sum-ico.violet,:root[data-theme="dark"] .au-head-ico.violet{color:#c7b3ff}
:root[data-theme="dark"] .au-sum-ico.sky{color:#a6d8e8}
:root[data-theme="dark"] .au-sum-ico.pink,:root[data-theme="dark"] .au-head-ico.pink{color:#f3b3cd}
.au-section-head h2{font-size:20px;font-weight:500;line-height:1.6}.au-section-head p{font-size:13px;line-height:1.85}
.au-models{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}
.au-model{position:relative;--model-accent:#8e74cf;--model-soft:#bda8f426;min-width:0}
.au-model.orange{--model-accent:#c78a58;--model-soft:#edbd8a26}
.au-model.sky{--model-accent:#5e95aa;--model-soft:#99d0df26}
.au-model-head,.au-model.violet .au-model-head,.au-model.orange .au-model-head,.au-model.sky .au-model-head,.au-model.slate .au-model-head{background:transparent;color:var(--ink);padding:22px 20px 16px;border-bottom:1px solid var(--track);border-top:3px solid var(--model-accent)}
.au-model-top{gap:11px;flex-wrap:wrap}.au-model-ico{width:40px;height:40px;border-radius:13px;background:var(--model-soft);color:var(--model-accent);box-shadow:none}
.au-model-title{flex:1;min-width:120px}.au-model-title h3{font-size:18px;font-weight:500}.au-model-title p{font-size:12px;opacity:1;color:var(--muted);line-height:1.75}
.au-provider{font-size:11px;font-weight:400;padding:4px 10px;background:var(--field);border:1px solid var(--track);color:var(--muted)}
.au-model-name{margin-top:14px;padding:8px 11px;font-size:12px;line-height:1.85;color:var(--muted);background:var(--field);border-radius:10px}
.au-metric-group{padding:17px 20px}.au-metric-caption{font-size:12px;font-weight:500;color:var(--muted);margin-bottom:12px!important}
.au-stats{gap:18px;padding:0}.au-stat{padding:0;border-radius:0;background:transparent}.au-stat-label{font-size:12px;line-height:1.75;font-weight:400;gap:6px}.au-stat-label svg{flex-shrink:0;color:var(--accent)}
.au-stat-value{font-size:clamp(23px,2vw,29px);font-weight:600;line-height:1.4;margin-top:6px;font-variant-numeric:tabular-nums}
.au-stat-unit{font-size:11px;margin-top:0}.au-today{border-top:1px solid var(--track);background:var(--field)}
.au-today .au-stat-value{font-size:22px;font-weight:500}
.au-panel{padding:24px}.au-panel-title{gap:12px;min-width:0}.au-panel-title h2{font-size:18px;font-weight:500;line-height:1.65}.au-panel-title p{font-size:13px;line-height:1.8}
.au-pill{padding:5px 12px;font-size:12px;font-weight:400;color:var(--accent);background:var(--soft)}
.au-mini-grid{gap:14px;margin-bottom:22px}.au-mini{padding:16px 18px;border-radius:16px;border:1px solid var(--track)}
.au-mini.violet,.au-mini.sky{background:var(--field)}
.au-mini.violet b,.au-mini.sky b,:root[data-theme="dark"] .au-mini.violet b,:root[data-theme="dark"] .au-mini.sky b{color:var(--ink);font-size:25px;font-weight:600;font-variant-numeric:tabular-nums}
.au-mini p{font-size:13px}.au-chart{gap:14px;height:300px;padding-top:16px;border-bottom:1px solid var(--track);background:repeating-linear-gradient(to top,transparent 0,transparent 63px,var(--track) 64px,transparent 65px)}
.au-col{min-width:60px}.au-col-val{font-size:11px;font-weight:400;line-height:18px;white-space:nowrap;min-height:18px}
.au-bar-track{max-width:38px;height:205px;border-radius:8px 8px 0 0;background:transparent}
.au-bar{border-radius:8px 8px 0 0;background:linear-gradient(180deg,#ad95e7,#7d63c6);box-shadow:none;min-width:0}
.au-col:hover .au-bar{background:linear-gradient(180deg,#c5a9ed,#9675d3)}
.au-col-date{font-size:12px;line-height:20px;margin-bottom:8px}.au-note{font-size:12px;line-height:1.9}.au-note.left{margin-top:16px}
.au-table{min-width:650px;font-size:14px;border-spacing:0}.au-table th{font-size:12px;padding:14px 16px;background:var(--field);border-bottom:1px solid var(--track)}
.au-table td{padding:17px 16px;border-bottom:1px solid var(--track);font-variant-numeric:tabular-nums}
.au-table th:nth-child(3),.au-table th:nth-child(4),.au-table td:nth-child(3),.au-table td:nth-child(4){text-align:right}
.au-table th:last-child,.au-table td:last-child{text-align:right}.au-table tbody tr:last-child td{border-bottom:0}
.au-table tbody tr:hover td{background:var(--field)}
.au-user b{font-weight:500;line-height:1.7}.au-avatar{background:linear-gradient(135deg,#aa91dd,#7d63c6);font-weight:500}
.au-tokens,:root[data-theme="dark"] .au-tokens{padding:0;background:none;color:var(--ink);font-weight:600;font-size:16px}
.au-overlay{background:#211a3280;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
.au-modal{max-width:920px;border-radius:25px;background:var(--solid);box-shadow:0 24px 70px #16102140}
.au-modal-head,.au-modal-foot{padding:20px 24px}.au-user-head h2{font-size:18px;font-weight:500;line-height:1.6}.au-user-head p{font-size:13px;line-height:1.8}
.au-modal-body{background:var(--field);padding:22px 24px}.au-modal-stats{gap:10px}.au-modal-stats .au-mini{padding:14px}
.au-modal-stats .au-mini b,:root[data-theme="dark"] .au-modal-stats .au-mini b{color:var(--ink)!important;font-size:22px;font-weight:600}
.au-log{border:1px solid var(--track);border-radius:18px;box-shadow:none;padding:18px}.au-log-total b,:root[data-theme="dark"] .au-log-total b{font-size:27px;font-weight:600;color:var(--accent)}
.au-log-lang{font-size:14px}.au-log-sub,.au-log-foot{font-size:12px;line-height:1.8}.au-log-io{border-radius:12px}.au-log-io span{font-size:12px}.au-log-io b{font-size:16px;font-weight:500}
.au-tag{font-size:12px;font-weight:500}.au-modal-foot p{font-size:13px}.au-alert{line-height:1.8;border-radius:15px;font-weight:400}
.au-empty{font-size:14px;line-height:1.8}.au :where(button):focus-visible{outline:3px solid var(--accent);outline-offset:3px}
@media(max-width:900px){.au-modal-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){
    .au{padding:17px;border-radius:23px}.au-in{gap:20px}.au-header{padding:0;gap:16px}.au-title{align-items:flex-start;gap:11px}.au-title-ico{width:40px;height:40px;border-radius:14px}.au-title h1{font-size:22px}.au-title p{font-size:12px}.au-actions{width:100%;justify-content:space-between}.au-actions .au-btn{padding:0 14px}
    .au-sum{padding:18px}.au-panel{padding:18px}.au-panel-head{gap:12px}.au-panel-title h2{font-size:17px}.au-section-head h2{font-size:18px}.au-mini-grid{grid-template-columns:minmax(0,1fr)}
    .au-modal-head,.au-modal-body,.au-modal-foot{padding:16px}.au-user-head{gap:10px}.au-avatar.big{width:40px;height:40px}.au-user-head h2{font-size:16px}.au-modal-stats .au-mini{padding:11px}.au-modal-stats .au-mini p{font-size:11px}.au-modal-stats .au-mini b{font-size:19px}.au-pager{margin-left:auto}
}
@media(prefers-reduced-motion:reduce){.au *{transition:none!important;animation:none!important}}

`;