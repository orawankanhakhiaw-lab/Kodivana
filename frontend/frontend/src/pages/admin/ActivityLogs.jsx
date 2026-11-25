
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../utils/apiBase";
import { adminFetch } from "../../utils/adminFetch";

const API = API_BASE_URL;

// =========================================================
// Labels
// =========================================================
const actionLabels = {
    create: "สร้างข้อมูล",
    update: "แก้ไขข้อมูล",
    delete: "ลบข้อมูล",
};

const targetLabels = {
    member: "สมาชิก",
    lesson: "บทเรียน",
    exercise: "แบบฝึกหัด",
    testcase: "เงื่อนไขการตรวจ",
};

const actionStyles = {
    create:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    update:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    delete:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

// =========================================================
// Format Date
// =========================================================
const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("th-TH", {
        timeZone: "Asia/Bangkok",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
};

// =========================================================
// Icons
// =========================================================
const SearchIcon = ({ size = 20 }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
    </svg>
);

const RefreshIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
    </svg>
);

// =========================================================
// Summary Card
// =========================================================
const SummaryCard = ({
    title,
    value,
    icon,
    iconStyle,
}) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-4">
            <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
            >
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    {title}
                </p>

                <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-white">
                    {Number(value || 0).toLocaleString("th-TH")}
                </p>
            </div>
        </div>
    </div>
);

