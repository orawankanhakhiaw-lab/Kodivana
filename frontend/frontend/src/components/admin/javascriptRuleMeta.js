const javascriptRuleMeta = {

    // =====================================================
    // JavaScript : ต้องมีตัวแปร
    // =====================================================

    js_variable_exists: {

        group: "Variable",

        category: "variable_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีตัวแปรที่ระบุ",

        description:
            "ระบบจะตรวจสอบชื่อตัวแปรที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ไม่พบตัวแปรที่กำหนด",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "name",

                example: "username",

                description:
                    "ชื่อของตัวแปรที่ต้องการตรวจสอบ เช่น username, age หรือ score"
            }

        ]

    },

    js_variable_type: {

        group: "Variable",

        category: "data_type",

        label:
            "ตรวจว่าตัวแปรที่ระบุมีชนิดข้อมูลตามที่กำหนด",

        description:
            "ระบบจะตรวจสอบชื่อตัวแปรและชนิดข้อมูลที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ชนิดข้อมูลของตัวแปรไม่ถูกต้อง",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "age",

                example: "age",

                description:
                    "ชื่อของตัวแปรที่ต้องการตรวจสอบชนิดข้อมูล เช่น age หรือ score"
            },

            {
                key: "type",

                label: "ชนิดข้อมูล",

                type: "select",

                required: true,

                requiredMessage:
                    "กรุณาเลือกชนิดข้อมูล",

                options: [
                    "string",
                    "number",
                    "boolean",
                    "undefined",
                    "object"
                ],

                description:
                    "เลือกชนิดข้อมูลที่ตัวแปรต้องมี เช่น number สำหรับตัวเลข หรือ string สำหรับข้อความ"
            }

        ]

    },

    js_variable_operator: {

        group: "Operators",

        category: "operator_check",

        label:
            "ตรวจว่าตัวแปรที่ระบุมีการใช้ Operator ที่กำหนด",

        description:
            "ระบบจะตรวจสอบชื่อตัวแปรและ Operator ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ตัวแปรไม่ได้ใช้ Operator ที่กำหนด",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "result",

                example: "result",

                description:
                    "ชื่อของตัวแปรที่ต้องการตรวจสอบการใช้ Operator เช่น result หรือ total"
            },

            {
                key: "operator",

                label: "Operator",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอก Operator",

                placeholder: "+",

                example: "+, -, *, /",

                description:
                    "Operator ที่ตัวแปรต้องมีการใช้งาน เช่น +, -, * หรือ /"
            }

        ]

    },

    js_comparison: {

        group: "Comparison",

        category: "comparison_check",

        label:
            "ตรวจว่ามีการใช้ Comparison Operator ตามที่กำหนด",

        description:
            "ระบบจะตรวจสอบชื่อตัวแปร Comparison Operator และค่าที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ใช้ตัวดำเนินการเปรียบเทียบไม่ถูกต้อง",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "result",

                example: "result",

                description:
                    "ชื่อของตัวแปรที่ต้องการตรวจสอบการเปรียบเทียบ เช่น result หรือ age"
            },

            {
                key: "operator",

                label: "Comparison Operator",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอก Comparison Operator",

                placeholder: ">",

                example: ">, <, >=, <=, ==, ===, !=, !==",

                description:
                    "ตัวดำเนินการเปรียบเทียบที่ต้องการ เช่น >, <, >=, <=, ==, ===, != หรือ !=="
            },

            {
                key: "value",

                label: "ค่าที่เปรียบเทียบ",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกค่าที่เปรียบเทียบ",

                placeholder: "18",

                example: "18",

                description:
                    "ค่าที่ใช้เปรียบเทียบกับตัวแปร เช่น 18, 100 หรือข้อความที่ต้องการตรวจสอบ"
            }

        ]

    },

    js_logical_operator: {

        group: "Logical",

        category: "logical_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการใช้ Logical Operator ที่กำหนด",

        description:
            "ระบบจะตรวจสอบ Logical Operator ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ไม่ได้ใช้ Logical Operator ที่กำหนด",

        fields: [

            {
                key: "operator",

                label: "Logical Operator",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอก Logical Operator",

                placeholder: "&&",

                example: "&&, ||, !",

                description:
                    "Logical Operator ที่ต้องการตรวจสอบ เช่น &&, || หรือ !"
            }

        ]

    },

    js_template_literal: {

        group: "Template Literal",

        category: "template_literal_check",

        label:
            "ตรวจว่าตัวแปรที่ระบุมีการใช้ Template Literal",

        description:
            "ระบบจะตรวจสอบชื่อตัวแปรที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ตัวแปรไม่ได้ใช้ Template Literal",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "message",

                example: "message",

                description:
                    "ชื่อของตัวแปรที่ต้องการตรวจสอบว่าใช้ Template Literal เช่น message หรือ name"
            }

        ]

    },

    js_type_conversion: {

        group: "Type Conversion",

        category: "type_conversion_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการแปลงชนิดข้อมูลตามที่กำหนด",

        description:
            "ระบบจะตรวจสอบชื่อตัวแปรและวิธีการแปลงชนิดข้อมูลที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ไม่ได้ใช้การแปลงชนิดข้อมูลที่กำหนด",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "age",

                example: "age",

                description:
                    "ชื่อของตัวแปรที่ต้องการตรวจสอบการแปลงชนิดข้อมูล เช่น age หรือ score"
            },

            {
                key: "conversion",

                label: "วิธีการแปลงชนิดข้อมูล",

                type: "select",

                required: true,

                requiredMessage:
                    "กรุณาเลือกวิธีการแปลงชนิดข้อมูล",

                options: [
                    "Number",
                    "String",
                    "Boolean",
                    "parseInt",
                    "parseFloat"
                ],

                description:
                    "เลือกวิธีการแปลงชนิดข้อมูลที่ต้องการให้มีการใช้งาน เช่น Number, String, parseInt หรือ parseFloat"
            }

        ]

    },

    js_output: {

        group: "Output",

        category: "output_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการแสดงผลตามค่าที่กำหนด",

        description:
            "ระบบจะตรวจสอบข้อความที่ต้องการให้แสดงผลตามที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ไม่มีการแสดงผล Output ตามที่กำหนด",

        fields: [

            {
                key: "value",

                label: "ข้อความที่ต้องแสดงผล",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกข้อความที่ต้องแสดงผล",

                placeholder: "Hello World",

                example: "Hello World",

                description:
                    "ข้อความหรือค่าที่ต้องการให้โปรแกรมแสดงผล เช่น Hello World หรือ Welcome"
            }

        ]

    },

    js_input: {

        group: "Input",

        category: "input_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการรับข้อมูลจากผู้ใช้ตามที่กำหนด",

        description:
            "ระบบจะตรวจสอบวิธีรับข้อมูลจากผู้ใช้ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
            "ไม่มีการรับข้อมูล Input ตามที่กำหนด",

        fields: [

            {
                key: "method",

                label: "วิธีรับข้อมูล",

                type: "select",

                required: true,

                requiredMessage:
                    "กรุณาเลือกวิธีรับข้อมูล",

                options: [
                    "prompt"
                ],

                description:
                    "เลือกวิธีที่ต้องการให้ JavaScript ใช้รับข้อมูลจากผู้ใช้ เช่น prompt"
            }

        ]

    },

    js_if_else: {

        group: "Control Flow",

        category: "if_else_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีโครงสร้าง if และ else",

        description:
            "ระบบจะตรวจสอบโครงสร้าง if และ else ภายในโค้ด JavaScript",

        defaultErrorMessage:
            "ไม่พบโครงสร้าง if/else ตามที่กำหนด",

        fields: []

    },

    js_switch: {

        group: "Control Flow",

        category: "switch_check",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการใช้คำสั่ง switch",

        description:
            "ระบบจะตรวจสอบการใช้คำสั่ง switch ภายในโค้ด JavaScript",

        defaultErrorMessage:
            "ไม่พบการใช้คำสั่ง switch ตามที่กำหนด",

        fields: []

    },

    js_for: {

        group: "Control Flow",

        category: "control_flow",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการใช้คำสั่ง for",

        description:
            "ระบบจะตรวจสอบการใช้คำสั่ง for ภายในโค้ด JavaScript",

        defaultErrorMessage:
            "ไม่มีการใช้คำสั่ง for ตามที่กำหนด"
    },

    js_while: {

        group: "Control Flow",

        category: "control_flow",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการใช้คำสั่ง while",

        description:
            "ระบบจะตรวจสอบการใช้คำสั่ง while ภายในโค้ด JavaScript",

        defaultErrorMessage:
            "ไม่มีการใช้คำสั่ง while ตามที่กำหนด"
    },

    js_function: {

        group: "Functions",

        category: "functions",

        label:
            "ตรวจว่าในโค้ด JavaScript มีการสร้าง Function",

        description:
            "ระบบจะตรวจสอบว่าภายในโค้ด JavaScript มีการสร้าง Function",

        defaultErrorMessage:
            "ไม่มีการสร้างฟังก์ชันตามที่กำหนด"
    },

    // =====================================================
    // JavaScript : ต้องไม่มีตัวแปร
    // =====================================================

    js_variable_not_exists: {

        group: "Variable",

        category: "variable_check",

        label:
            "ตรวจว่าในโค้ด JavaScript ไม่มีตัวแปรที่ระบุ",

        description:
            "ระบบจะตรวจสอบว่าชื่อตัวแปรที่คุณระบุในช่องข้อมูลด้านล่างไม่มีอยู่ในโค้ด",

        defaultErrorMessage:
            "พบตัวแปรที่ไม่ควรมี",

        fields: [

            {
                key: "name",

                label: "ชื่อตัวแปร",

                type: "text",

                required: true,

                requiredMessage:
                    "กรุณากรอกชื่อตัวแปร",

                placeholder: "username",

                example: "temp",

                description:
                    "ชื่อของตัวแปรที่ไม่ต้องการให้มีอยู่ในโค้ด เช่น temp หรือ debugValue"
            }

        ]

    }

};

