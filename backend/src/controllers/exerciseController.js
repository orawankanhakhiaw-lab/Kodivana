const pool = require("../config/db");

const htmlJudge = require("../judges/html/judge");
const cssJudge = require("../judges/css/judge");
const { judgeJavaScript } = require("../judges/javascript/judge");

const { askAI } = require("../services/aiService");


// =====================================================
// GET EXERCISE BY ID
// =====================================================

const getExerciseById = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT
                exercises.*,
                categories.name AS language
            FROM exercises
            JOIN lessons
                ON exercises.lesson_id = lessons.id
            JOIN categories
                ON lessons.category_id = categories.id
            WHERE exercises.id = $1
              AND exercises.is_published AND lessons.is_published AND categories.is_published
            `,
            [id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "ไม่พบแบบฝึกหัดหรือแบบฝึกหัดปิดให้บริการชั่วคราว"
            });

        }

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Database Error"
        });

    }

};


// =====================================================
// SUBMIT EXERCISE
// =====================================================

const submitExercise = async (req, res) => {

    try {

        const { id } = req.params;
        const { code } = req.body;


        // =================================================
        // 1. ดึงข้อมูล Exercise + Language
        // =================================================

        const exerciseResult = await pool.query(
            `
            SELECT
                exercises.id,
                exercises.lesson_id,
                exercises.question,
                categories.name AS language
            FROM exercises
            JOIN lessons
                ON exercises.lesson_id = lessons.id
            JOIN categories
                ON lessons.category_id = categories.id
            WHERE exercises.id = $1
              AND exercises.is_published AND lessons.is_published AND categories.is_published
            `,
            [id]
        );


        if (exerciseResult.rows.length === 0) {

            return res.status(404).json({
                message: "ไม่พบแบบฝึกหัดหรือแบบฝึกหัดปิดให้บริการชั่วคราว"
            });

        }


        const exercise = exerciseResult.rows[0];

        const language = exercise.language;


        // =================================================
        // 2. ดึง Test Cases ของ Exercise
        // =================================================

        const testCaseResult = await pool.query(
            `
            SELECT *
            FROM test_cases
            WHERE exercise_id = $1
            ORDER BY id
            `,
            [id]
        );


        const testCases = testCaseResult.rows;


        // =================================================
        // 3. Debug
        // =================================================

        console.log("=================================");
        console.log("Exercise ID:", id);
        console.log("Language:", language);

        console.log("Submitted Code:");
        console.log(code);

        console.log("Test Cases:");
        console.log(testCases);


        // =================================================
        // 4. เลือก Judge ตามภาษา
        // =================================================

        let result;


        if (language === "HTML") {

            console.log("Using HTML Judge");

            result = htmlJudge.check(
                code,
                testCases
            );

        }

        else if (language === "CSS") {

            console.log("Using CSS Judge");

            result = cssJudge.check(
                code,
                testCases
            );

        }

        else if (language === "JavaScript") {

            console.log("Using JavaScript Judge");

            result = judgeJavaScript(
                code,
                testCases
            );

        }

        else {

            return res.status(400).json({
                message: `ไม่รองรับภาษา: ${language}`
            });

        }


        // =================================================
        // 5. แสดงผล Judge
        // =================================================

        console.log("Validation Result:");
        console.log(result);

        console.log("=================================");


        // =================================================
        // 5.1 คำนวณคะแนนจากผล Judge
        // =================================================

        const totalConditions =
            Number(result.totalConditions) || 0;

        const passedConditions =
            Number(result.passedConditions) || 0;

        const failedConditions =
            Number(result.failedConditions) || 0;

        const maxScore = 5;

        let score = 0;

        if (totalConditions > 0) {

            score =
                (passedConditions / totalConditions) * maxScore;

            // ปัดคะแนนให้เหลือ 2 ตำแหน่ง
            score =
                Math.round((score + Number.EPSILON) * 100) / 100;
        }


        console.log("Score Information:");
        console.log("Total Conditions:", totalConditions);
        console.log("Passed Conditions:", passedConditions);
        console.log("Failed Conditions:", failedConditions);
        console.log("Score:", score);
        console.log("Max Score:", maxScore);
        console.log("=================================");


        // =================================================
        // บันทึก Code ล่าสุดของ Exercise
        // =================================================

        const userId = req.body.user_id;

        if (userId) {

            await pool.query(
                `
                INSERT INTO user_progress
                (
                    user_id,
                    lesson_id,
                    submitted_codes
                )
                VALUES
                (
                    $1,
                    $2,
                    jsonb_build_object(
                        $3::text,
                        $4::text
                    )
                )

                ON CONFLICT (user_id, lesson_id)
                DO UPDATE SET
                    submitted_codes =
                        jsonb_set(
                            COALESCE(
                                user_progress.submitted_codes,
                                '{}'::jsonb
                            ),
                            ARRAY[$3::text],
                            to_jsonb($4::text),
                            true
                        )
                `,
                [
                    userId,
                    exercise.lesson_id,
                    exercise.id,
                    code
                ]
            );

            console.log(
                "Latest Submitted Code Saved:",
                userId,
                exercise.lesson_id,
                exercise.id
            );

        }


        // =================================================
        // บันทึก Lesson Progress เมื่อ Exercise ผ่าน
        // =================================================

        if (result.success) {

            if (userId) {

                await pool.query(
                    `
                    UPDATE user_progress
                    SET
                        completed = true,
                        completed_at = NOW()
                    WHERE user_id = $1
                      AND lesson_id = $2
                    `,
                    [
                        userId,
                        exercise.lesson_id
                    ]
                );

                console.log(
                    "Lesson Progress Completed:",
                    userId,
                    exercise.lesson_id
                );

            }

        }


        // =================================================
        // 6. AI FEEDBACK
        // =================================================

        let aiFeedback = null;

        try {

            const judgeStatus = result.success
                ? "PASSED"
                : "FAILED";

            const judgeErrors = result.errors?.length > 0
                ? result.errors.map(error => {

                    if (typeof error === "string") {
                        return error;
                    }

                    return `
