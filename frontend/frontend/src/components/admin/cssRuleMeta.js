const cssRuleMeta = {

    selector_exists: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่าในโค้ด CSS มี Selector ที่ระบุอย่างน้อย 1 ตัว",

        description:
        "ระบบจะตรวจสอบ Selector ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage: "ไม่พบ Selector ที่กำหนดใน CSS",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            }

        ]

    },


    property_exists: {

        group: "Property",

        category: "property_check",

        label:
        "ตรวจว่าในโค้ด CSS มี Property ที่ระบุ",

        description:
        "ระบบจะตรวจสอบ Property ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage: "ไม่พบ CSS Property ที่กำหนด",

        fields: [
            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Selector ที่ต้องการตรวจสอบ",
                placeholder: ".box",
                example: "p, .box หรือ #header",
                description: "ระบุ Selector ของชุด CSS ที่ต้องการตรวจ เช่น p สำหรับแท็ก, .box สำหรับ class หรือ #header สำหรับ id"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น color หรือ background-color"
            }

        ]

    },


    property_equals: {

        group: "Property",

        category: "property_value",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าตรงกับค่าที่กำหนด",

        description:
        "ระบบจะตรวจสอบ Property และค่าที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage: "ค่า CSS Property ไม่ถูกต้อง",

        fields: [
            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Selector ที่ต้องการตรวจสอบ",
                placeholder: ".box",
                example: "p, .box หรือ #header",
                description: "ระบุ Selector ของชุด CSS ที่ต้องการตรวจ เช่น p สำหรับแท็ก, .box สำหรับ class หรือ #header สำหรับ id"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น color หรือ background-color"
            },

            {
                key: "value",
                label: "Value",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอกค่า CSS",
                placeholder: "red",
                example: "#ffffff",
                description: "ค่าที่ Property ต้องมี เช่น red, #ffffff หรือ 16px"
            }

        ]

    },


    selector_count: {

        group: "Selector",

        category: "selector_count",

        label:
        "ตรวจว่าในโค้ด CSS มี Selector ที่ระบุครบตามจำนวนที่กำหนด",

        description:
        "ระบบจะตรวจสอบจำนวน Selector ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "จำนวน Selector ไม่ตรงตามที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการนับจำนวน เช่น .container หรือ .box"
            },

            {
                key: "count",
                label: "จำนวน Selector",
                type: "number",
                required: true,
                requiredMessage: "กรุณากรอกจำนวน Selector",
                placeholder: "1",
                example: "2",
                description: "จำนวนครั้งที่ Selector ต้องปรากฏใน CSS เช่น 2 หรือ 3"
            }

        ]

    },


    property_not_equals: {

        group: "Property",

        category: "property_value",

        label:
        "ตรวจว่า Property ที่ระบุไม่มีค่าตรงกับค่าที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ที่คุณระบุไม่มีค่าตามที่กำหนด",

        defaultErrorMessage:
        "CSS Property มีค่าที่ไม่ควรเป็น",

        fields: [
            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Selector ที่ต้องการตรวจสอบ",
                placeholder: ".box",
                example: "p, .box หรือ #header",
                description: "ระบุ Selector ของชุด CSS ที่ต้องการตรวจ เช่น p สำหรับแท็ก, .box สำหรับ class หรือ #header สำหรับ id"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น color หรือ background-color"
            },

            {
                key: "value",
                label: "Value",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกค่า CSS",
                placeholder: "red",
                example: "#ffffff",
                description: "ค่าที่ Property ต้องไม่ตรงกับ เช่น red หรือ #ffffff"
            }

        ]

    },


    selector_not_exists: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่าในโค้ด CSS ไม่มี Selector ที่ระบุ",

        description:
        "ระบบจะตรวจสอบว่าไม่มี Selector ที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "พบ Selector ที่ไม่ควรมีใน CSS",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".debug",
                description: "ชื่อ Selector ที่ไม่ต้องการให้พบใน CSS เช่น .debug"
            }

        ]

    },


    property_contains: {

        group: "Property",

        category: "property_value",

        label:
        "ตรวจว่า Property ที่ระบุมีข้อความที่กำหนดอยู่ในค่า",

        description:
        "ระบบจะตรวจสอบว่าค่าของ Property ที่คุณระบุมีข้อความตามที่กำหนด",

        defaultErrorMessage:
        "CSS Property ไม่มีค่าที่กำหนด",

        fields: [
            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Selector ที่ต้องการตรวจสอบ",
                placeholder: ".box",
                example: "p, .box หรือ #header",
                description: "ระบุ Selector ของชุด CSS ที่ต้องการตรวจ เช่น p สำหรับแท็ก, .box สำหรับ class หรือ #header สำหรับ id"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ background-color"
            },

            {
                key: "value",
                label: "Value",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกค่าที่ต้องการตรวจสอบ",
                placeholder: "red",
                example: "gradient",
                description: "ข้อความที่ต้องพบอยู่ภายในค่าของ Property เช่น gradient หรือ rgb"
            }

        ]

    },


    selector_contains: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่า Selector ที่ระบุมีข้อความที่กำหนดอยู่",

        description:
        "ระบบจะตรวจสอบว่า Selector มีข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "Selector ไม่มีข้อความที่กำหนด",

        fields: [

            {
                key: "value",
                label: "ข้อความใน Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: ".container",
                example: "box",
                description: "ข้อความที่ต้องพบอยู่ภายในชื่อ Selector เช่น box"
            }

        ]

    },


    property_exists_not: {

        group: "Property",

        category: "property_check",

        label:
        "ตรวจว่า Selector ที่ระบุไม่มี Property ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Selector ที่คุณระบุไม่มี Property ตามที่กำหนด",

        defaultErrorMessage:
        "พบ CSS Property ที่ไม่ควรมี",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background",
                description: "ชื่อ CSS Property ที่ Selector นี้ต้องไม่มี เช่น color หรือ background"
            }

        ]

    },


    property_starts_with: {

        group: "Property",

        category: "property_value",

        label:
        "ตรวจว่าค่า Property ที่ระบุเริ่มต้นด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่า Property เริ่มต้นด้วยข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ค่า CSS Property ไม่ได้ขึ้นต้นด้วยค่าที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "background",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background"
            },

            {
                key: "value",
                label: "Value ที่ต้องขึ้นต้นด้วย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกค่าที่ต้องตรวจสอบ",
                placeholder: "linear",
                example: "rgb",
                description: "ข้อความที่ค่าของ Property ต้องขึ้นต้นด้วย เช่น linear หรือ rgb"
            }

        ]

    },


    property_ends_with: {

        group: "Property",

        category: "property_value",

        label:
        "ตรวจว่าค่า Property ที่ระบุลงท้ายด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่า Property ลงท้ายด้วยข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ค่า CSS Property ไม่ได้ลงท้ายด้วยค่าที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "background",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background"
            },

            {
                key: "value",
                label: "Value ที่ต้องลงท้ายด้วย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกค่าที่ต้องการตรวจสอบ",
                placeholder: "px",
                example: "rem",
                description: "ข้อความที่ค่าของ Property ต้องลงท้ายด้วย เช่น px หรือ rem"
            }

        ]

    },


    property_not_contains: {

        group: "Property",

        category: "property_value",

        label:
        "ตรวจว่าค่า Property ที่ระบุไม่มีข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่า Property ไม่มีข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ค่า CSS Property มีข้อความที่ไม่ควรมี",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "background",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background"
            },

            {
                key: "value",
                label: "ข้อความที่ห้ามมี",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "gradient",
                example: "red",
                description: "ข้อความที่ไม่ต้องการให้พบอยู่ในค่าของ Property เช่น gradient หรือ red"
            }

        ]

    },


    property_matches_regex: {

        group: "Property",

        category: "property_regex",

        label:
        "ตรวจว่าค่า Property ที่ระบุตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่า Property ตรงกับรูปแบบ Regular Expression ที่คุณระบุ",

        defaultErrorMessage:
        "ค่า CSS Property ไม่ตรงกับรูปแบบที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น color หรือ background"
            },

            {
                key: "value",
                label: "รูปแบบ Regex ที่ต้องการ",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^[0-9]+px$",
                example: "^[0-9]+px$",
                description: "รูปแบบ Regular Expression ที่ใช้ตรวจสอบค่า เช่น ^[0-9]+px$ หมายถึงค่าที่เป็นตัวเลขตามด้วย px เช่น 10px"
            }

        ]

    },


    property_not_matches_regex: {

        group: "Property",

        category: "property_regex",

        label:
        "ตรวจว่าค่า Property ที่ระบุไม่ตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่า Property ไม่ตรงกับรูปแบบ Regular Expression ที่คุณระบุ",

        defaultErrorMessage:
        "ค่า CSS Property ตรงกับรูปแบบที่ไม่อนุญาต",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".box",
                example: ".container",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .container หรือ .box"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น color หรือ background"
            },

            {
                key: "value",
                label: "รูปแบบ Regex ที่ห้ามตรงกัน",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^[0-9]+px$",
                example: "^[0-9]+px$",
                description: "รูปแบบ Regular Expression ของค่าที่ไม่อนุญาตให้ตรงกัน เช่น ^[0-9]+px$ หมายถึงไม่อนุญาตค่าที่เป็นตัวเลขตามด้วย px"
            }

        ]

    },


    property_count: {

        group: "Property",

        category: "property_check",

        label:
        "ตรวจว่าในโค้ด CSS มี Property ที่ระบุครบตามจำนวนที่กำหนด",

        description:
        "ระบบจะตรวจสอบจำนวนครั้งที่ Property ที่คุณระบุปรากฏใน CSS",

        defaultErrorMessage:
        "จำนวน Property ไม่ตรงตามที่กำหนด",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการนับจำนวน เช่น color หรือ background-color"
            },

            {
                key: "value",
                label: "จำนวน",
                type: "number",
                required: true,
                requiredMessage:
                "กรุณากรอกจำนวน",
                placeholder: "1",
                example: "3",
                description: "จำนวนครั้งที่ Property ต้องปรากฏใน CSS เช่น 3 ครั้ง"
            }

        ]

    },


    selector_matches_regex: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่าในโค้ด CSS มี Selector ที่ตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่ามี Selector ที่ตรงกับรูปแบบ Regular Expression ที่คุณระบุ",

        defaultErrorMessage:
        "ไม่พบ Selector ที่ตรงกับรูปแบบที่กำหนด",

        fields: [

            {
                key: "value",
                label: "รูปแบบ Regex ของ Selector",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^\\.btn",
                example: "^\\.btn",
                description: "รูปแบบ Regular Expression สำหรับตรวจสอบ Selector เช่น ^\\.btn หมายถึง Selector ที่ขึ้นต้นด้วย .btn"
            }

        ]

    },


    selector_not_matches_regex: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่าในโค้ด CSS ไม่มี Selector ที่ตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าไม่มี Selector ที่ตรงกับรูปแบบ Regular Expression ที่คุณระบุ",

        defaultErrorMessage:
        "พบ Selector ที่ตรงกับรูปแบบที่ไม่อนุญาต",

        fields: [

            {
                key: "value",
                label: "Regex ของ Selector ที่ห้ามตรงกัน",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^\\.debug",
                example: "^\\.debug",
                description: "รูปแบบ Regular Expression ของ Selector ที่ไม่อนุญาตให้ตรงกัน เช่น ^\\.debug หมายถึงไม่อนุญาต Selector ที่ขึ้นต้นด้วย .debug"
            }

        ]

    },


    selector_starts_with: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่าในโค้ด CSS มี Selector ที่ขึ้นต้นด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Selector ขึ้นต้นด้วยข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ Selector ที่ขึ้นต้นด้วยข้อความที่กำหนด",

        fields: [

            {
                key: "value",
                label: "ข้อความที่ขึ้นต้น",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: ".btn",
                example: ".container",
                description: "ข้อความที่ชื่อ Selector ต้องขึ้นต้นด้วย เช่น .btn หรือ .container"
            }

        ]

    },


    selector_ends_with: {

        group: "Selector",

        category: "selector_check",

        label:
        "ตรวจว่าในโค้ด CSS มี Selector ที่ลงท้ายด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Selector ลงท้ายด้วยข้อความที่คุณระบุในช่องข้อมูลด้านล่าง",

        defaultErrorMessage:
        "ไม่พบ Selector ที่ลงท้ายด้วยข้อความที่กำหนด",

        fields: [

            {
                key: "value",
                label: "ข้อความที่ลงท้าย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "active",
                example: "-primary",
                description: "ข้อความที่ชื่อ Selector ต้องลงท้ายด้วย เช่น active หรือ -primary"
            }

        ]

    },


    selector_has_property: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Selector ที่คุณระบุมี Property ตามที่กำหนด",

        defaultErrorMessage:
        "Selector ไม่มี CSS Property ที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ Selector ต้องมี เช่น color หรือ background-color"
            }

        ]

    },


    selector_has_properties_count: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property อย่างน้อยตามจำนวนที่กำหนด",

        description:
        "ระบบจะตรวจสอบจำนวน Property ของ Selector ตามจำนวนขั้นต่ำที่คุณระบุ",

        defaultErrorMessage:
        "จำนวน CSS Property ของ Selector น้อยกว่าที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "count",
                label: "จำนวนขั้นต่ำของ Property",
                type: "number",
                required: true,
                requiredMessage:
                "กรุณากรอกจำนวน Property",
                placeholder: "2",
                example: "3",
                description: "จำนวนขั้นต่ำของ CSS Property ที่ Selector ต้องมี เช่น 3"
            }

        ]

    },


    selector_property_equals: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่มีค่าตรงกับค่าที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Selector มี Property และมีค่าตรงกับค่าที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector ไม่ตรงตามที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบภายใน Selector เช่น color หรือ background-color"
            },

            {
                key: "value",
                label: "Value",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกค่าที่ต้องการตรวจสอบ",
                placeholder: "red",
                example: "#ffffff",
                description: "ค่าที่ Property ต้องตรงกัน เช่น red หรือ #ffffff"
            }

        ]

    },


    selector_property_not_equals: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าต้องไม่ตรงกับค่าที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Selector มี Property และค่าต้องไม่ตรงกับค่าที่คุณระบุ",

        defaultErrorMessage:
        "Property ของ Selector มีค่าที่ไม่ควรเป็น",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบภายใน Selector เช่น color หรือ background-color"
            },

            {
                key: "value",
                label: "Value",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกค่าที่ต้องการตรวจสอบ",
                placeholder: "red",
                example: "#ffffff",
                description: "ค่าที่ Property ต้องไม่ตรงกับ เช่น red หรือ #ffffff"
            }

        ]

    },


    selector_has_property_count: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่กำหนดอย่างน้อยตามจำนวนที่ระบุ",

        description:
        "ระบบจะตรวจสอบจำนวน Property ที่กำหนดภายใน Selector ตามจำนวนที่คุณระบุ",

        defaultErrorMessage:
        "จำนวน Property ของ Selector น้อยกว่าที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "color",
                example: "background-color",
                description: "ชื่อ CSS Property ที่ต้องการนับจำนวนภายใน Selector เช่น color หรือ background-color"
            },

            {
                key: "count",
                label: "จำนวนขั้นต่ำ",
                type: "number",
                required: true,
                requiredMessage:
                "กรุณากรอกจำนวน",
                placeholder: "1",
                example: "2",
                description: "จำนวนขั้นต่ำที่ Property นี้ต้องปรากฏภายใน Selector เช่น 2"
            }

        ]

    },


    selector_property_contains: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่มีข้อความตามที่กำหนดในค่า",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector มีข้อความที่คุณระบุอยู่ในค่า",

        defaultErrorMessage:
        "ค่า Property ของ Selector ไม่มีข้อความที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "background-image",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบภายใน Selector เช่น background หรือ background-image"
            },

            {
                key: "value",
                label: "ข้อความที่ต้องมี",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "linear-gradient",
                example: "url(",
                description: "ข้อความที่ต้องพบอยู่ภายในค่าของ Property เช่น linear-gradient หรือ url("
            }

        ]

    },


    selector_property_not_contains: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าไม่มีข้อความตามที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector ไม่มีข้อความที่คุณระบุอยู่ในค่า",

        defaultErrorMessage:
        "ค่า Property ของ Selector มีข้อความที่ไม่ควรมี",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "background-image",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบภายใน Selector เช่น background หรือ background-image"
            },

            {
                key: "value",
                label: "ข้อความที่ห้ามมี",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "gradient",
                example: "url(",
                description: "ข้อความที่ไม่ต้องการให้พบอยู่ในค่าของ Property เช่น gradient หรือ url("
            }

        ]

    },


    selector_property_matches_regex: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector มีค่าตรงกับรูปแบบ Regular Expression ที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector ไม่ตรงกับรูปแบบที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "width",
                example: "font-size",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น width หรือ font-size"
            },

            {
                key: "value",
                label: "รูปแบบ Regex ของค่า Property",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^[0-9]+px$",
                example: "^[0-9]+px$",
                description: "รูปแบบ Regular Expression สำหรับตรวจสอบค่าของ Property เช่น ^[0-9]+px$ หมายถึงค่าที่เป็นตัวเลขตามด้วย px เช่น 10px"
            }

        ]

    },


    selector_property_not_matches_regex: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าไม่ตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector มีค่าที่ไม่ตรงกับรูปแบบ Regular Expression ที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector ตรงกับรูปแบบที่ไม่อนุญาต",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "width",
                example: "font-size",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น width หรือ font-size"
            },

            {
                key: "value",
                label: "Regex ของค่า Property ที่ห้ามตรงกัน",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^[0-9]+px$",
                example: "^[0-9]+px$",
                description: "รูปแบบ Regular Expression ของค่าที่ไม่อนุญาตให้ตรงกัน เช่น ^[0-9]+px$ หมายถึงไม่อนุญาตค่าที่เป็นตัวเลขตามด้วย px"
            }

        ]

    },


    selector_property_starts_with: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าเริ่มต้นด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector มีค่าที่เริ่มต้นด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector ไม่ได้เริ่มต้นด้วยข้อความที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "transform",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ transform"
            },

            {
                key: "value",
                label: "ข้อความเริ่มต้น",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "linear",
                example: "translate",
                description: "ข้อความที่ค่าของ Property ต้องขึ้นต้นด้วย เช่น translate หรือ linear"
            }

        ]

    },


    selector_property_ends_with: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าลงท้ายด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector มีค่าที่ลงท้ายด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector ไม่ได้ลงท้ายด้วยข้อความที่กำหนด",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "font-family",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ font-family"
            },

            {
                key: "value",
                label: "ข้อความท้าย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "px",
                example: "cover",
                description: "ข้อความที่ค่าของ Property ต้องลงท้ายด้วย เช่น px หรือ cover"
            }

        ]

    },


    selector_property_not_starts_with: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าไม่เริ่มต้นด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector ไม่มีค่าที่เริ่มต้นด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector เริ่มต้นด้วยข้อความที่ไม่อนุญาต",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "transform",
                example: "background",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น transform หรือ background"
            },

            {
                key: "value",
                label: "ข้อความต้องห้ามตอนเริ่มต้น",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "translate",
                example: "url(",
                description: "ข้อความที่ค่าของ Property ห้ามขึ้นต้นด้วย เช่น translate หรือ url("
            }

        ]

    },


    selector_property_not_ends_with: {

        group: "Selector",

        category: "selector_property",

        label:
        "ตรวจว่า Selector ที่ระบุมี Property ที่ค่าไม่ลงท้ายด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่า Property ของ Selector ไม่มีค่าที่ลงท้ายด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า Property ของ Selector ลงท้ายด้วยข้อความที่ไม่อนุญาต",

        fields: [

            {
                key: "selector",
                label: "Selector",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก Selector",
                placeholder: ".container",
                example: ".box",
                description: "ชื่อ Selector ที่ต้องการตรวจสอบ เช่น .box หรือ .container"
            },

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "font-family",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ font-family"
            },

            {
                key: "value",
                label: "ข้อความต้องห้ามตอนท้าย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "px",
                example: "none",
                description: "ข้อความที่ค่าของ Property ห้ามลงท้ายด้วย เช่น px หรือ none"
            }

        ]

    },


    property_value_matches_regex: {

        group: "Property",

        category: "property_regex",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบค่าของ Property ที่คุณระบุว่าตรงกับรูปแบบ Regular Expression ที่กำหนด",

        defaultErrorMessage:
        "ค่า CSS Property ไม่ตรงกับรูปแบบที่กำหนด",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "font-size",
                example: "width",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น font-size หรือ width"
            },

            {
                key: "value",
                label: "รูปแบบ Regex ของค่า Property",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^[0-9]+px$",
                example: "^[0-9]+px$",
                description: "รูปแบบ Regular Expression สำหรับตรวจสอบค่าของ Property เช่น ^[0-9]+px$ หมายถึงค่าที่เป็นตัวเลขตามด้วย px เช่น 10px"
            }

        ]

    },


    property_value_not_matches_regex: {

        group: "Property",

        category: "property_regex",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าไม่ตรงกับรูปแบบ Regex ที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่าของ Property ที่คุณระบุไม่ตรงกับรูปแบบ Regular Expression ที่กำหนด",

        defaultErrorMessage:
        "ค่า CSS Property ตรงกับรูปแบบที่ไม่อนุญาต",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "font-size",
                example: "width",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น font-size หรือ width"
            },

            {
                key: "value",
                label: "Regex ของค่า Property ที่ห้ามตรงกัน",
                type: "text",
                required: true,
                requiredMessage: "กรุณากรอก Regex",
                placeholder: "เช่น ^[0-9]+px$",
                example: "^[0-9]+px$",
                description: "รูปแบบ Regular Expression ของค่าที่ไม่อนุญาตให้ตรงกัน เช่น ^[0-9]+px$ หมายถึงไม่อนุญาตค่าที่เป็นตัวเลขตามด้วย px"
            }

        ]

    },


    property_value_starts_with: {

        group: "Property",

        category: "property_text",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าเริ่มต้นด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่าของ Property เริ่มต้นด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า CSS Property ไม่ได้เริ่มต้นด้วยข้อความที่กำหนด",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "transform",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ transform"
            },

            {
                key: "value",
                label: "ข้อความเริ่มต้น",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "linear",
                example: "translate",
                description: "ข้อความที่ค่าของ Property ต้องขึ้นต้นด้วย เช่น translate หรือ linear"
            }

        ]

    },


    property_value_ends_with: {

        group: "Property",

        category: "property_text",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าลงท้ายด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่าของ Property ลงท้ายด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า CSS Property ไม่ได้ลงท้ายด้วยข้อความที่กำหนด",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "font-family",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ font-family"
            },

            {
                key: "value",
                label: "ข้อความท้าย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "px",
                example: "cover",
                description: "ข้อความที่ค่าของ Property ต้องลงท้ายด้วย เช่น px หรือ cover"
            }

        ]

    },


    property_value_not_starts_with: {

        group: "Property",

        category: "property_text",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าไม่เริ่มต้นด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่าของ Property ไม่ได้เริ่มต้นด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า CSS Property เริ่มต้นด้วยข้อความที่ไม่อนุญาต",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "transform",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ transform"
            },

            {
                key: "value",
                label: "ข้อความต้องห้ามตอนเริ่มต้น",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "linear",
                example: "translate",
                description: "ข้อความที่ค่าของ Property ห้ามขึ้นต้นด้วย เช่น translate หรือ linear"
            }

        ]

    },


    property_value_not_ends_with: {

        group: "Property",

        category: "property_text",

        label:
        "ตรวจว่า Property ที่ระบุมีค่าไม่ลงท้ายด้วยข้อความที่กำหนด",

        description:
        "ระบบจะตรวจสอบว่าค่าของ Property ไม่ได้ลงท้ายด้วยข้อความที่คุณระบุ",

        defaultErrorMessage:
        "ค่า CSS Property ลงท้ายด้วยข้อความที่ไม่อนุญาต",

        fields: [

            {
                key: "property",
                label: "Property",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอก CSS Property",
                placeholder: "background",
                example: "font-family",
                description: "ชื่อ CSS Property ที่ต้องการตรวจสอบ เช่น background หรือ font-family"
            },

            {
                key: "value",
                label: "ข้อความต้องห้ามตอนท้าย",
                type: "text",
                required: true,
                requiredMessage:
                "กรุณากรอกข้อความที่ต้องการตรวจสอบ",
                placeholder: "px",
                example: "none",
                description: "ข้อความที่ค่าของ Property ห้ามลงท้ายด้วย เช่น px หรือ none"
            }

        ]

    }

};

export default cssRuleMeta;