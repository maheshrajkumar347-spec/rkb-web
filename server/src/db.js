import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DB_NAME = process.env.DB_NAME || 'rk_brush_works';

const baseConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

export const pool = mysql.createPool({
  ...baseConfig,
  database: DB_NAME,
});

export async function runSchemaMigrations() {
  const bootstrapConn = await mysql.createConnection({
    ...baseConfig,
    multipleStatements: true,
  });
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    let sql = fs.readFileSync(schemaPath, 'utf8');
    // Replace default db name if overridden via .env
    sql = sql.replaceAll('`rk_brush_works`', `\`${DB_NAME.replace(/`/g, '')}\``);
    await bootstrapConn.query(sql);
  } finally {
    await bootstrapConn.end();
  }
}

export async function testDatabaseConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}