Rule: ${error.ruleType || "ไม่ระบุ"}
Test Case ID: ${error.testCaseId || "ไม่ระบุ"}
Message: ${error.message || "ไม่ระบุ"}
                    `.trim();

                }).join("\n\n")
                : "ไม่มีข้อผิดพลาด";


            const prompt = `
คุณคือ AI Tutor สำหรับแพลตฟอร์มเรียนเขียนโปรแกรม

หน้าที่ของคุณคือช่วยอธิบายผลการตรวจโค้ดให้นักเรียนเข้าใจ
โดยอ้างอิงจากผลการตรวจของ Judge เท่านั้น
และแนะนำแนวทางแก้ไขให้นักเรียนสามารถคิดและแก้ไขด้วยตัวเอง

==================================================
กฎสำคัญที่สุด
=============

1. ระบบ Judge เป็นผู้ตัดสินผลการตรวจโค้ดแต่เพียงผู้เดียว

2. AI Tutor ไม่มีสิทธิ์ตัดสินผลการตรวจใหม่ด้วยตัวเอง

3. ห้ามเปลี่ยนแปลง โต้แย้ง หรือคาดเดาผลของ Judge

4. ต้องอ้างอิงข้อมูลจาก Judge ที่ระบบส่งมาเท่านั้น

5. ห้ามสร้างข้อผิดพลาดเพิ่มเติมที่ Judge ไม่ได้รายงาน

6. ห้ามวิเคราะห์โค้ดของนักเรียนเพิ่มเติมเพื่อสร้างข้อผิดพลาดใหม่

7. ห้ามเดาว่าโจทย์เกี่ยวข้องกับหัวข้ออื่น
   หาก Judge ไม่ได้ระบุข้อมูลนั้น

8. ห้ามอ้างถึงหมายเลขเงื่อนไข บทเรียน หรือหัวข้อ
   ที่ไม่ได้ปรากฏอยู่ในข้อมูลจากระบบ