// ==========================================
// JavaScript: คำประกาศตัวแปรและค่าเริ่มต้น
// ==========================================

javascriptRuleMeta.js_variable_declaration = {
    group: "Variable",

    category: "variable_check",

    label:
        "ตรวจการประกาศตัวแปรและค่าเริ่มต้นตามที่กำหนด",

    description:
        "ตรวจคำประกาศแรกของตัวแปรระดับบนสุด โดยตรวจชื่อ คำประกาศ ชนิดข้อมูล และค่าเริ่มต้นที่เขียนโดยตรง",

    defaultErrorMessage:
        "กรุณาตรวจสอบคำประกาศตัวแปรและค่าเริ่มต้นให้ตรงตามโจทย์",

    fields: [
        {
            key: "name",
            label: "ชื่อตัวแปร",
            type: "text",
            required: true,
            requiredMessage: "กรุณากรอกชื่อตัวแปร",
            placeholder: "studentName",
            example: "studentName",
            description:
                "กรอกเฉพาะชื่อตัวแปร เช่น studentName หรือ score"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปร",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกคำประกาศตัวแปร",
            options: ["let", "const", "var"],
            description:
                "เลือกคำประกาศที่ผู้เรียนต้องใช้"
        },
        {
            key: "type",
            label: "ชนิดข้อมูล",
            type: "select",
            required: true,
            requiredMessage: "กรุณาเลือกชนิดข้อมูล",
            options: ["string", "number", "boolean"],
            description:
                "เลือก string สำหรับข้อความ number สำหรับตัวเลข หรือ boolean สำหรับ true และ false"
        },
        {
            key: "value",
            label: "ค่าเริ่มต้น",
            type: "text",
            required: true,
            requiredMessage: "กรุณากรอกค่าเริ่มต้น",
            placeholder: "Maprang",
            example: "Maprang",
            description:
                "กรอกเฉพาะค่า เช่น Maprang, 10 หรือ true ไม่ต้องใส่อัญประกาศครอบข้อความ และไม่ต้องกรอก JSON"
        }
    ]
};

