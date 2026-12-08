import crypto from 'node:crypto';
import { env } from '../config/env.js';
import {
  buildGoogleAuthUrl,
  exchangeGoogleCodeForUser,
  generateOAuthChallenge,
  resolveFrontendOrigin,
  resolveGoogleRedirectUri,
  verifyGoogleIdToken,
} from '../lib/oauth/google.js';
import {
  getClientIp,
  getSessionCookieOptions,
  OAUTH_TX_COOKIE,
  signOAuthTxCookie,
  verifyOAuthTxCookie,
} from '../middleware/security.js';
import {
  createUserSession,
  recordLoginAudit,
  resolveGoogleOAuthUser,
  revokeSession,
  serializeSessionUser,
  verifyAdminPasswordForSession,
} from '../services/auth.services.js';
import {
  adminVerifyBodySchema,
  googleCallbackQuerySchema,
  googleTokenBodySchema,
} from '../validators/auth-validator.js';

function sanitizeReturnPath(rawPath) {
  if (typeof rawPath !== 'string') return '/';
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  return trimmed;
}

export function getAuthConfig(_req, res) {
  return res.json({
    googleConfigured: Boolean(env.google.clientId && env.google.clientSecret),
    googleClientId: env.google.clientId,
  });
}

export function startGoogleLogin(req, res) {
  try {
    if (!env.google.clientId || !env.google.clientSecret) {
      return res.status(503).json({
        error: 'Google OAuth is not configured on the server.',
      });
    }

    const redirectUri = resolveGoogleRedirectUri(req);
    const frontendOrigin = resolveFrontendOrigin(req);
    const returnTo = sanitizeReturnPath(req.query?.returnTo);
    const { state, codeVerifier, codeChallenge } = generateOAuthChallenge();

    const signedTx = signOAuthTxCookie({
      state,
      codeVerifier,
      redirectUri,
      frontendOrigin,
      returnTo,
      issuedAt: Date.now(),
    });

    res.cookie(OAUTH_TX_COOKIE, signedTx, getSessionCookieOptions(10 * 60 * 1000));

    const authUrl = buildGoogleAuthUrl({
      state,
      codeChallenge,
      redirectUri,
    });
    return res.redirect(302, authUrl);
  } catch (err) {
    console.error('[GOOGLE LOGIN START ERROR]', err);
    return res.status(500).json({ error: 'Unable to initiate Google sign-in.' });
  }
}

export async function handleGoogleCallback(req, res) {
  const ip = getClientIp(req);
  const rawTxCookie = req.cookies?.[OAUTH_TX_COOKIE];
  const tx = verifyOAuthTxCookie(rawTxCookie);
  const fallbackOrigin = tx?.frontendOrigin || resolveFrontendOrigin(req);

  res.clearCookie(OAUTH_TX_COOKIE, getSessionCookieOptions(0));

  const parsedQuery = googleCallbackQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    await recordLoginAudit({
      identifier: 'google-callback',
      provider: 'google',
      outcome: 'invalid_callback_query',
      success: false,
      ipAddress: ip,
    });
    return res.redirect(302, `${fallbackOrigin}/?login=error`);
  }

  const { code, state, error } = parsedQuery.data;
  if (error || !code || !state || !tx || !tx.state || !tx.codeVerifier) {
    await recordLoginAudit({
      identifier: 'google-callback',
      provider: 'google',
      outcome: error ? `oauth_${error}` : 'missing_oauth_state',
      success: false,
      ipAddress: ip,
    });
    return res.redirect(302, `${fallbackOrigin}/?login=cancelled`);
  }

  // Validate CSRF state in constant time and reject stale (>10m) transactions
  const expectedBuf = Buffer.from(String(tx.state));
  const actualBuf = Buffer.from(String(state));
  const isFresh = Number(tx.issuedAt) > Date.now() - 10 * 60 * 1000;
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf) ||
    !isFresh
  ) {
    await recordLoginAudit({
      identifier: 'google-callback',
      provider: 'google',
      outcome: 'state_mismatch',
      success: false,
      ipAddress: ip,
    });
    return res.redirect(302, `${fallbackOrigin}/?login=error`);
  }

  try {
    const profile = await exchangeGoogleCodeForUser({
      code,
      codeVerifier: tx.codeVerifier,
      redirectUri: tx.redirectUri || resolveGoogleRedirectUri(req),
    });

    const { user, condition } = await resolveGoogleOAuthUser(profile);
    const sessionData = await createUserSession({
      user,
      ipAddress: ip,
      userAgent: req.get('user-agent') || '',
    });

    await recordLoginAudit({
      userId: user.id,
      identifier: user.email,
      provider: 'google',
      role: sessionData.pendingAdminVerify ? 'admin' : 'user',
      outcome: sessionData.pendingAdminVerify ? `${condition}_admin_pending` : condition,
      success: true,
      ipAddress: ip,
    });

    res.cookie(
      env.sessionCookieName,
      sessionData.rawToken,
      getSessionCookieOptions(sessionData.ttlMs),
    );

    if (sessionData.pendingAdminVerify) {
      return res.redirect(302, `${fallbackOrigin}/?login=admin-verify`);
    }

    const safeReturn = sanitizeReturnPath(tx.returnTo);
    const separator = safeReturn.includes('?') ? '&' : '?';
    return res.redirect(302, `${fallbackOrigin}${safeReturn}${separator}login=success`);
  } catch (err) {
    console.error('[GOOGLE CALLBACK ERROR]', err);
    await recordLoginAudit({
      identifier: 'google-callback',
      provider: 'google',
      outcome: 'token_exchange_failed',
      success: false,
      ipAddress: ip,
    });
    return res.redirect(302, `${fallbackOrigin}/?login=error`);
  }
}

