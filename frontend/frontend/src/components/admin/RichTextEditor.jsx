
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { EditorContent, Extension, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle, Color, FontSize, FontFamily } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import { TableKit } from "@tiptap/extension-table";
import "../../styles/RichTextEditor.css";
import "../../styles/RichTextContent.css";

const FONTS = ["Prompt", "Sarabun", "Arial", "Tahoma"];
const SIZES = ["12px", "14px", "16px", "18px", "20px", "22px", "24px", "28px", "32px", "36px", "40px", "48px", "56px"];

const LINE_HEIGHTS = ["0.5", "1", "1.15", "1.25", "1.5", "2", "2.5", "3"];
const SPACING_BLOCKS = ["paragraph", "heading"];

function selectedSpacingBlocks(doc, selection) {
    const blocks = new Map();

    for (const { $from, $to } of selection.ranges) {
        doc.nodesBetween($from.pos, $to.pos, (node, position) => {
            if (!SPACING_BLOCKS.includes(node.type.name)) return;

            // A selection ending before the next paragraph's text excludes it.
            if ($from.pos !== $to.pos && $to.pos === position + 1) return false;

            blocks.set(position, node);
            return false;
        });
    }

    return blocks;
}

const BlockLineHeight = Extension.create({
    name: "blockLineHeight",

    addGlobalAttributes() {
        return [{
            types: SPACING_BLOCKS,
            attributes: {
                lineHeight: {
                    default: null,
                    parseHTML: element => {
                        const value = element.style.lineHeight;
                        return LINE_HEIGHTS.includes(value) ? value : null;
                    },
                    renderHTML: ({ lineHeight }) =>
                        LINE_HEIGHTS.includes(lineHeight)
                            ? { style: `line-height: ${lineHeight}` }
                            : {},
                },
            },
        }];
    },

    addCommands() {
        return {
            setBlockLineHeight: value => ({ tr, dispatch }) => {
                if (value !== null && !LINE_HEIGHTS.includes(value)) return false;

                const blocks = selectedSpacingBlocks(tr.doc, tr.selection);
                if (!blocks.size) return false;

                if (dispatch) {
                    for (const [position, node] of blocks) {
                        if (node.attrs.lineHeight !== value) {
                            tr.setNodeAttribute(position, "lineHeight", value);
                        }
                    }
                }

                return true;
            },
        };
    },
});

function createExtensions() {
    return [
        // Underline is included in StarterKit v3; register it only once.
        StarterKit.configure({
            heading: { levels: [2, 3] },
            bulletList: { keepMarks: true },
            orderedList: { keepMarks: true },
        }),
        TextStyle, Color, FontSize, FontFamily, BlockLineHeight,
        Highlight.configure({ multicolor: true }),
        TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right", "justify"], defaultAlignment: "left" }),
        TableKit.configure({ table: { resizable: true, HTMLAttributes: { class: "rte-table" } } }),
    ];
}

function ToolButton({ children, label, active = false, disabled = false, onClick }) {
    return <button type="button" className={`rte-tool ${active ? "is-active" : ""}`}
        title={label} aria-label={label} aria-pressed={active} disabled={disabled}
        onMouseDown={event => event.preventDefault()} onClick={onClick}>{children}</button>;
}

