const mainMenus = [
    { id: "home", label: "ภาพรวมระบบ", image: "home.png" },
    { id: "lesson", label: "ระบบจัดการบทเรียน", image: "document.png" },
    { id: "exercise", label: "ระบบจัดการแบบฝึกหัด", image: "book-alt.png" },
    { id: "testcase", label: "ระบบจัดการเงื่อนไขการตรวจ", image: "list-check.png" },
    { id: "ai-usage", label: "การใช้งาน AI / Tokens", symbol: "✦" },
    { id: "members", label: "ระบบจัดการสมาชิก", image: "users.png" },
];

const languageMenus = [
    { id: "html", label: "ภาษา HTML", image: "html-file.png" },
    { id: "css", label: "ภาษา CSS", image: "file-css.png" },
    { id: "javascript", label: "ภาษา JavaScript", image: "js.png" },
];

function Sidebar({ page, setPage, collapsed, setCollapsed }) {
    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    const renderMenu = (menu) => (
        <button
            key={menu.id}
            type="button"
            className={`cs-menu ${page === menu.id ? "is-active" : ""}`}
            onClick={() => setPage(menu.id)}
            title={menu.label}
            aria-label={menu.label}
            aria-current={page === menu.id ? "page" : undefined}
        >
            <span
                className={`cs-icon cs-icon-${menu.id}`}
                aria-hidden="true"
            >
                {menu.image ? (
                    <img
                        src={`/assets/icon/sidbar/${menu.image}`}
                        alt=""
                    />
                ) : (
                    menu.symbol
                )}
            </span>

            <span className="cs-label">{menu.label}</span>

            <span className="cs-menu-arrow" aria-hidden="true">
                ›
            </span>
        </button>
    );

    return (
        <aside
            className={`cs-sidebar ${collapsed ? "is-collapsed" : ""}`}
            aria-label="เมนูผู้ดูแลระบบ"
        >
            <style>{sidebarCss}</style>

            <header className="cs-brand">
                <button
                    type="button"
                    className="cs-logo"
                    onClick={() => setCollapsed(!collapsed)}
                    aria-label={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
                    title={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
                    aria-expanded={!collapsed}
                    aria-controls="admin-sidebar-navigation"
                >
                    A
                </button>

                <div className="cs-brand-copy">
                    <strong>Admin</strong>
                    <span>Coding Learning</span>
                </div>

                <span className="cs-brand-mark" aria-hidden="true">
                    ✧
                </span>
            </header>

            <nav
                className="cs-navigation"
                id="admin-sidebar-navigation"
                aria-label="หน้าจัดการ"
            >
                <section className="cs-section" aria-label="เมนูหลัก">
                    <h2 className="cs-heading">
                        <i aria-hidden="true" />
                        <span>เมนูหลัก</span>
                    </h2>

                    <div className="cs-menu-list">
                        {mainMenus.map(renderMenu)}
                    </div>
                </section>

                <div className="cs-divider" />

                <section
                    className="cs-section"
                    aria-label="ข้อมูลแต่ละภาษา"
                >
                    <h2 className="cs-heading">
                        <i aria-hidden="true" />
                        <span>ข้อมูลภาษา</span>
                    </h2>

                    <div className="cs-menu-list">
                        {languageMenus.map(renderMenu)}
                    </div>
                </section>
            </nav>

            <footer className="cs-footer">
                <button
                    type="button"
                    className="cs-menu cs-logout"
                    onClick={handleLogout}
                    title="ออกจากระบบ"
                    aria-label="ออกจากระบบ"
                >
                    <span className="cs-icon" aria-hidden="true">
                        ↪
                    </span>

                    <span className="cs-label">ออกจากระบบ</span>
                </button>
            </footer>
        </aside>
    );
}

const sidebarCss = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600&display=swap');

.cs-sidebar,
.cs-sidebar * {
    box-sizing: border-box;
    font-family: 'Prompt', sans-serif;
}

.cs-sidebar {
    --cs-ink: #2c2842;
    --cs-muted: #807b9c;
    --cs-accent: #7d63e8;

    --cs-line: rgba(255, 255, 255, .75);
    --cs-glass: rgba(255, 255, 255, .48);
    --cs-soft: rgba(255, 255, 255, .36);
    --cs-active: rgba(255, 255, 255, .8);
    --cs-icon: rgba(255, 255, 255, .62);
    --cs-danger: #b34765;

    position: sticky;
    top: 0;
    z-index: 40;

    display: flex;
    flex-direction: column;
    flex-shrink: 0;

    width: 282px;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;

    color: var(--cs-ink);
    border-right: 1px solid var(--cs-line);

    background:
        radial-gradient(
            circle at 5% 8%,
            #c8baf85c,
            transparent 45%
        ),
        radial-gradient(
            circle at 10% 95%,
            #ffd4bf80,
            transparent 48%
        ),
        linear-gradient(
            160deg,
            #eeebf8e6,
            #f5eaf3e6 60%,
            #fbe5dae6
        );

    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);

    box-shadow: 6px 0 28px #6450860a;

    transition:
        width .3s cubic-bezier(.22, 1, .36, 1);
}

/* โหมดกลางคืน: ใช้ data-theme เดียวกับแดชบอร์ด */
html[data-theme="dark"] .cs-sidebar {
    --cs-ink: #eee8fa;
    --cs-muted: #b3a8cc;
    --cs-accent: #bba5ff;

    --cs-line: rgba(244, 232, 255, .12);
    --cs-glass: rgba(54, 43, 76, .62);
    --cs-soft: rgba(246, 231, 255, .04);
    --cs-active: rgba(185, 158, 241, .15);
    --cs-icon: rgba(246, 231, 255, .09);
    --cs-danger: #f3a3b6;

    background:
        radial-gradient(
            circle at 0 0,
            #60439055,
            transparent 50%
        ),
        radial-gradient(
            circle at 0 100%,
            #89504b40,
            transparent 50%
        ),
        linear-gradient(
            160deg,
            #252035f5,
            #32263cf5 65%,
            #3b2b32f5
        );

    color-scheme: dark;
}

.cs-sidebar button {
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
}

.cs-sidebar button:focus-visible {
    outline: 3px solid var(--cs-accent);
    outline-offset: 2px;
}

/* ส่วนแบรนด์ */
.cs-brand {
    display: flex;
    align-items: center;
    gap: 13px;

    min-height: 100px;
    padding: 22px 20px;
    flex-shrink: 0;

    border-bottom: 1px solid var(--cs-line);
}

.cs-logo {
    display: grid;
    place-items: center;
    flex-shrink: 0;

    width: 46px;
    height: 46px;

    border: 1px solid #ffffff65;
    border-radius: 16px;

    background: linear-gradient(
        135deg,
        #a18af4,
        #7356da
    );

    color: #fff;
    font-size: 25px !important;
    font-weight: 600 !important;

    box-shadow: 0 7px 20px #7d63e82b;
    transition: transform .2s;
}

.cs-logo:hover {
    transform: translateY(-2px) rotate(-4deg);
}

.cs-logo:active {
    transform: scale(.95);
}

.cs-brand-copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
}

