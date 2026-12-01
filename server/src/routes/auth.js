import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { OAuth2Client } from 'google-auth-library';
import { pool } from '../db.js';
import { requireAuth, signSessionToken } from '../middleware/auth.js';

const router = express.Router();

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'rkbrush247@gmail.com').trim().toLowerCase();
const MAX_ADMIN_FAILED_ATTEMPTS = 5;
const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES || 10);
const OTP_PREVIEW_MODE = (process.env.OTP_PREVIEW_MODE ?? 'true').toLowerCase() !== 'false';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication requests. Please try again shortly.' },
});

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts from this IP. Please try again later.' },
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many OTP requests. Please wait before requesting another code.' },
});

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

async function logAudit({ userId = null, identifier, provider, role = 'user', success, ip }) {
  await pool.query(
    `INSERT INTO login_audit_logs (user_id, identifier, provider, role, success, ip_address)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, identifier.slice(0, 191), provider, role, success ? 1 : 0, ip],
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    authProvider: user.auth_provider,
    role: user.role,
    isVerified: Boolean(user.is_verified),
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at,
  };
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+')) return digits;
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

async function createAndStoreOtp(channel, target) {
  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = await bcrypt.hash(code, 8);
  await pool.query(
    'UPDATE auth_otps SET consumed = 1 WHERE channel = ? AND target = ? AND consumed = 0',
    [channel, target],
  );
  await pool.query(
    `INSERT INTO auth_otps (channel, target, code_hash, expires_at)
     VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
    [channel, target, codeHash, OTP_EXPIRY_MINUTES],
  );
  return code;
}

async function verifyStoredOtp(channel, target, code) {
  const [rows] = await pool.query(
    `SELECT id, code_hash FROM auth_otps
     WHERE channel = ? AND target = ? AND consumed = 0 AND expires_at > NOW()
     ORDER BY id DESC LIMIT 1`,
    [channel, target],
  );
  const record = Array.isArray(rows) ? rows[0] : null;
  if (!record) return false;
  const ok = await bcrypt.compare(String(code || '').trim(), record.code_hash);
  if (!ok) return false;
  await pool.query('UPDATE auth_otps SET consumed = 1 WHERE id = ?', [record.id]);
  return true;
}

