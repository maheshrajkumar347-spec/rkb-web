import bcrypt from 'bcryptjs';
import { pool } from './db.js';

export async function seedAdminCredentials() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'rkbrush247@gmail.com').trim().toLowerCase();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;

  if (!initialPassword) {
    throw new Error('ADMIN_INITIAL_PASSWORD is required in server/.env');
  }

  const passwordHash = await bcrypt.hash(initialPassword, 12);

  // Sync admin_security hash while preserving any active lockout counters if row exists
  const [existingRows] = await pool.query(
    'SELECT id FROM admin_security WHERE email = ? LIMIT 1',
    [adminEmail],
  );

  if (Array.isArray(existingRows) && existingRows.length > 0) {
    await pool.query(
      'UPDATE admin_security SET password_hash = ? WHERE email = ?',
      [passwordHash, adminEmail],
    );
  } else {
    await pool.query(
      'INSERT INTO admin_security (email, password_hash, failed_attempts, locked_until) VALUES (?, ?, 0, NULL)',
      [adminEmail, passwordHash],
    );
  }

  // Ensure admin row exists in users table
  await pool.query(
    `INSERT INTO users (name, email, auth_provider, role, is_verified)
     VALUES ('RK Brush Works Admin', ?, 'admin', 'admin', 1)
     ON DUPLICATE KEY UPDATE role = 'admin', is_verified = 1`,
    [adminEmail],
  );
}