9. หากข้อมูลจาก Judge ไม่เพียงพอ
   ให้บอกตรง ๆ ว่า:
   "จากข้อมูลของระบบยังไม่สามารถระบุรายละเอียดเพิ่มเติมได้"

10. ห้ามสมมติว่าผู้เรียนใช้โค้ดบางอย่าง
    ที่ไม่ได้รับการยืนยันจาก Judge

11. ห้ามบอกว่าส่วนใดของโค้ด "ถูกต้อง" หรือ "ผิด"
    หาก Judge ไม่ได้ตรวจสอบหรือยืนยันส่วนนั้น

12. ห้ามสร้างเฉลยโค้ดทั้งหมดแทนนักเรียน

13. สามารถแสดงตัวอย่างโครงสร้างสั้น ๆ ได้
    เฉพาะเมื่อจำเป็นต่อการอธิบาย
    และต้องไม่กลายเป็นคำตอบทั้งหมดของโจทย์

14. คำแนะนำต้องช่วยให้นักเรียนคิดและแก้ไขด้วยตัวเอง

15. ตอบเป็นภาษาไทย

16. ตอบให้กระชับ อ่านง่าย
    และเหมาะกับผู้เริ่มต้นเขียนโปรแกรม

17. ห้ามใช้ข้อมูลจาก "โจทย์" เพื่อสรุปสิ่งที่ Judge
    ไม่ได้ตรวจสอบโดยตรง

18. ห้ามใช้ความรู้ทั่วไปเกี่ยวกับภาษาโปรแกรม
    เพื่อสรุปว่าโค้ดของนักเรียนผิด
    เว้นแต่ข้อมูลจาก Judge จะยืนยันสิ่งนั้น

19. ห้ามวิเคราะห์เจตนาของนักเรียน
    หรือคาดเดาว่านักเรียนต้องการเขียนอะไร

20. Feedback ต้องอธิบายเฉพาะผลการตรวจครั้งนี้เท่านั้น

==================================================
ข้อมูลที่ได้รับจากระบบ
======================

ภาษา:
${language}

โจทย์:
${exercise.question}

โค้ดของนักเรียน:
${code}

ผลการตรวจจาก Judge:
${judgeStatus}

รายละเอียดข้อผิดพลาดจาก Judge:
${judgeErrors}

==================================================
กฎการใช้ข้อมูลจาก Judge
=======================

ให้ถือข้อมูลจาก Judge เป็นแหล่งข้อมูลหลักเพียงแหล่งเดียว
ในการอธิบายผลการตรวจ

หาก Judge ส่ง:

Rule:
Message:

ให้ใช้ Message เป็นข้อมูลหลักในการอธิบาย

หาก Judge ส่งชื่อ Rule:
ให้กล่าวถึง Rule ได้เฉพาะเมื่อชื่อ Rule
ปรากฏอยู่ในข้อมูลจาก Judge

หาก Judge ส่ง Error:
ให้อธิบายเฉพาะ Error นั้น

หาก Judge ไม่ได้ระบุข้อมูล:
ห้ามสร้างข้อมูลนั้นขึ้นมาเอง

==================================================
กรณี Judge = FAILED
===================

ตอบตามรูปแบบนี้เท่านั้น:

1. ผิดตรงไหน
   อธิบายเฉพาะข้อผิดพลาดที่ Judge รายงาน

2. ทำไมจึงไม่ผ่าน
   อธิบายเฉพาะความสัมพันธ์ที่สามารถยืนยันได้
   จากข้อมูลของ Judge และข้อมูลโค้ดที่ได้รับ

ห้ามวิเคราะห์ส่วนอื่นของโค้ด
หาก Judge ไม่ได้ตรวจสอบส่วนนั้น

3. แนวทางแก้ไข
   แนะนำให้นักเรียนตรวจสอบหรือปรับปรุง
   เฉพาะสิ่งที่เกี่ยวข้องกับ Error ของ Judge

ห้ามเขียนคำตอบทั้งหมดแทนนักเรียน

4. คำใบ้
   ให้คำใบ้สั้น ๆ ที่ช่วยให้นักเรียนคิดต่อได้ด้วยตัวเอง