// ==========================================
// JavaScript: การกำหนดค่าใหม่หลังประกาศ
// ==========================================

javascriptRuleMeta.js_variable_assignment = {
    group: "Variable",

    category: "variable_check",

    label:
        "ตรวจการกำหนดค่าใหม่ให้ตัวแปรหลังประกาศ",

    description:
        "ตรวจว่ามีการประกาศตัวแปรด้วย let หรือ var แล้วกำหนดค่าใหม่ด้วย = ในคำสั่งระดับบนสุดที่ตามมา โดยใช้ค่าที่เขียนโดยตรง",

    defaultErrorMessage:
        "กรุณากำหนดค่าใหม่ให้ตัวแปรหลังประกาศตามที่โจทย์กำหนด",

    fields: [
        {
            key: "name",
            label: "ชื่อตัวแปร",
            type: "text",
            required: true,
            requiredMessage: "กรุณากรอกชื่อตัวแปร",
            placeholder: "score",
            example: "score",
            description:
                "ชื่อตัวแปรที่ต้องมีการกำหนดค่าใหม่"
        },
        {
            key: "type",
            label: "ชนิดข้อมูล",
            type: "select",
            required: true,
            requiredMessage: "กรุณาเลือกชนิดข้อมูล",
            options: ["string", "number", "boolean"],
            description:
                "ชนิดข้อมูลของค่าใหม่ที่ต้องการตรวจ"
        },
        {
            key: "value",
            label: "ค่าใหม่",
            type: "text",
            required: true,
            requiredMessage: "กรุณากรอกค่าใหม่",
            placeholder: "20",
            example: "20",
            description:
                "กรอกเฉพาะค่า เช่น 20, Maprang หรือ true ไม่ต้องใส่อัญประกาศครอบข้อความ และไม่ต้องกรอก JSON"
        }
    ]
};

// ==========================================
// JavaScript: ตรวจรูปแบบ Template Literal
// ==========================================

javascriptRuleMeta.js_template_literal_equals = {
    group: "Template Literal",

    category: "template_literal_check",

    label:
        "ตรวจข้อความและการแทรกตัวแปรใน Template Literal ตามรูปแบบที่กำหนด",

    description:
        "ตรวจคำประกาศแรกของตัวแปรระดับบนสุด รวมถึงคำประกาศ ข้อความ ช่องว่าง บรรทัดใหม่ และชื่อตัวแปรที่แทรกตามลำดับ",

    defaultErrorMessage:
        "กรุณาตรวจสอบ Template Literal ให้มีข้อความและการแทรกตัวแปรตรงตามโจทย์",

    fields: [
        {
            key: "name",
            label: "ชื่อตัวแปร",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกชื่อตัวแปร",
            placeholder: "message",
            example: "message",
            description:
                "ชื่อตัวแปรที่เก็บ Template Literal เช่น message"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปร",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกคำประกาศตัวแปร",
            options: ["let", "const", "var"],
            description:
                "เลือกคำประกาศที่ผู้เรียนต้องใช้"
        },
        {
            key: "value",
            label: "รูปแบบข้อความ Template Literal",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกรูปแบบข้อความ",
            placeholder: "สวัสดี ${userName}!",
            example: "สวัสดี ${userName}!",
            description:
                "กรอกข้อความพร้อม ${ชื่อตัวแปร} โดยไม่ครอบ Backtick ไม่ใส่ JSON และใช้ \\n แทนตำแหน่งขึ้นบรรทัดใหม่ เช่น ผู้เรียน ${userName}\\nได้คะแนน ${score} คะแนน"
        }
    ]

};

