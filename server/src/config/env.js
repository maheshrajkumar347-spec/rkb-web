import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

function parseOrigins(rawOrigins) {
  const defaults = ['http://localhost:5174', 'https://www.rkbrush.co.in'];
  const configured = String(rawOrigins || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return Array.from(new Set([...configured, ...defaults]));
}

function parseRedirectUris(rawRedirectUri, allowedOrigins) {
  const configured = String(rawRedirectUri || '')
    .split(',')
    .map((uri) => uri.trim())
    .filter(Boolean);
  const derivedDefaults = allowedOrigins.map(
    (origin) => `${origin}/api/auth/google/callback`,
  );
  return Array.from(new Set([...configured, ...derivedDefaults]));
}

const allowedOrigins = parseOrigins(process.env.FRONTEND_ORIGIN);
const redirectUris = parseRedirectUris(process.env.GOOGLE_REDIRECT_URI, allowedOrigins);

// Avoid hardcoded fallback secret literals in source code
const configuredSecret =
  process.env.SESSION_SECRET?.trim() || process.env.JWT_SECRET?.trim() || '';
const runtimeSessionSecret =
  configuredSecret || crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: NODE_ENV,
  isProduction,
  port: Number(process.env.PORT || 5000),
  allowedOrigins,
  frontendPrimaryOrigin: allowedOrigins[0] || 'http://localhost:5174',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'rk_brush_works',
  },
  sessionSecret: runtimeSessionSecret,
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS || 12),
  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'rk_session',
  google: {
    clientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
    clientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
    primaryRedirectUri:
      redirectUris[0] || 'http://localhost:5174/api/auth/google/callback',
    allowedRedirectUris: redirectUris,
  },
  admin: {
    email: (process.env.ADMIN_EMAIL || 'rkbrush247@gmail.com')
      .trim()
      .toLowerCase(),
    passwordHash: (process.env.ADMIN_PASSWORD_HASH || '').trim(),
  },
};

export function validateEnvOnStartup() {
  const errors = [];
  const warnings = [];

  if (!env.google.clientId) errors.push('GOOGLE_CLIENT_ID is missing.');
  if (!env.google.clientSecret) errors.push('GOOGLE_CLIENT_SECRET is missing.');
  if (!env.admin.email) errors.push('ADMIN_EMAIL is missing.');
  if (!env.admin.passwordHash) {
    errors.push(
      'ADMIN_PASSWORD_HASH is missing (run `npm run hash-password` in server/).',
    );
  }
  if (!configuredSecret) {
    const msg =
      'JWT_SECRET / SESSION_SECRET is missing in server/.env (using ephemeral runtime secret).';
    if (env.isProduction) errors.push(msg);
    else warnings.push(msg);
  } else if (configuredSecret.length < 32) {
    warnings.push(
      'JWT_SECRET / SESSION_SECRET should be at least 32 characters long.',
    );
  }

  for (const warning of warnings) {
    console.warn(`[ENV WARNING] ${warning}`);
  }
  for (const error of errors) {
    console.error(`[ENV ERROR] ${error}`);
  }

  if (errors.length > 0 && env.isProduction) {
    throw new Error(
      `Startup aborted due to missing required environment variables: ${errors.join(' ')}`,
    );
  }

  return { ok: errors.length === 0, errors, warnings };
}
