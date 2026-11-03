const fieldConfigs = {

    exists_tag: [
        { key: "tag", label: "Tag", type: "text" }
    ],

    only_once: [
        { key: "tag", label: "Tag", type: "text" }
    ],

    forbidden_tag: [
        { key: "tag", label: "Forbidden Tag", type: "text" }
    ],

    self_closing: [
        { key: "tag", label: "Tag", type: "text" }
    ],

    attribute_exists: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "attribute", label: "Attribute", type: "text" }
    ],

    attribute_not_exists: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "attribute", label: "Attribute", type: "text" }
    ],

    attribute_equals: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "attribute", label: "Attribute", type: "text" },
        { key: "value", label: "Expected Value", type: "text" }
    ],

    attribute_not_equals: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "attribute", label: "Attribute", type: "text" },
        { key: "value", label: "Forbidden Value", type: "text" }
    ],

    class_exists: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "attribute", label: "Class Name", type: "text" }
    ],

    id_exists: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "attribute", label: "ID Name", type: "text" }
    ],

    tag_order: [
        { key: "first_tag", label: "First Tag", type: "text" },
        { key: "second_tag", label: "Second Tag", type: "text" }
    ],

    nested_tag: [
        { key: "first_tag", label: "Parent Tag", type: "text" },
        { key: "second_tag", label: "Child Tag", type: "text" }
    ],

    required_parent: [
        { key: "first_tag", label: "Parent Tag", type: "text" },
        { key: "second_tag", label: "Child Tag", type: "text" }
    ],

    tag_count: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "count", label: "Count", type: "number" }
    ],

    min_count: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "count", label: "Minimum Count", type: "number" }
    ],

    max_count: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "count", label: "Maximum Count", type: "number" }
    ],

    doctype_equals: [
        { key: "value", label: "DOCTYPE", type: "text" }
    ],

    text_equals: [
        { key: "tag", label: "Tag", type: "text" },
        { key: "text", label: "Expected Text", type: "text" }
    ],
    text_unique: [
    { key: "tag", label: "Tag", type: "text" }
],
    tag_pair: [
        {
            key: "tag",
            label: "Tag",
            type: "text"
        }
    ],
    comment_exists: [],

    comment_valid: [],

        inline_style_property_equals: [
        {
            key: "tag",
            label: "Tag",
            type: "text"
        },
        {
            key: "property",
            label: "คุณสมบัติ CSS",
            type: "text"
        },
        {
            key: "value",
            label: "ค่าที่ต้องการ",
            type: "text"
        }
    ],

};
// ---------------- CSS ----------------

fieldConfigs.selector_exists = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    }
];

fieldConfigs.property_exists = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    }
];

fieldConfigs.property_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Value",
        type: "text"
    }
];
fieldConfigs.selector_count = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "count",
        label: "Count",
        type: "number"
    }
];
fieldConfigs.property_not_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Value",
        type: "text"
    }
];
fieldConfigs.property_contains = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Required Value",
        type: "text"
    }
];
fieldConfigs.selector_contains = [
    {
        key: "value",
        label: "Required Selector Text",
        type: "text"
    }
];
fieldConfigs.property_exists_not = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Forbidden Property",
        type: "text"
    }
];
fieldConfigs.selector_not_exists = [
    {
        key: "selector",
        label: "Forbidden Selector",
        type: "text"
    }
];
fieldConfigs.property_starts_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Starts With",
        type: "text"
    }
];
fieldConfigs.property_ends_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Ends With",
        type: "text"
    }
];
fieldConfigs.property_not_contains = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Value",
        type: "text"
    }
];
fieldConfigs.property_matches_regex = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.property_not_matches_regex = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];

fieldConfigs.property_count = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Expected Count",
        type: "number"
    }
];
fieldConfigs.selector_matches_regex = [
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.selector_not_matches_regex = [
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.selector_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    }
];
fieldConfigs.selector_starts_with = [
    {
        key: "value",
        label: "Start With Value",
        type: "text"
    }
];
fieldConfigs.selector_ends_with = [
    {
        key: "value",
        label: "End With Value",
        type: "text"
    }
];
fieldConfigs.selector_has_property = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    }
];
fieldConfigs.selector_has_properties_count = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "count",
        label: "Property Count",
        type: "number"
    }
];
fieldConfigs.selector_property_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Value",
        type: "text"
    }
];
fieldConfigs.selector_property_not_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Value",
        type: "text"
    }
];
fieldConfigs.selector_has_property_count = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "count",
        label: "Property Count",
        type: "number"
    }
];
fieldConfigs.selector_property_contains = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Contains Value",
        type: "text"
    }
];
fieldConfigs.selector_property_not_contains = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Contains Value",
        type: "text"
    }
];
fieldConfigs.selector_property_matches_regex = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.selector_property_not_matches_regex = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.selector_property_starts_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Starts With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_ends_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Ends With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_not_starts_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Starts With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_not_ends_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Ends With Value",
        type: "text"
    }
];
fieldConfigs.property_value_matches_regex = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.property_value_not_matches_regex = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Regex Pattern",
        type: "text"
    }
];
fieldConfigs.property_value_starts_with = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Starts With Value",
        type: "text"
    }
];
fieldConfigs.property_value_ends_with = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Ends With Value",
        type: "text"
    }
];
fieldConfigs.property_value_not_starts_with = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Starts With Value",
        type: "text"
    }
];
fieldConfigs.property_value_not_ends_with = [
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Ends With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_contains = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Contains Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_not_contains = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Text",
        type: "text"
    }
];
fieldConfigs.selector_property_value_starts_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Starts With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_ends_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Ends With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_not_starts_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Starts With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_not_ends_with = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Ends With Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Value",
        type: "text"
    }
];
fieldConfigs.selector_property_value_not_equals = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "property",
        label: "Property",
        type: "text"
    },
    {
        key: "value",
        label: "Forbidden Value",
        type: "text"
    }
];
fieldConfigs.selector_property_count = [
    {
        key: "selector",
        label: "Selector",
        type: "text"
    },
    {
        key: "count",
        label: "Property Count",
        type: "number"
    }
];
// ==========================================
// JavaScript: คำประกาศและการกำหนดค่าใหม่
// ==========================================