javascriptRuleMeta.js_type_conversion = {
    group: "Type Conversion",

    category: "type_conversion_check",

    label:
        "ตรวจว่าในโค้ด JavaScript มีการแปลงชนิดข้อมูลตามที่กำหนด",

    description:
        "ตรวจค่าเริ่มต้นของตัวแปรระดับบนสุดว่าใช้วิธีแปลงตามที่กำหนด สามารถระบุคำประกาศ ข้อความต้นทาง ฐานเลข หรือตัวแปรต้นทางเพิ่มเติมได้",

    defaultErrorMessage:
        "กรุณาตรวจสอบการแปลงชนิดข้อมูลให้ตรงตามโจทย์",

    fields: [
        {
            key: "name",
            label: "ชื่อตัวแปรที่เก็บผล",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกชื่อตัวแปรที่เก็บผล",
            placeholder: "amount",
            example: "amount",
            description:
                "ตัวแปรที่เก็บผลจากการแปลง เช่น amount หรือ text"
        },
        {
            key: "conversion",
            label: "วิธีการแปลงชนิดข้อมูล",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกวิธีการแปลงชนิดข้อมูล",
            options: [
                "Number",
                "String",
                "Boolean",
                "parseInt",
                "parseFloat",
                "toString"
            ],
            description:
                "เลือกฟังก์ชันแปลงค่า หรือ toString สำหรับเมธอดที่เรียกผ่านตัวแปร"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปร (ไม่บังคับ)",
            type: "text",
            required: false,
            placeholder: "const",
            example: "const",
            description:
                "กรอก const, let หรือ var หากต้องการบังคับคำประกาศ เว้นว่างเพื่อไม่ตรวจส่วนนี้"
        },
        {
            key: "value",
            label: "ข้อความต้นทาง (ไม่บังคับ)",
            type: "text",
            required: false,
            placeholder: "10.5",
            example: "10.5",
            description:
                "กรอกข้อความที่ต้องส่งเข้าฟังก์ชันโดยตรง เช่น 10.5 หรือ 25px ไม่ใส่อัญประกาศ ไม่ใส่ JSON เว้นว่างเพื่อไม่ตรวจ และไม่ใช้ช่องนี้กับ toString"
        },
        {
            key: "radix",
            label: "ฐานเลขสำหรับ parseInt (ไม่บังคับ)",
            type: "number",
            required: false,
            placeholder: "10",
            example: "10",
            description:
                "ใช้เฉพาะ parseInt เช่น 10 สำหรับฐานสิบ เว้นว่างสำหรับวิธีอื่น"
        },
        {
            key: "source",
            label: "ตัวแปรต้นทางสำหรับ toString",
            type: "text",
            required: false,
            placeholder: "amount",
            example: "amount",
            description:
                "เมื่อเลือก toString ให้กรอกชื่อตัวแปรต้นทาง เช่น amount เพื่อตรวจ amount.toString() โดยไม่มีอาร์กิวเมนต์ วิธีอื่นให้เว้นว่าง"
        }
    ]
};

