import { Link } from "react-router-dom";

/* โค้ดที่ถูก "พิมพ์" เป็นพื้นหลัง (HTML + CSS) — แก้ข้อความได้ที่นี่
   ถ้าเพิ่ม/ลดบรรทัด ต้องแก้ keyframes asl1..asl15 ใน CSS ด้านล่างให้ตรงกัน */
const codeLines = [
    "<span class=\"as-k\">&lt;header</span> <span class=\"as-f\">class</span>=<span class=\"as-s\">\"nav\"</span><span class=\"as-k\">&gt;</span>",
    "  <span class=\"as-k\">&lt;a</span> <span class=\"as-f\">class</span>=<span class=\"as-s\">\"logo\"</span><span class=\"as-k\">&gt;</span>Kodivana<span class=\"as-k\">&lt;/a&gt;</span>",
    "  <span class=\"as-k\">&lt;h1</span> <span class=\"as-f\">class</span>=<span class=\"as-s\">\"title\"</span><span class=\"as-k\">&gt;</span>Learn to code<span class=\"as-k\">&lt;/h1&gt;</span>",
    "  <span class=\"as-k\">&lt;p&gt;</span>Practice HTML and CSS<span class=\"as-k\">&lt;/p&gt;</span>",
    "  <span class=\"as-k\">&lt;button</span> <span class=\"as-f\">class</span>=<span class=\"as-s\">\"btn\"</span><span class=\"as-k\">&gt;</span>Start<span class=\"as-k\">&lt;/button&gt;</span>",
    "<span class=\"as-k\">&lt;/header&gt;</span>",
    "<span class=\"as-k\">.nav</span> {",
    "  <span class=\"as-f\">display</span>: <span class=\"as-s\">flex</span>;",
    "  <span class=\"as-f\">background</span>: <span class=\"as-s\">rgba</span>(<span class=\"as-n\">255</span>,<span class=\"as-n\">255</span>,<span class=\"as-n\">255</span>,<span class=\"as-n\">.1</span>);",
    "  <span class=\"as-f\">backdrop-filter</span>: <span class=\"as-s\">blur</span>(<span class=\"as-n\">16px</span>);",
    "  <span class=\"as-f\">border-radius</span>: <span class=\"as-n\">24px</span>;",
    "}",
    "<span class=\"as-k\">.btn:hover</span> {",
    "  <span class=\"as-f\">transform</span>: <span class=\"as-s\">translateY</span>(<span class=\"as-n\">-2px</span>);",
    "}"
];

/* แท็บสลับ เข้าสู่ระบบ / สมัครสมาชิก (ใช้ Link สลับหน้า) */
export function AuthTabs({ active }) {
    return (
        <div className="as-tabs">
            {active === "login" ? (
                <span className="as-tab on" aria-current="page">เข้าสู่ระบบ</span>
            ) : (
                <Link className="as-tab" to="/login">เข้าสู่ระบบ</Link>
            )}
            {active === "register" ? (
                <span className="as-tab on" aria-current="page">สมัครสมาชิก</span>
            ) : (
                <Link className="as-tab" to="/register">สมัครสมาชิก</Link>
            )}
        </div>
    );
}

