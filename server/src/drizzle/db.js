import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { env } from '../config/env.js';
import * as schema from './schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const baseConfig = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

export const pool = mysql.createPool({
  ...baseConfig,
  database: env.db.name,
});

export const db = drizzle(pool, { schema, mode: 'default' });

export async function runSchemaMigrations() {
  const bootstrapConn = await mysql.createConnection({
    ...baseConfig,
    multipleStatements: true,
  });
  try {
    const schemaPath = path.resolve(__dirname, '../schema.sql');
    let sqlText = fs.readFileSync(schemaPath, 'utf8');
    sqlText = sqlText.replaceAll(
      '`rk_brush_works`',
      `\`${env.db.name.replace(/`/g, '')}\``,
    );
    await bootstrapConn.query(sqlText);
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
