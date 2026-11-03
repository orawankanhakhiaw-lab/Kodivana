const htmlRuleMeta = {

    exists_tag: {

        group: "Tag",

        category: "tag_check",

        label:
        "ตรวจว่าในโค้ด HTML มี Tag ที่ระบุอย่างน้อย 1 ตัว",

        description:
        "ระบบจะตรวจสอบ Tag ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ Tag ที่กำหนด",

        fields: [

            {
                key: "tag",

                label: "Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder: "h1",

                example: "p",

                description:
                "ชื่อ Tag ที่ต้องการตรวจสอบ เช่น p, h1 หรือ img"
            }

        ]

    },


    tag_count: {

        group: "Tag",

        category: "tag_count",

        label:
        "ตรวจว่าในโค้ด HTML มี Tag ที่ระบุครบตามจำนวนที่กำหนด",

        description:
        "ระบบจะตรวจสอบจำนวน Tag ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "จำนวน Tag ไม่ตรงตามที่กำหนด",

        fields: [

            {
                key: "tag",

                label: "Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder: "p",

                example: "h1",

                description:
                "ชื่อ Tag ที่ต้องการนับจำนวน เช่น p, h1 หรือ div"
            },

            {
                key: "count",

                label: "จำนวน Tag",

                type: "number",

                required: true,

                requiredMessage:
                "กรุณากรอกจำนวน Tag",

                placeholder: "2",

                example: "3",

                description:
                "จำนวน Tag ที่ต้องการให้มีในโค้ด เช่น 3 หมายถึงต้องมี Tag นี้ 3 ตัว"
            }

        ]

    },


    attribute_exists: {

        group: "Attribute",

        category: "attribute_check",

        label:
        "ตรวจว่า Tag ที่ระบุมี Attribute ที่กำหนดอยู่",

        description:
        "ระบบจะตรวจสอบ Attribute ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ Attribute ที่กำหนด",

        fields: [
            {
                key: "tag",
                label: "Tag",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Tag ที่ต้องการตรวจสอบ",
                placeholder: "a",
                example: "a, img หรือ input",
                description: "ระบุชื่อแท็กโดยไม่ต้องใส่เครื่องหมาย < > เช่น a สำหรับลิงก์ หรือ img สำหรับรูปภาพ"
            },

            {
                key: "attribute",

                label: "Attribute",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Attribute",

                placeholder: "href",

                example: "class",

                description:
                "ชื่อ Attribute ที่ต้องการตรวจสอบ เช่น class, id, href หรือ src"
            }

        ]

    },


    attribute_equals: {

        group: "Attribute",

        category: "attribute_value",

        label:
        "ตรวจว่า Attribute ของ Tag ที่ระบุมีค่าตรงกับค่าที่กำหนด",

        description:
        "ระบบจะตรวจสอบค่า Attribute ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ค่า Attribute ไม่ตรงตามที่กำหนด",

        fields: [
            {
                key: "tag",
                label: "Tag",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Tag ที่ต้องการตรวจสอบ",
                placeholder: "a",
                example: "a, img หรือ input",
                description: "ระบุชื่อแท็กโดยไม่ต้องใส่เครื่องหมาย < > เช่น a สำหรับลิงก์ หรือ img สำหรับรูปภาพ"
            },

            {
                key: "attribute",

                label: "Attribute",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Attribute",

                placeholder: "href",

                example: "id",

                description:
                "ชื่อ Attribute ที่ต้องการตรวจสอบ เช่น href, id, class หรือ src"
            },

            {
                key: "value",

                label: "ค่า Attribute",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอกค่า Attribute",

                placeholder: "https://example.com",

                example: "home",

                description:
                "ค่าที่ Attribute ต้องตรงกัน เช่น home, header หรือ https://example.com"
            }

        ]

    },


    class_exists: {

        group: "Class / ID",

        category: "class_check",

        label:
        "ตรวจว่าในโค้ด HTML มี Tag ที่มี Class ตามที่กำหนด",

        description:
        "ระบบจะตรวจสอบ Class ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ Class ที่กำหนด",

        fields: [

            {
                key:"tag",

                label:"Tag",

                type:"text",

                required:true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder:"div",

                example:"p",

                description:
                "ชื่อ Tag ที่ต้องการตรวจสอบว่าใช้ Class นี้อยู่ เช่น div หรือ p"
            },

            {
                key:"attribute",

                label:"Class",

                type:"text",

                required:true,

                requiredMessage:
                "กรุณากรอก Class",

                placeholder:"container",

                example:"box",

                description:
                "ชื่อ Class ที่ต้องการตรวจสอบ โดยไม่ต้องใส่จุด (.) เช่น container หรือ box"
            }

        ]

    },


    id_exists: {

        group: "Class / ID",

        category: "id_check",

        label:
        "ตรวจว่าในโค้ด HTML มี Tag ที่มี ID ตามที่กำหนด",

        description:
        "ระบบจะตรวจสอบ ID ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ ID ที่กำหนด",

        fields:[

            {
                key:"tag",

                label:"Tag",

                type:"text",

                required:true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder:"div",

                example:"header",

                description:
                "ชื่อ Tag ที่ต้องการตรวจสอบว่าใช้ ID นี้อยู่ เช่น div หรือ header"
            },

            {
                key:"attribute",

                label:"ID",

                type:"text",

                required:true,

                requiredMessage:
                "กรุณากรอก ID",

                placeholder:"header",

                example:"main-title",

                description:
                "ชื่อ ID ที่ต้องการตรวจสอบ โดยไม่ต้องใส่เครื่องหมาย # เช่น header หรือ main-title"
            }

        ]

    },


    tag_order: {

        group: "Structure",

        category: "structure_check",

        label:
        "ตรวจว่า Tag แรกปรากฏก่อน Tag ที่สองตามลำดับที่กำหนด",

        description:
        "ระบบจะตรวจสอบลำดับของ Tag ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ลำดับ Tag ไม่ถูกต้อง",

        fields: [

            {
                key:"first_tag",

                label: "Tag แรก",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag แรก",

                placeholder: "h1",

                example: "header",

                description:
                "ชื่อ Tag ที่ต้องปรากฏก่อน เช่น header หรือ h1"
            },

            {
                key:"second_tag",

                label: "Tag ถัดไป",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag ถัดไป",

                placeholder: "p",

                example: "section",

                description:
                "ชื่อ Tag ที่ต้องปรากฏหลังจาก Tag แรก เช่น section หรือ p"
            }

        ]

    },


    nested_tag: {

        group: "Structure",

        category: "structure_check",

        label:
        "ตรวจว่า Tag ที่กำหนดอยู่ภายใน Tag อีกตัวตามโครงสร้างที่กำหนด",

        description:
        "ระบบจะตรวจสอบความสัมพันธ์ระหว่าง Tag ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "โครงสร้าง Tag ไม่ถูกต้อง",

        fields: [

            {
                key:"first_tag",

                label: "Parent Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Parent Tag",

                placeholder: "div",

                example: "section",

                description:
                "ชื่อ Parent Tag ที่เป็นตัวครอบ Child Tag เช่น div หรือ section"
            },

            {
                key:"second_tag",

                label: "Child Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Child Tag",

                placeholder: "p",

                example: "span",

                description:
                "ชื่อ Child Tag ที่ต้องอยู่ภายใน Parent Tag เช่น p หรือ span"
            }

        ]

    },


    required_parent: {

        group: "Structure",

        category: "structure_check",

        label:
        "ตรวจว่า Tag ที่กำหนดมี Parent Tag ตามที่ระบุ",

        description:
        "ระบบจะตรวจสอบ Parent Tag ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ Parent Tag ที่กำหนด",

        fields: [

            {
                key:"second_tag",

                label: "Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder: "img",

                example: "li",

                description:
                "ชื่อ Tag ที่ต้องการตรวจสอบว่าอยู่ภายใน Parent Tag เช่น img หรือ li"
            },

            {
                key:"first_tag",

                label: "Parent Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Parent Tag",

                placeholder: "ul",

                example: "section",

                description:
                "ชื่อ Parent Tag ที่ Tag ต้องอยู่ภายใน เช่น ul, ol หรือ section"
            }

        ]

    },

        doctype_equals: {

        group: "Document",

        category: "doctype_check",

        label:
        "ตรวจสอบว่า HTML มี <!DOCTYPE html> อยู่ด้านบนสุดของเอกสาร",

        description:
        "ระบบจะตรวจสอบว่าโค้ด HTML เริ่มต้นด้วย DOCTYPE ที่กำหนด",

        defaultErrorMessage:
        "ไม่พบ <!DOCTYPE html> ที่ด้านบนสุดของเอกสาร",

        fields: [

            {
                key: "value",

                label: "DOCTYPE",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก DOCTYPE",

                placeholder: "<!DOCTYPE html>",

                example: "<!DOCTYPE html>",

                description:
                "DOCTYPE ที่ต้องการตรวจสอบ เช่น <!DOCTYPE html>"
            }

        ]

    },


    text_equals: {

        group: "Text",

        category: "text_check",

        label:
        "ตรวจว่าข้อความภายใน Tag ที่ระบุตรงกับข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ข้อความไม่ตรงตามที่กำหนด",

        fields: [

            {
                key: "tag",

                label: "Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder: "h1",

                example: "p",

                description:
                "ชื่อ Tag ที่ต้องการตรวจสอบข้อความภายใน เช่น h1, p หรือ span"
            },

            {
                key: "text",

                label: "ข้อความ",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอกข้อความ",

                placeholder: "Hello World",

                example: "Welcome",

                description:
                "ข้อความที่ต้องตรงกับข้อความภายใน Tag เช่น Hello World หรือ Welcome"
            }

        ]

    },

    text_unique: {

    group: "Text",

    category: "text_check",

    label:
    "ตรวจว่าข้อความภายใน Tag ที่ระบุไม่ซ้ำกัน",

    description:
    "ระบบจะตรวจสอบข้อความภายใน Tag ทุกตัวที่ระบุ และข้อความของแต่ละ Tag ต้องไม่ซ้ำกัน",

    defaultErrorMessage:
    "ข้อความภายใน Tag ซ้ำกัน",

    fields: [

        {
            key: "tag",

            label: "Tag",

            type: "text",

            required: true,

            requiredMessage:
            "กรุณากรอก Tag",

            placeholder: "p",

            example: "li",

            description:
            "ชื่อ Tag ที่ต้องการตรวจสอบว่าข้อความภายในแต่ละ Tag ไม่ซ้ำกัน เช่น p, li หรือ h2"
        }

    ]

},
    tag_pair: {

        group: "Tag",

        category: "tag_structure",

        label:
        "ตรวจว่า Tag มี Tag เปิดและ Tag ปิดครบคู่กัน",

        description:
        "ระบบจะตรวจสอบว่า Tag ที่ระบุมี Tag เปิดและ Tag ปิดครบคู่กัน เช่น <body> และ </body>",

        defaultErrorMessage:
        "Tag เปิดและ Tag ปิดไม่ครบคู่กัน",

        fields: [

            {
                key: "tag",

                label: "Tag",

                type: "text",

                required: true,

                requiredMessage:
                "กรุณากรอก Tag",

                placeholder: "body",

                example: "html",

                description:
                "ชื่อ Tag ที่ต้องการตรวจสอบว่ามี Tag เปิดและ Tag ปิดครบคู่กัน เช่น html, head หรือ body"
            }

        ]

    },
    comment_exists: {
    label: "ต้องมี Comment ใน HTML",
    description: "ตรวจสอบว่าโค้ดมี HTML Comment อย่างน้อย 1 จุด",
    category: "Comment",
    fields: []
},

comment_valid: {
    label: "รูปแบบ Comment ต้องถูกต้อง",
    description: "ตรวจสอบว่า Comment เปิด-ปิดถูกต้อง และไม่มี -- อยู่ภายในข้อความ",
    category: "Comment",
    fields: []
},

    inline_style_property_equals: {
        group: "Inline Style",

        category: "inline_style_check",

        label:
            "ตรวจว่าคุณสมบัติ CSS ภายใน Style ของ Tag มีค่าตรงตามที่กำหนด",

        description:
            "ตรวจค่าของคุณสมบัติ CSS ภายในแอตทริบิวต์ style โดยไม่บังคับลำดับคุณสมบัติหรือช่องว่างรอบเครื่องหมายคั่น",

        defaultErrorMessage:
            "คุณสมบัติ CSS ภายใน style ไม่ตรงตามที่กำหนด",

        fields: [
            {
                key: "tag",
                label: "Tag",
                type: "text",
                required: true,
                requiredMessage:
                    "กรุณากรอก Tag ที่ต้องการตรวจสอบ",
                placeholder: "p",
                example: "p",
                description:
                    "ชื่อแท็กหรือ Selector ที่ต้องการตรวจ เช่น p หรือ div โดยองค์ประกอบที่เลือกทุกตัวต้องผ่านเงื่อนไข"
            },
            {
                key: "property",
                label: "คุณสมบัติ CSS",
                type: "text",
                required: true,
                requiredMessage:
                    "กรุณากรอกคุณสมบัติ CSS",
                placeholder: "background-color",
                example: "text-align",
                description:
                    "ระบุชื่อคุณสมบัติภายใน style เช่น background-color หรือ text-align โดยไม่ต้องใส่เครื่องหมาย :"
            },
            {
                key: "value",
                label: "ค่าที่ต้องการ",
                type: "text",
                required: true,
                requiredMessage:
                    "กรุณากรอกค่าที่ต้องการตรวจสอบ",
                placeholder: "yellow",
                example: "center",
                description:
                    "ระบุเฉพาะค่า เช่น yellow หรือ center โดยไม่ต้องใส่เครื่องหมาย ; ค่าที่เขียนต่างกัน เช่น yellow กับ #ffff00 จะถือว่าต่างกัน"
            }
        ]
    },

};



export default htmlRuleMeta;