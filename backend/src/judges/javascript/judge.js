
const { parseJavaScript } = require("./parser");
const { runRule } = require("./rules");

// ==========================================
// 1. AI FEEDBACK INSTRUCTIONS
// ==========================================

const AI_INSTRUCTIONS = `
คุณเป็นติวเตอร์สอน JavaScript สำหรับผู้เริ่มต้น

หน้าที่ของคุณคืออธิบายข้อผิดพลาดจากการตรวจโค้ด
และแนะนำวิธีแก้ไขเพื่อให้ผู้เรียนเข้าใจด้วยตนเอง

ข้อกำหนด:
- ตอบเป็นภาษาไทย
- ใช้ภาษาที่เข้าใจง่ายและกระชับ
- อธิบายเฉพาะข้อผิดพลาดที่ระบบตรวจพบ
- ห้ามสร้างเงื่อนไขการตรวจใหม่
- ห้ามกล่าวว่าผู้เรียนผิดในส่วนที่ระบบไม่ได้ตรวจพบ
- ไม่เฉลยโค้ดคำตอบทั้งหมด
- ไม่แนะนำเนื้อหาที่เกินจากข้อผิดพลาดที่ได้รับ
- สามารถใช้คำศัพท์ JavaScript เช่น const, let, function, if, else และ return ได้

จัดคำตอบเป็นหัวข้อดังนี้:
1. สรุปผล
2. ข้อผิดพลาด
3. สาเหตุ
4. คำแนะนำ
5. สิ่งที่ควรตรวจสอบ
`.trim();

const MAX_CODE_LENGTH = 1500;
const MAX_ERROR_LENGTH = 1000;

// ==========================================
// 2. TEXT HELPERS
// ==========================================

function limitText(value, maxLength) {
    const text = String(value ?? "");

    if (text.length <= maxLength) {
        return text;
    }

    return (
        text.slice(0, maxLength) +
        "\n[ข้อความส่วนที่เหลือถูกตัดออก]"
    );
}

function cleanErrorMessage(value) {
    return String(value ?? "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

// ==========================================
// 3. BUILD SYNTAX ERROR PROMPT
// ==========================================

function buildSyntaxErrorPrompt(
    code,
    syntaxError
) {
    return `
${AI_INSTRUCTIONS}

ประเภท: JavaScript Syntax Error

โค้ดผู้เรียน:
${limitText(code, MAX_CODE_LENGTH)}

ข้อผิดพลาดจาก Parser:
${limitText(syntaxError, MAX_ERROR_LENGTH)}

อธิบายสาเหตุของ Syntax Error ข้างต้น
และแนะนำสิ่งที่ผู้เรียนควรตรวจสอบ

ไม่ต้องเฉลยโค้ดคำตอบทั้งหมด
`.trim();
}

// ==========================================
// 4. BUILD RULE VALIDATION PROMPT
// ==========================================

function buildRuleValidationPrompt(
    code,
    errors,
    passedConditions,
    totalConditions
) {
    const errorList = errors
        .map((error, index) => {
            return (
                `${index + 1}. ` +
                `${error.ruleType}: ` +
                cleanErrorMessage(error.message)
            );
        })
        .join("\n");

    return `
${AI_INSTRUCTIONS}

ประเภท: JavaScript Rule Validation

โค้ดผู้เรียน:
${limitText(code, MAX_CODE_LENGTH)}

ผลตรวจ:
ผ่าน ${passedConditions}/${totalConditions} เงื่อนไข
ไม่ผ่าน ${errors.length} เงื่อนไข

ข้อผิดพลาด:
${limitText(errorList, MAX_ERROR_LENGTH)}

อธิบายเฉพาะข้อผิดพลาดข้างต้น
พร้อมคำแนะนำในการแก้ไข
โดยไม่เฉลยคำตอบทั้งหมด
`.trim();
}

// ==========================================
// 5. JAVASCRIPT RULE ENGINE
// ==========================================

async function judgeJavaScript(
    code,
    testCases = [],
    context = {}
) {
    const maxScore = 5;

    // ======================================
    // ตรวจสอบ JavaScript Syntax
    // ======================================

    const parsed = parseJavaScript(code);

    if (!parsed.success) {
        const syntaxError = String(
            parsed.error || "JavaScript Syntax Error"
        );

        const aiPrompt = buildSyntaxErrorPrompt(
            code,
            syntaxError
        );

        return {
            success: false,
            score: 0,
            maxScore,

            errors: [
                {
                    type: "syntax_error",
                    message: syntaxError
                }
            ],

            totalConditions: testCases.length,
            passedConditions: 0,
            failedConditions: testCases.length,

            aiFeedback: "",
            aiPrompt
        };
    }

    // ======================================
    // ตรวจสอบ Test Cases
    // ======================================

    const errors = [];

    let passedConditions = 0;
    let failedConditions = 0;

    for (const testCase of testCases) {
        const ruleType =
            testCase.rule_data?.check;

        let result;

        try {
            result = runRule(
                ruleType,
                parsed.ast,
                testCase.rule_data
            );
        } catch (error) {
            console.error(
                "JavaScript Rule Error:",
                ruleType,
                error
            );

            result = {
                passed: false,
                message:
                    testCase.error_message ||
                    "ไม่สามารถตรวจสอบเงื่อนไขนี้ได้"
            };
        }

        if (result?.passed) {
            passedConditions++;
        } else {
            failedConditions++;

            errors.push({
                testCaseId: testCase.id ?? null,
                ruleType,

                message:
                    result?.message ||
                    testCase.error_message ||
                    "ไม่ผ่านเงื่อนไขที่กำหนด"
            });
        }
    }

    // ======================================
    // คำนวณคะแนน
    // ======================================

    const totalConditions =
        passedConditions + failedConditions;

    const score =
        totalConditions > 0
            ? Number(
                (
                    (passedConditions /
                        totalConditions) *
                    maxScore
                ).toFixed(2)
            )
            : 0;

    // ======================================
    // กรณีตรวจผ่านทั้งหมด
    // ======================================

    if (failedConditions === 0) {
        return {
            success: true,
            score: maxScore,
            maxScore,

            errors: [],
            message: "Passed",

            totalConditions,
            passedConditions,
            failedConditions,

            aiFeedback: "",
            aiPrompt: null
        };
    }

    // ======================================
    // กรณีตรวจไม่ผ่าน
    // ======================================

    const aiPrompt = buildRuleValidationPrompt(
        code,
        errors,
        passedConditions,
        totalConditions
    );

    // ไม่เรียก askAI() ภายใน Judge
    // Controller จะนำ aiPrompt
    // ไปส่งให้ระบบ AI Queue ภายหลัง

    return {
        success: false,
        score,
        maxScore,

        errors,

        totalConditions,
        passedConditions,
        failedConditions,

        aiFeedback: "",
        aiPrompt
    };
}

// ==========================================
// 6. EXPORT
// ==========================================

module.exports = {
    judgeJavaScript
};
