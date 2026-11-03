
const parser = require("./parser");
const rules = require("./rules");

// ==========================================
// 1. AI FEEDBACK INSTRUCTIONS
// ==========================================

const AI_INSTRUCTIONS = `
คุณเป็นติวเตอร์สอน CSS สำหรับผู้เริ่มต้น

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
// 3. BUILD AI PROMPT
// ==========================================

function buildAIPrompt(
    code,
    errors,
    passedConditions,
    totalConditions
) {
    const errorList = errors
        .map((error, index) => {
            return (
                `${index + 1}. ` +
                cleanErrorMessage(error)
            );
        })
        .join("\n");

    return `
${AI_INSTRUCTIONS}

ประเภท: CSS Rule Validation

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

function buildSyntaxErrorPrompt(code) {
    return `
${AI_INSTRUCTIONS}

ประเภท: CSS Syntax Error

โค้ดผู้เรียน:
${limitText(code, MAX_CODE_LENGTH)}

ข้อผิดพลาด:
CSS Syntax Error

อธิบายว่าผู้เรียนควรตรวจสอบไวยากรณ์ CSS
เช่น วงเล็บปีกกา เครื่องหมายโคลอน
และเครื่องหมายอัฒภาค

ไม่ต้องเฉลยโค้ดคำตอบทั้งหมด
`.trim();
}

// ==========================================
// 4. CSS RULE ENGINE
// ==========================================

async function check(
    code,
    testCases = [],
    context = {}
) {
    const maxScore = 5;

    // ======================================
    // ตรวจสอบ Syntax
    // ======================================

    const root = parser.parse(code);

    if (!root) {
        return {
            success: false,
            score: 0,
            maxScore,
            errors: ["CSS Syntax Error"],
            totalConditions: testCases.length,
            passedConditions: 0,
            failedConditions: testCases.length,
            aiFeedback: "",
            aiPrompt: buildSyntaxErrorPrompt(code)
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

        const rule = rules[ruleType];

        if (typeof rule !== "function") {
            console.warn(
                "Unknown CSS rule:",
                ruleType
            );

            continue;
        }

        let passed = false;

        try {
            passed = Boolean(
                rule(
                    root,
                    code,
                    testCase.rule_data
                )
            );
        } catch (error) {
            console.error(
                "CSS Rule Error:",
                ruleType,
                error
            );

            passed = false;
        }

        if (passed) {
            passedConditions++;
        } else {
            failedConditions++;

            errors.push(
                testCase.error_message ||
                "ไม่ผ่านเงื่อนไขที่กำหนด"
            );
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

    const aiPrompt = buildAIPrompt(
        code,
        errors,
        passedConditions,
        totalConditions
    );

    // ไม่เรียก AI ภายใน Judge
    // ส่ง Prompt ให้ Controller
    // เพื่อเข้าคิว AI ภายหลัง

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
// 5. EXPORT
// ==========================================

module.exports = {
    check
};
