import crypto from 'node:crypto';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from '../config/env.js';

export const OAUTH_TX_COOKIE = 'rk_oauth_tx';

const BLOCKED_SEGMENT_RE = /(?:^|\/)(?:\.(?!well-known(?:\/|$))[^/]*|backups?|dumps?|db[-_]?backups?|node_modules)(?:\/|$)/i;
const BLOCKED_EXT_RE = /\.(?:env|sql|bak|backup|old|orig|tmp|swp|log|pem|key|crt|p12|zip|tar|gz|tgz|7z|rar)$/i;

/**
 * Defense-in-depth HTTP guard blocking dotfiles, backup folders, keys, logs, SQL dumps,
 * and archive downloads even if Express is hit directly without Nginx in front.
 */
export function blockSensitivePathsMiddleware(req, res, next) {
  let decodedPath = req.path || '/';
  try {
    decodedPath = decodeURIComponent(decodedPath);
  } catch {
    return res.status(400).json({ error: 'Malformed request path.' });
  }

  if (BLOCKED_SEGMENT_RE.test(decodedPath) || BLOCKED_EXT_RE.test(decodedPath)) {
    return res.status(403).json({ error: 'Access denied.' });
  }
  return next();
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

export function buildHelmetMiddleware() {
  return helmet({
    contentSecurityPolicy: env.isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", 'https://accounts.google.com'],
            frameSrc: ["'self'", 'https://accounts.google.com'],
            connectSrc: ["'self'", 'https://accounts.google.com', 'https://oauth2.googleapis.com'],
            imgSrc: ["'self'", 'data:', 'https://lh3.googleusercontent.com'],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          },
        }
      : false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  });
}

export function buildCorsMiddleware() {
  return cors({
    origin(origin, callback) {
      // Allow same-origin requests / server-side health checks without Origin header
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
}

export function getSessionCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function signOAuthTxCookie(payloadObj) {
  const data = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.sessionSecret)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifyOAuthTxCookie(cookieVal) {
  if (!cookieVal || typeof cookieVal !== 'string' || !cookieVal.includes('.')) {
    return null;
  }
  const [data, sig] = cookieVal.split('.');
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', env.sessionSecret)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please slow down.' },
});

export const authEndpointLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication requests. Please wait a few minutes.' },
});

export const adminVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many administrator verification attempts. Please try again later.' },
});