export default function RichTextEditor({ value = "", onChange, placeholder = "พิมพ์ข้อความที่นี่…" }) {
    const editorId = useId();
    const onChangeRef = useRef(onChange);
    const [tableOpen, setTableOpen] = useState(false);
    const [rows, setRows] = useState("3");
    const [columns, setColumns] = useState("3");
    const [headerRow, setHeaderRow] = useState(true);
    const extensions = useMemo(() => createExtensions(), []);

    useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

    const editor = useEditor({
        extensions,
        content: value || "",
        shouldRerenderOnTransaction: true,
        parseOptions: { preserveWhitespace: "full" },
        editorProps: {
            attributes: { class: "rte-body", role: "textbox", "aria-multiline": "true", "aria-label": placeholder },
            handleKeyDown(view, event) {
                if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
                const { $from } = view.state.selection;
                for (let depth = $from.depth; depth > 0; depth--) {
                    // Let TableKit handle movement between table cells.
                    if ($from.node(depth).type.name === "table") return false;
                }
                event.preventDefault();
                view.dispatch(view.state.tr.insertText("\t"));
                return true;
            },
        },
        onUpdate({ editor: current }) { onChangeRef.current?.(current.getHTML()); },
    });

    useEffect(() => {
        if (!editor) return;
        const html = value || "";
        if (editor.getHTML() !== html) {
            editor.commands.setContent(html, { emitUpdate: false, parseOptions: { preserveWhitespace: "full" } });
        }
    }, [editor, value]);

    if (!editor) return <div className="rte-loading" role="status">กำลังเตรียมเครื่องมือแก้ไขข้อความ…</div>;

    const run = command => () => command(editor.chain().focus()).run();
    const font = String(editor.getAttributes("textStyle").fontFamily || "Prompt").replace(/["']/g, "");
    const size = editor.getAttributes("textStyle").fontSize || "";
    const spacingBlocks = selectedSpacingBlocks(editor.state.doc, editor.state.selection);
    const selectedLineHeights = new Set(
        Array.from(spacingBlocks.values(), node => node.attrs.lineHeight || "")
    );
    const lineHeight = selectedLineHeights.size > 1 ? "mixed" : selectedLineHeights.values().next().value || "";
    const color = editor.getAttributes("textStyle").color || "#2c2842";
    const inTable = editor.isActive("table");
    const rowCount = Number(rows);
    const columnCount = Number(columns);
    const dimensionsValid = Number.isInteger(rowCount) && rowCount >= 1 && rowCount <= 30 && Number.isInteger(columnCount) && columnCount >= 1 && columnCount <= 12;
    const heading = editor.isActive("heading", { level: 2 }) ? "h2" : editor.isActive("heading", { level: 3 }) ? "h3" : "p";

    const tableActions = [
        ["แถวด้านบน", "addRowBefore"], ["แถวด้านล่าง", "addRowAfter"], ["ลบแถว", "deleteRow"],
        ["คอลัมน์ซ้าย", "addColumnBefore"], ["คอลัมน์ขวา", "addColumnAfter"], ["ลบคอลัมน์", "deleteColumn"],
        ["รวมเซลล์", "mergeCells"], ["แยกเซลล์", "splitCell"], ["แถวหัวตาราง", "toggleHeaderRow"], ["ลบตาราง", "deleteTable"],
    ];

    return <div className="rte">
        <div className="rte-toolbar" role="group" aria-label="เครื่องมือจัดรูปแบบข้อความ">
            <div className="rte-group">
                <label className="rte-select-label">ฟอนต์
                    <select value={font} onChange={event => editor.chain().focus().setFontFamily(event.target.value).run()}>
                        {![...FONTS].includes(font) && <option value={font}>{font}</option>}
                        {FONTS.map(item => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>
                <label className="rte-select-label">ขนาด
                    <select value={size} onChange={event => {
                        const next = event.target.value;
                        const chain = editor.chain().focus();
                        (next ? chain.setFontSize(next) : chain.unsetFontSize()).run();
                    }}>
                        <option value="">ค่าเริ่มต้น</option>
                        {size && !SIZES.includes(size) && <option value={size}>{size}</option>}
                        {SIZES.map(item => <option key={item} value={item}>{item.replace("px", "")}</option>)}
                    </select>
                </label>
                <label className="rte-select-label">ระยะบรรทัด
                    <select
                        value={lineHeight}
                        disabled={spacingBlocks.size === 0}
                        onChange={event => editor.chain().focus().setBlockLineHeight(event.target.value || null).run()}
                    >
                        {lineHeight === "mixed" && <option value="mixed" disabled>หลายค่า</option>}
                        <option value="">ค่าเริ่มต้น</option>
                        {LINE_HEIGHTS.map(item => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>
            </div>
            <div className="rte-group">
                <ToolButton label="ตัวหนา" active={editor.isActive("bold")} onClick={run(c => c.toggleBold())}><b>B</b></ToolButton>
                <ToolButton label="ตัวเอียง" active={editor.isActive("italic")} onClick={run(c => c.toggleItalic())}><i>I</i></ToolButton>
                <ToolButton label="ขีดเส้นใต้" active={editor.isActive("underline")} onClick={run(c => c.toggleUnderline())}><u>U</u></ToolButton>
                <ToolButton label="ไฮไลต์ข้อความ" active={editor.isActive("highlight")} onClick={run(c => c.toggleHighlight({ color: "#ffe8a3" }))}>ไฮไลต์</ToolButton>
                <label className="rte-color" title="สีข้อความ">สี<input aria-label="สีข้อความ" type="color" value={/^#[0-9a-f]{6}$/i.test(color) ? color : "#2c2842"} onChange={event => editor.chain().focus().setColor(event.target.value).run()} /></label>
                <ToolButton label="ล้างสีข้อความ" onClick={run(c => c.unsetColor())}>ล้างสี</ToolButton>
            </div>
            <div className="rte-group">
                {[ ["left", "ชิดซ้าย"], ["center", "กึ่งกลาง"], ["right", "ชิดขวา"], ["justify", "ชิดขอบ"] ].map(([align, label]) =>
                    <ToolButton key={align} label={label} active={editor.isActive({ textAlign: align })} onClick={run(c => c.setTextAlign(align))}>{label}</ToolButton>
                )}
            </div>
            <div className="rte-group">
                <ToolButton label="รายการแบบจุด" active={editor.isActive("bulletList")} onClick={run(c => c.toggleBulletList())}>• รายการ</ToolButton>
                <ToolButton label="รายการแบบตัวเลข" active={editor.isActive("orderedList")} onClick={run(c => c.toggleOrderedList())}>1. รายการ</ToolButton>
                <button type="button" className={`rte-tool ${tableOpen ? "is-active" : ""}`} aria-expanded={tableOpen} aria-controls={`${editorId}-table`} onMouseDown={event => event.preventDefault()} onClick={() => setTableOpen(open => !open)}>▦ สร้างตาราง</button>
            </div>
            <div className="rte-group">
                <ToolButton label="ล้างรูปแบบข้อความที่เลือก" onClick={run(c => c.unsetAllMarks().setParagraph().unsetTextAlign().setBlockLineHeight(null))}>ล้างรูปแบบ</ToolButton>
                <ToolButton label="ย้อนกลับ" disabled={!editor.can().undo()} onClick={run(c => c.undo())}>↶</ToolButton>
                <ToolButton label="ทำซ้ำ" disabled={!editor.can().redo()} onClick={run(c => c.redo())}>↷</ToolButton>
            </div>
        </div>

        {tableOpen && <div className="rte-insert-table" id={`${editorId}-table`}>
            <strong>สร้างตาราง</strong>
            <label>แถว<input type="number" min="1" max="30" value={rows} onChange={event => setRows(event.target.value)} /></label>
            <label>คอลัมน์<input type="number" min="1" max="12" value={columns} onChange={event => setColumns(event.target.value)} /></label>
            <label className="rte-checkbox"><input type="checkbox" checked={headerRow} onChange={event => setHeaderRow(event.target.checked)} />มีแถวหัวตาราง</label>
            <button type="button" className="rte-tool is-active" disabled={!dimensionsValid || !editor.can().insertTable({ rows: rowCount, cols: columnCount, withHeaderRow: headerRow })}
                onClick={() => {
                    if (!dimensionsValid) return;
                    const inserted = editor.chain().focus().insertTable({ rows: rowCount, cols: columnCount, withHeaderRow: headerRow }).run();
                    if (inserted) setTableOpen(false);
                }}>แทรกตาราง</button>
            <button type="button" className="rte-tool" onClick={() => setTableOpen(false)}>ยกเลิก</button>
            {!dimensionsValid && <span className="rte-help" role="status">กำหนด 1–30 แถว และ 1–12 คอลัมน์</span>}
        </div>}

        {inTable && <div className="rte-table-tools" role="group" aria-label="จัดการตารางที่เลือก">
            {tableActions.map(([label, command]) => <ToolButton key={command} label={label}
                disabled={!editor.can()[command]()}
                onClick={run(chain => chain[command]())}>{label}</ToolButton>)}
            <span className="rte-help">ลากเลือกหลายเซลล์เพื่อรวมเซลล์ · ใช้ Tab / Shift+Tab เพื่อเปลี่ยนช่อง</span>
        </div>}

        <div className="rte-surface" data-empty={editor.isEmpty ? "true" : "false"} data-placeholder={placeholder}>
            <EditorContent editor={editor} />
        </div>
        <div className="rte-footer">เลือกข้อความเพื่อจัดรูปแบบ · ระยะบรรทัดใช้กับย่อหน้าที่เคอร์เซอร์อยู่หรือย่อหน้าที่เลือก</div>
    </div>;
}