router.get('/config', (_req, res) => {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    otpPreviewMode: OTP_PREVIEW_MODE,
    adminEmail: ADMIN_EMAIL,
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// 1. Google OAuth ID token verification
router.post('/google', authLimiter, async (req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || '';
  const { credential } = req.body || {};
  const ip = getClientIp(req);

  if (!googleClientId) {
    return res.status(503).json({
      error: 'Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID in .env).',
    });
  }
  if (!credential || typeof credential !== 'string') {
    return res.status(400).json({ error: 'Missing Google ID credential token.' });
  }

  try {
    const client = new OAuth2Client(googleClientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.email_verified) {
      await logAudit({ identifier: 'google-unverified', provider: 'google', success: false, ip });
      return res.status(401).json({ error: 'Google account email is not verified.' });
    }

    const email = payload.email.trim().toLowerCase();
    if (email === ADMIN_EMAIL) {
      await logAudit({ identifier: email, provider: 'google', role: 'admin', success: false, ip });
      return res.status(403).json({
        requiresPassword: true,
        error: 'Administrator account must sign in with password via Admin Login.',
      });
    }

    const name = (payload.name || email.split('@')[0]).slice(0, 160);
    await pool.query(
      `INSERT INTO users (name, email, auth_provider, role, is_verified, last_login_at)
       VALUES (?, ?, 'google', 'user', 1, NOW())
       ON DUPLICATE KEY UPDATE name = VALUES(name), auth_provider = 'google', is_verified = 1, last_login_at = NOW()`,
      [name, email],
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    const user = rows[0];
    await logAudit({ userId: user.id, identifier: email, provider: 'google', role: user.role, success: true, ip });

    const token = signSessionToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Google auth verification error:', err);
    await logAudit({ identifier: 'google-token-error', provider: 'google', success: false, ip });
    return res.status(401).json({ error: 'Invalid or expired Google credential.' });
  }
});

// 2. Email OTP / Verification flow
router.post('/email/send-code', otpLimiter, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const ip = getClientIp(req);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (email === ADMIN_EMAIL) {
    await logAudit({ identifier: email, provider: 'email', role: 'admin', success: false, ip });
    return res.status(403).json({
      requiresPassword: true,
      error: 'Admin login for rkbrush247@gmail.com requires your admin password.',
    });
  }

  try {
    const code = await createAndStoreOtp('email', email);
    return res.json({
      ok: true,
      message: `Verification code generated for ${email}.`,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      ...(OTP_PREVIEW_MODE ? { previewOtp: code } : {}),
    });
  } catch (err) {
    console.error('Email OTP error:', err);
    return res.status(500).json({ error: 'Could not generate email verification code.' });
  }
});

router.post('/email/verify-code', authLimiter, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const nameInput = String(req.body?.name || '').trim();
  const code = String(req.body?.code || '').trim();
  const ip = getClientIp(req);

  if (email === ADMIN_EMAIL) {
    return res.status(403).json({
      requiresPassword: true,
      error: 'Admin account must sign in with password.',
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !code) {
    return res.status(400).json({ error: 'Email and verification code are required.' });
  }

  try {
    const valid = await verifyStoredOtp('email', email, code);
    if (!valid) {
      await logAudit({ identifier: email, provider: 'email', success: false, ip });
      return res.status(401).json({ error: 'Invalid or expired verification code.' });
    }

    const displayName = (nameInput || email.split('@')[0]).slice(0, 160);
    await pool.query(
      `INSERT INTO users (name, email, auth_provider, role, is_verified, last_login_at)
       VALUES (?, ?, 'email', 'user', 1, NOW())
       ON DUPLICATE KEY UPDATE name = IF(? <> '', ?, name), is_verified = 1, last_login_at = NOW()`,
      [displayName, email, nameInput, displayName],
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    const user = rows[0];
    await logAudit({ userId: user.id, identifier: email, provider: 'email', role: user.role, success: true, ip });

    const token = signSessionToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Email verify error:', err);
    return res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

// 3. Phone OTP send + verify
router.post('/phone/send-otp', otpLimiter, async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  if (!/^\+\d{10,15}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid 10–15 digit phone number.' });
  }

  try {
    const code = await createAndStoreOtp('phone', phone);

    // Optional external SMS provider hook configured in .env
    if (process.env.SMS_PROVIDER_URL && process.env.SMS_API_KEY) {
      await fetch(process.env.SMS_PROVIDER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.SMS_API_KEY}`,
        },
        body: JSON.stringify({
          to: phone,
          message: `Your RK Brush Works verification OTP is ${code}. Valid for ${OTP_EXPIRY_MINUTES} minutes.`,
        }),
      });
    }

    return res.json({
      ok: true,
      phone,
      message: `OTP sent to ${phone}.`,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      ...(OTP_PREVIEW_MODE ? { previewOtp: code } : {}),
    });
  } catch (err) {
    console.error('Phone OTP error:', err);
    return res.status(500).json({ error: 'Could not send OTP right now.' });
  }
});

router.post('/phone/verify-otp', authLimiter, async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const nameInput = String(req.body?.name || '').trim();
  const code = String(req.body?.code || '').trim();
  const ip = getClientIp(req);

  if (!/^\+\d{10,15}$/.test(phone) || !code) {
    return res.status(400).json({ error: 'Phone number and OTP are required.' });
  }

  try {
    const valid = await verifyStoredOtp('phone', phone, code);
    if (!valid) {
      await logAudit({ identifier: phone, provider: 'phone', success: false, ip });
      return res.status(401).json({ error: 'Invalid or expired OTP.' });
    }

    const displayName = (nameInput || `Buyer ${phone.slice(-4)}`).slice(0, 160);
    await pool.query(
      `INSERT INTO users (name, phone, auth_provider, role, is_verified, last_login_at)
       VALUES (?, ?, 'phone', 'user', 1, NOW())
       ON DUPLICATE KEY UPDATE name = IF(? <> '', ?, name), is_verified = 1, last_login_at = NOW()`,
      [displayName, phone, nameInput, displayName],
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE phone = ? LIMIT 1', [phone]);
    const user = rows[0];
    await logAudit({ userId: user.id, identifier: phone, provider: 'phone', role: user.role, success: true, ip });

    const token = signSessionToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Phone verify error:', err);
    return res.status(500).json({ error: 'OTP verification failed.' });
  }
});

// 4. Admin password login with 5-attempt / 24-hour lockout in MySQL
router.post('/admin/login', adminLoginLimiter, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const ip = getClientIp(req);

  if (email !== ADMIN_EMAIL) {
    await logAudit({ identifier: email || 'unknown', provider: 'admin', role: 'admin', success: false, ip });
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  try {
    const [secRows] = await pool.query(
      'SELECT id, email, password_hash, failed_attempts, locked_until, (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked FROM admin_security WHERE email = ? LIMIT 1',
      [ADMIN_EMAIL],
    );
    const sec = Array.isArray(secRows) ? secRows[0] : null;
    if (!sec) {
      return res.status(500).json({ error: 'Admin security record not initialized.' });
    }

    if (sec.is_locked) {
      const untilIso = new Date(sec.locked_until).toISOString();
      const untilLocal = new Date(sec.locked_until).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      await logAudit({ identifier: email, provider: 'admin', role: 'admin', success: false, ip });
      return res.status(423).json({
        locked: true,
        lockedUntil: untilIso,
        error: `Admin login is locked for 24 hours after 5 failed attempts. Locked until ${untilLocal}.`,
      });
    }

    const passwordMatches = await bcrypt.compare(password, sec.password_hash);
    if (!passwordMatches) {
      const nextAttempts = Number(sec.failed_attempts || 0) + 1;

      if (nextAttempts >= MAX_ADMIN_FAILED_ATTEMPTS) {
        await pool.query(
          'UPDATE admin_security SET failed_attempts = ?, locked_until = DATE_ADD(NOW(), INTERVAL 24 HOUR) WHERE id = ?',
          [nextAttempts, sec.id],
        );
        const [updatedRows] = await pool.query(
          'SELECT locked_until FROM admin_security WHERE id = ? LIMIT 1',
          [sec.id],
        );
        const lockedUntil = updatedRows[0]?.locked_until;
        const untilLocal = lockedUntil
          ? new Date(lockedUntil).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
          : '24 hours';

        await logAudit({ identifier: email, provider: 'admin', role: 'admin', success: false, ip });
        return res.status(423).json({
          locked: true,
          lockedUntil: lockedUntil ? new Date(lockedUntil).toISOString() : undefined,
          error: `5 wrong password attempts reached. Admin login is locked for 24 hours (until ${untilLocal}).`,
        });
      }

      await pool.query(
        'UPDATE admin_security SET failed_attempts = ? WHERE id = ?',
        [nextAttempts, sec.id],
      );
      await logAudit({ identifier: email, provider: 'admin', role: 'admin', success: false, ip });
      const remaining = MAX_ADMIN_FAILED_ATTEMPTS - nextAttempts;
      return res.status(401).json({
        remainingAttempts: remaining,
        error: `Invalid password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before 24-hour lockout.`,
      });
    }

    // Success: reset failed_attempts and clear locked_until
    await pool.query(
      'UPDATE admin_security SET failed_attempts = 0, locked_until = NULL WHERE id = ?',
      [sec.id],
    );
    await pool.query(
      'UPDATE users SET last_login_at = NOW(), is_verified = 1 WHERE email = ?',
      [ADMIN_EMAIL],
    );

    const [userRows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [ADMIN_EMAIL]);
    const adminUser = userRows[0];

    await logAudit({
      userId: adminUser.id,
      identifier: ADMIN_EMAIL,
      provider: 'admin',
      role: 'admin',
      success: true,
      ip,
    });

    const token = signSessionToken(adminUser);
    return res.json({ token, user: sanitizeUser(adminUser) });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ error: 'Unable to process admin login.' });
  }
});

export default router;
