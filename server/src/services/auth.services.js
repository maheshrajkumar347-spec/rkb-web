import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { and, desc, eq, gt, isNull, sql } from 'drizzle-orm';
import { env } from '../config/env.js';
import { db } from '../drizzle/db.js';
import {
  adminSecurityTable,
  loginAuditLogsTable,
  oauthAccountsTable,
  sessionsTable,
  usersTable,
} from '../drizzle/schema.js';

const MAX_ADMIN_FAILED_ATTEMPTS = 5;
const LOCKOUT_HOURS = 24;

export function hashSessionToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export async function recordLoginAudit({
  userId = null,
  identifier,
  provider = 'google',
  role = 'user',
  outcome = 'auth_event',
  success = false,
  ipAddress = null,
}) {
  try {
    await db.insert(loginAuditLogsTable).values({
      userId,
      identifier: String(identifier || 'unknown').slice(0, 191),
      provider: String(provider).slice(0, 32),
      role: String(role).slice(0, 20),
      outcome: String(outcome).slice(0, 64),
      success: Boolean(success),
      ipAddress: ipAddress ? String(ipAddress).slice(0, 64) : null,
    });
  } catch (err) {
    console.error('[AUDIT ERROR]', err);
  }
}

/**
 * Handles all 3 explicit database conditions for Google OAuth users inside a transaction:
 *  Condition 1: Google OAuth account already linked in oauth_accounts -> load & update user.
 *  Condition 2: User email already exists in users without Google link -> link oauth_accounts row.
 *  Condition 3: Brand new user -> create user in users & link Google account in oauth_accounts.
 */
export async function resolveGoogleOAuthUser({ sub, email, name, avatarUrl }) {
  const normalizedEmail = email.trim().toLowerCase();
  const isAdminEmail = normalizedEmail === env.admin.email;

  return db.transaction(async (tx) => {
    const now = new Date();

    // Condition 1: User already exists with matching Google OAuth link
    const linkedRows = await tx
      .select({
        oauthId: oauthAccountsTable.id,
        user: usersTable,
      })
      .from(oauthAccountsTable)
      .innerJoin(usersTable, eq(oauthAccountsTable.userId, usersTable.id))
      .where(
        and(
          eq(oauthAccountsTable.provider, 'google'),
          eq(oauthAccountsTable.providerAccountId, sub),
        ),
      )
      .limit(1);

    if (linkedRows.length > 0) {
      const existingUser = linkedRows[0].user;
      await tx
        .update(usersTable)
        .set({
          name: name || existingUser.name,
          avatarUrl: avatarUrl || existingUser.avatarUrl,
          isVerified: true,
          role: isAdminEmail ? 'admin' : existingUser.role,
          loginCount: sql`${usersTable.loginCount} + 1`,
          lastLoginAt: now,
          updatedAt: now,
        })
        .where(eq(usersTable.id, existingUser.id));

      const [updated] = await tx
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, existingUser.id))
        .limit(1);

      return { user: updated, condition: 'condition_1_existing_google_link' };
    }

    // Condition 2: User already exists with same email, but Google OAuth is not linked yet
    const emailRows = await tx
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, normalizedEmail))
      .limit(1);

    if (emailRows.length > 0) {
      const existingUser = emailRows[0];

      await tx.insert(oauthAccountsTable).values({
        userId: existingUser.id,
        provider: 'google',
        providerAccountId: sub,
      });

      await tx
        .update(usersTable)
        .set({
          name: existingUser.name || name,
          avatarUrl: avatarUrl || existingUser.avatarUrl,
          isVerified: true,
          role: isAdminEmail ? 'admin' : existingUser.role,
          loginCount: sql`${usersTable.loginCount} + 1`,
          lastLoginAt: now,
          updatedAt: now,
        })
        .where(eq(usersTable.id, existingUser.id));

      const [updated] = await tx
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, existingUser.id))
        .limit(1);

      return { user: updated, condition: 'condition_2_linked_existing_email' };
    }

    // Condition 3: User does not exist yet -> create user and link Google account
    const [insertedUser] = await tx.insert(usersTable).values({
      name: name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      avatarUrl: avatarUrl || null,
      role: isAdminEmail ? 'admin' : 'user',
      isVerified: true,
      loginCount: 1,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const newUserId = insertedUser.insertId;
    await tx.insert(oauthAccountsTable).values({
      userId: newUserId,
      provider: 'google',
      providerAccountId: sub,
    });

    const [created] = await tx
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, newUserId))
      .limit(1);

    return { user: created, condition: 'condition_3_created_new_user' };
  });
}