.cs-brand-copy strong {
    font-size: 23px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -.6px;
}

.cs-brand-copy span {
    font-size: 11px;
    color: var(--cs-muted);
    white-space: nowrap;
}

.cs-brand-mark {
    margin-left: auto;
    color: var(--cs-accent);
    font-size: 24px;
}

/* พื้นที่เมนู */
.cs-navigation {
    flex: 1;
    min-height: 0;

    overflow-y: auto;
    overflow-x: hidden;

    padding: 23px 13px;

    scrollbar-width: thin;
    scrollbar-color: var(--cs-accent) transparent;
}

.cs-heading {
    display: flex;
    align-items: center;
    gap: 9px;

    margin: 0 12px 12px;
    min-height: 18px;

    color: var(--cs-muted);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: .4px;
}

.cs-heading i {
    width: 6px;
    height: 6px;
    flex-shrink: 0;

    border-radius: 2px;
    background: var(--cs-accent);
    transform: rotate(45deg);
}

.cs-menu-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

/* ปุ่มเมนู */
.cs-menu {
    position: relative;

    display: flex;
    align-items: center;
    gap: 10px;

    min-height: 53px;
    width: 100%;
    padding: 7px 10px;

    border: 1px solid transparent;
    border-radius: 17px;

    background: var(--cs-soft);
    color: var(--cs-muted);
    text-align: left;

    transition:
        background .2s,
        color .2s,
        transform .2s,
        box-shadow .2s;
}

.cs-menu:hover {
    background: var(--cs-glass);
    color: var(--cs-ink);
    transform: translateX(2px);
}

.cs-menu:active {
    transform: scale(.98);
}

.cs-menu.is-active {
    color: var(--cs-accent);
    background: var(--cs-active);
    border-color: var(--cs-line);

    box-shadow: 0 5px 18px #6d519b0b;
}

