exports.exists_tag = ($,code, ruleData) => {

    const tag = ruleData.tag;

    return $(tag).length > 0;

};

exports.tag_count = ($,code, ruleData) => {

    const tag = ruleData.tag;

    return $(tag).length === ruleData.count;

};


exports.text_equals = ($, code, ruleData) => {
    const tag = ruleData.tag;
    const expected = ruleData.value;

    const elements = $(tag);

    // ไม่มีแท็กให้ตรวจ ถือว่าไม่ผ่าน
    if (elements.length === 0) {
        return false;
    }

    return elements.toArray().every((element) => {
        return $(element).text().trim() === expected;
    });
};


exports.attribute_exists = ($,code, ruleData) => {

    const tag = ruleData.tag;

    const attribute = ruleData.attribute;

    const element = $(tag);

    if (element.length === 0) {

        return false;

    }

    return element.attr(attribute) !== undefined;

};

exports.attribute_equals = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const attribute = ruleData.attribute;

    const expected = ruleData.value;

    const element = $(tag);

    if (element.length === 0) {

        return false;

    }

    return element.attr(attribute) === expected;

};
exports.class_exists = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const expectedClass = ruleData.class;

    let passed = false;

    $(tag).each((i, element) => {

        if ($(element).hasClass(expectedClass)) {

            passed = true;

        }

    });

    return passed;

};
exports.id_exists = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const expectedId = ruleData.id;

    let passed = false;

    $(tag).each((i, element) => {

        if ($(element).attr("id") === expectedId) {

            passed = true;

        }

    });

    return passed;

};
exports.tag_order = ($, code, ruleData) => {

    const first = ruleData.first;
    const second = ruleData.second;

    const firstIndex = code.indexOf(`<${first}`);
    const secondIndex = code.indexOf(`<${second}`);

    if (firstIndex === -1 || secondIndex === -1) {
        return false;
    }

    return firstIndex < secondIndex;

};
exports.only_once = ($, code, ruleData) => {

    const tag = ruleData.tag;

    return $(tag).length === 1;

};


exports.nested_tag = ($, code, ruleData) => {
    const parent = ruleData.parent;
    const child = ruleData.child;

    const children = $(child);

    // ต้องมีแท็กลูกอยู่จริง
    if (children.length === 0) {
        return false;
    }

    // ต้องมีแท็กแม่อยู่จริง
    if ($(parent).length === 0) {
        return false;
    }

    // แท็กลูกทุกตัวต้องอยู่ภายในแท็กแม่
    return children.toArray().every((element) => {
        return $(element).parents(parent).length > 0;
    });
};

exports.required_parent = ($, code, ruleData) => {
    const parent = ruleData.parent;
    const child = ruleData.child;

    const children = $(child);

    if (children.length === 0) {
        return false;
    }

    if ($(parent).length === 0) {
        return false;
    }

    return children.toArray().every((element) => {
        return $(element).parents(parent).length > 0;
    });
};


// ----------------------------------------------------
// forbidden_tag
// ----------------------------------------------------

exports.forbidden_tag = ($, code, ruleData) => {

    const tag = ruleData.tag;

    return $(tag).length === 0;

};


// ----------------------------------------------------
// self_closing
// ----------------------------------------------------

exports.self_closing = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const regex = new RegExp(`<${tag}[^>]*\\/\\s*>`, "i");

    return regex.test(code);

};


// ----------------------------------------------------
// attribute_not_exists
// ----------------------------------------------------

exports.attribute_not_exists = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const attribute = ruleData.attribute;

    let passed = true;

    $(tag).each((i, element) => {

        if ($(element).attr(attribute) !== undefined) {

            passed = false;

        }

    });

    return passed;

};


// ----------------------------------------------------
// attribute_not_equals
// ----------------------------------------------------

exports.attribute_not_equals = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const attribute = ruleData.attribute;

    const value = ruleData.value;

    let passed = true;

    $(tag).each((i, element) => {

        if ($(element).attr(attribute) === value) {

            passed = false;

        }

    });

    return passed;

};


// ----------------------------------------------------
// min_count
// ----------------------------------------------------

exports.min_count = ($, code, ruleData) => {

    const tag = ruleData.tag;

    return $(tag).length >= ruleData.count;

};


// ----------------------------------------------------
// max_count
// ----------------------------------------------------

exports.max_count = ($, code, ruleData) => {

    const tag = ruleData.tag;

    return $(tag).length <= ruleData.count;

};
// ----------------------------------------------------
// doctype_equals
// ----------------------------------------------------

exports.doctype_equals = ($, code, ruleData) => {

    const expected = ruleData.value;

    return code.trim().toLowerCase().startsWith(
        expected.toLowerCase()
    );

};

// ----------------------------------------------------
// text_unique
// ----------------------------------------------------

exports.text_unique = ($, code, ruleData) => {

    const tag = ruleData.tag;

    const texts = [];

    $(tag).each((i, element) => {

        const text = $(element).text().trim();

        texts.push(text);

    });

    return new Set(texts).size === texts.length;

};

// ----------------------------------------------------
// tag_pair
// ----------------------------------------------------