export async function createUserSession({ user, ipAddress, userAgent }) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const sessionId = hashSessionToken(rawToken);
  const isAdminAccount = user.email.trim().toLowerCase() === env.admin.email;
  const ttlMs = env.sessionTtlHours * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs);

  await db.insert(sessionsTable).values({
    id: sessionId,
    userId: user.id,
    role: isAdminAccount ? 'admin' : 'user',
    adminVerified: false,
    pendingAdminVerify: isAdminAccount,
    ipAddress: ipAddress ? String(ipAddress).slice(0, 64) : null,
    userAgent: userAgent ? String(userAgent).slice(0, 255) : null,
    expiresAt,
  });

  return {
    rawToken,
    expiresAt,
    ttlMs,
    pendingAdminVerify: isAdminAccount,
  };
}

export async function getActiveSessionWithUser(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const sessionId = hashSessionToken(rawToken);
  const now = new Date();

  const rows = await db
    .select({
      session: sessionsTable,
      user: usersTable,
    })
    .from(sessionsTable)
    .innerJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
    .where(
      and(
        eq(sessionsTable.id, sessionId),
        isNull(sessionsTable.revokedAt),
        gt(sessionsTable.expiresAt, now),
      ),
    )
    .limit(1);

  if (rows.length === 0) return null;

  const { session, user } = rows[0];
  await db
    .update(sessionsTable)
    .set({ lastSeenAt: now })
    .where(eq(sessionsTable.id, session.id));

  return { session, user };
}

export async function revokeSession(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return;
  const sessionId = hashSessionToken(rawToken);
  await db
    .update(sessionsTable)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessionsTable.id, sessionId), isNull(sessionsTable.revokedAt)));
}

export async function verifyPasswordAgainstEnvHash(plainPassword) {
  const storedHash = env.admin.passwordHash;
  if (!storedHash) {
    throw new Error('ADMIN_PASSWORD_HASH is not configured in server/.env');
  }

  // Support Node crypto.scryptSync format: scrypt$<salt>$<derivedHex>
  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const derivedBuf = crypto.scryptSync(plainPassword, salt, expectedBuf.length);
    if (derivedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, expectedBuf);
  }

  return bcrypt.compare(plainPassword, storedHash);
}

export async function verifyAdminPasswordForSession({ session, user, password, ipAddress }) {
  const email = user.email.trim().toLowerCase();
  if (email !== env.admin.email) {
    await recordLoginAudit({
      userId: user.id,
      identifier: email,
      provider: 'admin_gate',
      role: 'user',
      outcome: 'non_admin_rejected',
      success: false,
      ipAddress,
    });
    return {
      ok: false,
      status: 403,
      error: 'Administrator verification is not permitted for this account.',
    };
  }

  let [secRow] = await db
    .select()
    .from(adminSecurityTable)
    .where(eq(adminSecurityTable.email, env.admin.email))
    .limit(1);

  if (!secRow) {
    await db.insert(adminSecurityTable).values({
      email: env.admin.email,
      failedAttempts: 0,
      lockedUntil: null,
    });
    [secRow] = await db
      .select()
      .from(adminSecurityTable)
      .where(eq(adminSecurityTable.email, env.admin.email))
      .limit(1);
  }

  const now = new Date();
  if (secRow.lockedUntil && new Date(secRow.lockedUntil) > now) {
    await recordLoginAudit({
      userId: user.id,
      identifier: email,
      provider: 'admin_gate',
      role: 'admin',
      outcome: 'admin_locked_attempt',
      success: false,
      ipAddress,
    });
    return {
      ok: false,
      status: 423,
      locked: true,
      lockedUntil: new Date(secRow.lockedUntil).toISOString(),
      error: 'Administrator verification is temporarily locked due to repeated failed attempts.',
    };
  }

  const passwordValid = await verifyPasswordAgainstEnvHash(password);
  if (!passwordValid) {
    const nextAttempts = Number(secRow.failedAttempts || 0) + 1;
    if (nextAttempts >= MAX_ADMIN_FAILED_ATTEMPTS) {
      const lockedUntilDate = new Date(now.getTime() + LOCKOUT_HOURS * 60 * 60 * 1000);
      await db
        .update(adminSecurityTable)
        .set({
          failedAttempts: nextAttempts,
          lockedUntil: lockedUntilDate,
          updatedAt: now,
        })
        .where(eq(adminSecurityTable.id, secRow.id));

      await recordLoginAudit({
        userId: user.id,
        identifier: email,
        provider: 'admin_gate',
        role: 'admin',
        outcome: 'admin_locked_24h',
        success: false,
        ipAddress,
      });

      return {
        ok: false,
        status: 423,
        locked: true,
        lockedUntil: lockedUntilDate.toISOString(),
        error: 'Too many invalid password attempts. Admin verification is locked for 24 hours.',
      };
    }

    await db
      .update(adminSecurityTable)
      .set({ failedAttempts: nextAttempts, updatedAt: now })
      .where(eq(adminSecurityTable.id, secRow.id));

    await recordLoginAudit({
      userId: user.id,
      identifier: email,
      provider: 'admin_gate',
      role: 'admin',
      outcome: 'admin_wrong_password',
      success: false,
      ipAddress,
    });

    const remaining = MAX_ADMIN_FAILED_ATTEMPTS - nextAttempts;
    return {
      ok: false,
      status: 401,
      remainingAttempts: remaining,
      error: `Invalid administrator password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before lockout.`,
    };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(adminSecurityTable)
      .set({ failedAttempts: 0, lockedUntil: null, updatedAt: now })
      .where(eq(adminSecurityTable.id, secRow.id));

    await tx
      .update(sessionsTable)
      .set({
        role: 'admin',
        adminVerified: true,
        pendingAdminVerify: false,
        lastSeenAt: now,
      })
      .where(eq(sessionsTable.id, session.id));
  });

  await recordLoginAudit({
    userId: user.id,
    identifier: email,
    provider: 'admin_gate',
    role: 'admin',
    outcome: 'admin_verified',
    success: true,
    ipAddress,
  });

  return { ok: true };
}