javascriptRuleMeta.js_output = {
    group: "Output",

    category: "output_check",

    label:
        "ตรวจว่าในโค้ด JavaScript มีการแสดงผลตามค่าที่กำหนด",

    description:
        "ตรวจการแสดงผลด้วย console.log, document.write หรือ alert เมื่อระบุวิธีแสดงผลจะตรวจคำสั่งเดี่ยวระดับบนสุดที่รับ String โดยตรงหนึ่งค่า และสามารถระบุลำดับได้",

    defaultErrorMessage:
        "กรุณาตรวจสอบวิธีแสดงผล ข้อความ และลำดับคำสั่งให้ตรงตามโจทย์",

    fields: [
        {
            key: "method",
            label: "วิธีแสดงผล (ไม่บังคับ)",
            type: "text",
            required: false,
            placeholder: "document.write",
            example: "document.write",
            description:
                "กรอก console.log, document.write หรือ alert โดยไม่ใส่วงเล็บ เว้นว่างทั้งวิธีและลำดับเพื่อใช้การตรวจ console.log แบบเดิม"
        },
        {
            key: "value",
            label: "ข้อความที่ต้องแสดงผล",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกข้อความที่ต้องแสดงผล",
            placeholder: "Hello World",
            example: "Hello World",
            description:
                "กรอกเฉพาะข้อความหรือ HTML ที่ต้องการ เช่น Hello World หรือ <br> ไม่ใส่อัญประกาศและไม่ใส่ JSON"
        },
        {
            key: "position",
            label: "ลำดับคำสั่งแสดงผล (ไม่บังคับ)",
            type: "number",
            required: false,
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับคำสั่งเดี่ยวระดับบนสุดของ console.log, document.write และ alert รวมกัน เว้นว่างเพื่อไม่ตรวจลำดับ หากระบุลำดับแต่เว้นวิธี จะใช้ console.log"
        }
    ]
};
javascriptRuleMeta.js_input = {
    group: "Input",

    category: "input_check",

    label:
        "ตรวจว่าในโค้ด JavaScript มีการรับข้อมูลจากผู้ใช้ตามที่กำหนด",

    description:
        "เมื่อระบุชื่อตัวแปร จะตรวจ prompt ที่เป็นค่าเริ่มต้นของตัวแปรระดับบนสุด พร้อมตรวจรายละเอียดที่กำหนด หากระบุเฉพาะวิธีรับข้อมูลจะใช้การตรวจแบบเดิม",

    defaultErrorMessage:
        "กรุณาตรวจสอบการรับข้อมูลด้วย prompt ให้ตรงตามโจทย์",

    fields: [
        {
            key: "method",
            label: "วิธีรับข้อมูล",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกวิธีรับข้อมูล",
            options: ["prompt"],
            description:
                "เลือก prompt สำหรับกล่องรับข้อความ"
        },
        {
            key: "name",
            label: "ชื่อตัวแปรที่เก็บข้อมูล",
            type: "text",
            required: false,
            placeholder: "userName",
            example: "userName",
            description:
                "ตัวแปรที่รับค่าจาก prompt โดยตรง เว้นว่างพร้อมช่องเพิ่มเติมอื่นเพื่อใช้การตรวจแบบเดิม"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปร",
            type: "text",
            required: false,
            placeholder: "const",
            example: "const",
            description:
                "กรอก const, let หรือ var เว้นว่างเพื่อไม่ตรวจคำประกาศ"
        },
        {
            key: "message",
            label: "ข้อความแนะนำ",
            type: "text",
            required: false,
            placeholder: "กรุณากรอกชื่อ",
            example: "กรุณากรอกชื่อ",
            description:
                "ข้อความอาร์กิวเมนต์ตัวแรก ไม่ใส่อัญประกาศหรือ JSON เมื่อระบุชื่อตัวแปร ช่องนี้จะถูกใช้ตรวจรวมถึงกรณีข้อความว่าง"
        },
        {
            key: "argument_count",
            label: "จำนวนอาร์กิวเมนต์",
            type: "number",
            required: false,
            placeholder: "1",
            example: "1",
            description:
                "กรอก 1 สำหรับข้อความแนะนำอย่างเดียว หรือ 2 สำหรับข้อความแนะนำพร้อมค่าเริ่มต้น"
        },
        {
            key: "default_value",
            label: "ข้อความเริ่มต้นในช่องกรอก",
            type: "text",
            required: false,
            placeholder: "Maprang",
            example: "Maprang",
            description:
                "ใช้เมื่อจำนวนอาร์กิวเมนต์เป็น 2 กรอกเฉพาะข้อความ ไม่ใส่อัญประกาศ หากช่องนี้ว่างจะตรวจค่าเริ่มต้นเป็น String ว่าง"
        },
        {
            key: "position",
            label: "ลำดับการรับข้อมูล",
            type: "number",
            required: false,
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับเฉพาะ prompt ที่เป็นค่าเริ่มต้นของตัวแปรระดับบนสุดตามลำดับที่ปรากฏ เว้นว่างเพื่อไม่ตรวจลำดับ"
        }
    ]
};

javascriptRuleMeta.js_if_branch = {
    group: "Control Flow",

    category: "if_else_check",

    label:
        "ตรวจเงื่อนไขและข้อความแสดงผลภายในแขนง if ตามที่กำหนด",

    description:
        "ตรวจแขนงของชุด if ระดับบนสุด โดยเปรียบเทียบโครงสร้างเงื่อนไข บังคับใช้วงเล็บปีกกา และตรวจข้อความที่แสดงโดยตรงภายในแขนงนั้น",

    defaultErrorMessage:
        "กรุณาตรวจสอบเงื่อนไข วงเล็บปีกกา และข้อความภายในแขนงให้ตรงตามโจทย์",

    fields: [
        {
            key: "if_position",
            label: "ลำดับชุด if",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกลำดับชุด if",
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับเฉพาะชุด if ระดับบนสุด ไม่ได้นับ else if เป็นชุดใหม่"
        },
        {
            key: "branch",
            label: "แขนงที่ตรวจ",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกแขนงที่ต้องการตรวจ",
            options: ["if", "else_if", "else"],
            description:
                "เลือก if สำหรับแขนงแรก else_if สำหรับแขนง else if หรือ else สำหรับแขนงสุดท้าย"
        },
        {
            key: "branch_index",
            label: "ลำดับ else if",
            type: "number",
            required: false,
            placeholder: "1",
            example: "1",
            description:
                "ใช้เมื่อเลือก else_if เท่านั้น เริ่มจาก 1 สำหรับ else if แรก แขนงอื่นให้เว้นว่าง"
        },
        {
            key: "condition",
            label: "เงื่อนไข",
            type: "text",
            required: false,
            placeholder: "password.length >= 8",
            example: "password.length >= 8",
            description:
                "กรอกนิพจน์สำหรับ if หรือ else_if โดยไม่ใส่คำว่า if และไม่ใส่ JSON เช่น password === \"\" ส่วน else ให้เว้นว่าง"
        },
        {
            key: "method",
            label: "วิธีแสดงผล",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกวิธีแสดงผล",
            options: [
                "console.log",
                "document.write",
                "alert"
            ],
            description:
                "วิธีแสดงข้อความที่ต้องอยู่โดยตรงภายในแขนงที่ตรวจ"
        },
        {
            key: "value",
            label: "ข้อความภายในแขนง",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกข้อความภายในแขนง",
            placeholder: "รหัสผ่านสั้นเกินไป",
            example: "รหัสผ่านสั้นเกินไป",
            description:
                "กรอกเฉพาะข้อความ ไม่ครอบอัญประกาศและไม่ใส่ JSON ผู้เรียนต้องส่งข้อความเป็น String โดยตรงหนึ่งอาร์กิวเมนต์"
        }
    ]
};

