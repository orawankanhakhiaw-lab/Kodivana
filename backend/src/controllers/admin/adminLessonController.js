
const pool = require("../../config/db");


/* =====================================================
   HELPERS
===================================================== */

/*
    แปลง content_sets จาก FormData
    ให้เป็น Array
*/
const parseContentSets = (data) => {
    if (!data) return [];

    if (Array.isArray(data)) {
        return data;
    }

    try {
        const parsed = JSON.parse(data);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        return [];
    }
};


/*
    แปลงข้อมูลรูปภาพที่เก็บใน Database

    รองรับข้อมูลเก่า:

    "/uploads/lessons/a.png"

    และข้อมูลใหม่:

    '[
        "/uploads/lessons/a.png",
        "/uploads/lessons/b.png"
    ]'
*/
const parseStoredImages = (value) => {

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

        } catch (error) {
            // เป็น path รูปแบบเก่า
        }

        return [value];
    }

    return [];
};


/*
    ดึงข้อมูลรูปภาพจาก Frontend

    รูปเดิม:
    {
        url: "/uploads/lessons/old.png"
    }

    รูปใหม่:
    {
        fileField: "example_image_0_1"
    }

    รองรับข้อมูลเก่าด้วย:
    example_image: "/uploads/lessons/old.png"
*/
const normalizeImages = (item) => {

    /*
        รูปแบบใหม่
        images: [...]
    */
    if (Array.isArray(item.images)) {

        return item.images;
    }


    /*
        กรณี images ถูกส่งมาเป็น JSON string
    */
    if (typeof item.images === "string") {

        try {

            const parsed =
                JSON.parse(item.images);

            if (Array.isArray(parsed)) {

                return parsed;
            }

        } catch (error) {
            // ดำเนินการต่อ
        }
    }


    /*
        รูปแบบเก่า
        example_image
    */
    if (item.example_image) {

        const oldImages =
            parseStoredImages(
                item.example_image
            );

        return oldImages.map((url) => ({
            url
        }));
    }


    return [];
};


/*
    ค้นหาไฟล์จาก fieldname
*/
const getFileByField = (
    files,
    fieldname
) => {

    if (!Array.isArray(files)) {
        return null;
    }

    return files.find(
        (file) =>
            file.fieldname === fieldname
    );
};


/*
    สร้างรายการ path ของรูปภาพ

    ตัวอย่าง Frontend:

    images: [
        {
            url: "/uploads/lessons/old.png"
        },
        {
            fileField: "example_image_0_1"
        }
    ]

    ผลลัพธ์:

    [
        "/uploads/lessons/old.png",
        "/uploads/lessons/new.png"
    ]
*/
const resolveImages = (
    item,
    contentIndex,
    files
) => {

    const imageItems =
        normalizeImages(item);

    const images = [];


    imageItems.forEach(
        (imageItem, imageIndex) => {

            /*
                รูปเดิม
            */
            if (
                imageItem &&
                typeof imageItem === "object" &&
                imageItem.url
            ) {

                images.push({
    url: imageItem.url,
    description: imageItem.description || ""
});

                return;
            }


            /*
                กรณีส่ง path ตรง ๆ
            */
            if (
                typeof imageItem === "string"
            ) {

                images.push(
                    imageItem
                );

                return;
            }


            /*
                รูปใหม่จาก File
            */
            const fieldName =
                imageItem?.fileField ||
                `example_image_${contentIndex}_${imageIndex}`;


            const file =
                getFileByField(
                    files,
                    fieldName
                );


            if (file) {

                images.push({
    url: `/uploads/lessons/${file.filename}`,
    description: imageItem.description || ""
});
            }
        }
    );


    return images;
};


/*
    รองรับกรณี Frontend ส่งไฟล์มา
    แต่ไม่ได้ระบุ fileField ใน images

    เช่น:

    example_image_0_0
    example_image_0_1
    example_image_0_2
*/
const resolveNewFiles = (
    contentIndex,
    files,
    existingImages = []
) => {

    if (!Array.isArray(files)) {
        return [];
    }

    const prefix =
        `example_image_${contentIndex}_`;

    /*
     * ดึง URL ของรูปที่มีอยู่แล้ว
     * เพื่อป้องกันรูปใหม่ถูกเพิ่มซ้ำ
     */
    const existingUrls =
        existingImages
            .map((image) =>
                typeof image === "string"
                    ? image
                    : image?.url
            )
            .filter(Boolean);

    return files
        .filter(
            (file) =>
                file.fieldname.startsWith(prefix)
        )
        .sort(
            (a, b) =>
                a.fieldname.localeCompare(
                    b.fieldname,
                    undefined,
                    {
                        numeric: true
                    }
                )
        )
        .map(
            (file) => ({
                url:
                    `/uploads/lessons/${file.filename}`,

                description: ""
            })
        )
        .filter(
            (image) =>
                !existingUrls.includes(
                    image.url
                )
        );
};