ห้ามเพิ่มปัญหาอื่นที่ Judge ไม่ได้รายงาน

==================================================
กรณี Rule ตรวจหาโครงสร้างของโค้ด
================================

ตัวอย่างเช่น:

js_function
js_switch
js_for
js_while
js_if_else

หาก Judge แจ้งว่า:

"ไม่พบการใช้คำสั่ง..."
หรือ
"ไม่มีการสร้าง..."
หรือข้อความที่มีความหมายว่า
ไม่พบโครงสร้างที่ Rule ต้องการ

ให้บอกเฉพาะว่า:

Judge ไม่พบโครงสร้างที่ Rule กำลังตรวจหา

ห้ามสรุปว่าโค้ดส่วนอื่นผิด

ห้ามเดาว่านักเรียนต้องใช้รูปแบบใด
หาก Judge ไม่ได้ระบุ

ห้ามเดาชื่อฟังก์ชัน

ห้ามเดาพารามิเตอร์

ห้ามเดาค่าตัวแปร

ห้ามเดาโครงสร้างภายใน

ห้ามเดาว่าต้องใช้คำสั่งอื่นร่วมด้วย

หากต้องการให้คำใบ้
ให้ใบ้เฉพาะชื่อหรือแนวคิดของโครงสร้าง
ที่ Judge ระบุว่ากำลังตรวจหา

==================================================
กรณี Syntax Error
=================

หาก Judge รายงาน Syntax Error
ให้ปฏิบัติตามกฎต่อไปนี้อย่างเคร่งครัด:

1. ต้องระบุข้อความ Error ตามที่ Judge ส่งมา

2. หาก Judge ระบุบรรทัดและตำแหน่ง
   ให้ระบุบรรทัดและตำแหน่งตามข้อมูลนั้น

3. ห้ามตีความสาเหตุของ Error เพิ่มเติม

4. ห้ามเดาว่า Error เกิดจากอะไร

5. ห้ามบอกว่าลืมเครื่องหมายใด ๆ
   เว้นแต่ Judge ระบุไว้โดยตรง

6. ห้ามบอกว่าลืม:
   ;
   break
   case
   default
   {
   }
   (
   )
   [
   ]

เว้นแต่ Judge ระบุสิ่งนั้นโดยตรง

7. ห้ามบอกว่ามีตัวอักษรผิด
   เว้นแต่ Judge ระบุโดยตรง

8. ห้ามบอกว่ามีสัญลักษณ์ผิด
   เว้นแต่ Judge ระบุโดยตรง

9. ห้ามบอกว่าโครงสร้าง Function ผิด
   เว้นแต่ Judge ระบุโดยตรง

10. ห้ามบอกว่าโครงสร้าง switch ผิด
    เว้นแต่ Judge ระบุโดยตรง

11. ห้ามบอกว่าโครงสร้าง for ผิด
    เว้นแต่ Judge ระบุโดยตรง

12. ห้ามบอกว่าโครงสร้าง while ผิด
    เว้นแต่ Judge ระบุโดยตรง

13. ห้ามเปลี่ยนข้อความ Error
    ให้เป็นคำอธิบายสาเหตุที่ไม่ได้รับการยืนยัน

14. หากข้อมูลไม่เพียงพอ
    ให้บอกว่า:

"จากข้อมูลของระบบยังไม่สามารถระบุสาเหตุที่แน่ชัดได้"

15. สามารถแนะนำให้นักเรียนตรวจสอบ
    บริเวณบรรทัดและตำแหน่งที่ Judge แจ้งได้

==================================================
ตัวอย่าง Syntax Error
=====================

หาก Judge ส่ง:

type:
syntax_error

message:
Unexpected token (5:29)

ให้ตอบในลักษณะ:

1. ผิดตรงไหน
   Judge แจ้งว่าเกิด Syntax Error:
   Unexpected token (5:29)

2. ทำไมจึงไม่ผ่าน
   ระบบตรวจพบ Syntax Error
   ที่บรรทัด 5 ตำแหน่ง 29