export async function handleGoogleIdTokenLogin(req, res) {
  const ip = getClientIp(req);
  const parsed = googleTokenBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Valid Google credential is required.' });
  }

  try {
    const profile = await verifyGoogleIdToken(parsed.data.credential);
    const { user, condition } = await resolveGoogleOAuthUser(profile);
    const sessionData = await createUserSession({
      user,
      ipAddress: ip,
      userAgent: req.get('user-agent') || '',
    });

    await recordLoginAudit({
      userId: user.id,
      identifier: user.email,
      provider: 'google',
      role: sessionData.pendingAdminVerify ? 'admin' : 'user',
      outcome: sessionData.pendingAdminVerify ? `${condition}_admin_pending` : condition,
      success: true,
      ipAddress: ip,
    });

    res.cookie(
      env.sessionCookieName,
      sessionData.rawToken,
      getSessionCookieOptions(sessionData.ttlMs),
    );

    return res.json({
      user: serializeSessionUser(user, {
        adminVerified: false,
        pendingAdminVerify: sessionData.pendingAdminVerify,
      }),
    });
  } catch (err) {
    console.error('[GOOGLE ID TOKEN ERROR]', err);
    await recordLoginAudit({
      identifier: 'google-token',
      provider: 'google',
      outcome: 'id_token_invalid',
      success: false,
      ipAddress: ip,
    });
    return res.status(401).json({ error: 'Google sign-in verification failed.' });
  }
}

export function getCurrentSession(req, res) {
  if (!req.user || !req.session) {
    return res.status(401).json({ authenticated: false, user: null });
  }
  return res.json({
    authenticated: true,
    user: serializeSessionUser(req.user, req.session),
  });
}

export async function verifyAdminSession(req, res) {
  const ip = getClientIp(req);
  const parsed = adminVerifyBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Administrator password is required.',
    });
  }

  try {
    const result = await verifyAdminPasswordForSession({
      session: req.session,
      user: req.user,
      password: parsed.data.password,
      ipAddress: ip,
    });

    if (!result.ok) {
      return res.status(result.status).json({
        error: result.error,
        locked: Boolean(result.locked),
        lockedUntil: result.lockedUntil,
        remainingAttempts: result.remainingAttempts,
      });
    }

    return res.json({
      ok: true,
      user: serializeSessionUser(req.user, {
        ...req.session,
        role: 'admin',
        adminVerified: true,
        pendingAdminVerify: false,
      }),
    });
  } catch (err) {
    console.error('[ADMIN VERIFY ERROR]', err);
    return res.status(500).json({ error: 'Unable to verify administrator credentials right now.' });
  }
}

export async function logoutSession(req, res) {
  try {
    if (req.authToken) {
      await revokeSession(req.authToken);
    }
    res.clearCookie(env.sessionCookieName, getSessionCookieOptions(0));
    return res.json({ ok: true });
  } catch (err) {
    console.error('[LOGOUT ERROR]', err);
    res.clearCookie(env.sessionCookieName, getSessionCookieOptions(0));
    return res.json({ ok: true });
  }
}