exports.tag_pair = ($, code, ruleData) => {
    // แท็กที่ Test Case ต้องการตรวจ
    const requiredTag = String(ruleData.tag ?? "")
        .trim()
        .toLowerCase();

    if (!requiredTag) {
        return false;
    }

    // แท็ก HTML ที่ไม่ต้องมี Closing Tag
    const voidTags = new Set([
        "area", "base", "br", "col", "embed",
        "hr", "img", "input", "link", "meta",
        "param", "source", "track", "wbr"
    ]);

    // ลบ Comment เพื่อไม่ให้แท็กภายใน Comment
    // ถูกนำมาตรวจเป็นแท็กจริง
    const cleanCode = String(code ?? "").replace(
        /<!--[\s\S]*?-->/g,
        ""
    );

    // ตรวจเฉพาะแท็กที่มีรูปแบบถูกต้อง
    const tagRegex =
        /<\s*(\/?)\s*([a-zA-Z][\w:-]*)\b[^>]*>/g;

    const stack = [];

    let foundRequiredTag = false;
    let requiredOpenCount = 0;
    let requiredCloseCount = 0;

    let match;

    while (
        (match = tagRegex.exec(cleanCode)) !== null
    ) {
        const isClosing = match[1] === "/";
        const tagName = match[2].toLowerCase();
        const fullTag = match[0];

        // ข้าม DOCTYPE
        if (tagName === "doctype") {
            continue;
        }

        // ตรวจว่าพบแท็กที่กำหนดหรือไม่
        if (tagName === requiredTag) {
            foundRequiredTag = true;
        }

        // Closing Tag
        if (isClosing) {
            if (tagName === requiredTag) {
                requiredCloseCount++;
            }

            // ไม่มีแท็กเปิดรอปิด
            if (stack.length === 0) {
                return false;
            }

            const lastOpenedTag =
                stack[stack.length - 1];

            // ต้องปิดแท็กตามลำดับที่เปิด
            if (lastOpenedTag !== tagName) {
                return false;
            }

            stack.pop();
            continue;
        }

        // แท็กเปิด
        if (tagName === requiredTag) {
            requiredOpenCount++;
        }

        // Self-closing Tag เช่น <img />
        const isSelfClosing =
            /\/\s*>$/.test(fullTag);

        if (isSelfClosing) {
            continue;
        }

        // Void Tag ไม่ต้องมี Closing Tag
        if (voidTags.has(tagName)) {
            continue;
        }

        stack.push(tagName);
    }

    // ต้องมีแท็กที่ Test Case กำหนดอยู่จริง
    if (!foundRequiredTag) {
        return false;
    }

    // ถ้าเป็น Void Tag ไม่ต้องมีแท็กปิด
    if (voidTags.has(requiredTag)) {
        return requiredOpenCount > 0;
    }

    // ต้องมีแท็กเปิดและแท็กปิดครบ
    if (requiredOpenCount === 0) {
        return false;
    }

    if (requiredOpenCount !== requiredCloseCount) {
        return false;
    }

    // ต้องไม่มีแท็กเปิดค้างอยู่
    return stack.length === 0;
};


exports.comment_exists = ($, code, ruleData) => {
    return /<!--[\s\S]*?-->/.test(code);
};


exports.comment_valid = ($, code, ruleData) => {

    const commentRegex = /<!--([\s\S]*?)-->/g;

    let match;
    let found = false;

    while ((match = commentRegex.exec(code)) !== null) {

        found = true;

        const commentContent = match[1];

        // ห้ามมี -- อยู่ภายในข้อความ Comment
        if (commentContent.includes("--")) {
            return false;
        }

        // ไม่อนุญาตให้มี <!-- ซ้อนอยู่ภายใน Comment
        if (commentContent.includes("<!--")) {
            return false;
        }
    }

    // ตรวจว่ามี Comment ที่เปิดหรือปิดไม่ครบหรือไม่
    const codeWithoutComments = code.replace(commentRegex, "");

    if (
        codeWithoutComments.includes("<!--") ||
        codeWithoutComments.includes("-->")
    ) {
        return false;
    }

    // ต้องมี Comment อย่างน้อย 1 ตัว
    return found;
};

// ----------------------------------------------------
// inline_style_property_equals
// ตรวจค่าคุณสมบัติ CSS ภายในแอตทริบิวต์ style
// ----------------------------------------------------

exports.inline_style_property_equals = ($, code, ruleData) => {
    const postcss = require("postcss");

    const tag = String(ruleData.tag ?? "").trim();
    const property = String(ruleData.property ?? "")
        .trim()
        .toLowerCase();

    const expected = String(ruleData.value ?? "").trim();

    if (!tag || !property || !expected) {
        return false;
    }

    const elements = $(tag);

    // ต้องพบองค์ประกอบที่ต้องการตรวจ
    if (elements.length === 0) {
        return false;
    }

    // องค์ประกอบที่เลือกทุกตัวต้องผ่าน
    return elements.toArray().every((element) => {
        const style = $(element).attr("style");

        if (typeof style !== "string" || !style.trim()) {
            return false;
        }

        try {
            const root = postcss.parse(style);

            let selectedDeclaration = null;

            for (const node of root.nodes) {
                if (node.type === "comment") {
                    continue;
                }

                // Inline Style ต้องเป็นรายการประกาศคุณสมบัติ
                if (node.type !== "decl") {
                    return false;
                }

                if (node.prop.toLowerCase() !== property) {
                    continue;
                }

                // ถ้าประกาศซ้ำ ให้ใช้ลำดับและ !important
                // เพื่อเลือกค่าที่มีผลเหนือกว่า
                if (
                    selectedDeclaration === null ||
                    !selectedDeclaration.important ||
                    node.important
                ) {
                    selectedDeclaration = node;
                }
            }

            if (selectedDeclaration === null) {
                return false;
            }

            return (
                selectedDeclaration.value.trim() === expected
            );
        } catch (error) {
            return false;
        }
    });
};