.cs-menu.is-active::before {
    content: '';
    position: absolute;

    left: -1px;
    top: 17px;
    bottom: 17px;

    width: 3px;
    border-radius: 0 4px 4px 0;

    background: var(--cs-accent);
}

/* กรอบไอคอน */
.cs-icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;

    width: 36px;
    height: 36px;

    border-radius: 12px;
    border: 1px solid var(--cs-line);

    background: var(--cs-icon);
    color: var(--cs-accent);
    font-size: 22px;

    transition: transform .2s;
}

.cs-icon img {
    display: block;
    width: 20px;
    height: 20px;
    object-fit: contain;
}

.cs-menu:hover .cs-icon {
    transform: translateY(-1px);
}

.cs-menu.is-active .cs-icon {
    background: #bda8f42b;
}

.cs-icon-html {
    background: #ffb68c30;
}

.cs-icon-css {
    background: #bda8f430;
}

.cs-icon-javascript {
    background: #f5d47635;
}

.cs-label {
    flex: 1;
    min-width: 0;

    font-size: 12.5px;
    font-weight: 400;
    line-height: 1.65;
    white-space: normal;
}

.cs-menu.is-active .cs-label {
    font-weight: 500;
}

.cs-menu-arrow {
    font-size: 20px;
    opacity: 0;

    transform: translateX(-3px);
    transition: opacity .2s, transform .2s;
}

.cs-menu:hover .cs-menu-arrow,
.cs-menu.is-active .cs-menu-arrow {
    opacity: 1;
    transform: translateX(0);
}

.cs-divider {
    height: 1px;
    margin: 22px 10px;
    background: var(--cs-line);
}

/* ออกจากระบบ */
.cs-footer {
    flex-shrink: 0;
    border-top: 1px solid var(--cs-line);
    padding: 13px;
    background: var(--cs-soft);
}

.cs-logout:hover {
    color: var(--cs-danger);
    background: #e889a015;
}

.cs-logout .cs-icon {
    color: var(--cs-danger);
    background: #e889a015;
}

/* ย่อ Sidebar */
.cs-sidebar.is-collapsed {
    width: 82px;
}

.cs-sidebar.is-collapsed .cs-brand {
    padding: 22px 0;
    justify-content: center;
}

.cs-sidebar.is-collapsed .cs-brand-copy,
.cs-sidebar.is-collapsed .cs-brand-mark,
.cs-sidebar.is-collapsed .cs-label,
.cs-sidebar.is-collapsed .cs-menu-arrow,
.cs-sidebar.is-collapsed .cs-heading span {
    display: none;
}

.cs-sidebar.is-collapsed .cs-navigation {
    padding: 23px 10px;
}

.cs-sidebar.is-collapsed .cs-menu {
    justify-content: center;
    padding: 7px 0;
}

.cs-sidebar.is-collapsed .cs-heading {
    justify-content: center;
    margin: 0 0 12px;
}

.cs-sidebar.is-collapsed .cs-footer {
    padding: 13px 10px;
}

/* Tablet */
@media (max-width: 900px) and (min-width: 641px) {
    .cs-sidebar:not(.is-collapsed) {
        width: 250px;
    }

    .cs-brand {
        padding-inline: 16px;
    }

    .cs-navigation {
        padding-inline: 10px;
    }
}

/* Mobile: แสดงเป็นแถบไอคอนเพื่อเหลือพื้นที่ให้เนื้อหา */
@media (max-width: 640px) {
    .cs-sidebar {
        width: 72px;
    }

    .cs-brand {
        padding: 18px 0;
        justify-content: center;
        min-height: 86px;
    }

    .cs-brand-copy,
    .cs-brand-mark,
    .cs-label,
    .cs-menu-arrow,
    .cs-heading span {
        display: none;
    }

    .cs-navigation {
        padding: 18px 8px;
    }

    .cs-menu {
        justify-content: center;
        padding: 7px 0;
    }

    .cs-heading {
        justify-content: center;
        margin: 0 0 12px;
    }

    .cs-footer {
        padding: 12px 8px;
    }

    .cs-sidebar.is-collapsed {
        width: 72px;
    }
}

/* เคารพการตั้งค่าลดการเคลื่อนไหวของผู้ใช้ */
@media (prefers-reduced-motion: reduce) {
    .cs-sidebar,
    .cs-sidebar * {
        transition: none !important;
    }
}
`;

export default Sidebar;