// =========================================================
// Main Component
// =========================================================
export default function ActivityLogs() {
    const [logs, setLogs] = useState([]);

    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });

    // คำค้นหาที่พิมพ์ในช่อง
    const [searchInput, setSearchInput] = useState("");

    // คำค้นหาที่ส่งไป Backend
    const [search, setSearch] = useState("");

    // ข้อมูลสรุปกิจกรรม
    const [summary, setSummary] = useState({
        total: 0,
        create: 0,
        update: 0,
        register: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    // =====================================================
    // Fetch Activity Logs
    // =====================================================
    useEffect(() => {
        const controller = new AbortController();

        const fetchActivityLogs = async () => {
            try {
                setLoading(true);
                setError("");

                const params = new URLSearchParams({
                    page: String(pagination.page),
                    limit: String(pagination.limit),
                    search: search,
                });

                const response = await adminFetch(
                    `${API}/api/admin/dashboard/activity-logs?${params.toString()}`,
                    {
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "ไม่สามารถโหลดประวัติการทำงานได้"
                    );
                }

                const data = await response.json();

                setLogs(data.logs || []);

                setPagination((previous) => ({
                    ...previous,
                    ...(data.pagination || {}),
                }));

                setSummary({
                    total: Number(
                        data.summary?.total ??
                        data.pagination?.total ??
                        0
                    ),
                    create: Number(data.summary?.create || 0),
                    update: Number(data.summary?.update || 0),
                    register: Number(data.summary?.register || 0),
                });

            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error("Activity Logs Error:", err);

                    setError(
                        err.message ||
                        "เกิดข้อผิดพลาดในการโหลดข้อมูล"
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchActivityLogs();

        return () => {
            controller.abort();
        };
    }, [
        pagination.page,
        pagination.limit,
        search,
        refreshKey,
    ]);

    // =====================================================
    // Search
    // =====================================================
    const handleSearchSubmit = (e) => {
        e.preventDefault();

        const nextSearch = searchInput.trim();

        setPagination((previous) => ({
            ...previous,
            page: 1,
        }));

        if (nextSearch === search) {
            // ค้นหาคำเดิมอีกครั้ง
            setRefreshKey((previous) => previous + 1);
        } else {
            setSearch(nextSearch);
        }
    };

    // =====================================================
    // Clear Search
    // =====================================================
    const handleClearSearch = () => {
        setSearchInput("");
        setSearch("");

        setPagination((previous) => ({
            ...previous,
            page: 1,
        }));

        if (search === "") {
            setRefreshKey((previous) => previous + 1);
        }
    };

    // =====================================================
    // Pagination
    // =====================================================
    const changePage = (nextPage) => {
        if (
            nextPage < 1 ||
            nextPage > pagination.totalPages ||
            nextPage === pagination.page
        ) {
            return;
        }

        setPagination((previous) => ({
            ...previous,
            page: nextPage,
        }));
    };

    const startItem =
        pagination.total === 0
            ? 0
            : (pagination.page - 1) * pagination.limit + 1;

    const endItem = Math.min(
        pagination.page * pagination.limit,
        pagination.total
    );

    const pageNumbers = [];

    for (
        let page = Math.max(1, pagination.page - 2);
        page <= Math.min(
            pagination.totalPages,
            pagination.page + 2
        );
        page++
    ) {
        pageNumbers.push(page);
    }

    // =====================================================
    // Render
    // =====================================================
    return (
        <div className="w-full space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        ประวัติการทำงาน
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        ตรวจสอบประวัติการดำเนินการต่าง ๆ ภายในระบบ
                    </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    ข้อมูลจากระบบจริง
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {/* 1. กิจกรรมทั้งหมด */}
                <SummaryCard
                    title="กิจกรรมทั้งหมด"
                    value={summary.total}
                    icon={<RefreshIcon />}
                    iconStyle="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300"
                />

                {/* 2. สร้างข้อมูล */}
                <SummaryCard
                    title="สร้างข้อมูล"
                    value={summary.create}
                    icon={
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 5v14" />
                            <path d="M5 12h14" />
                        </svg>
                    }
                    iconStyle="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300"
                />

                {/* 3. แก้ไขข้อมูล */}
                <SummaryCard
                    title="แก้ไขข้อมูล"
                    value={summary.update}
                    icon={
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m16 4 4 4" />
                            <path d="M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />
                            <path d="M13 6l5 5" />
                        </svg>
                    }
                    iconStyle="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300"
                />

                {/* 4. สมัครสมาชิกใหม่ */}
                <SummaryCard
                    title="สมัครสมาชิกใหม่"
                    value={summary.register}
                    icon={
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="10" cy="7" r="4" />
                            <path d="M20 8v6" />
                            <path d="M23 11h-6" />
                        </svg>
                    }
                    iconStyle="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300"
                />

            </div>

            {/* Search */}
            <div className="flex justify-center">
                <form
                    onSubmit={handleSearchSubmit}
                    className="w-full md:w-1/2"
                >
                    <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div className="relative min-w-0 flex-1">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <SearchIcon />
                            </div>

                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) =>
                                    setSearchInput(e.target.value)
                                }
                                placeholder="ค้นหาประวัติการทำงาน..."
                                className="w-full rounded-xl bg-gray-50 py-3 pl-10 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:bg-blue-50/50 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:bg-gray-700"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <SearchIcon size={18} />
                            <span>ค้นหา</span>
                        </button>

                    </div>

                    {search && (
                        <div className="mt-2 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                            <span>
                                กำลังค้นหา: "{search}"
                            </span>

                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                            >
                                ล้างคำค้นหา
                            </button>
                        </div>
                    )}
                </form>
            </div>

            {/* Activity Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                {/* Table Header */}
                <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="font-bold text-gray-800 dark:text-white">
                        รายการกิจกรรม
                    </h2>

                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        แสดง{" "}
                        {startItem.toLocaleString("th-TH")}
                        –
                        {endItem.toLocaleString("th-TH")}
                        {" "}จาก{" "}
                        {pagination.total.toLocaleString("th-TH")}
                        {" "}รายการ
                    </span>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-56 items-center justify-center gap-3 text-gray-500 dark:text-gray-400">
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                        กำลังโหลดประวัติการทำงาน...
                    </div>
                ) : error ? (

                    /* Error */
                    <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center">
                        <p className="text-red-500">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setRefreshKey((previous) => previous + 1)
                            }
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition hover:bg-blue-700"
                        >
                            ลองโหลดใหม่
                        </button>
                    </div>

                ) : logs.length === 0 ? (

                    /* Empty State */
                    <div className="flex min-h-56 flex-col items-center justify-center gap-2 p-6 text-center">
                        <div className="text-gray-300 dark:text-gray-600">
                            <SearchIcon size={36} />
                        </div>

                        <p className="font-medium text-gray-700 dark:text-gray-200">
                            ไม่พบประวัติการทำงาน
                        </p>

                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            ลองเปลี่ยนคำค้นหาอีกครั้ง
                        </p>
                    </div>

                ) : (

                    <>
                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">

                                <thead className="bg-gray-50 text-gray-500 dark:bg-gray-700/50 dark:text-gray-300">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">
                                            กิจกรรม
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            ประเภท
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            รหัสข้อมูล
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            วันที่และเวลา
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {logs.map((log) => (
                                        <tr
                                            key={log.id}
                                            className="transition hover:bg-gray-50 dark:hover:bg-gray-700/40"
                                        >
                                            <td className="max-w-md px-5 py-4">
                                                <div className="flex flex-col gap-2">

                                                    <span
                                                        className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                            actionStyles[log.action] ||
                                                            "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                                                        }`}
                                                    >
                                                        {actionLabels[log.action] ||
                                                            log.action}
                                                    </span>

                                                    <span className="break-words text-gray-800 dark:text-gray-100">
                                                        {log.description || "-"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                                                {targetLabels[log.target_type] ||
                                                    log.target_type ||
                                                    "-"}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                                                {log.target_id ?? "-"}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                                                {formatDate(log.created_at)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                หน้า {pagination.page} จาก{" "}
                                {pagination.totalPages}
                            </p>

                            <div className="flex flex-wrap items-center gap-1">

                                <button
                                    type="button"
                                    onClick={() =>
                                        changePage(pagination.page - 1)
                                    }
                                    disabled={pagination.page <= 1}
                                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    ก่อนหน้า
                                </button>

                                {pageNumbers.map((page) => (
                                    <button
                                        type="button"
                                        key={page}
                                        onClick={() => changePage(page)}
                                        className={`min-w-9 rounded-lg px-3 py-2 text-sm transition ${
                                            page === pagination.page
                                                ? "bg-blue-600 font-semibold text-white"
                                                : "border border-gray-200 text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() =>
                                        changePage(pagination.page + 1)
                                    }
                                    disabled={
                                        pagination.page >= pagination.totalPages
                                    }
                                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    ถัดไป
                                </button>

                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
