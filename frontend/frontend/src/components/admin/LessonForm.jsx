import RichTextEditor from "./RichTextEditor";
import {
    useEffect,
    useRef,
    useState,
} from "react";
/* =========================================================
   Icons
========================================================= */

const Icon = ({ children, size = 16 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const I = {
    left: <path d="M3 6h18M3 12h12M3 18h16" />,
    center: <path d="M3 6h18M6 12h12M4 18h16" />,
    right: <path d="M3 6h18M9 12h12M5 18h16" />,
    justify: <path d="M3 6h18M3 12h18M3 18h18" />,
    undo: <path d="M3 7v6h6M3 13a9 9 0 109-9 9 9 0 00-6.4 2.6" />,
    redo: <path d="M21 7v6h-6M21 13a9 9 0 11-9-9 9 9 0 016.4 2.6" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    edit: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
        </>
    ),
    check: <path d="M5 13l4 4L19 7" />,
    chevron: <path d="M6 9l6 6 6-6" />,
    image: (
        <>
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="M21 16l-5-5-8 8" />
        </>
    ),
};

/* =========================================================
   Dropdown (แทน <select> เดิม ให้เข้ากับธีม)
   - variant "field" : ช่องกรอกแบบเต็มความกว้าง
   - variant "tool"  : ปุ่มเล็กบน Toolbar
========================================================= */

function Dropdown({
    value,
    onChange,
    options,
    placeholder = "เลือก",
    variant = "field",
    title,
    ariaLabel,
}) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    const rootRef = useRef(null);
    const listRef = useRef(null);

    const selectedIndex = options.findIndex(
        (option) => String(option.value) === String(value)
    );

    const selected =
        selectedIndex >= 0 ? options[selectedIndex] : null;

    /* ปิดเมื่อคลิกนอกกล่อง */
    useEffect(() => {
        if (!open) return;

        const handleOutside = (event) => {
            if (
                rootRef.current &&
                !rootRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutside);

        return () =>
            document.removeEventListener("mousedown", handleOutside);
    }, [open]);

    /* เลื่อนรายการที่ถูกเลือกด้วยคีย์บอร์ดให้อยู่ในกรอบ */
    useEffect(() => {
        if (!open || active < 0) return;

        listRef.current?.children[active]?.scrollIntoView({
            block: "nearest",
        });
    }, [open, active]);

    const openMenu = () => {
        setActive(selectedIndex >= 0 ? selectedIndex : 0);
        setOpen(true);
    };

    const choose = (option) => {
        onChange(option.value);
        setOpen(false);
    };

    const handleKeyDown = (event) => {
        if (event.key === "Escape") {
            setOpen(false);
            return;
        }

        if (
            event.key === "ArrowDown" ||
            event.key === "ArrowUp"
        ) {
            event.preventDefault();

            if (!open) {
                openMenu();
                return;
            }

            setActive((prev) => {
                const next =
                    prev + (event.key === "ArrowDown" ? 1 : -1);

                return (next + options.length) % options.length;
            });

            return;
        }

        if (event.key === "Enter" && open && active >= 0) {
            event.preventDefault();
            choose(options[active]);
        }
    };

    const label = selected
        ? selected.short ?? selected.label
        : placeholder;

    return (
        <div
            ref={rootRef}
            className={`lsf-dd ${variant} ${open ? "open" : ""}`}
        >
            <button
                type="button"
                className="lsf-dd-btn"
                title={title}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => (open ? setOpen(false) : openMenu())}
                onKeyDown={handleKeyDown}
            >
                <span className={selected ? "" : "ph"}>
                    {label}
                </span>

                <span className="lsf-dd-chev">
                    <Icon size={16}>{I.chevron}</Icon>
                </span>
            </button>

            {open && (
                <ul
                    ref={listRef}
                    className="lsf-dd-menu"
                    role="listbox"
                >
                    {options.map((option, index) => {
                        const isSelected = index === selectedIndex;

                        return (
                            <li
                                key={String(option.value)}
                                role="option"
                                aria-selected={isSelected}
                                className={`lsf-dd-item ${
                                    index === active ? "active" : ""
                                } ${isSelected ? "selected" : ""}`}
                                onMouseEnter={() => setActive(index)}
                                onMouseDown={(event) =>
                                    event.preventDefault()
                                }
                                onClick={() => choose(option)}
                            >
                                <span>{option.label}</span>

                                {isSelected && (
                                    <Icon size={16}>{I.check}</Icon>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}



/* =========================================================
   Image Helpers
========================================================= */

function parseImages(value) {
    if (!value) {
        return [];
    }

    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);

            if (Array.isArray(parsed)) {
                return parsed;
            }

            return [value];
        } catch {
            return value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
        }
    }

    return [];
}

function getImageSource(image) {
    if (!image) {
        return "";
    }

    if (typeof image === "string") {
        if (
            image.startsWith("http://") ||
            image.startsWith("https://") ||
            image.startsWith("blob:") ||
            image.startsWith("data:")
        ) {
            return image;
        }

        return `https://codelab-api-b0no.onrender.com/${image.replace(
            /^\/+/,
            ""
        )}`;
    }

    if (image.previewUrl) {
        return image.previewUrl;
    }

    if (image.url) {
        if (
            image.url.startsWith("http://") ||
            image.url.startsWith("https://") ||
            image.url.startsWith("blob:") ||
            image.url.startsWith("data:")
        ) {
            return image.url;
        }

        return `https://codelab-api-b0no.onrender.com/${image.url.replace(
            /^\/+/,
            ""
        )}`;
    }

    return "";
}

/* =========================================================
   Rich Text Editor
========================================================= */



/* =========================================================
   Lesson Form
========================================================= */

function LessonForm({
    categories = [],
    editingLesson,
    onSaved,
    onCancel,
    showHeader = true,
}) {
    const [categoryId, setCategoryId] =
        useState("");

    const isCssLesson = categories.some(category =>
        String(category.id) === String(categoryId) &&
        String(category.name).toLowerCase() === "css"
    );

    const isJsLesson = categories.some(category =>
        String(category.id) === String(categoryId) &&
        ["javascript", "js"].includes(String(category.name).trim().toLowerCase())
    );
    const hasCompanionHtml = isCssLesson || isJsLesson;

    const [title, setTitle] =
        useState("");

    const [orderIndex, setOrderIndex] =
        useState(1);

    const [contents, setContents] =
        useState([
            {
                content: "",
                example_code: "",
                    example_html: "",
                    example_description: "",
                images: [],
            },
        ]);

    const [showConfirm, setShowConfirm] =
        useState(false);

    const [isSaving, setIsSaving] =
        useState(false);

    const contentsRef =
        useRef(contents);

    /* =====================================================
       Sync Contents Ref
    ====================================================== */

    useEffect(() => {
        contentsRef.current =
            contents;
    }, [contents]);

    /* =====================================================
       Load Editing Lesson
    ====================================================== */

    useEffect(() => {
        if (!editingLesson) {
            setCategoryId("");
            setTitle("");
            setOrderIndex(1);

            setContents([
                {
                    content: "",
                    example_code: "",
                    example_html: "",
                    example_description: "",
                    images: [],
                },
            ]);

            return;
        }

        setCategoryId(
            editingLesson.category_id ||
            editingLesson.categoryId ||
            ""
        );

        setTitle(
            editingLesson.title ||
            ""
        );

        setOrderIndex(
            editingLesson.order_index ||
            editingLesson.orderIndex ||
            1
        );

        const editingContents =
            Array.isArray(
                editingLesson.contents
            )
                ? editingLesson.contents
                : [];

        if (
            editingContents.length ===
            0
        ) {
            setContents([
                {
                    content:
                        editingLesson.content ||
                        "",

                    example_code:
                        editingLesson.example_code ||
                        "",

                            example_html: editingLesson.example_html || "",

                            example_description: editingLesson.example_description || "",

                    images:
                        parseImages(
                            editingLesson.example_image
                        ).map(
                            (image) => ({
                                url:
                                    typeof image === "string"
                                        ? image
                                        : image.url || "",

                                file: null,

                                previewUrl: null,

                                description:
                                    typeof image === "string"
                                        ? ""
                                        : image.description || "",
                            })
                        ),
                },
            ]);

            return;
        }

        const mappedContents =
            editingContents.map(
                (item) => ({
                    content:
                        item.content ||
                        "",

                    example_code:
                        item.example_code ||
                        "",

                            example_html: item.example_html || "",

                            example_description: item.example_description || "",

                    images:
                        parseImages(
                            item.images ||
                            item.example_image
                        ).map(
                            (image) => ({
                                url:
                                    typeof image === "string"
                                        ? image
                                        : image.url || "",

                                file: null,

                                previewUrl: null,

                                description:
                                    typeof image === "string"
                                        ? ""
                                        : image.description || "",
                            })
                        ),
                })
            );

        setContents(
            mappedContents
        );
    }, [editingLesson]);

    /* =====================================================
       Cleanup Object URLs
    ====================================================== */

    useEffect(() => {
        return () => {
            contentsRef.current.forEach(
                (contentSet) => {
                    contentSet.images?.forEach(
                        (image) => {
                            if (
                                image.previewUrl
                            ) {
                                URL.revokeObjectURL(
                                    image.previewUrl
                                );
                            }
                        }
                    );
                }
            );
        };
    }, []);

    /* =====================================================
       Content Handlers
    ====================================================== */

    const handleContentChange = (
        index,
        field,
        value
    ) => {
        setContents(
            (prev) =>
                prev.map(
                    (
                        item,
                        itemIndex
                    ) =>
                        itemIndex ===
                        index
                            ? {
                                ...item,
                                [field]:
                                    value,
                            }
                            : item
                )
        );
    };

    const handleAddContent = () => {
        setContents(
            (prev) => [
                ...prev,

                {
                    content: "",
                    example_code: "",
                    example_html: "",
                    example_description: "",
                    images: [],
                },
            ]
        );
    };

    const handleRemoveContent = (
        index
    ) => {
        if (
            contents.length === 1
        ) {
            return;
        }

        setContents(
            (prev) =>
                prev.filter(
                    (
                        _,
                        itemIndex
                    ) =>
                        itemIndex !==
                        index
                )
        );
    };

    /* =====================================================
       Image Handlers
    ====================================================== */

    const handleAddImages = (
        contentIndex,
        event
    ) => {
        const files =
            Array.from(
                event.target.files ||
                    []
            );

        if (
            files.length === 0
        ) {
            return;
        }

        const newImages =
            files.map(
                (file) => ({
                    url: "",
                    file,
                    previewUrl:
                        URL.createObjectURL(
                            file
                        ),
                    description: ""
                })
            );

        setContents(
            (prev) =>
                prev.map(
                    (
                        item,
                        index
                    ) =>
                        index ===
                        contentIndex
                            ? {
                                ...item,

                                images: [
                                    ...item.images,
                                    ...newImages,
                                ],
                            }
                            : item
                )
        );

        event.target.value =
            "";
    };

    const handleReplaceImage = (
        contentIndex,
        imageIndex,
        event
    ) => {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        setContents(
            (prev) =>
                prev.map(
                    (
                        item,
                        index
                    ) => {
                        if (
                            index !==
                            contentIndex
                        ) {
                            return item;
                        }

                        const currentImage =
                            item.images[
                                imageIndex
                            ];

                        if (
                            currentImage?.previewUrl
                        ) {
                            URL.revokeObjectURL(
                                currentImage.previewUrl
                            );
                        }

                        const newImage = {
                            url: "",
                            file,
                            previewUrl:
                                URL.createObjectURL(
                                    file
                                ),
                            description: ""
                        };

                        return {
                            ...item,

                            images:
                                item.images.map(
                                    (
                                        image,
                                        currentIndex
                                    ) =>
                                        currentIndex ===
                                        imageIndex
                                            ? newImage
                                            : image
                                ),
                        };
                    }
                )
        );

        event.target.value =
            "";
    };

    const handleRemoveImage = (
        contentIndex,
        imageIndex
    ) => {
        setContents(
            (prev) =>
                prev.map(
                    (
                        item,
                        index
                    ) => {
                        if (
                            index !==
                            contentIndex
                        ) {
                            return item;
                        }

                        const image =
                            item.images[
                                imageIndex
                            ];

                        if (
                            image?.previewUrl
                        ) {
                            URL.revokeObjectURL(
                                image.previewUrl
                            );
                        }

                        return {
                            ...item,

                            images:
                                item.images.filter(
                                    (
                                        _,
                                        currentIndex
                                    ) =>
                                        currentIndex !==
                                        imageIndex
                                ),
                        };
                    }
                )
        );
    };

    const handleImageDescriptionChange = (
        contentIndex,
        imageIndex,
        value
    ) => {
        setContents((prev) =>
            prev.map((item, index) =>
                index !== contentIndex
                    ? item
                    : {
                        ...item,
                        images: item.images.map(
                            (image, currentIndex) =>
                                currentIndex === imageIndex
                                    ? {
                                        ...image,
                                        description: value,
                                    }
                                    : image
                        ),
                    }
            )
        );
    };

    /* =====================================================
       Validation
    ====================================================== */

    const handleOpenConfirm =
        () => {
            if (!categoryId) {
                alert(
                    "กรุณาเลือกหมวดหมู่"
                );

                return;
            }

            if (!title.trim()) {
                alert(
                    "กรุณากรอกชื่อบทเรียน"
                );

                return;
            }

            if (
                !orderIndex ||
                Number(orderIndex) < 1
            ) {
                alert(
                    "กรุณากรอกลำดับบทเรียนให้ถูกต้อง"
                );

                return;
            }

            if (
                contents.length ===
                0
            ) {
                alert(
                    "กรุณาเพิ่มเนื้อหาบทเรียนอย่างน้อย 1 ชุด"
                );

                return;
            }

            const hasEmptyContent =
                contents.some(
                    (item) =>
                        !item.content ||
                        item.content
                            .replace(
                                /<[^>]*>/g,
                                ""
                            )
                            .trim() ===
                            ""
                );

            if (
                hasEmptyContent
            ) {
                alert(
                    "กรุณากรอกเนื้อหาบทเรียนให้ครบทุกชุด"
                );

                return;
            }

            const hasEmptyImageDescription =
                contents.some((item) =>
                    item.images.some(
                        (image) =>
                            !image.description ||
                            image.description.trim() === ""
                    )
                );

            if (hasEmptyImageDescription) {
                alert("กรุณากรอกคำอธิบายรูปภาพให้ครบทุกภาพ");
                return;
            }

            setShowConfirm(
                true
            );
        };

    /* =====================================================
       Save Lesson
    ====================================================== */

    const handleConfirmSave =
        async () => {
            if (isSaving) {
                return;
            }

            setIsSaving(true);

            try {
                const formData =
                    new FormData();

                formData.append(
                    "category_id",
                    String(
                        categoryId
                    )
                );

                formData.append(
                    "title",
                    title.trim()
                );

                formData.append(
                    "order_index",
                    String(
                        orderIndex
                    )
                );

                /* ---------------------------------------------
                   Content Sets
                --------------------------------------------- */

                const contentSets =
                    contents.map(
                        (
                            item,
                            contentIndex
                        ) => ({
                            content:
                                item.content ||
                                "",

                            example_code:
                                item.example_code ||
                                "",

                            example_html: item.example_html || "",

                            example_description: item.example_description || "",

                            images:
                                (item.images || [])
                                    .map(
                                        (
                                            image,
                                            imageIndex
                                        ) => {

                                            /*
                                             * รูปใหม่ที่เลือกจากเครื่อง
                                             */
                                            if (
                                                image.file
                                            ) {
                                                return {
                                                    fileField:
                                                        `example_image_${contentIndex}_${imageIndex}`,

                                                    description:
                                                        image.description ||
                                                        "",
                                                };
                                            }

                                            /*
                                             * รูปเดิมที่มีอยู่แล้ว
                                             */
                                            if (
                                                image.url
                                            ) {
                                                return {
                                                    url:
                                                        image.url,

                                                    description:
                                                        image.description ||
                                                        "",
                                                };
                                            }

                                            return null;
                                        }
                                    )
                                    .filter(Boolean),
                        })
                    );

                formData.append(
                    "content_sets",
                    JSON.stringify(
                        contentSets
                    )
                );

                /* ---------------------------------------------
                   New Images
                --------------------------------------------- */

                contents.forEach(
                    (
                        contentSet,
                        contentIndex
                    ) => {
                        contentSet.images.forEach(
                            (
                                image,
                                imageIndex
                            ) => {
                                if (
                                    image.file
                                ) {
                                    formData.append(
                                        `example_image_${contentIndex}_${imageIndex}`,
                                        image.file
                                    );
                                }
                            }
                        );
                    }
                );

                /* ---------------------------------------------
                   Request
                --------------------------------------------- */

                const isEditing =
                    Boolean(
                        editingLesson?.id
                    );

                const url =
                    isEditing
                        ? `https://codelab-api-b0no.onrender.com/api/admin/lessons/${editingLesson.id}`
                        : "https://codelab-api-b0no.onrender.com/api/admin/lessons";

                const response =
                    await fetch(
                        url,
                        {
                            method:
                                isEditing
                                    ? "PUT"
                                    : "POST",

                            body:
                                formData,
                        }
                    );

                const data =
                    await response.json();

                if (
                    !response.ok
                ) {
                    throw new Error(
                        data?.message ||
                        "ไม่สามารถบันทึกบทเรียนได้"
                    );
                }

                // Clear only after the API confirms that the save succeeded.
                contentsRef.current.forEach(item => item.images?.forEach(image => {
                    if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
                }));
                const emptyContents = [{ content: "", example_code: "", example_html: "", example_description: "", images: [] }];
                contentsRef.current = emptyContents;
                setCategoryId("");
                setTitle("");
                setOrderIndex(1);
                setContents(emptyContents);
                setShowConfirm(false);

                // Refresh failures must not be reported as a failed database save.
                if (onSaved) {
                    try { await onSaved(data); }
                    catch (refreshError) { console.error("Refresh after save error:", refreshError); }
                }
            } catch (error) {
                console.error(
                    "Save lesson error:",
                    error
                );

                alert(
                    error.message ||
                    "เกิดข้อผิดพลาดในการบันทึกบทเรียน"
                );
            } finally {
                setIsSaving(
                    false
                );
            }
        };

    /* =====================================================
       Render
    ====================================================== */

    return (
        <div className="lsf">
            <style>{css}</style>

            {/* =================================================
                Header
            ================================================== */}

            {showHeader && (
            <div className="lsf-head">

                <div className="lsf-head-left">

                    <div className="lsf-head-ico">
                        <Icon size={22}>
                            {editingLesson
                                ? I.edit
                                : I.plus}
                        </Icon>
                    </div>

                    <div>
                        <h2>
                            {editingLesson
                                ? "แก้ไขบทเรียน"
                                : "เพิ่มบทเรียน"}
                        </h2>

                        <p>
                            กรอกข้อมูลบทเรียนและเนื้อหาสำหรับผู้เรียน
                        </p>
                    </div>
                </div>

                {editingLesson && (
                    <span className="lsf-badge">
                        กำลังแก้ไขบทเรียน
                    </span>
                )}
            </div>
            )}

            {/* =================================================
                Basic Information
            ================================================== */}

            <div className="lsf-card">

                <div className="lsf-card-head">

                    <div className="lsf-card-title">

                        <span className="lsf-step">
                            01
                        </span>

                        <div>
                            <h3>ข้อมูลพื้นฐาน</h3>
                            <p>ข้อมูลหลักของบทเรียน</p>
                        </div>
                    </div>
                </div>

                <div className="lsf-card-body">

                    <div className="lsf-grid">

                        {/* Category (Dropdown) */}
                        <div className="lsf-field">

                            <label>
                                หมวดหมู่{" "}
                                <span className="req">*</span>
                            </label>

                            <Dropdown
                                variant="field"
                                ariaLabel="หมวดหมู่"
                                placeholder="เลือกหมวดหมู่"
                                value={categoryId}
                                onChange={setCategoryId}
                                options={categories.map(
                                    (category) => ({
                                        value: category.id,
                                        label: category.name,
                                    })
                                )}
                            />

                            <span className="lsf-hint">
                                เลือกหมวดหมู่ที่บทเรียนนี้อยู่
                            </span>
                        </div>

                        {/* Title */}
                        <div className="lsf-field">

                            <label>
                                ชื่อบทเรียน{" "}
                                <span className="req">*</span>
                            </label>

                            <input
                                type="text"
                                value={title}
                                onChange={(event) =>
                                    setTitle(
                                        event.target.value
                                    )
                                }
                                placeholder="เช่น HTML Headings"
                                className="lsf-input"
                            />

                            <span className="lsf-hint">
                                ตั้งชื่อบทเรียนให้สั้น กระชับ และเข้าใจง่าย
                            </span>
                        </div>

                        {/* Order */}
                        <div className="lsf-field">

                            <label>
                                ลำดับบทเรียน{" "}
                                <span className="req">*</span>
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={orderIndex}
                                onChange={(event) =>
                                    setOrderIndex(
                                        event.target.value
                                    )
                                }
                                className="lsf-input"
                            />

                            <span className="lsf-hint">
                                ลำดับที่จะแสดงในหมวดหมู่
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* =================================================
                Content Sets
            ================================================== */}

            <div className="lsf-sets">
                {contents.map(
                    (
                        contentSet,
                        contentIndex
                    ) => (
                        <div
                            key={contentIndex}
                            className="lsf-card"
                        >

                            <div className="lsf-card-head">

                                <div className="lsf-card-title">

                                    <span className="lsf-step">
                                        {String(
                                            contentIndex + 2
                                        ).padStart(2, "0")}
                                    </span>

                                    <div>
                                        <h3>
                                            เนื้อหาชุดที่{" "}
                                            {contentIndex + 1}
                                        </h3>

                                        <p>
                                            สามารถใส่ข้อความ รูปภาพ และตัวอย่างโค้ดได้
                                        </p>
                                    </div>
                                </div>

                                {contents.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveContent(
                                                contentIndex
                                            )
                                        }
                                        className="lsf-btn pink small"
                                    >
                                        ลบชุดเนื้อหา
                                    </button>
                                )}
                            </div>

                            <div className="lsf-card-body">

                                {/* Rich Text */}
                                <div className="lsf-field lsf-gap">

                                    <label>
                                        เนื้อหาบทเรียน{" "}
                                        <span className="req">*</span>
                                    </label>

                                    <RichTextEditor
                                        value={contentSet.content}
                                        onChange={(value) =>
                                            handleContentChange(
                                                contentIndex,
                                                "content",
                                                value
                                            )
                                        }
                                    />

                                    <span className="lsf-hint">
                                        รองรับฟอนต์ ขนาด สี ตัวหนา ตัวเอียง ขีดเส้นใต้ ไฮไลต์ การจัดตำแหน่ง รายการ และตาราง
                                    </span>
                                </div>

                                {hasCompanionHtml && (
                                    <div className="lsf-field lsf-gap">
                                        <label>HTML ประกอบตัวอย่าง {isJsLesson ? "JavaScript" : "CSS"}</label>
                                        <div className="lsf-code">
                                            <div className="lsf-code-top"><span>HTML</span></div>
                                            <textarea
                                                aria-label={`HTML ประกอบตัวอย่างชุดที่ ${contentIndex + 1}`}
                                                value={contentSet.example_html || ""}
                                                onChange={event => handleContentChange(contentIndex, "example_html", event.target.value)}
                                                spellCheck={false}
                                                placeholder={'<div class="demo">ตัวอย่างข้อความ</div>'}
                                            />
                                        </div>
                                        <span className="lsf-hint">{isJsLesson ? "ใส่ HTML ที่ JavaScript จะทำงานร่วมด้วย เว้นว่างได้สำหรับตัวอย่าง console.log() เขียน JavaScript ในช่องด้านล่างโดยไม่ต้องใส่แท็ก script" : "ใช้ HTML ที่มี class หรือ id ตรงกับ CSS ของชุดนี้ เว้นว่างได้หากยังไม่ต้องการแสดงผลลัพธ์"}</span>
                                    </div>
                                )}

                                {/* Example Code */}
                                <div className="lsf-field lsf-gap">

                                    <label>{isCssLesson ? "CSS ที่ต้องการสอน" : isJsLesson ? "JavaScript ที่ต้องการสอน" : "ตัวอย่างโค้ด"}</label>

                                    <div className="lsf-code">

                                        <div className="lsf-code-top">
                                            <span className="lsf-dots">
                                                <i /><i /><i />
                                            </span>

                                            <span>
                                                {isCssLesson ? "CSS" : isJsLesson ? "JavaScript" : "HTML"}
                                            </span>
                                        </div>

                                        <textarea
                                            value={contentSet.example_code}
                                            onChange={(event) =>
                                                handleContentChange(
                                                    contentIndex,
                                                    "example_code",
                                                    event.target.value
                                                )
                                            }
                                            placeholder={isJsLesson ? 'console.log("Hello World");' : isCssLesson ? ' .demo { color: red; }' : "<h1>Hello World</h1>"}
                                            rows={8}
                                            spellCheck={false}
                                        />
                                    </div>

                                    <span className="lsf-hint">
                                        ตัวอย่างโค้ดจะรักษาการขึ้นบรรทัดและ Tab
                                    </span>
                                </div>

                                <div className="lsf-field lsf-gap">
                                    <label>คำอธิบายตัวอย่างโค้ด (ไม่บังคับ)</label>
                                    <RichTextEditor
                                        value={contentSet.example_description || ""}
                                        onChange={value => handleContentChange(contentIndex, "example_description", value)}
                                        placeholder="อธิบายการทำงานของโค้ดและผลลัพธ์ที่ได้…"
                                    />
                                    <span className="lsf-hint">แสดงใต้โค้ดตัวอย่างและผลลัพธ์ของชุดนี้ เว้นว่างได้</span>
                                </div>

                                {/* Images */}
                                <div>
                                    <div className="lsf-img-head">

                                        <div>
                                            <label>รูปภาพประกอบ</label>

                                            <p className="lsf-hint">
                                                สามารถเพิ่มรูปภาพได้หลายรูป
                                            </p>
                                        </div>

                                        <label className="lsf-btn primary small">
                                            <Icon>{I.plus}</Icon>
                                            เพิ่มรูปภาพ

                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={(event) =>
                                                    handleAddImages(
                                                        contentIndex,
                                                        event
                                                    )
                                                }
                                                hidden
                                            />
                                        </label>
                                    </div>

                                    {contentSet.images.length === 0 ? (
                                        <div className="lsf-img-empty">

                                            <span className="lsf-img-empty-ico">
                                                <Icon size={22}>{I.image}</Icon>
                                            </span>

                                            <p>ยังไม่มีรูปภาพ</p>

                                            <p>
                                                กด “เพิ่มรูปภาพ” เพื่อเพิ่มรูปประกอบบทเรียน
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="lsf-img-grid">

                                            {contentSet.images.map(
                                                (
                                                    image,
                                                    imageIndex
                                                ) => {
                                                    const src =
                                                        getImageSource(
                                                            image
                                                        );

                                                    return (
                                                        <div
                                                            key={imageIndex}
                                                            className="lsf-img-card"
                                                        >
                                                            <div className="lsf-img-thumb">
                                                                {src ? (
                                                                    <img
                                                                        src={src}
                                                                        alt={`รูปภาพประกอบ ${
                                                                            imageIndex + 1
                                                                        }`}
                                                                    />
                                                                ) : (
                                                                    <span>
                                                                        ไม่สามารถแสดงรูปภาพได้
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <div className="lsf-img-body">

                                                                {/* Description */}
                                                                <label>
                                                                    คำอธิบายรูปภาพ
                                                                    <span className="req"> *</span>
                                                                </label>

                                                                <input
                                                                    type="text"
                                                                    value={image.description || ""}
                                                                    onChange={(event) =>
                                                                        handleImageDescriptionChange(
                                                                            contentIndex,
                                                                            imageIndex,
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                    placeholder="เช่น ผลลัพธ์ของการใช้แท็ก h1"
                                                                    className="lsf-input sm"
                                                                />

                                                                {/* Image Actions */}
                                                                <div className="lsf-img-actions">

                                                                    <label className="lsf-btn soft small grow">
                                                                        เปลี่ยนรูป

                                                                        <input
                                                                            type="file"
                                                                            accept="image/*"
                                                                            onChange={(event) =>
                                                                                handleReplaceImage(
                                                                                    contentIndex,
                                                                                    imageIndex,
                                                                                    event
                                                                                )
                                                                            }
                                                                            hidden
                                                                        />
                                                                    </label>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleRemoveImage(
                                                                                contentIndex,
                                                                                imageIndex
                                                                            )
                                                                        }
                                                                        className="lsf-btn pink small"
                                                                    >
                                                                        ลบ
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>

            {/* =================================================
                Add Content
            ================================================== */}

            <button
                type="button"
                onClick={handleAddContent}
                className="lsf-add"
            >
                <Icon>{I.plus}</Icon>
                เพิ่มชุดเนื้อหา
            </button>

            {/* =================================================
                Form Actions
            ================================================== */}

            <div className="lsf-actions">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSaving}
                    className="lsf-btn soft"
                >
                    ยกเลิก
                </button>

                <button
                    type="button"
                    onClick={handleOpenConfirm}
                    disabled={isSaving}
                    className="lsf-btn primary"
                >
                    {editingLesson
                        ? "บันทึกการแก้ไข"
                        : "บันทึกบทเรียน"}
                </button>
            </div>

            {/* =================================================
                Confirmation Modal
            ================================================== */}

            {showConfirm && (
                <div className="lsf-overlay">

                    <div className="lsf-modal">

                        {/* Modal Header */}
                        <div className="lsf-modal-head">

                            <div>
                                <h3>ตรวจสอบข้อมูลก่อนบันทึก</h3>

                                <p>
                                    กรุณาตรวจสอบข้อมูลให้เรียบร้อยก่อนยืนยัน
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirm(false)
                                }
                                disabled={isSaving}
                                className="lsf-iconbtn"
                                aria-label="ปิด"
                            >
                                <Icon>{I.close}</Icon>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="lsf-modal-body">

                            {/* Basic Information */}
                            <div className="lsf-info-grid">

                                <div className="lsf-info">
                                    <p>หมวดหมู่</p>

                                    <strong>
                                        {
                                            categories.find(
                                                (category) =>
                                                    String(category.id) ===
                                                    String(categoryId)
                                            )?.name || "-"
                                        }
                                    </strong>
                                </div>

                                <div className="lsf-info">
                                    <p>ชื่อบทเรียน</p>

                                    <strong>{title}</strong>
                                </div>

                                <div className="lsf-info">
                                    <p>ลำดับ</p>

                                    <strong>{orderIndex}</strong>
                                </div>
                            </div>

                            {/* Content Preview */}
                            {contents.map(
                                (
                                    contentSet,
                                    contentIndex
                                ) => (
                                    <div
                                        key={contentIndex}
                                        className="lsf-prev"
                                    >
                                        <h4>
                                            เนื้อหาชุดที่{" "}
                                            {contentIndex + 1}
                                        </h4>

                                        {/* HTML Preview */}
                                        <div className="lsf-prev-block">
                                            <p>ตัวอย่างการแสดงผล</p>

                                            <div
                                                className="lsf-view"
                                                dangerouslySetInnerHTML={{
                                                    __html:
                                                        contentSet.content ||
                                                        "<p>ไม่มีเนื้อหา</p>",
                                                }}
                                            />
                                        </div>

                                        {hasCompanionHtml && contentSet.example_html && (
                                            <div className="lsf-prev-block"><p>HTML ประกอบตัวอย่าง</p><pre className="lsf-pre"><code>{contentSet.example_html}</code></pre></div>
                                        )}

                                        {/* Code Preview */}
                                        {contentSet.example_code && (
                                            <div className="lsf-prev-block">
                                                <p>ตัวอย่างโค้ด</p>

                                                <pre className="lsf-pre">
                                                    <code>
                                                        {contentSet.example_code}
                                                    </code>
                                                </pre>
                                            </div>
                                        )}

                                        {contentSet.example_description && contentSet.example_description !== "<p></p>" && (
                                            <div className="lsf-prev-block">
                                                <p>คำอธิบายตัวอย่างโค้ด</p>
                                                <div className="lsf-view" dangerouslySetInnerHTML={{ __html: contentSet.example_description }} />
                                            </div>
                                        )}

                                        {/* Image Preview */}
                                        {contentSet.images.length > 0 && (
                                            <div className="lsf-prev-block">
                                                <p>รูปภาพ</p>

                                                <div className="lsf-prev-imgs">
                                                    {contentSet.images.map(
                                                        (
                                                            image,
                                                            imageIndex
                                                        ) => {
                                                            const src =
                                                                getImageSource(
                                                                    image
                                                                );

                                                            return (
                                                                <div
                                                                    key={imageIndex}
                                                                    className="lsf-prev-img"
                                                                >
                                                                    {src && (
                                                                        <img
                                                                            src={src}
                                                                            alt={`preview ${
                                                                                imageIndex + 1
                                                                            }`}
                                                                        />
                                                                    )}
                                                                </div>
                                                            );
                                                        }
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="lsf-modal-foot">

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirm(false)
                                }
                                disabled={isSaving}
                                className="lsf-btn soft"
                            >
                                กลับไปแก้ไข
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmSave}
                                disabled={isSaving}
                                className="lsf-btn primary"
                            >
                                {isSaving
                                    ? "กำลังบันทึก..."
                                    : editingLesson
                                        ? "ยืนยันการแก้ไข"
                                        : "ยืนยันการบันทึก"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* =========================================================
   Styles (ธีมเดียวกับหน้าอื่น ๆ ของระบบ)
   ใช้ data-theme บน <html> เพื่อสลับโหมดสว่าง/มืด
========================================================= */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.lsf {
    --ink: #2a2d6b;
    --muted: #7d82aa;
    --card: rgba(255,255,255,.82);
    --cardline: #fff;
    --solid: #ffffff;
    --soft: #f1efff;
    --track: #ebe8fb;
    --field: #f3f1ff;
    --shadow: 0 10px 30px rgba(120,110,200,.12), 0 2px 6px rgba(120,110,200,.06);
    width: 100%;
    min-width: 0;
    font-family: 'Prompt', 'Sarabun', sans-serif;
    color: var(--ink);
}
:root[data-theme="dark"] .lsf {
    --ink: #eceeff;
    --muted: #a5aad4;
    --card: rgba(34,36,82,.78);
    --cardline: rgba(255,255,255,.08);
    --solid: #1d1f4a;
    --soft: #2b2e66;
    --track: #2b2e66;
    --field: #262a5c;
    --shadow: 0 10px 30px rgba(0,0,0,.35);
}
.lsf, .lsf * { box-sizing: border-box; }
.lsf h2, .lsf h3, .lsf h4, .lsf p { margin: 0; }
.lsf button:focus-visible, .lsf input:focus-visible, .lsf textarea:focus-visible { outline: 3px solid #b9a5ff; outline-offset: 2px; }

/* Header */
.lsf-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 26px; }
.lsf-head-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.lsf-head-ico {
    display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; border-radius: 18px; color: #fff;
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35);
}
.lsf-head h2 {
    font-size: clamp(22px, 3vw, 30px); line-height: 1.3; font-weight: 700; letter-spacing: -.3px;
    background: linear-gradient(90deg, #7c3aed, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
}
.lsf-head p { margin-top: 4px; font-size: 14px; color: var(--muted); }
.lsf-badge { padding: 7px 16px; border-radius: 999px; font-size: 12.5px; font-weight: 500; white-space: nowrap; color: #be185d; background: #ffe1ec; }
:root[data-theme="dark"] .lsf-badge { color: #ffb3d1; background: rgba(236,72,153,.2); }

/* Cards
   (overflow เป็น visible เพื่อให้เมนู Dropdown ล้นออกนอกการ์ดได้
    และยกการ์ดที่มี Dropdown เปิดอยู่ขึ้นมาอยู่เหนือการ์ดอื่น) */
.lsf-card {
    position: relative; margin-bottom: 22px; border-radius: 26px;
    background: var(--card); border: 1px solid var(--cardline); box-shadow: var(--shadow); backdrop-filter: blur(14px);
}
.lsf-card:has(.lsf-dd.open) { z-index: 30; }
.lsf-card-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 16px 22px; border-bottom: 1px solid var(--track); }
.lsf-card-title { display: flex; align-items: center; gap: 12px; min-width: 0; }
.lsf-step {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 14px;
    font-size: 14px; font-weight: 700; color: #6d4de0; background: linear-gradient(145deg, #ede4ff, #d9c8ff);
    box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(120,110,200,.12);
}
:root[data-theme="dark"] .lsf-step { color: #d8ceff; background: #3a3478; box-shadow: none; }
.lsf-card-title h3 { font-size: 17px; font-weight: 600; }
.lsf-card-title p { margin-top: 2px; font-size: 12.5px; color: var(--muted); }
.lsf-card-body { padding: 22px; }
.lsf-sets .lsf-card:last-child { margin-bottom: 0; }

/* Fields */
.lsf-grid { display: grid; grid-template-columns: minmax(180px, 1fr) minmax(0, 2fr) minmax(140px, 1fr); gap: 18px; }
.lsf-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.lsf-gap { margin-bottom: 24px; }
.lsf label { font-size: 14px; font-weight: 600; line-height: 1.4; }
.lsf .req { color: #ec4899; }
.lsf-hint { font-size: 12px; line-height: 1.6; color: var(--muted); }
.lsf-input {
    width: 100%; height: 48px; padding: 0 18px; border: 2px solid transparent; border-radius: 999px; outline: 0;
    font: inherit; font-size: 14.5px; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s;
}
.lsf-input.sm { height: 42px; font-size: 13.5px; padding: 0 16px; }
.lsf-input::placeholder { color: var(--muted); opacity: .8; }
.lsf-input:focus { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); }

/* Dropdown */
.lsf-dd { position: relative; display: block; width: 100%; }
.lsf-dd.tool { display: inline-block; width: auto; }
.lsf-dd-btn {
    display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%;
    border: 2px solid transparent; cursor: pointer; font: inherit; text-align: left; color: var(--ink); background: var(--field);
    transition: border-color .15s, box-shadow .15s, background .15s;
}
.lsf-dd-btn .ph { color: var(--muted); }
.lsf-dd.field .lsf-dd-btn { height: 48px; padding: 0 14px 0 18px; border-radius: 999px; font-size: 14.5px; }
.lsf-dd.field.open .lsf-dd-btn, .lsf-dd.field .lsf-dd-btn:focus-visible { border-color: #a78bfa; box-shadow: 0 0 0 4px rgba(167,139,250,.2); outline: 0; }
.lsf-dd.tool .lsf-dd-btn { gap: 6px; height: 36px; min-width: 36px; padding: 0 8px 0 12px; border-radius: 12px; font-size: 12.5px; font-weight: 600; color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .lsf-dd.tool .lsf-dd-btn { color: #d8ceff; }
.lsf-dd.tool .lsf-dd-btn:hover { transform: translateY(-1px); }
.lsf-dd.tool.open .lsf-dd-btn { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
.lsf-dd.tool.open .lsf-dd-chev { color: #fff; }
.lsf-dd-chev { display: grid; place-items: center; flex-shrink: 0; color: var(--muted); transition: transform .2s ease; }
.lsf-dd.tool .lsf-dd-chev { color: inherit; opacity: .8; }
.lsf-dd.open .lsf-dd-chev { transform: rotate(180deg); }
.lsf-dd-menu {
    position: absolute; top: calc(100% + 8px); left: 0; z-index: 40; min-width: 100%; max-height: 260px; margin: 0; padding: 6px;
    overflow-y: auto; list-style: none; border-radius: 20px; background: var(--solid); border: 1px solid var(--track);
    box-shadow: 0 18px 40px rgba(60,40,160,.22); animation: lsf-pop .14s ease;
}
.lsf-dd.tool .lsf-dd-menu { min-width: 130px; }
.lsf-dd-item {
    display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 10px 14px; border-radius: 14px;
    cursor: pointer; font-size: 14px; color: var(--ink); white-space: nowrap;
}
.lsf-dd-item.active { background: var(--soft); }
.lsf-dd-item.selected { font-weight: 600; color: #6d4de0; }
:root[data-theme="dark"] .lsf-dd-item.selected { color: #c9baff; }
.lsf-dd-item svg { color: #8b5cf6; }
@keyframes lsf-pop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }

/* Buttons */
.lsf-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    height: 48px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer;
    font: inherit; font-size: 14.5px; font-weight: 500; white-space: nowrap;
    transition: transform .15s ease, box-shadow .15s ease, opacity .15s;
}
.lsf-btn:hover:not(:disabled) { transform: translateY(-2px); }
.lsf-btn:disabled { opacity: .5; cursor: not-allowed; }
.lsf-btn.small { height: 38px; padding: 0 16px; font-size: 13px; }
.lsf-btn.grow { flex: 1; }
.lsf-btn.primary { color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 8px 18px rgba(124,92,246,.35), inset 0 1px 0 rgba(255,255,255,.35); }
.lsf-btn.pink { color: #fff; background: linear-gradient(135deg, #f472b6, #ec4899); box-shadow: 0 8px 18px rgba(236,72,153,.3), inset 0 1px 0 rgba(255,255,255,.35); }
.lsf-btn.soft { color: #5b4bc4; background: var(--soft); }
:root[data-theme="dark"] .lsf-btn.soft { color: #d8ceff; }
.lsf-iconbtn {
    display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%;
    cursor: pointer; color: #7c6fd0; background: linear-gradient(180deg, #f3f1ff, #e7e3fa);
    box-shadow: 0 4px 10px rgba(120,110,200,.18), inset 0 1px 0 #fff; transition: transform .15s ease;
}
:root[data-theme="dark"] .lsf-iconbtn { color: #cfc6ff; background: #2b2e66; box-shadow: none; }
.lsf-iconbtn:hover:not(:disabled) { transform: translateY(-1px); }
.lsf-iconbtn:disabled { opacity: .5; cursor: not-allowed; }

/* Rich text editor
   (ไม่ใช้ overflow hidden เพื่อไม่ให้เมนู Dropdown ขนาดตัวอักษรถูกตัด) */
.lsf-rte { border-radius: 22px; background: var(--solid); border: 1px solid var(--track); }
.lsf-rte-loading { display: grid; place-items: center; min-height: 180px; border-radius: 22px; font-size: 14px; color: var(--muted); background: var(--field); }
.lsf-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 10px 12px; border-radius: 21px 21px 0 0; background: var(--field); border-bottom: 1px solid var(--track); }
.lsf-tb {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 36px; height: 36px; padding: 0 10px;
    border: 0; border-radius: 12px; cursor: pointer; font: inherit; font-size: 12.5px; font-weight: 600;
    color: #5b4bc4; background: var(--soft); transition: transform .15s, background .15s, color .15s;
}
:root[data-theme="dark"] .lsf-tb { color: #d8ceff; }
.lsf-tb:hover:not(:disabled) { transform: translateY(-1px); }
.lsf-tb:disabled { opacity: .4; cursor: not-allowed; }
.lsf-tb.on { color: #fff !important; background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 4px 10px rgba(124,92,246,.3); }
.lsf-tb-wide { cursor: pointer; }
.lsf-serif { font-family: Georgia, serif; }
.lsf-hl { padding: 0 5px; border-radius: 5px; color: #2a2d6b; background: #fde68a; }
.lsf-sep { width: 1px; height: 22px; margin: 0 4px; background: var(--track); }
.lsf-color { width: 20px; height: 20px; padding: 0; border: 0; background: transparent; cursor: pointer; }
.lsf-rte-body { min-height: 180px; border-radius: 0 0 21px 21px; background: var(--solid); }

.lsf-prose, .lsf-view {
    font-size: 15px; line-height: 1.85; color: var(--ink); white-space: pre-wrap; tab-size: 4; overflow-wrap: anywhere;
}
.lsf-prose { min-height: 180px; width: 100%; padding: 16px 18px; outline: none; }
.lsf-view { min-height: 100px; overflow-x: auto; padding: 16px 18px; border-radius: 18px; background: var(--solid); border: 1px solid var(--track); }
.lsf-prose p, .lsf-view p { margin: .5rem 0; }
.lsf-prose p:first-child, .lsf-view p:first-child { margin-top: 0; }
.lsf-prose p:last-child, .lsf-view p:last-child { margin-bottom: 0; }
.lsf-prose h2, .lsf-view h2 { margin: 1.2rem 0 .7rem; font-size: 1.5rem; font-weight: 600; line-height: 1.3; }
.lsf-prose h3, .lsf-view h3 { margin: 1rem 0 .55rem; font-size: 1.2rem; font-weight: 600; line-height: 1.3; }
.lsf-prose ul, .lsf-view ul { margin: .75rem 0; padding-left: 1.6rem; list-style: disc; }
.lsf-prose ol, .lsf-view ol { margin: .75rem 0; padding-left: 1.6rem; list-style: decimal; }
.lsf-prose li::marker, .lsf-view li::marker { color: #8b5cf6; }
.lsf-prose code, .lsf-view code {
    font-family: 'JetBrains Mono', monospace; padding: .12rem .5rem; border-radius: .5rem; font-size: .86em;
    color: #7c3aed; background: #ede4ff;
}
:root[data-theme="dark"] .lsf-prose code, :root[data-theme="dark"] .lsf-view code { color: #d8ceff; background: #3a3478; }
.lsf-prose mark, .lsf-view mark { padding: .05rem .35rem; border-radius: .4rem; color: #2a2d6b; }
.lsf-prose img, .lsf-view img { max-width: 100%; height: auto; }

/* Code editor */
.lsf-code { overflow: hidden; border-radius: 22px; background: #1e1e1e; box-shadow: 0 14px 30px rgba(60,40,140,.22); }
.lsf-code-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 11px 16px; background: #2a2b45; font-size: 12px; color: #b9bce0; }
.lsf-dots { display: flex; gap: 6px; }
.lsf-dots i { width: 10px; height: 10px; border-radius: 50%; background: #ffb4c8; }
.lsf-dots i:nth-child(2) { background: #ffe08a; }
.lsf-dots i:nth-child(3) { background: #9be8c6; }
.lsf-code textarea {
    display: block; width: 100%; min-height: 220px; padding: 16px; border: 0; outline: 0; resize: vertical;
    background: transparent; color: #7ee7ff; font-family: 'JetBrains Mono', monospace; font-size: 13.5px; line-height: 1.7;
    white-space: pre-wrap; tab-size: 4;
}
.lsf-code textarea::placeholder { color: #6b7194; }

/* Images */
.lsf-img-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.lsf-img-head .lsf-hint { margin-top: 2px; }
.lsf-img-empty { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 30px 20px; text-align: center; border-radius: 22px; border: 2px dashed var(--track); background: var(--field); }
.lsf-img-empty p { font-size: 13px; color: var(--muted); }
.lsf-img-empty-ico { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: 8px; border-radius: 16px; color: #0ea5e9; background: linear-gradient(145deg, #d9f3ff, #b5e5fb); }
.lsf-img-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.lsf-img-card { overflow: hidden; border-radius: 22px; background: var(--field); }
.lsf-img-thumb { display: grid; place-items: center; height: 190px; overflow: hidden; background: var(--soft); }
.lsf-img-thumb img { width: 100%; height: 100%; object-fit: contain; padding: 8px; }
.lsf-img-thumb span { padding: 15px; font-size: 12px; text-align: center; color: var(--muted); }
.lsf-img-body { display: flex; flex-direction: column; gap: 8px; padding: 14px; }
.lsf-img-body label { font-size: 12.5px; }
.lsf-img-body .lsf-input { background: var(--solid); }
.lsf-img-actions { display: flex; gap: 8px; margin-top: 4px; }

/* Add content / actions */
.lsf-add {
    display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 58px; margin-top: 22px;
    border-radius: 22px; border: 2px dashed #c4b5fd; cursor: pointer; font: inherit; font-size: 14.5px; font-weight: 500;
    color: #6d4de0; background: rgba(139,92,246,.06); transition: transform .15s, background .15s;
}
.lsf-add:hover { transform: translateY(-1px); background: rgba(139,92,246,.12); }
:root[data-theme="dark"] .lsf-add { color: #d8ceff; border-color: #5b4bc4; background: rgba(139,92,246,.14); }
.lsf-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--track); }

/* Modal */
.lsf-overlay { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(30,25,80,.4); backdrop-filter: blur(6px); }
.lsf-modal {
    display: flex; flex-direction: column; width: 100%; max-width: 900px; max-height: 90vh; overflow: hidden; border-radius: 28px;
    background: var(--solid); border: 1px solid var(--cardline); box-shadow: 0 24px 60px rgba(60,40,160,.3);
}
.lsf-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 18px 24px; border-bottom: 1px solid var(--track); }
.lsf-modal-head h3 { font-size: 20px; font-weight: 600; }
.lsf-modal-head p { margin-top: 3px; font-size: 12.5px; color: var(--muted); }
.lsf-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px 24px; }
.lsf-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 24px; border-top: 1px solid var(--track); }
.lsf-info-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
.lsf-info { padding: 14px 16px; border-radius: 18px; background: var(--field); }
.lsf-info p { font-size: 12px; color: var(--muted); }
.lsf-info strong { display: block; margin-top: 4px; font-size: 14.5px; font-weight: 600; overflow-wrap: anywhere; }
.lsf-prev { margin-bottom: 16px; padding: 18px; border-radius: 22px; background: var(--field); }
.lsf-prev h4 { margin-bottom: 14px; font-size: 16px; font-weight: 600; }
.lsf-prev-block { margin-bottom: 18px; }
.lsf-prev-block:last-child { margin-bottom: 0; }
.lsf-prev-block > p { margin-bottom: 8px; font-size: 12.5px; font-weight: 500; color: var(--muted); }
.lsf-pre { overflow-x: auto; margin: 0; padding: 16px; border-radius: 18px; background: #1e1e1e; color: #dce5ef; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; line-height: 1.7; white-space: pre-wrap; }
.lsf-prev-imgs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.lsf-prev-img { overflow: hidden; min-height: 120px; border-radius: 16px; background: var(--soft); }
.lsf-prev-img img { display: block; width: 100%; height: 160px; object-fit: contain; padding: 6px; }

/* Responsive */
@media (prefers-reduced-motion: reduce) { .lsf * { transition: none !important; animation: none !important; } }
@media (max-width: 900px) {
    .lsf-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    .lsf-grid .lsf-field:nth-child(2) { grid-column: span 2; order: -1; }
    .lsf-img-grid, .lsf-prev-imgs, .lsf-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
    .lsf-head { flex-direction: column; align-items: flex-start; }
    .lsf-card-head { flex-wrap: wrap; padding: 14px 16px; }
    .lsf-card-body { padding: 16px; }
    .lsf-grid, .lsf-img-grid, .lsf-prev-imgs, .lsf-info-grid { grid-template-columns: minmax(0, 1fr); }
    .lsf-grid .lsf-field:nth-child(2) { grid-column: auto; order: 0; }
    .lsf-img-head { flex-direction: column; align-items: flex-start; }
    .lsf-actions, .lsf-modal-foot { flex-direction: column-reverse; align-items: stretch; }
    .lsf-modal-head, .lsf-modal-body, .lsf-modal-foot { padding-left: 16px; padding-right: 16px; }
}
.lsf{--ink:#2c2842;--muted:#807b9c;--card:rgba(255,255,255,.5);--cardline:rgba(255,255,255,.75);--solid:#f7f3ff;--soft:#eee7fb;--track:rgba(125,99,232,.12);--field:rgba(255,255,255,.5);--shadow:0 8px 25px #6450860a;font-family:'Prompt',sans-serif}
:root[data-theme="dark"] .lsf{--ink:#eee8fa;--muted:#b3a8cc;--card:rgba(54,43,76,.62);--cardline:rgba(244,232,255,.12);--solid:#392e4b;--soft:#40324f;--track:rgba(244,232,255,.12);--field:rgba(246,231,255,.06);--shadow:none}
.lsf-card{border-radius:24px;box-shadow:var(--shadow)}
.lsf-head h1{background:none;color:var(--ink);font-weight:500}
.lsf-btn.primary{background:linear-gradient(135deg,#8f78f2,#6a50dc)}

`;

export default LessonForm;