javascriptRuleMeta.js_switch_case = {
    group: "Control Flow",

    category: "switch_check",

    label:
        "ตรวจกรณี ข้อความ และ break ภายใน switch ตามที่กำหนด",

    description:
        "ตรวจ switch ระดับบนสุด ตัวแปรที่ตรวจสอบ ลำดับกรณี ชนิดและค่าของ case พร้อมข้อความภายในกรณี และ break เมื่อกำหนดให้บังคับ",

    defaultErrorMessage:
        "กรุณาตรวจสอบกรณี ข้อความ และ break ภายใน switch ให้ตรงตามโจทย์",

    fields: [
        {
            key: "switch_position",
            label: "ลำดับชุด switch",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกลำดับชุด switch",
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับเฉพาะ switch ระดับบนสุด"
        },
        {
            key: "name",
            label: "ตัวแปรที่ switch ตรวจสอบ",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกชื่อตัวแปรที่ switch ตรวจสอบ",
            placeholder: "number",
            example: "number",
            description:
                "กรอกเฉพาะชื่อตัวแปร เช่น number สำหรับ switch (number)"
        },
        {
            key: "case_position",
            label: "ลำดับกรณี",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกลำดับกรณี",
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับ case และ default ตามลำดับที่ปรากฏ"
        },
        {
            key: "branch",
            label: "ประเภทกรณี",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกประเภทกรณี",
            options: ["case", "default"],
            description:
                "เลือก case หรือ default โดย default ต้องอยู่ท้ายสุด"
        },
        {
            key: "case_type",
            label: "ชนิดค่าของ case",
            type: "select",
            required: false,
            options: ["number", "string", "boolean"],
            description:
                "ใช้เมื่อเลือก case เท่านั้น เพื่อแยกตัวเลข ข้อความ และ Boolean"
        },
        {
            key: "case_value",
            label: "ค่าของ case",
            type: "text",
            required: false,
            placeholder: "1",
            example: "1",
            description:
                "ใช้เมื่อเลือก case กรอกเฉพาะค่า ไม่ครอบอัญประกาศ สำหรับ default ให้เว้นว่าง"
        },
        {
            key: "method",
            label: "วิธีแสดงผล",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกวิธีแสดงผล",
            options: [
                "console.log",
                "document.write",
                "alert"
            ],
            description:
                "ตรวจคำสั่งแสดงผลที่อยู่โดยตรงภายในกรณีนั้น"
        },
        {
            key: "value",
            label: "ข้อความภายในกรณี",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกข้อความภายในกรณี",
            placeholder: "one",
            example: "one",
            description:
                "กรอกเฉพาะข้อความ ไม่ครอบอัญประกาศและไม่ใส่ JSON ผู้เรียนต้องส่ง String โดยตรงหนึ่งอาร์กิวเมนต์"
        },
        {
            key: "require_break",
            label: "บังคับ break ท้ายกรณี",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกว่าจะบังคับ break หรือไม่",
            options: ["true", "false"],
            description:
                "true บังคับ break แบบไม่มีป้ายกำกับเป็นคำสั่งสุดท้ายหลังแสดงข้อความ ส่วน false ไม่บังคับ แต่ยังอนุญาตให้มี break"
        }
    ]
};

