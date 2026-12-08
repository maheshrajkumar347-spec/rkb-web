import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '12h';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required.');
}

export function signSessionToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email || null,
      phone: user.phone || null,
      name: user.name,
      role: user.role,
      provider: user.auth_provider,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  );
}

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, auth_provider, role, is_verified, created_at, last_login_at FROM users WHERE id = ? LIMIT 1',
      [decoded.sub],
    );
    const user = Array.isArray(rows) ? rows[0] : null;
    if (!user) {
      return res.status(401).json({ error: 'User session is no longer valid.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required.' });
  }
  next();
}