/* โครงหน้า: พื้นหลังโค้ดพิมพ์เอง + โลโก้ + ปุ่มกลับหน้าแรก + จัดฟอร์มไว้ฝั่งขวา */
export default function AuthShell({ isDark = false, children }) {
    return (
        <div className={`as ${isDark ? "dark" : ""}`}>
            <style>{css}</style>

            <div className="as-bg" aria-hidden="true">
                <div className="as-glow" />
                <div className="as-win">
                    <div className="as-bar">
                        <i /><i /><i />
                        <span>index.html · style.css</span>
                    </div>
                    <div className="as-code">
                        {codeLines.map((html, index) => (
                            <div className="as-ln" key={index}>
                                <span
                                    className="as-t"
                                    style={{ animationName: `asl${index + 1}` }}
                                    dangerouslySetInnerHTML={{ __html: html }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <header className="as-top">
                <Link className="as-brand" to="/" aria-label="Kodivana หน้าหลัก">
                    <span className="as-mark">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />
                        </svg>
                    </span>
                    <b>Kodivana</b>
                </Link>

                <Link className="as-back" to="/">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M19 12H5m6 6-6-6 6-6" />
                    </svg>
                    <span>กลับหน้าแรก</span>
                </Link>
            </header>

            <main className="as-main">{children}</main>
        </div>
    );
}

const css = `
.as{position:relative;min-height:100vh;min-height:100svh;overflow:hidden;color:#fff;font-family:'Prompt',sans-serif;font-size:14px;line-height:1.6;
  background:radial-gradient(ellipse at 75% 85%,rgba(255,214,150,.55),transparent 32%),linear-gradient(163deg,#16408f 0%,#2a62c8 48%,#6f9fe0 100%)}
.as.dark{background:radial-gradient(ellipse at 15% 100%,rgba(249,115,22,.55),transparent 45%),radial-gradient(ellipse at 90% 8%,rgba(217,70,239,.5),transparent 45%),linear-gradient(160deg,#12041f,#2a0b45 55%,#4a1250)}
.as,.as *{box-sizing:border-box}
.as a{color:inherit;text-decoration:none}
.as-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.as-glow{position:absolute;left:-6%;top:12%;width:60vw;height:60vw;max-width:820px;max-height:820px;border-radius:50%;background:radial-gradient(circle,rgba(124,92,255,.5),transparent 65%);filter:blur(30px)}
.as-win{position:absolute;left:-2vw;top:50%;width:min(780px,58vw);transform:translateY(-50%) perspective(1500px) rotateY(16deg) rotateX(5deg);border-radius:22px;background:rgba(12,28,86,.5);border:1px solid rgba(255,255,255,.22);box-shadow:0 40px 110px rgba(0,0,0,.45);overflow:hidden}
.as.dark .as-win{background:rgba(32,12,64,.6);box-shadow:0 40px 110px rgba(0,0,0,.55)}
.as-bar{display:flex;align-items:center;gap:7px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.12)}
.as-bar i{width:11px;height:11px;border-radius:50%;background:#ff7aa8}
.as-bar i:nth-child(2){background:#ffd479}.as-bar i:nth-child(3){background:#7af0c0}
.as-bar span{margin-left:12px;font:12px ui-monospace,Menlo,Consolas,monospace;color:#d3c8f0}
.as-code{padding:20px 26px 28px;font:clamp(13px,1.15vw,17px)/2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#efe6ff;counter-reset:n;min-height:calc(15 * 2em + 48px)}
.as-ln{display:flex;gap:20px;counter-increment:n;white-space:pre}
.as-ln::before{content:counter(n);width:1.4em;text-align:right;color:rgba(255,255,255,.28);flex:none}
.as-t{display:block;flex:none;width:0;overflow:hidden;white-space:pre;border-right:2px solid transparent;animation-duration:48s;animation-iteration-count:infinite;animation-timing-function:linear}
.as-k{color:#ff7ac6}.as-f{color:#5ee0ff}.as-s{color:#ffd479}.as-n{color:#8dffb8}
@keyframes asl1{0%,2.042%{width:0;border-color:transparent}2.083%{width:0;border-color:#fff;animation-timing-function:steps(20,end)}5.208%{width:20ch;border-color:#fff;animation-timing-function:linear}5.250%{width:20ch;border-color:transparent}91.667%{width:20ch;border-color:transparent;animation-timing-function:steps(20,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl2{0%,6.208%{width:0;border-color:transparent}6.250%{width:0;border-color:#fff;animation-timing-function:steps(30,end)}10.938%{width:30ch;border-color:#fff;animation-timing-function:linear}10.979%{width:30ch;border-color:transparent}91.667%{width:30ch;border-color:transparent;animation-timing-function:steps(30,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl3{0%,11.938%{width:0;border-color:transparent}11.979%{width:0;border-color:#fff;animation-timing-function:steps(38,end)}17.917%{width:38ch;border-color:#fff;animation-timing-function:linear}17.958%{width:38ch;border-color:transparent}91.667%{width:38ch;border-color:transparent;animation-timing-function:steps(38,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl4{0%,18.917%{width:0;border-color:transparent}18.958%{width:0;border-color:#fff;animation-timing-function:steps(30,end)}23.646%{width:30ch;border-color:#fff;animation-timing-function:linear}23.687%{width:30ch;border-color:transparent}91.667%{width:30ch;border-color:transparent;animation-timing-function:steps(30,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl5{0%,24.646%{width:0;border-color:transparent}24.688%{width:0;border-color:#fff;animation-timing-function:steps(36,end)}30.312%{width:36ch;border-color:#fff;animation-timing-function:linear}30.354%{width:36ch;border-color:transparent}91.667%{width:36ch;border-color:transparent;animation-timing-function:steps(36,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl6{0%,31.312%{width:0;border-color:transparent}31.354%{width:0;border-color:#fff;animation-timing-function:steps(9,end)}32.760%{width:9ch;border-color:#fff;animation-timing-function:linear}32.802%{width:9ch;border-color:transparent}91.667%{width:9ch;border-color:transparent;animation-timing-function:steps(9,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl7{0%,35.635%{width:0;border-color:transparent}35.677%{width:0;border-color:#fff;animation-timing-function:steps(6,end)}36.615%{width:6ch;border-color:#fff;animation-timing-function:linear}36.656%{width:6ch;border-color:transparent}91.667%{width:6ch;border-color:transparent;animation-timing-function:steps(6,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl8{0%,37.615%{width:0;border-color:transparent}37.656%{width:0;border-color:#fff;animation-timing-function:steps(16,end)}40.156%{width:16ch;border-color:#fff;animation-timing-function:linear}40.198%{width:16ch;border-color:transparent}91.667%{width:16ch;border-color:transparent;animation-timing-function:steps(16,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl9{0%,41.156%{width:0;border-color:transparent}41.198%{width:0;border-color:#fff;animation-timing-function:steps(35,end)}46.667%{width:35ch;border-color:#fff;animation-timing-function:linear}46.708%{width:35ch;border-color:transparent}91.667%{width:35ch;border-color:transparent;animation-timing-function:steps(35,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl10{0%,47.667%{width:0;border-color:transparent}47.708%{width:0;border-color:#fff;animation-timing-function:steps(30,end)}52.396%{width:30ch;border-color:#fff;animation-timing-function:linear}52.437%{width:30ch;border-color:transparent}91.667%{width:30ch;border-color:transparent;animation-timing-function:steps(30,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl11{0%,53.396%{width:0;border-color:transparent}53.437%{width:0;border-color:#fff;animation-timing-function:steps(22,end)}56.875%{width:22ch;border-color:#fff;animation-timing-function:linear}56.917%{width:22ch;border-color:transparent}91.667%{width:22ch;border-color:transparent;animation-timing-function:steps(22,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl12{0%,57.875%{width:0;border-color:transparent}57.917%{width:0;border-color:#fff;animation-timing-function:steps(1,end)}58.073%{width:1ch;border-color:#fff;animation-timing-function:linear}58.115%{width:1ch;border-color:transparent}91.667%{width:1ch;border-color:transparent;animation-timing-function:steps(1,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl13{0%,59.073%{width:0;border-color:transparent}59.115%{width:0;border-color:#fff;animation-timing-function:steps(12,end)}60.990%{width:12ch;border-color:#fff;animation-timing-function:linear}61.031%{width:12ch;border-color:transparent}91.667%{width:12ch;border-color:transparent;animation-timing-function:steps(12,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl14{0%,61.990%{width:0;border-color:transparent}62.031%{width:0;border-color:#fff;animation-timing-function:steps(30,end)}66.719%{width:30ch;border-color:#fff;animation-timing-function:linear}66.760%{width:30ch;border-color:transparent}91.667%{width:30ch;border-color:transparent;animation-timing-function:steps(30,end)}95.833%,100%{width:0;border-color:transparent}}
@keyframes asl15{0%,67.719%{width:0;border-color:transparent}67.760%{width:0;border-color:#fff;animation-timing-function:steps(1,end)}67.917%{width:1ch;border-color:#fff;animation-timing-function:linear}67.958%{width:1ch;border-color:transparent}91.667%{width:1ch;border-color:transparent;animation-timing-function:steps(1,end)}95.833%,100%{width:0;border-color:transparent}}
.as-top{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;padding:16px clamp(16px,3vw,36px)}
.as-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:20px}
.as-mark{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#38bdf8,#7c5cff)}
.as-back{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:999px;font-size:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:background .25s,transform .25s}
.as-back:hover{background:rgba(255,255,255,.2)}
.as-back:active{transform:scale(.96)}
.as a:focus-visible{outline:2px solid #ffe68a;outline-offset:3px}
.as-main{position:relative;z-index:1;min-height:100svh;display:flex;align-items:center;justify-content:flex-end;padding:76px clamp(16px,7vw,120px) 20px}
.as-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin-bottom:14px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16)}
.as-tab{padding:8px;border-radius:999px;text-align:center;font-weight:500;font-size:14px;color:#fff;opacity:.8;transition:background .3s,opacity .3s}
.as-tab:hover{opacity:1;background:rgba(255,255,255,.1)}
.as-tab.on{background:rgba(255,255,255,.92);color:#3a0f5e;opacity:1;text-shadow:none}
@media (max-width:980px){.as-main{justify-content:center}.as-win{opacity:.5}}
@media (max-width:640px){.as-brand b{display:none}}
@media (prefers-reduced-motion:reduce){.as *{transition:none!important}.as-t{animation:none!important;width:auto;border-color:transparent}}
`;
