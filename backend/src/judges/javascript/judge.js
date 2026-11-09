const { parseJavaScript } = require("./parser");
const { runRule } = require("./rules");
const { marker, locate } = require("../diagnostics");
const AI_INSTRUCTIONS = `คุณเป็นติวเตอร์สอน JavaScript สำหรับผู้เริ่มต้น
ตอบเป็นภาษาไทย ใช้ภาษาที่เข้าใจง่ายและกระชับ
อธิบายเฉพาะข้อผิดพลาดที่ระบบตรวจพบ ห้ามสร้างเงื่อนไขใหม่
ห้ามกล่าวว่าผู้เรียนผิดในส่วนที่ระบบไม่ได้ตรวจพบ
ไม่เฉลยโค้ดคำตอบทั้งหมด ไม่แนะนำเนื้อหาเกินจากข้อผิดพลาดที่ได้รับ
จัดคำตอบเป็นหัวข้อ: 1. สรุปผล 2. ข้อผิดพลาด 3. สาเหตุ 4. คำแนะนำ 5. สิ่งที่ควรตรวจสอบ`;
function limit(value, max) {
    const text = String(value ?? "");
    return text.length > max ? text.slice(0, max) + "\n[ข้อความส่วนที่เหลือถูกตัดออก]" : text;
}
function prompt(code, errors, passed, total, syntax = false) {
    const messages = errors.map((error, index) => `${index + 1}. ${typeof error === "string" ? error : error.message}`).join("\n");
    return `${AI_INSTRUCTIONS}\nประเภท: JavaScript ${syntax ? "Syntax Error" : "Rule Validation"}\nโค้ดผู้เรียน:\n${limit(code, 1500)}\nผลตรวจ: ผ่าน ${passed}/${total} เงื่อนไข\nข้อผิดพลาด:\n${limit(messages, 1000)}\nอธิบายเฉพาะข้อผิดพลาดข้างต้นโดยไม่เฉลยโค้ดคำตอบทั้งหมด`;
}
async function judgeJavaScript(code, testCases = [], context = {}) {
    const maxScore = 5;
    const parsed = parseJavaScript(code);
    const syntaxError = parsed.success ? null : { message: parsed.error, ...parsed.location };
    const root = parsed.ast;
    if (syntaxError) {
        const message = String(syntaxError.message || "JavaScript Syntax Error");
        const errors = [{ type: "syntax_error", message }];
        const diagnostic = marker(code, syntaxError.line, syntaxError.column, message, "syntax");
        return { success: false, score: 0, maxScore, errors, diagnostics: diagnostic ? [diagnostic] : [],
            totalConditions: testCases.length, passedConditions: 0, failedConditions: testCases.length,
            aiFeedback: "", aiPrompt: prompt(code, errors, 0, testCases.length, true) };
    }
    const errors = [], diagnostics = [];
    let passedConditions = 0, failedConditions = 0;
    for (const testCase of testCases) {
        const ruleType = testCase.rule_data?.check;
        let result;
        try { result = runRule(ruleType, root, testCase.rule_data); }
        catch (error) { console.error("Rule Error:", ruleType, error); result = { passed: false }; }
        const passed = Boolean(result?.passed);
        const message = testCase.error_message || result?.message || "ไม่ผ่านเงื่อนไขที่กำหนด";
        if (passed) passedConditions++;
        else {
            failedConditions++;
            errors.push({ testCaseId: testCase.id ?? null, ruleType, message });
            diagnostics.push(...locate("javascript", root, code, testCase.rule_data || {}, message));
        }
    }
    const totalConditions = passedConditions + failedConditions;
    const success = failedConditions === 0;
    const score = success ? maxScore : totalConditions > 0 ? Number(((passedConditions / totalConditions) * maxScore).toFixed(2)) : 0;
    return { success, score, maxScore, errors, diagnostics,
        ...(success ? { message: "Passed" } : {}), totalConditions, passedConditions, failedConditions,
        aiFeedback: "", aiPrompt: success ? null : prompt(code, errors, passedConditions, totalConditions) };
}
module.exports = { judgeJavaScript };
