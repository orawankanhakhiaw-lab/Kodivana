const { Pool } = require("pg");
require("dotenv").config();

// ถ้ามี DATABASE_URL ให้ใช้เชื่อมต่อฐานข้อมูลออนไลน์
// ถ้าไม่มี ให้ใช้การตั้งค่าฐานข้อมูลเดิมในเครื่อง
const connectionString = process.env.DATABASE_URL?.trim();

const pool = new Pool(
    connectionString
        ? {
              connectionString,
          }
        : {
              host: process.env.DB_HOST,
              port: process.env.DB_PORT,
              database: process.env.DB_NAME,
              user: process.env.DB_USER,
              password: process.env.DB_PASSWORD,
          }
);

module.exports = pool;