/*
    แปลง Array ของรูปภาพ
    เป็นค่าที่จะเก็บใน Database

    []       -> null

    [a]      -> '["a"]'

    [a,b]    -> '["a","b"]'
*/
const serializeImages = (images) => {

    if (
        !Array.isArray(images) ||
        images.length === 0
    ) {

        return null;
    }

    return JSON.stringify(
        images
    );
};


/*
    ตรวจสอบว่า Frontend ส่ง images
    มาใน content หรือไม่

    สำคัญมากสำหรับ UPDATE

    images: []
    = ผู้ใช้ลบรูปทั้งหมด

    ไม่มี images
    = ข้อมูลรูปแบบเก่า
*/
const hasImagesField = (item) => {

    return Object.prototype.hasOwnProperty.call(
        item,
        "images"
    );
};


/* =====================================================
   GET ALL LESSONS
===================================================== */

exports.getAllLessons = async (
    req,
    res
) => {

    try {

        const result =
            await pool.query(`
                SELECT
                    l.id,
                    l.category_id,
                    c.name AS language,
                    l.title,
                    l.order_index,

                    COALESCE(
                        (
                            SELECT json_agg(
                                json_build_object(
                                    'id', lc.id,
                                    'lesson_id', lc.lesson_id,
                                    'content', lc.content,
                                    'example_code', lc.example_code,
                                    'example_html', lc.example_html,
                                    'example_description', lc.example_description,
                                    'example_image', lc.example_image,
                                    'order_index', lc.order_index
                                )
                                ORDER BY lc.order_index
                            )
                            FROM lesson_contents lc
                            WHERE lc.lesson_id = l.id
                        ),
                        '[]'::json
                    ) AS contents

                FROM lessons l

                JOIN categories c
                    ON l.category_id = c.id

                ORDER BY
                    c.id,
                    l.order_index
            `);


        res.json(
            result.rows
        );

    } catch (error) {

        console.error(
            "getAllLessons error:",
            error
        );

        res.status(500).json({
            message: "Server Error"
        });
    }
};


/* =====================================================
   CREATE LESSON
===================================================== */