fieldConfigs.js_variable_declaration = [
    {
        key: "name",
        label: "ชื่อตัวแปร",
        type: "text",
        required: true
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปร",
        type: "select",
        options: ["let", "const", "var"],
        required: true
    },
    {
        key: "type",
        label: "ชนิดข้อมูล",
        type: "select",
        options: ["string", "number", "boolean"],
        required: true
    },
    {
        key: "value",
        label: "ค่าเริ่มต้น",
        type: "text",
        required: true
    }
];

fieldConfigs.js_variable_assignment = [
    {
        key: "name",
        label: "ชื่อตัวแปร",
        type: "text",
        required: true
    },
    {
        key: "type",
        label: "ชนิดข้อมูล",
        type: "select",
        options: ["string", "number", "boolean"],
        required: true
    },
    {
        key: "value",
        label: "ค่าใหม่",
        type: "text",
        required: true
    }
];

// ==========================================
// JavaScript: ตรวจรูปแบบ Template Literal
// ==========================================

fieldConfigs.js_template_literal_equals = [
    {
        key: "name",
        label: "ชื่อตัวแปร",
        type: "text",
        required: true
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปร",
        type: "select",
        options: ["let", "const", "var"],
        required: true
    },
    {
        key: "value",
        label: "รูปแบบข้อความ Template Literal",
        type: "text",
        required: true
    }
];
fieldConfigs.js_type_conversion = [
    {
        key: "name",
        label: "ชื่อตัวแปรที่เก็บผล",
        type: "text",
        required: true
    },
    {
        key: "conversion",
        label: "วิธีการแปลงชนิดข้อมูล",
        type: "select",
        options: [
            "Number",
            "String",
            "Boolean",
            "parseInt",
            "parseFloat",
            "toString"
        ],
        required: true
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปร (ไม่บังคับ)",
        type: "text",
        required: false
    },
    {
        key: "value",
        label: "ข้อความต้นทาง (ไม่บังคับ)",
        type: "text",
        required: false
    },
    {
        key: "radix",
        label: "ฐานเลขสำหรับ parseInt (ไม่บังคับ)",
        type: "number",
        required: false
    },
    {
        key: "source",
        label: "ตัวแปรต้นทางสำหรับ toString",
        type: "text",
        required: false
    }
];
fieldConfigs.js_output = [
    {
        key: "method",
        label: "วิธีแสดงผล (ไม่บังคับ)",
        type: "text",
        required: false
    },
    {
        key: "value",
        label: "ข้อความที่ต้องแสดงผล",
        type: "text",
        required: true
    },
    {
        key: "position",
        label: "ลำดับคำสั่งแสดงผล (ไม่บังคับ)",
        type: "number",
        required: false
    }
];

fieldConfigs.js_input = [
    {
        key: "method",
        label: "วิธีรับข้อมูล",
        type: "select",
        options: ["prompt"],
        required: true
    },
    {
        key: "name",
        label: "ชื่อตัวแปรที่เก็บข้อมูล",
        type: "text",
        required: false
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปร",
        type: "text",
        required: false
    },
    {
        key: "message",
        label: "ข้อความแนะนำ",
        type: "text",
        required: false
    },
    {
        key: "argument_count",
        label: "จำนวนอาร์กิวเมนต์",
        type: "number",
        required: false
    },
    {
        key: "default_value",
        label: "ข้อความเริ่มต้นในช่องกรอก",
        type: "text",
        required: false
    },
    {
        key: "position",
        label: "ลำดับการรับข้อมูล",
        type: "number",
        required: false
    }
];

