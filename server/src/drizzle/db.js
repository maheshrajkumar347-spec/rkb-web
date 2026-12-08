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
  connectTimeout: 8000,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

export const pool = mysql.createPool({
  ...baseConfig,
  database: env.db.name,
});

export const db = drizzle(pool, { schema, mode: 'default' });

function extractCreateTableSql(rawSql) {
  // Strip CREATE DATABASE and USE statements so managed MySQL databases (e.g. Railway `railway`)
  // without global CREATE DATABASE privileges can apply all CREATE TABLE statements cleanly.
  return rawSql
    .replace(/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS[^;]*;/gi, '')
    .replace(/USE\s+`[^`]+`\s*;/gi, '')
    .trim();
}

export async function runSchemaMigrations() {
  const schemaPath = path.resolve(__dirname, '../schema.sql');
  const rawSql = fs.readFileSync(schemaPath, 'utf8');
  const tablesSql = extractCreateTableSql(rawSql);

  try {
    // First try connecting directly to the target DB (works on managed cloud DBs like Railway)
    const targetConn = await mysql.createConnection({
      ...baseConfig,
      database: env.db.name,
      multipleStatements: true,
    });
    try {
      await targetConn.query(tablesSql);
      return;
    } finally {
      await targetConn.end();
    }
  } catch (err) {
    if (err?.code !== 'ER_BAD_DB_ERROR') {
      throw err;
    }
  }

  // Fallback for local MySQL where database hasn't been created yet
  const bootstrapConn = await mysql.createConnection({
    ...baseConfig,
    multipleStatements: true,
  });
  try {
    const fullSql = rawSql.replaceAll(
      '`rk_brush_works`',
      `\`${env.db.name.replace(/`/g, '')}\``,
    );
    await bootstrapConn.query(fullSql);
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