exports.createLesson = async (
    req,
    res
) => {

    const client =
        await pool.connect();


    try {

        const {
            category_id,
            title,
            order_index
        } = req.body;


        const contents =
            parseContentSets(
                req.body.content_sets
            );


        /*
            ตรวจสอบข้อมูลพื้นฐาน
        */
        if (
            !category_id ||
            !title
        ) {

            return res.status(400).json({
                message:
                    "กรุณากรอกข้อมูลให้ครบ"
            });
        }


        /*
            ต้องมี Content อย่างน้อย 1 ชุด
        */
        if (
            contents.length === 0
        ) {

            return res.status(400).json({
                message:
                    "กรุณาเพิ่มเนื้อหาบทเรียนอย่างน้อย 1 ชุด"
            });
        }


        /*
            ตรวจสอบ Content
        */
        for (
            const item of contents
        ) {

            if (
                !item.content ||
                !item.content.trim()
            ) {

                return res.status(400).json({
                    message:
                        "เนื้อหาบทเรียนห้ามว่าง"
                });
            }
        }


        await client.query(
            "BEGIN"
        );


        /* ---------------------------------------------
           1. สร้าง Lesson
        --------------------------------------------- */

        const lessonResult =
            await client.query(
                `
                INSERT INTO lessons
                (
                    category_id,
                    title,
                    order_index
                )
                VALUES ($1, $2, $3)
                RETURNING *
                `,
                [
                    category_id,
                    title,
                    order_index || 1
                ]
            );


        const lesson =
            lessonResult.rows[0];


        const insertedContents = [];


        /* ---------------------------------------------
           2. สร้าง Content
        --------------------------------------------- */

        for (
            let i = 0;
            i < contents.length;
            i++
        ) {

            const item =
                contents[i];


            /*
                หารูปจาก images
            */
            let images =
                resolveImages(
                    item,
                    i,
                    req.files
                );


            /*
                รองรับกรณี Frontend
                ส่งไฟล์มาโดยตรง
            */
            const extraImages =
                resolveNewFiles(
                    i,
                    req.files,
                    images
                );


            /*
                รวมรูปทั้งหมด
            */
            const allImages = [
                ...images,
                ...extraImages
            ];


            const result =
                await client.query(
                    `
                    INSERT INTO lesson_contents
                    (
                        lesson_id,
                        content,
                        example_code,
                        example_html,
                        example_description,
                        example_image,
                        order_index
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, $7)
                    RETURNING *
                    `,
                    [
                        lesson.id,

                        item.content,

                        item.example_code ||
                            null,

                        item.example_html || null,

                        item.example_description || null,

                        serializeImages(
                            allImages
                        ),

                        i + 1
                    ]
                );


            insertedContents.push(
                result.rows[0]
            );
        }
        await client.query(
    `
    INSERT INTO admin_activities
    (
        action,
        target_type,
        target_id,
        description
    )
    VALUES ($1, $2, $3, $4)
    `,
    [
        "create",
        "lesson",
        lesson.id,
        `เพิ่มบทเรียน "${lesson.title}"`
    ]
);

        await client.query(
            "COMMIT"
        );


        res.status(201).json({
            ...lesson,
            contents:
                insertedContents
        });


    } catch (error) {

        await client.query(
            "ROLLBACK"
        );


        console.error(
            "createLesson error:",
            error
        );


        res.status(500).json({
            message: "Server Error"
        });


    } finally {

        client.release();
    }
};


/* =====================================================
   UPDATE LESSON
===================================================== */

