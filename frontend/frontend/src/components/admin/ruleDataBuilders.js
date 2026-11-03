const ruleDataBuilders = {

    exists_tag: (data) => ({
        check: "exists_tag",
        tag: data.tag
    }),

    only_once: (data) => ({
        check: "only_once",
        tag: data.tag
    }),

    forbidden_tag: (data) => ({
        check: "forbidden_tag",
        tag: data.tag
    }),

    self_closing: (data) => ({
        check: "self_closing",
        tag: data.tag
    }),

    attribute_exists: (data) => ({
        check: "attribute_exists",
        tag: data.tag,
        attribute: data.attribute
    }),

    attribute_not_exists: (data) => ({
        check: "attribute_not_exists",
        tag: data.tag,
        attribute: data.attribute
    }),

    attribute_equals: (data) => ({
        check: "attribute_equals",
        tag: data.tag,
        attribute: data.attribute,
        value: data.value
    }),

    attribute_not_equals: (data) => ({
        check: "attribute_not_equals",
        tag: data.tag,
        attribute: data.attribute,
        value: data.value
    }),

    class_exists: (data) => ({
        check: "class_exists",
        tag: data.tag,
        class: data.attribute
    }),

    id_exists: (data) => ({
        check: "id_exists",
        tag: data.tag,
        id: data.attribute
    }),

    tag_order: (data) => ({
        check: "tag_order",
        first: data.first_tag,
        second: data.second_tag
    }),

    nested_tag: (data) => ({
        check: "nested_tag",
        parent: data.first_tag,
        child: data.second_tag
    }),

    required_parent: (data) => ({
        check: "required_parent",
        parent: data.first_tag,
        child: data.second_tag
    }),

    tag_count: (data) => ({
        check: "tag_count",
        tag: data.tag,
        count: Number(data.count)
    }),

    min_count: (data) => ({
        check: "min_count",
        tag: data.tag,
        count: Number(data.count)
    }),

    max_count: (data) => ({
        check: "max_count",
        tag: data.tag,
        count: Number(data.count)
    }),

   text_equals: (data) => ({
    check: "text_equals",
    tag: data.tag,
    value: data.text
}),
text_unique: (data) => ({
    check: "text_unique",
    tag: data.tag
}),
    tag_pair: (data) => ({
        check: "tag_pair",
        tag: data.tag
    }),

    comment_exists: () => ({
    check: "comment_exists"
}),

comment_valid: () => ({
    check: "comment_valid"
}),

    inline_style_property_equals: (data) => ({
        check: "inline_style_property_equals",
        tag: String(data.tag ?? "").trim(),
        property: String(data.property ?? "")
            .trim()
            .toLowerCase(),
        value: String(data.value ?? "").trim()
    }),

};


// ----------------------------------------------------
// CSS
// ----------------------------------------------------

ruleDataBuilders.selector_exists = (data) => ({
    check: "selector_exists",
    selector: data.selector
});

ruleDataBuilders.property_exists = (data) => ({
    check: "property_exists",
    selector: data.selector,
    property: data.property
});

