import { env } from '../config/env.js';
import { getActiveSessionWithUser } from '../services/auth.services.js';

function extractSessionToken(req) {
  const cookieToken = req.cookies?.[env.sessionCookieName];
  if (cookieToken && typeof cookieToken === 'string') {
    return cookieToken.trim();
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

export async function optionalAuth(req, _res, next) {
  try {
    const rawToken = extractSessionToken(req);
    if (!rawToken) return next();
    const record = await getActiveSessionWithUser(rawToken);
    if (record) {
      req.authToken = rawToken;
      req.session = record.session;
      req.user = record.user;
    }
  } catch (err) {
    console.error('[AUTH CONTEXT ERROR]', err);
  }
  return next();
}

export async function requireAuth(req, res, next) {
  try {
    const rawToken = extractSessionToken(req);
    if (!rawToken) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const record = await getActiveSessionWithUser(rawToken);
    if (!record) {
      return res.status(401).json({ error: 'Session is invalid or expired. Please sign in with Google.' });
    }

    req.authToken = rawToken;
    req.session = record.session;
    req.user = record.user;
    return next();
  } catch (err) {
    console.error('[REQUIRE AUTH ERROR]', err);
    return res.status(500).json({ error: 'Authentication service unavailable.' });
  }
}

export function requireVerifiedAdmin(req, res, next) {
  const email = req.user?.email?.trim().toLowerCase();
  if (
    !req.user ||
    !req.session ||
    email !== env.admin.email ||
    req.session.role !== 'admin' ||
    !req.session.adminVerified
  ) {
    return res.status(403).json({
      error: 'Administrator verification required.',
      pendingAdminVerify:
        Boolean(req.user && email === env.admin.email && req.session?.pendingAdminVerify),
    });
  }
  return next();
}
