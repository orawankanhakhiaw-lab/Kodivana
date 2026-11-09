// ใช้ระบุตำแหน่งข้อผิดพลาดและโค้ดที่เกี่ยวข้อง
function marker(
    code,
    line,
    column,
    message,
    kind = "related",
    length = 1
) {
    if (!Number.isInteger(line) || line < 1) {
        return null;
    }

    const lines = code.split(/\r\n|\r|\n/);

    if (line > lines.length) {
        return null;
    }

    const start = Math.max(
        1,
        Math.min(
            Number(column) || 1,
            lines[line - 1].length + 1
        )
    );

    return {
        line,
        column: start,
        endLine: line,
        endColumn: Math.min(
            lines[line - 1].length + 1,
            start + Math.max(1, length)
        ),
        message,
        kind
    };
}

// แปลงตำแหน่งตัวอักษรเป็นบรรทัดและคอลัมน์
function offsetMarker(code, offset, message, length = 1) {
    if (!Number.isInteger(offset) || offset < 0) {
        return null;
    }

    const prefix = code
        .slice(0, offset)
        .split(/\r\n|\r|\n/);

    return marker(
        code,
        prefix.length,
        prefix[prefix.length - 1].length + 1,
        message,
        "related",
        length
    );
}

// ตรวจชื่อที่ต่างกันหนึ่งตัวอักษร
// รวมถึงการสลับตัวอักษรที่อยู่ติดกัน
function oneEditApart(a, b) {
    if (
        a === b ||
        Math.abs(a.length - b.length) > 1
    ) {
        return false;
    }

    if (a.length === b.length) {
        const differences = [];

        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) {
                differences.push(i);
            }
        }

        if (differences.length === 1) {
            return true;
        }

        return (
            differences.length === 2 &&
            differences[1] === differences[0] + 1 &&
            a[differences[0]] === b[differences[1]] &&
            a[differences[1]] === b[differences[0]]
        );
    }

    const shorter = a.length < b.length ? a : b;
    const longer = a.length < b.length ? b : a;

    let i = 0;
    let j = 0;
    let skipped = false;

    while (
        i < shorter.length &&
        j < longer.length
    ) {
        if (shorter[i] === longer[j]) {
            i++;
            j++;
        } else {
            if (skipped) {
                return false;
            }

            skipped = true;
            j++;
        }
    }

    return true;
}

// ตรวจคำสะกดคลาดเคลื่อนของแท็กโครงสร้างเอกสาร
const documentTags = new Set([
    "html",
    "head",
    "title",
    "body"
]);

// หลีกเลี่ยงการมองแท็กมาตรฐานเป็นคำสะกดผิด
const knownTags = new Set(
    (
        "html head title body base link meta style script " +
        "noscript template slot header footer main nav " +
        "section article aside address h1 h2 h3 h4 h5 h6 " +
        "hgroup search p div span a img br hr pre " +
        "blockquote ol ul li dl dt dd figure figcaption " +
        "b strong i em u s small mark sub sup del ins " +
        "code kbd samp var time abbr cite q table caption " +
        "colgroup col thead tbody tfoot tr th td form " +
        "input button label select option optgroup textarea " +
        "fieldset legend datalist output progress meter " +
        "details summary dialog audio video source track " +
        "canvas iframe embed object param picture map area " +
        "wbr ruby rt rp bdi bdo data svg math"
    ).split(/\s+/)
);

function locate(language, parsed, code, ruleData, message) {
    const found = [];

    const add = (item) => {
        if (item && found.length < 20) {
            found.push(item);
        }
    };

    try {
        // =========================
        // HTML
        // =========================
        if (language === "html" && ruleData.tag) {
            const nodes = parsed(ruleData.tag).toArray();

            // แท็กที่ตรงกับเงื่อนไขและมีอยู่จริง
            nodes.forEach((node) => {
                add(
                    offsetMarker(
                        code,
                        node.startIndex,
                        message,
                        String(node.name || "").length + 2
                    )
                );
            });

            const expected = String(ruleData.tag)
                .trim()
                .toLowerCase();

            // ถ้าไม่พบแท็กที่ต้องการ ให้ตรวจชื่อคล้ายกัน
            // เช่น htmd อาจพิมพ์ผิดจาก html
            if (
                nodes.length === 0 &&
                documentTags.has(expected)
            ) {
                parsed("*").toArray().forEach((node) => {
                    const actual = String(node.name || "")
                        .toLowerCase();

                    if (
                        !actual ||
                        knownTags.has(actual) ||
                        actual.includes("-") ||
                        !oneEditApart(actual, expected)
                    ) {
                        return;
                    }

                    add(
                        offsetMarker(
                            code,
                            node.startIndex,
                            `ชื่อแท็ก <${actual}> อาจพิมพ์ผิดจาก <${expected}> — ${message}`,
                            actual.length + 2
                        )
                    );
                });
            }
        }

        // =========================
        // CSS
        // =========================
        else if (
            language === "css" &&
            ruleData.selector
        ) {
            parsed.walkRules((node) => {
                if (
                    node.selector.trim() !==
                    String(ruleData.selector).trim()
                ) {
                    return;
                }

                const declarations = (node.nodes || [])
                    .filter((item) => {
                        return (
                            item.type === "decl" &&
                            item.prop === ruleData.property
                        );
                    });

                const targets = declarations.length
                    ? declarations
                    : [node];

                targets.forEach((target) => {
                    add(
                        marker(
                            code,
                            target.source?.start?.line,
                            target.source?.start?.column,
                            message,
                            "related",
                            target.type === "decl"
                                ? target.prop.length
                                : node.selector.length
                        )
                    );
                });
            });
        }

        // =========================
        // JavaScript
        // =========================
        else if (
            language === "javascript" &&
            ruleData.name
        ) {
            const name = String(ruleData.name).trim();
            const visited = new Set();

            function walk(node) {
                if (
                    !node ||
                    typeof node !== "object" ||
                    visited.has(node)
                ) {
                    return;
                }

                visited.add(node);

                if (
                    node.type === "Identifier" &&
                    node.name === name
                ) {
                    add(
                        marker(
                            code,
                            node.loc?.start?.line,
                            (node.loc?.start?.column ?? -1) + 1,
                            message,
                            "related",
                            name.length
                        )
                    );
                }

                for (const value of Object.values(node)) {
                    if (Array.isArray(value)) {
                        value.forEach(walk);
                    } else if (
                        value &&
                        typeof value === "object"
                    ) {
                        walk(value);
                    }
                }
            }

            walk(parsed);
        }
    } catch (_) {
        // การหาตำแหน่งเป็นข้อมูลเสริม
        // ไม่ให้กระทบผลตรวจเงื่อนไขหลัก
    }

    return found;
}

module.exports = {
    marker,
    locate
};