ruleDataBuilders.property_equals = (data) => ({
    check: "property_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});
// ----------------------------------------------------
// CSS
// ----------------------------------------------------

ruleDataBuilders.selector_exists = (data) => ({
    check: "selector_exists",
    selector: data.selector
});

ruleDataBuilders.property_exists = (data) => ({
    check: "property_exists",
    selector: data.selector,
    property: data.property
});

ruleDataBuilders.property_equals = (data) => ({
    check: "property_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});

ruleDataBuilders.property_not_equals = (data) => ({
    check: "property_not_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_contains = (data) => ({
    check: "property_contains",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_contains = (data) => ({
    check: "selector_contains",
    value: data.value
});
ruleDataBuilders.property_exists_not = (data) => ({
    check: "property_exists_not",
    selector: data.selector,
    property: data.property
});
ruleDataBuilders.selector_not_exists = (data) => ({
    check: "selector_not_exists",
    selector: data.selector
});
ruleDataBuilders.property_starts_with = (data) => ({
    check: "property_starts_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_ends_with = (data) => ({
    check: "property_ends_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_not_contains = (data) => ({
    check: "property_not_contains",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_matches_regex = (data) => ({
    check: "property_matches_regex",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_not_matches_regex = (data) => ({
    check: "property_not_matches_regex",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_count = (data) => ({
    check: "selector_count",
    selector: data.selector,
    value: Number(data.count)
});
ruleDataBuilders.property_count = (data) => ({
    check: "property_count",
    property: data.property,
    value: Number(data.value)
});
ruleDataBuilders.selector_matches_regex = (data) => ({
    check: "selector_matches_regex",
    value: data.value
});
ruleDataBuilders.selector_not_matches_regex = (data) => ({
    check: "selector_not_matches_regex",
    value: data.value
});
ruleDataBuilders.selector_equals = (data) => ({
    check: "selector_equals",
    selector: data.selector
});
ruleDataBuilders.selector_starts_with = (data) => ({
    check: "selector_starts_with",
    value: data.value
});
ruleDataBuilders.selector_ends_with = (data) => ({
    check: "selector_ends_with",
    value: data.value
});
ruleDataBuilders.selector_has_property = (data) => ({
    check: "selector_has_property",
    selector: data.selector,
    property: data.property
});
ruleDataBuilders.selector_has_properties_count = (data) => ({
    check: "selector_has_properties_count",
    selector: data.selector,
    count: Number(data.count)
});
ruleDataBuilders.selector_property_equals = (data) => ({
    check: "selector_property_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_not_equals = (data) => ({
    check: "selector_property_not_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_has_property_count = (data) => ({
    check: "selector_has_property_count",
    selector: data.selector,
    property: data.property,
    count: Number(data.count)
});
ruleDataBuilders.selector_property_contains = (data) => ({
    check: "selector_property_contains",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_not_contains = (data) => ({
    check: "selector_property_not_contains",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_matches_regex = (data) => ({
    check: "selector_property_matches_regex",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_not_matches_regex = (data) => ({
    check: "selector_property_not_matches_regex",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_starts_with = (data) => ({
    check: "selector_property_starts_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_ends_with = (data) => ({
    check: "selector_property_ends_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_not_starts_with = (data) => ({
    check: "selector_property_not_starts_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_not_ends_with = (data) => ({
    check: "selector_property_not_ends_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_value_matches_regex = (data) => ({
    check: "property_value_matches_regex",
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_value_not_matches_regex = (data) => ({
    check: "property_value_not_matches_regex",
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_value_starts_with = (data) => ({
    check: "property_value_starts_with",
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_value_ends_with = (data) => ({
    check: "property_value_ends_with",
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_value_not_starts_with = (data) => ({
    check: "property_value_not_starts_with",
    property: data.property,
    value: data.value
});
ruleDataBuilders.property_value_not_ends_with = (data) => ({
    check: "property_value_not_ends_with",
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_contains = (data) => ({
    check: "selector_property_value_contains",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_not_contains = (data) => ({
    check: "selector_property_value_not_contains",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_starts_with = (data) => ({
    check: "selector_property_value_starts_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_ends_with = (data) => ({
    check: "selector_property_value_ends_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_not_starts_with = (data) => ({
    check: "selector_property_value_not_starts_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_not_ends_with = (data) => ({
    check: "selector_property_value_not_ends_with",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_equals = (data) => ({
    check: "selector_property_value_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_value_not_equals = (data) => ({
    check: "selector_property_value_not_equals",
    selector: data.selector,
    property: data.property,
    value: data.value
});
ruleDataBuilders.selector_property_count = (data) => ({
    check: "selector_property_count",
    selector: data.selector,
    count: Number(data.count)
});

// ----------------------------------------------------
// DOCTYPE
// ----------------------------------------------------

ruleDataBuilders.doctype_equals = (data) => ({
    check: "doctype_equals",
    value: data.value
});




// ----------------------------------------------------
// JAVASCRIPT
// ----------------------------------------------------


// ----------------------------------------------------
// JAVASCRIPT
// ----------------------------------------------------

ruleDataBuilders.js_variable_exists = (data) => ({
    check: "js_variable_exists",
    name: data.name
});

ruleDataBuilders.js_variable_type = (data) => ({
    check: "js_variable_type",
    name: data.name,
    type: data.type
});

ruleDataBuilders.js_variable_not_exists = (data) => ({
    check: "js_variable_not_exists",
    name: data.name
});
ruleDataBuilders.js_variable_operator = (data) => ({
    check: "js_variable_operator",
    name: data.name,
    operator: data.operator
});
ruleDataBuilders.js_comparison = (data) => ({
    check: "js_comparison",
    name: data.name,
    operator: data.operator,
    value: data.value
});
ruleDataBuilders.js_logical_operator = (data) => ({
    check: "js_logical_operator",
    operator: data.operator
});
ruleDataBuilders.js_template_literal = (data) => ({
    check: "js_template_literal",
    name: data.name
});
ruleDataBuilders.js_type_conversion = (data) => {
    const result = {
        check: "js_type_conversion",
        name: String(data.name ?? "").trim(),
        conversion: String(data.conversion ?? "").trim()
    };

    const kind = String(data.kind ?? "").trim();
    const source = String(data.source ?? "").trim();

    if (kind) {
        result.kind = kind;
    }

    if (result.conversion === "toString") {
        if (source) {
            result.source = source;
        }

        return result;
    }

    // ช่องว่างหมายถึงไม่บังคับตรวจข้อความต้นทาง
    // จึงไม่เพิ่ม value เข้าไปในเงื่อนไข
    if (
        data.value !== undefined &&
        data.value !== null &&
        String(data.value) !== ""
    ) {
        result.value = String(data.value);
    }

    if (
        result.conversion === "parseInt" &&
        data.radix !== undefined &&
        data.radix !== null &&
        String(data.radix).trim() !== ""
    ) {
        result.radix = Number(data.radix);
    }

    return result;
};
ruleDataBuilders.js_output = (data) => {
    const result = {
        check: "js_output",
        value: String(data.value ?? "")
    };

    const method = String(data.method ?? "").trim();
    const position = String(data.position ?? "").trim();

    if (method) {
        result.method = method;
    }

    if (position) {
        result.position = Number(position);
    }

    return result;
};
ruleDataBuilders.js_input = (data) => {
    const result = {
        check: "js_input",
        method: String(data.method ?? "").trim()
    };

    const name = String(data.name ?? "").trim();
    const kind = String(data.kind ?? "").trim();

    const argumentCount = String(
        data.argument_count ?? ""
    ).trim();

    const position = String(
        data.position ?? ""
    ).trim();

    if (name) {
        result.name = name;
    }

    if (kind) {
        result.kind = kind;
    }

    // มี name จึงเปิดการตรวจข้อความ
    // เพื่อไม่ให้ช่องว่างใหม่กระทบเงื่อนไขเก่า
    if (
        name &&
        data.message !== undefined &&
        data.message !== null
    ) {
        result.message = String(data.message);
    }

    if (argumentCount) {
        result.argument_count = Number(argumentCount);
    }

    // จำนวนอาร์กิวเมนต์เป็น 2:
    // ช่องค่าเริ่มต้นว่างหมายถึง String ว่าง ""
    if (result.argument_count === 2) {
        result.default_value = String(
            data.default_value ?? ""
        );
    }

    if (position) {
        result.position = Number(position);
    }

    return result;
};
ruleDataBuilders.js_if_else = (data) => ({
    check: "js_if_else"
});
ruleDataBuilders.js_switch = (data) => ({
    check: "js_switch"
});
ruleDataBuilders.js_for = (data) => ({
    check: "js_for"
});
ruleDataBuilders.js_while = (data) => ({
    check: "js_while"
});
ruleDataBuilders.js_function = (data) => ({
    check: "js_function"
});
// ==========================================
// JavaScript: คำประกาศและการกำหนดค่าใหม่
// ==========================================

ruleDataBuilders.js_variable_declaration = (data) => ({
    check: "js_variable_declaration",
    name: String(data.name ?? "").trim(),
    kind: String(data.kind ?? "").trim(),
    type: String(data.type ?? "").trim(),
    value: String(data.value ?? "")
});

ruleDataBuilders.js_variable_assignment = (data) => ({
    check: "js_variable_assignment",
    name: String(data.name ?? "").trim(),
    type: String(data.type ?? "").trim(),
    value: String(data.value ?? "")
});
// ==========================================
// JavaScript: ตรวจรูปแบบ Template Literal
// ==========================================

ruleDataBuilders.js_template_literal_equals = (data) => ({
    check: "js_template_literal_equals",
    name: String(data.name ?? "").trim(),
    kind: String(data.kind ?? "").trim(),
    value: String(data.value ?? "")
});

ruleDataBuilders.js_if_branch = (data) => {
    const result = {
        check: "js_if_branch",
        if_position: Number(data.if_position),
        branch: String(data.branch ?? "").trim(),
        method: String(data.method ?? "").trim(),
        value: String(data.value ?? "")
    };

    if (result.branch !== "else") {
        result.condition = String(
            data.condition ?? ""
        ).trim();
    }

    if (result.branch === "else_if") {
        result.branch_index = Number(data.branch_index);
    }

    return result;
};

ruleDataBuilders.js_switch_case = (data) => {
    const result = {
        check: "js_switch_case",
        switch_position: Number(data.switch_position),
        name: String(data.name ?? "").trim(),
        case_position: Number(data.case_position),
        branch: String(data.branch ?? "").trim(),
        method: String(data.method ?? "").trim(),
        value: String(data.value ?? "")
    };

    // เก็บ true / false แบบชัดเจน
    // หากยังไม่เลือกจะไม่เพิ่ม field นี้
    if (
        data.require_break === true ||
        data.require_break === "true"
    ) {
        result.require_break = true;
    } else if (
        data.require_break === false ||
        data.require_break === "false"
    ) {
        result.require_break = false;
    }

    if (result.branch === "case") {
        result.case_type = String(
            data.case_type ?? ""
        ).trim();

        result.case_value = String(
            data.case_value ?? ""
        );
    }

    return result;
};

ruleDataBuilders.js_for_structure = (data) => ({
    check: "js_for_structure",
    for_position: Number(data.for_position),
    name: String(data.name ?? "").trim(),
    kind: String(data.kind ?? "").trim(),
    start: String(data.start ?? "").trim(),
    condition: String(data.condition ?? "").trim(),
    update: String(data.update ?? "").trim(),
    method: String(data.method ?? "").trim()
});

ruleDataBuilders.js_while_structure = (data) => ({
    check: "js_while_structure",
    while_position: Number(data.while_position),
    name: String(data.name ?? "").trim(),
    kind: String(data.kind ?? "").trim(),
    start: String(data.start ?? "").trim(),
    condition: String(data.condition ?? "").trim(),
    update: String(data.update ?? "").trim(),
    method: String(data.method ?? "").trim()
});

ruleDataBuilders.js_function_structure = (data) => {
    const result = {
        check: "js_function_structure",
        name: String(data.name ?? "").trim(),
        params: String(data.params ?? "").trim(),
        body_mode: String(data.body_mode ?? "").trim()
    };

    if (result.body_mode === "output") {
        result.method = String(data.method ?? "").trim();
        result.value = String(data.value ?? "");
    }

    if (result.body_mode === "return") {
        result.return_expression = String(
            data.return_expression ?? ""
        ).trim();
    }

    return result;
};

ruleDataBuilders.js_function_call = (data) => {
    const result = {
        check: "js_function_call",
        name: String(data.name ?? "").trim(),
        arguments: String(data.arguments ?? "").trim(),
        call_mode: String(data.call_mode ?? "").trim(),
        output_next:
            data.output_next === true ||
            data.output_next === "true"
    };

    if (result.call_mode === "variable") {
        result.kind = String(data.kind ?? "").trim();

        result.result_name = String(
            data.result_name ?? ""
        ).trim();
    }

    return result;
};



export default ruleDataBuilders;