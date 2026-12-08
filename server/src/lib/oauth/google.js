import crypto from 'node:crypto';
import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import { env } from '../../config/env.js';

export function resolveGoogleRedirectUri(req) {
  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();

  if (host) {
    const candidateOrigin = `${proto}://${host}`;
    if (env.allowedOrigins.includes(candidateOrigin)) {
      const candidateUri = `${candidateOrigin}/api/auth/google/callback`;
      if (env.google.allowedRedirectUris.includes(candidateUri)) {
        return candidateUri;
      }
    }
  }

  return env.google.primaryRedirectUri;
}

export function resolveFrontendOrigin(req) {
  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
  if (host) {
    const candidate = `${proto}://${host}`;
    if (env.allowedOrigins.includes(candidate)) {
      return candidate;
    }
  }
  return env.frontendPrimaryOrigin;
}

export function generateOAuthChallenge() {
  const state = crypto.randomBytes(24).toString('hex');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return { state, codeVerifier, codeChallenge };
}

function createOAuthClient(redirectUri) {
  if (!env.google.clientId || !env.google.clientSecret) {
    throw new Error('Google OAuth client credentials are not configured in server/.env');
  }
  return new OAuth2Client(env.google.clientId, env.google.clientSecret, redirectUri);
}

export function buildGoogleAuthUrl({ state, codeChallenge, redirectUri }) {
  const client = createOAuthClient(redirectUri);
  return client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'select_account',
    scope: ['openid', 'email', 'profile'],
    state,
    code_challenge: codeChallenge,
    code_challenge_method: CodeChallengeMethod.S256,
  });
}

function extractVerifiedProfile(payload) {
  if (!payload || !payload.sub || !payload.email || payload.email_verified !== true) {
    throw new Error('Google account email is not verified.');
  }
  const email = payload.email.trim().toLowerCase();
  return {
    sub: String(payload.sub),
    email,
    name: String(payload.name || email.split('@')[0]).trim().slice(0, 160),
    avatarUrl: payload.picture ? String(payload.picture).slice(0, 512) : null,
  };
}

export async function exchangeGoogleCodeForUser({ code, codeVerifier, redirectUri }) {
  const client = createOAuthClient(redirectUri);
  const { tokens } = await client.getToken({
    code,
    codeVerifier,
    redirect_uri: redirectUri,
  });

  if (!tokens?.id_token) {
    throw new Error('Google token exchange did not return an ID token.');
  }

  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.google.clientId,
  });
  return extractVerifiedProfile(ticket.getPayload());
}

export async function verifyGoogleIdToken(credential) {
  if (!env.google.clientId) {
    throw new Error('Google OAuth client ID is not configured.');
  }
  const client = new OAuth2Client(env.google.clientId);
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: env.google.clientId,
  });
  return extractVerifiedProfile(ticket.getPayload());
}