javascriptRuleMeta.js_for_structure = {
    group: "Control Flow",

    category: "control_flow",

    label:
        "ตรวจโครงสร้างลูป for และการแสดงตัวแปรนับตามที่กำหนด",

    description:
        "ตรวจ for ระดับบนสุด โดยตรวจตัวแปรนับ ค่าเริ่มต้น เงื่อนไข การเพิ่มหรือลดทีละหนึ่ง และบล็อกที่มีเฉพาะ console.log ของตัวแปรนับหนึ่งคำสั่ง",

    defaultErrorMessage:
        "กรุณาตรวจสอบส่วนเริ่มต้น เงื่อนไข การเปลี่ยนค่า และคำสั่งภายใน for ให้ตรงตามโจทย์",

    fields: [
        {
            key: "for_position",
            label: "ลำดับลูป for",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกลำดับลูป for",
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับเฉพาะ for ระดับบนสุด"
        },
        {
            key: "name",
            label: "ชื่อตัวแปรนับ",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกชื่อตัวแปรนับ",
            placeholder: "i",
            example: "i",
            description:
                "ชื่อตัวแปรที่ประกาศในส่วนเริ่มต้นของ for"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปรนับ",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกคำประกาศตัวแปรนับ",
            options: ["let", "var"],
            description:
                "เลือกคำประกาศที่ต้องใช้ในส่วนเริ่มต้นของ for"
        },
        {
            key: "start",
            label: "ค่าเริ่มต้น",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกค่าเริ่มต้น",
            placeholder: "1",
            example: "1",
            description:
                "จำนวนเต็มเริ่มต้นของตัวแปรนับ รองรับจำนวนเต็มในช่วงที่ Number แทนค่าได้อย่างปลอดภัย"
        },
        {
            key: "condition",
            label: "เงื่อนไขของลูป",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกเงื่อนไขของลูป",
            placeholder: "i <= 5",
            example: "i <= 5",
            description:
                "กรอกตัวแปรนับเปรียบเทียบกับจำนวนเต็มด้วย <, <=, > หรือ >= ไม่ใส่คำว่า for และไม่ใส่ JSON"
        },
        {
            key: "update",
            label: "การเปลี่ยนค่าตัวแปรนับ",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกการเปลี่ยนค่าตัวแปรนับ",
            placeholder: "i++",
            example: "i++",
            description:
                "รองรับ i++, ++i, i-- หรือ --i โดยใช้ชื่อตัวแปรนับตามที่กำหนด และทิศทางต้องสัมพันธ์กับเงื่อนไข"
        },
        {
            key: "method",
            label: "วิธีแสดงผล",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกวิธีแสดงผล",
            options: ["console.log"],
            description:
                "ภายในปีกกาต้องมีเพียง console.log ที่รับตัวแปรนับหนึ่งค่า ไม่ใส่คำสั่งอื่นเพิ่ม"
        }
    ]
};

javascriptRuleMeta.js_while_structure = {
    group: "Control Flow",

    category: "control_flow",

    label:
        "ตรวจคำประกาศตัวแปรและโครงสร้างลูป while ตามที่กำหนด",

    description:
        "ตรวจคำประกาศตัวแปรก่อน while ทันที พร้อมเงื่อนไข และบล็อกที่มีคำสั่งแสดงตัวแปรนับตามด้วยการเพิ่มหรือลดทีละหนึ่ง",

    defaultErrorMessage:
        "กรุณาตรวจสอบคำประกาศก่อนลูป เงื่อนไข และคำสั่งภายใน while ให้ตรงตามโจทย์",

    fields: [
        {
            key: "while_position",
            label: "ลำดับลูป while",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกลำดับลูป while",
            placeholder: "1",
            example: "1",
            description:
                "เริ่มจาก 1 โดยนับเฉพาะ while ระดับบนสุด"
        },
        {
            key: "name",
            label: "ชื่อตัวแปรนับ",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกชื่อตัวแปรนับ",
            placeholder: "count",
            example: "count",
            description:
                "ชื่อตัวแปรที่ประกาศก่อนลูป ใช้ในเงื่อนไข การแสดงผล และการเปลี่ยนค่า"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปรนับ",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกคำประกาศตัวแปรนับ",
            options: ["let", "var"],
            description:
                "คำประกาศก่อน while ต้องประกาศตัวแปรนับเพียงหนึ่งตัว และอยู่ก่อนลูปทันที"
        },
        {
            key: "start",
            label: "ค่าเริ่มต้น",
            type: "number",
            required: true,
            requiredMessage:
                "กรุณากรอกค่าเริ่มต้น",
            placeholder: "1",
            example: "1",
            description:
                "จำนวนเต็มเริ่มต้นของตัวแปรนับ รองรับจำนวนเต็มในช่วงที่ Number แทนค่าได้อย่างปลอดภัย"
        },
        {
            key: "condition",
            label: "เงื่อนไขของลูป",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกเงื่อนไขของลูป",
            placeholder: "count <= 5",
            example: "count <= 5",
            description:
                "กรอกตัวแปรนับเปรียบเทียบกับจำนวนเต็มด้วย <, <=, > หรือ >= ไม่ใส่คำว่า while และไม่ใส่ JSON"
        },
        {
            key: "update",
            label: "การเปลี่ยนค่าตัวแปรนับ",
            type: "text",
            required: true,
            requiredMessage:
                "กรุณากรอกการเปลี่ยนค่าตัวแปรนับ",
            placeholder: "count++",
            example: "count++",
            description:
                "รองรับ count++, ++count, count-- หรือ --count ตามชื่อตัวแปรที่กำหนด ต้องอยู่หลังคำสั่งแสดงผลภายในลูป"
        },
        {
            key: "method",
            label: "วิธีแสดงผล",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกวิธีแสดงผล",
            options: ["console.log"],
            description:
                "ภายในปีกกาต้องมีสองคำสั่ง คือ console.log ของตัวแปรนับ แล้วตามด้วยการเปลี่ยนค่า โดยไม่เพิ่มคำสั่งอื่น"
        }
    ]
};