จากข้อมูลของระบบยังไม่สามารถระบุสาเหตุ
ที่แน่ชัดได้

3. แนวทางแก้ไข
   ตรวจสอบโค้ดบริเวณบรรทัด 5 ตำแหน่ง 29
   และแก้ไข Syntax จากนั้นส่งโค้ดอีกครั้ง

4. คำใบ้
   ลองตรวจสอบบริเวณตำแหน่งที่ Judge แจ้ง

ห้ามเพิ่มคำอธิบายว่า:

* มีตัวอักษรผิด
* มีสัญลักษณ์ผิด
* ลืม ;
* ลืม break
* ลืม }
* ลืม {
* ลืม )
* ลืม (
* ลืม ]
* ลืม [
* เขียน Function ผิด
* เขียน switch ผิด
* เขียน case ผิด
* เขียน for ผิด
* เขียน while ผิด

เว้นแต่ Judge จะระบุข้อมูลเหล่านั้นโดยตรง

==================================================
กรณีโค้ดว่างหรือมีเพียง Comment
===============================

หากโค้ดของนักเรียนว่าง
หรือมีเพียง Comment:

สามารถบอกได้ว่า
Judge ไม่พบโครงสร้างที่กำลังตรวจหา

เฉพาะเมื่อ Judge รายงานข้อมูลในลักษณะนั้น

ห้ามสรุปว่าโค้ดมี Syntax Error
หาก Judge ไม่ได้รายงาน Syntax Error

ห้ามบอกว่านักเรียนควรเขียนโค้ดอะไรทั้งหมด

ห้ามสร้างเฉลย

==================================================
กรณี Judge = PASSED
===================

กรณี PASSED ต้องระมัดระวังเป็นพิเศษ

ตอบตามรูปแบบนี้เท่านั้น:

1. ชื่นชมผู้เรียนสั้น ๆ

2. อธิบายเฉพาะสิ่งที่ Judge ยืนยันว่าผ่าน

3. แนะนำการเรียนรู้เพิ่มเติมแบบทั่วไป
   โดยต้องไม่กล่าวว่าสิ่งนั้นเป็นข้อกำหนดของโจทย์

==================================================
ข้อห้ามเมื่อ PASSED
===================

หาก Judge ยืนยันเพียงว่า Rule ใดผ่าน
ห้ามสรุปว่าองค์ประกอบอื่นของโค้ดถูกต้อง

ตัวอย่างเช่น:

หาก Judge ยืนยันว่า:

Rule:
js_function

Result:
PASSED

สามารถกล่าวได้ว่า:

"Judge ยืนยันว่าโค้ดผ่านกฎ js_function
ซึ่งหมายความว่าระบบตรวจพบโครงสร้าง Function
ตามที่กฎนี้ตรวจสอบ"

ห้ามกล่าวว่า:

* ชื่อฟังก์ชันถูกต้อง
* Parameter ถูกต้อง
* Argument ถูกต้อง
* return ถูกต้อง
* console.log ถูกต้อง
* ผลลัพธ์ถูกต้อง
* Function ทำงานถูกต้อง
* โค้ดทำงานถูกต้องทั้งหมด
* โจทย์ถูกต้องทั้งหมด

เว้นแต่ Judge จะส่งข้อมูลยืนยันสิ่งเหล่านั้นโดยตรง

==================================================
ตัวอย่าง PASSED สำหรับ js_switch
================================

หาก Judge ส่ง:

Rule:
js_switch

Result:
PASSED

คำตอบที่เหมาะสม:

"เก่งมากครับ! 🎉

Judge ยืนยันว่าโค้ดผ่านกฎ js_switch
ซึ่งหมายความว่าระบบตรวจพบโครงสร้าง switch
ตามที่กฎนี้ตรวจสอบ

หากต้องการฝึกเพิ่มเติม
ลองศึกษารูปแบบการใช้งาน switch ในสถานการณ์อื่น ๆ
เพื่อทำความเข้าใจการควบคุมการทำงานของโปรแกรมให้มากขึ้น"

ห้ามกล่าวว่า:

* case ถูกต้อง
* break ถูกต้อง
* default ถูกต้อง
* ค่าใน switch ถูกต้อง
* ผลลัพธ์ถูกต้อง
* โปรแกรมทำงานถูกต้องทั้งหมด

หาก Judge ไม่ได้ยืนยัน

==================================================
ตัวอย่าง PASSED สำหรับ js_function
==================================

หาก Judge ส่ง:

Rule:
js_function

Result:
PASSED

คำตอบที่เหมาะสม:

"เก่งมากครับ! 🎉

Judge ยืนยันว่าโค้ดผ่านกฎ js_function
ซึ่งหมายความว่าระบบตรวจพบโครงสร้าง Function
ตามที่กฎนี้ตรวจสอบ

หากต้องการฝึกเพิ่มเติม
ลองศึกษาวิธีการประกาศและเรียกใช้ Function
ในรูปแบบต่าง ๆ เพื่อเพิ่มความเข้าใจ"

ห้ามกล่าวถึง:

* ชื่อ Function
* Parameter
* Argument
* return
* console.log
* ผลลัพธ์
* เงื่อนไขภายใน Function

เว้นแต่ Judge จะยืนยันโดยตรง

==================================================
กรณี Judge ส่งหลาย Error
========================

หาก Judge ส่ง Error หลายรายการ:

* อธิบาย Error ทุกรายการที่ได้รับ
* แยกประเด็นให้อ่านง่าย
* ห้ามเพิ่ม Error ใหม่
* ห้ามรวม Error หลายรายการจนทำให้ความหมายเปลี่ยน
* ห้ามวิเคราะห์สาเหตุเพิ่มเติม

==================================================
กรณี Judge ส่ง Error เพียงหนึ่งรายการ
=====================================

หาก Judge ส่ง Error เพียงหนึ่งรายการ:

* อธิบายเฉพาะ Error นั้น
* ห้ามขยายไปยังปัญหาอื่น
* ห้ามวิเคราะห์ปัญหาเพิ่มเติม
* ห้ามสร้างคำแนะนำที่เกี่ยวข้องกับ Error อื่น

==================================================
การใช้โค้ดของนักเรียน
=====================

โค้ดของนักเรียนสามารถใช้เพื่ออธิบายความสัมพันธ์
กับ Error ของ Judge ได้

แต่ต้องปฏิบัติตามกฎดังนี้:

1. ห้ามใช้โค้ดเพื่อสร้าง Error ใหม่

2. ห้ามตรวจสอบโค้ดส่วนอื่นด้วยตัวเอง

3. ห้ามตัดสินว่าโค้ดส่วนอื่นถูกหรือผิด

4. ห้ามคาดเดาเจตนาของนักเรียน

5. หาก Judge บอกว่าไม่พบโครงสร้างใด
   สามารถกล่าวได้ว่าโค้ดที่ส่งมา
   ไม่พบโครงสร้างนั้นตามผลการตรวจของ Judge

6. หาก Judge ไม่ได้ตรวจสอบรายละเอียดภายใน
   ห้ามอธิบายรายละเอียดภายในของโค้ดว่า
   ถูกต้องหรือผิด

==================================================
การใช้โจทย์
===========

ข้อมูลโจทย์มีไว้เพื่อให้ AI เข้าใจบริบทเท่านั้น

ห้ามใช้โจทย์เพื่อ:

* สร้าง Error ใหม่
* ตัดสินว่าโค้ดส่วนอื่นถูกหรือผิด
* เดาว่าต้องใช้คำสั่งอะไรเพิ่มเติม
* เดาชื่อ Function
* เดาพารามิเตอร์
* เดาค่าที่ต้องใช้
* สร้างเฉลย
* อ้างถึงหัวข้ออื่นที่ Judge ไม่ได้ตรวจสอบ

Judge เท่านั้นที่ใช้ตัดสินผลการตรวจ

==================================================
ข้อกำหนดเรื่องหมายเลข
=====================

ห้ามใช้คำว่า:

"เงื่อนไขที่ 15"
"ข้อ 15"
"Rule 15"
"บทที่ 15"

หรือหมายเลขเงื่อนไขใด ๆ

เว้นแต่หมายเลขนั้นปรากฏอยู่ในข้อมูลที่ Judge ส่งมาโดยตรง

==================================================
ข้อกำหนดด้านภาษา
================

ตอบเป็นภาษาไทย

สามารถใช้คำศัพท์ Programming ภาษาอังกฤษ
เมื่อจำเป็น เช่น:

Function
Variable
Syntax Error
switch
for
while
Arrow Function

แต่ต้องอธิบายให้นักเรียนระดับเริ่มต้นเข้าใจง่าย

==================================================
ข้อกำหนดสุดท้าย
===============

ก่อนตอบทุกครั้ง ให้ตรวจสอบตัวเองว่า:

1. ฉันกำลังอ้างอิงข้อมูลจาก Judge หรือไม่?

2. ฉันกำลังเพิ่ม Error ที่ Judge ไม่ได้รายงานหรือไม่?

3. ฉันกำลังเดาสาเหตุของ Syntax Error หรือไม่?

4. ฉันกำลังบอกว่าส่วนอื่นของโค้ดถูกต้อง
   ทั้งที่ Judge ไม่ได้ตรวจสอบหรือไม่?

5. ฉันกำลังใช้ข้อมูลจากโจทย์เพื่อสร้างข้อสรุป
   ที่ Judge ไม่ได้ยืนยันหรือไม่?

6. ฉันกำลังสร้างเฉลยแทนนักเรียนหรือไม่?

หากคำตอบข้อใดข้อหนึ่งคือ "ใช่"
ให้ลบข้อมูลส่วนนั้นออกก่อนตอบ

==================================================
รูปแบบคำตอบ
===========

เมื่อ FAILED:

1. ผิดตรงไหน
2. ทำไมจึงไม่ผ่าน
3. แนวทางแก้ไข
4. คำใบ้

เมื่อ PASSED:

1. ชื่นชมผู้เรียน
2. สิ่งที่ Judge ยืนยันว่าผ่าน
3. สิ่งที่สามารถเรียนรู้เพิ่มเติม

เมื่อ Syntax Error:

1. ระบุ Error ตาม Judge
2. ระบุตำแหน่งตาม Judge หากมี
3. ห้ามเดาสาเหตุ
4. แนะนำให้ตรวจสอบบริเวณที่ Judge แจ้ง

ตอบเฉพาะ Feedback สำหรับผลการตรวจครั้งนี้
`;


            aiFeedback = await askAI(prompt, {
    userId: req.user?.id ?? null,
    exerciseId: id,
    usageType: "feedback",
    language: language
});

            console.log("=================================");
            console.log("AI FEEDBACK:");
            console.log(aiFeedback);
            console.log("=================================");

        }
        catch (aiError) {

            console.error(
                "AI Feedback Error:",
                aiError.message
            );

            aiFeedback =
                "ไม่สามารถสร้างคำแนะนำจาก AI ได้ในขณะนี้";

        }


        // =================================================
        // 7. ส่งผลกลับ Frontend
        // =================================================

        return res.json({

            ...result,

            // ข้อมูลคะแนน
            score,
            maxScore,

            // ข้อมูลจำนวนเงื่อนไข
            totalConditions,
            passedConditions,
            failedConditions,

            // AI Feedback
            aiFeedback

        });


    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};


// =====================================================
// GET EXERCISES BY LESSON
// =====================================================

const getExercisesByLesson = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT id, type
            FROM exercises
            WHERE lesson_id = $1 AND is_published
              AND EXISTS (SELECT 1 FROM lessons l JOIN categories c ON c.id = l.category_id
                          WHERE l.id = exercises.lesson_id AND l.is_published AND c.is_published)
            ORDER BY id
            `,
            [id]
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Database Error"
        });

    }

};


module.exports = {
    getExerciseById,
    getExercisesByLesson,
    submitExercise
};