exports.updateLesson = async (
    req,
    res
) => {

    const client =
        await pool.connect();


    try {

        const { id } =
            req.params;


        const {
            category_id,
            title,
            order_index
        } = req.body;


        const contents =
            parseContentSets(
                req.body.content_sets
            );


        /*
            ตรวจสอบข้อมูลพื้นฐาน
        */
        if (
            !category_id ||
            !title
        ) {

            return res.status(400).json({
                message:
                    "กรุณากรอกข้อมูลให้ครบ"
            });
        }


        /*
            ต้องมี Content อย่างน้อย 1 ชุด
        */
        if (
            contents.length === 0
        ) {

            return res.status(400).json({
                message:
                    "กรุณาเพิ่มเนื้อหาบทเรียนอย่างน้อย 1 ชุด"
            });
        }


        /*
            ตรวจสอบ Content
        */
        for (
            const item of contents
        ) {

            if (
                !item.content ||
                !item.content.trim()
            ) {

                return res.status(400).json({
                    message:
                        "เนื้อหาบทเรียนห้ามว่าง"
                });
            }
        }


        /* ---------------------------------------------
           1. ตรวจสอบ Lesson เดิม
        --------------------------------------------- */

        const oldLessonResult =
            await client.query(
                `
                SELECT
                    id,
                    category_id,
                    title,
                    order_index
                FROM lessons
                WHERE id = $1
                `,
                [id]
            );


        if (
            oldLessonResult.rows.length === 0
        ) {

            return res.status(404).json({
                message:
                    "Lesson not found"
            });
        }


        /* ---------------------------------------------
           2. ดึง Content เดิม
        --------------------------------------------- */

        const oldContentsResult =
            await client.query(
                `
                SELECT
                    id,
                    lesson_id,
                    content,
                    example_code,
                    example_html,
                    example_description,
                    example_image,
                    order_index
                FROM lesson_contents
                WHERE lesson_id = $1
                ORDER BY order_index
                `,
                [id]
            );


        const oldContents =
            oldContentsResult.rows;


        await client.query(
            "BEGIN"
        );


        /* ---------------------------------------------
           3. UPDATE Lesson
        --------------------------------------------- */

        const lessonResult =
            await client.query(
                `
                UPDATE lessons
                SET
                    category_id = $1,
                    title = $2,
                    order_index = $3
                WHERE id = $4
                RETURNING *
                `,
                [
                    category_id,
                    title,
                    order_index || 1,
                    id
                ]
            );


        const lesson =
            lessonResult.rows[0];


        /* ---------------------------------------------
           4. ลบ Content เดิม
        --------------------------------------------- */

        await client.query(
            `
            DELETE FROM lesson_contents
            WHERE lesson_id = $1
            `,
            [id]
        );


        const insertedContents = [];


        /* ---------------------------------------------
           5. สร้าง Content ใหม่
        --------------------------------------------- */

        for (
            let i = 0;
            i < contents.length;
            i++
        ) {

            const item =
                contents[i];


            /*
                ตรวจสอบว่า Frontend
                ส่ง images มาหรือไม่
            */
            const frontendHasImages =
                hasImagesField(item);


            /*
                หารูปจากข้อมูลที่ Frontend ส่งมา
            */
            let images =
                resolveImages(
                    item,
                    i,
                    req.files
                );


            /*
                =================================================
                กรณี UPDATE
                =================================================

                ถ้า Frontend ส่ง:

                images: [...]

                ให้ใช้รายการนี้โดยตรง

                images: []
                หมายถึงผู้ใช้ลบรูปทั้งหมดแล้ว

                ห้ามนำรูปเก่ากลับมา
            */

            if (
                !frontendHasImages &&
                images.length === 0
            ) {

                /*
                    เป็นข้อมูลรูปแบบเก่า
                    จึงรักษารูปเดิมไว้
                */

                const oldImage =
                    oldContents[i]
                        ?.example_image;


                if (oldImage) {

                    images =
                        parseStoredImages(
                            oldImage
                        );
                }
            }


            /*
                รองรับไฟล์ใหม่ที่ถูกส่งมา
                โดยไม่ได้ระบุ fileField
            */
            const extraImages =
                resolveNewFiles(
                    i,
                    req.files,
                    images
                );


            /*
                รวมรูป
            */
            const allImages = [
                ...images,
                ...extraImages
            ];


            const result =
                await client.query(
                    `
                    INSERT INTO lesson_contents
                    (
                        lesson_id,
                        content,
                        example_code,
                        example_html,
                        example_description,
                        example_image,
                        order_index
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, $7)
                    RETURNING *
                    `,
                    [
                        id,

                        item.content,

                        item.example_code ||
                            null,

                        item.example_html || null,

                        item.example_description || null,

                        serializeImages(
                            allImages
                        ),

                        i + 1
                    ]
                );


            insertedContents.push(
                result.rows[0]
            );
        }

        await client.query(
    `
    INSERT INTO admin_activities
    (
        action,
        target_type,
        target_id,
        description
    )
    VALUES ($1, $2, $3, $4)
    `,
    [
        "update",
        "lesson",
        lesson.id,
        `แก้ไขบทเรียน "${lesson.title}"`
    ]
);

        await client.query(
            "COMMIT"
        );


        res.json({
            ...lesson,
            contents:
                insertedContents
        });


    } catch (error) {

        await client.query(
            "ROLLBACK"
        );


        console.error(
            "updateLesson error:",
            error
        );


        res.status(500).json({
            message: "Server Error"
        });


    } finally {

        client.release();
    }
};


/* =====================================================
   DELETE LESSON
===================================================== */

exports.deleteLesson = async (req, res) => {
    const client = await pool.connect();

    try {
        const { id } = req.params;

        await client.query("BEGIN");

        // 1. หา Lesson ก่อนลบ
        const lessonResult = await client.query(
            `
            SELECT id, title
            FROM lessons
            WHERE id = $1
            `,
            [id]
        );

        if (lessonResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Lesson not found"
            });
        }

        const lesson = lessonResult.rows[0];

        // 2. บันทึก Activity Log
        await client.query(
            `
            INSERT INTO admin_activities
            (
                action,
                target_type,
                target_id,
                description
            )
            VALUES ($1, $2, $3, $4)
            `,
            [
                "delete",
                "lesson",
                lesson.id,
                `ลบบทเรียน "${lesson.title}"`
            ]
        );

        // 3. ลบ Lesson
        await client.query(
            `
            DELETE FROM lessons
            WHERE id = $1
            `,
            [id]
        );

        // 4. ยืนยัน Transaction
        await client.query("COMMIT");

        res.json({
            message: "Lesson deleted successfully"
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("deleteLesson error:", error);

        res.status(500).json({
            message: "Server Error"
        });

    } finally {
        client.release();
    }
};