fieldConfigs.js_if_branch = [
    {
        key: "if_position",
        label: "ลำดับชุด if",
        type: "number",
        required: true
    },
    {
        key: "branch",
        label: "แขนงที่ตรวจ",
        type: "select",
        options: ["if", "else_if", "else"],
        required: true
    },
    {
        key: "branch_index",
        label: "ลำดับ else if",
        type: "number",
        required: false
    },
    {
        key: "condition",
        label: "เงื่อนไข",
        type: "text",
        required: false
    },
    {
        key: "method",
        label: "วิธีแสดงผล",
        type: "select",
        options: [
            "console.log",
            "document.write",
            "alert"
        ],
        required: true
    },
    {
        key: "value",
        label: "ข้อความภายในแขนง",
        type: "text",
        required: true
    }
];

fieldConfigs.js_switch_case = [
    {
        key: "switch_position",
        label: "ลำดับชุด switch",
        type: "number",
        required: true
    },
    {
        key: "name",
        label: "ตัวแปรที่ switch ตรวจสอบ",
        type: "text",
        required: true
    },
    {
        key: "case_position",
        label: "ลำดับกรณี",
        type: "number",
        required: true
    },
    {
        key: "branch",
        label: "ประเภทกรณี",
        type: "select",
        options: ["case", "default"],
        required: true
    },
    {
        key: "case_type",
        label: "ชนิดค่าของ case",
        type: "select",
        options: ["number", "string", "boolean"],
        required: false
    },
    {
        key: "case_value",
        label: "ค่าของ case",
        type: "text",
        required: false
    },
    {
        key: "method",
        label: "วิธีแสดงผล",
        type: "select",
        options: [
            "console.log",
            "document.write",
            "alert"
        ],
        required: true
    },
    {
        key: "value",
        label: "ข้อความภายในกรณี",
        type: "text",
        required: true
    },
    {
        key: "require_break",
        label: "บังคับ break ท้ายกรณี",
        type: "select",
        options: ["true", "false"],
        required: true
    }
];

fieldConfigs.js_for_structure = [
    {
        key: "for_position",
        label: "ลำดับลูป for",
        type: "number",
        required: true
    },
    {
        key: "name",
        label: "ชื่อตัวแปรนับ",
        type: "text",
        required: true
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปรนับ",
        type: "select",
        options: ["let", "var"],
        required: true
    },
    {
        key: "start",
        label: "ค่าเริ่มต้น",
        type: "number",
        required: true
    },
    {
        key: "condition",
        label: "เงื่อนไขของลูป",
        type: "text",
        required: true
    },
    {
        key: "update",
        label: "การเปลี่ยนค่าตัวแปรนับ",
        type: "text",
        required: true
    },
    {
        key: "method",
        label: "วิธีแสดงผล",
        type: "select",
        options: ["console.log"],
        required: true
    }
];

fieldConfigs.js_while_structure = [
    {
        key: "while_position",
        label: "ลำดับลูป while",
        type: "number",
        required: true
    },
    {
        key: "name",
        label: "ชื่อตัวแปรนับ",
        type: "text",
        required: true
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปรนับ",
        type: "select",
        options: ["let", "var"],
        required: true
    },
    {
        key: "start",
        label: "ค่าเริ่มต้น",
        type: "number",
        required: true
    },
    {
        key: "condition",
        label: "เงื่อนไขของลูป",
        type: "text",
        required: true
    },
    {
        key: "update",
        label: "การเปลี่ยนค่าตัวแปรนับ",
        type: "text",
        required: true
    },
    {
        key: "method",
        label: "วิธีแสดงผล",
        type: "select",
        options: ["console.log"],
        required: true
    }
];

fieldConfigs.js_function_structure = [
    {
        key: "name",
        label: "ชื่อฟังก์ชัน",
        type: "text",
        required: true
    },
    {
        key: "params",
        label: "พารามิเตอร์",
        type: "text",
        required: false
    },
    {
        key: "body_mode",
        label: "รูปแบบคำสั่งภายใน",
        type: "select",
        options: ["output", "return"],
        required: true
    },
    {
        key: "method",
        label: "วิธีแสดงผล",
        type: "select",
        options: [
            "console.log",
            "document.write",
            "alert"
        ],
        required: false
    },
    {
        key: "value",
        label: "ข้อความที่แสดง",
        type: "text",
        required: false
    },
    {
        key: "return_expression",
        label: "นิพจน์ที่ส่งกลับ",
        type: "text",
        required: false
    }
];

fieldConfigs.js_function_call = [
    {
        key: "name",
        label: "ชื่อฟังก์ชัน",
        type: "text",
        required: true
    },
    {
        key: "arguments",
        label: "อาร์กิวเมนต์",
        type: "text",
        required: false
    },
    {
        key: "call_mode",
        label: "รูปแบบการเรียก",
        type: "select",
        options: ["statement", "variable"],
        required: true
    },
    {
        key: "kind",
        label: "คำประกาศตัวแปรรับผล",
        type: "text",
        required: false
    },
    {
        key: "result_name",
        label: "ชื่อตัวแปรรับผล",
        type: "text",
        required: false
    },
    {
        key: "output_next",
        label: "แสดงตัวแปรรับผลในคำสั่งถัดไป",
        type: "select",
        options: ["false", "true"],
        required: true
    }
];

export default fieldConfigs;