export function serializeSessionUser(user, session) {
  const isVerifiedAdmin =
    Boolean(session.adminVerified) &&
    user.email.trim().toLowerCase() === env.admin.email;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl || null,
    role: isVerifiedAdmin ? 'admin' : 'user',
    isVerified: Boolean(user.isVerified),
    pendingAdminVerify: Boolean(session.pendingAdminVerify) && !isVerifiedAdmin,
    isAdminVerified: isVerifiedAdmin,
    loginCount: Number(user.loginCount || 0),
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export async function getAdminUserVisibilityMetrics() {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [[userCounts]] = await Promise.all([
    db
      .select({
        totalUsers: sql`COUNT(*)`,
        newUsers7d: sql`SUM(CASE WHEN ${usersTable.createdAt} >= ${sevenDaysAgo} THEN 1 ELSE 0 END)`,
      })
      .from(usersTable),
  ]);

  const [googleCounts] = await db
    .select({
      googleLinkedUsers: sql`COUNT(DISTINCT ${oauthAccountsTable.userId})`,
    })
    .from(oauthAccountsTable)
    .where(eq(oauthAccountsTable.provider, 'google'));

  const [activeSessionCounts] = await db
    .select({
      activeSessions: sql`COUNT(*)`,
      activeUsers: sql`COUNT(DISTINCT ${sessionsTable.userId})`,
    })
    .from(sessionsTable)
    .where(and(isNull(sessionsTable.revokedAt), gt(sessionsTable.expiresAt, now)));

  const users = await db
    .select()
    .from(usersTable)
    .orderBy(desc(sql`COALESCE(${usersTable.lastLoginAt}, ${usersTable.createdAt})`))
    .limit(150);

  const oauthLinks = await db.select().from(oauthAccountsTable);
  const activeSessions = await db
    .select({
      userId: sessionsTable.userId,
      adminVerified: sessionsTable.adminVerified,
      lastSeenAt: sessionsTable.lastSeenAt,
    })
    .from(sessionsTable)
    .where(and(isNull(sessionsTable.revokedAt), gt(sessionsTable.expiresAt, now)));

  const providersByUser = new Map();
  for (const link of oauthLinks) {
    const arr = providersByUser.get(link.userId) || [];
    if (!arr.includes(link.provider)) arr.push(link.provider);
    providersByUser.set(link.userId, arr);
  }

  const activeSessionByUser = new Map();
  for (const s of activeSessions) {
    activeSessionByUser.set(s.userId, (activeSessionByUser.get(s.userId) || 0) + 1);
  }

  return {
    userStats: {
      totalUsers: Number(userCounts?.totalUsers || 0),
      newUsers7d: Number(userCounts?.newUsers7d || 0),
      googleLinkedUsers: Number(googleCounts?.googleLinkedUsers || 0),
      activeSessions: Number(activeSessionCounts?.activeSessions || 0),
      activeLoggedInUsers: Number(activeSessionCounts?.activeUsers || 0),
    },
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      avatar_url: u.avatarUrl,
      auth_provider: (providersByUser.get(u.id) || ['google']).join(', '),
      providers: providersByUser.get(u.id) || [],
      role: u.role,
      is_verified: u.isVerified ? 1 : 0,
      login_count: Number(u.loginCount || 0),
      active_sessions: activeSessionByUser.get(u.id) || 0,
      created_at: u.createdAt,
      last_login_at: u.lastLoginAt,
    })),
  };
}