javascriptRuleMeta.js_function_structure = {
    group: "Functions",
    category: "functions",

    label:
        "ตรวจชื่อ พารามิเตอร์ และคำสั่งภายในฟังก์ชันตามที่กำหนด",

    description:
        "ตรวจ Function Declaration ระดับบนสุดหนึ่งรายการตามชื่อ โดยตรวจพารามิเตอร์ตามลำดับ และบังคับให้มีเพียงคำสั่งแสดงผลหรือ return ตามรูปแบบที่กำหนด",

    defaultErrorMessage:
        "กรุณาตรวจสอบชื่อ พารามิเตอร์ และคำสั่งภายในฟังก์ชันให้ตรงตามโจทย์",

    fields: [
        {
            key: "name",
            label: "ชื่อฟังก์ชัน",
            type: "text",
            required: true,
            requiredMessage: "กรุณากรอกชื่อฟังก์ชัน",
            placeholder: "sayHello",
            description:
                "ชื่อฟังก์ชันที่ประกาศด้วย function ไม่ใช่ Arrow Function, async หรือ Generator"
        },
        {
            key: "params",
            label: "พารามิเตอร์",
            type: "text",
            required: false,
            placeholder: "a, b",
            description:
                "กรอกชื่อตามลำดับ คั่นด้วยจุลภาค เช่น a, b หากไม่รับข้อมูลให้เว้นว่าง ไม่ใส่วงเล็บ"
        },
        {
            key: "body_mode",
            label: "รูปแบบคำสั่งภายใน",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกรูปแบบคำสั่งภายใน",
            options: ["output", "return"],
            description:
                "output ตรวจการแสดงข้อความ ส่วน return ตรวจนิพจน์ที่ส่งกลับ ภายในฟังก์ชันต้องมีเพียงคำสั่งนั้น"
        },
        {
            key: "method",
            label: "วิธีแสดงผล",
            type: "select",
            required: false,
            options: [
                "console.log",
                "document.write",
                "alert"
            ],
            description:
                "ใช้เฉพาะ body_mode เป็น output"
        },
        {
            key: "value",
            label: "ข้อความที่แสดง",
            type: "text",
            required: false,
            placeholder: "Hello World",
            description:
                "ใช้เฉพาะ output กรอกข้อความโดยไม่ครอบอัญประกาศ ผู้เรียนต้องส่ง String โดยตรงหนึ่งค่า"
        },
        {
            key: "return_expression",
            label: "นิพจน์ที่ส่งกลับ",
            type: "text",
            required: false,
            placeholder: "a + b",
            description:
                "ใช้เฉพาะ return กรอกนิพจน์ เช่น a + b ไม่ใส่คำว่า return หรืออัฒภาค"
        }
    ]
};

javascriptRuleMeta.js_function_call = {
    group: "Functions",
    category: "functions",

    label:
        "ตรวจการเรียกฟังก์ชัน อาร์กิวเมนต์ และการรับผลตามที่กำหนด",

    description:
        "ตรวจการเรียกชื่อฟังก์ชันโดยตรงหนึ่งครั้งในโค้ด โดยคำสั่งเรียกต้องอยู่ระดับบนสุดหลัง Function Declaration และสามารถตรวจการเก็บผลพร้อมแสดงผลในคำสั่งถัดไป",

    defaultErrorMessage:
        "กรุณาตรวจสอบการเรียกฟังก์ชัน อาร์กิวเมนต์ และการรับผลให้ตรงตามโจทย์",

    fields: [
        {
            key: "name",
            label: "ชื่อฟังก์ชัน",
            type: "text",
            required: true,
            requiredMessage: "กรุณากรอกชื่อฟังก์ชัน",
            placeholder: "sum",
            description:
                "ชื่อฟังก์ชันที่ต้องเรียกหลังประกาศ"
        },
        {
            key: "arguments",
            label: "อาร์กิวเมนต์",
            type: "text",
            required: false,
            placeholder: "5, 3",
            description:
                "กรอกเป็น JavaScript คั่นด้วยจุลภาค เช่น 5, 3 หรือ \"Maprang\" หากไม่ส่งค่าให้เว้นว่าง ไม่ใส่วงเล็บ"
        },
        {
            key: "call_mode",
            label: "รูปแบบการเรียก",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกรูปแบบการเรียก",
            options: ["statement", "variable"],
            description:
                "statement เรียกเป็นคำสั่งเดี่ยว ส่วน variable เรียกในค่าเริ่มต้นของตัวแปรรับผล"
        },
        {
            key: "kind",
            label: "คำประกาศตัวแปรรับผล",
            type: "text",
            required: false,
            placeholder: "const",
            description:
                "ใช้เฉพาะ variable กรอก const, let หรือ var"
        },
        {
            key: "result_name",
            label: "ชื่อตัวแปรรับผล",
            type: "text",
            required: false,
            placeholder: "result",
            description:
                "ใช้เฉพาะ variable เช่น result สำหรับ const result = sum(5, 3)"
        },
        {
            key: "output_next",
            label: "แสดงตัวแปรรับผลในคำสั่งถัดไป",
            type: "select",
            required: true,
            requiredMessage:
                "กรุณาเลือกการตรวจคำสั่งแสดงผลถัดไป",
            options: ["false", "true"],
            description:
                "true ใช้กับ variable เพื่อบังคับคำสั่งถัดไปเป็น console.log ของตัวแปรรับผล ส่วน false ไม่ตรวจส่วนนี้"
        }
    ]
};

export default javascriptRuleMeta;