import {
  boolean,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

export const usersTable = mysqlTable(
  'users',
  {
    id: int('id').autoincrement().primaryKey(),
    name: varchar('name', { length: 160 }).notNull(),
    email: varchar('email', { length: 191 }).notNull(),
    avatarUrl: varchar('avatar_url', { length: 512 }),
    role: mysqlEnum('role', ['user', 'admin']).notNull().default('user'),
    isVerified: boolean('is_verified').notNull().default(false),
    loginCount: int('login_count').notNull().default(0),
    createdAt: datetime('created_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: datetime('updated_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    lastLoginAt: datetime('last_login_at'),
  },
  (table) => [
    uniqueIndex('uniq_users_email').on(table.email),
    index('idx_users_role').on(table.role),
    index('idx_users_last_login').on(table.lastLoginAt),
  ],
);

export const oauthAccountsTable = mysqlTable(
  'oauth_accounts',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 32 }).notNull(),
    providerAccountId: varchar('provider_account_id', { length: 191 }).notNull(),
    createdAt: datetime('created_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: datetime('updated_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex('uniq_oauth_provider_account').on(
      table.provider,
      table.providerAccountId,
    ),
    index('idx_oauth_user_id').on(table.userId),
  ],
);

export const sessionsTable = mysqlTable(
  'sessions',
  {
    id: varchar('id', { length: 64 }).primaryKey(),
    userId: int('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    role: mysqlEnum('role', ['user', 'admin']).notNull().default('user'),
    adminVerified: boolean('admin_verified').notNull().default(false),
    pendingAdminVerify: boolean('pending_admin_verify').notNull().default(false),
    ipAddress: varchar('ip_address', { length: 64 }),
    userAgent: varchar('user_agent', { length: 255 }),
    expiresAt: datetime('expires_at').notNull(),
    revokedAt: datetime('revoked_at'),
    createdAt: datetime('created_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    lastSeenAt: datetime('last_seen_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index('idx_sessions_user_id').on(table.userId),
    index('idx_sessions_expires_at').on(table.expiresAt),
  ],
);

export const adminSecurityTable = mysqlTable(
  'admin_security',
  {
    id: int('id').autoincrement().primaryKey(),
    email: varchar('email', { length: 191 }).notNull(),
    failedAttempts: int('failed_attempts').notNull().default(0),
    lockedUntil: datetime('locked_until'),
    updatedAt: datetime('updated_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex('uniq_admin_security_email').on(table.email)],
);

export const quotesInquiriesTable = mysqlTable(
  'quotes_inquiries',
  {
    id: int('id').autoincrement().primaryKey(),
    referenceId: varchar('reference_id', { length: 40 }).notNull(),
    name: varchar('name', { length: 160 }).notNull(),
    company: varchar('company', { length: 160 }),
    email: varchar('email', { length: 191 }).notNull(),
    phoneWhatsapp: varchar('phone_whatsapp', { length: 40 }),
    industry: varchar('industry', { length: 120 }),
    productName: varchar('product_name', { length: 191 }),
    requiredQuantity: varchar('required_quantity', { length: 120 }),
    specifications: text('specifications').notNull(),
    status: mysqlEnum('status', ['new', 'in_review', 'quoted', 'closed'])
      .notNull()
      .default('new'),
    createdAt: datetime('created_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex('uniq_quotes_ref').on(table.referenceId),
    index('idx_quotes_status').on(table.status),
    index('idx_quotes_created').on(table.createdAt),
  ],
);

export const loginAuditLogsTable = mysqlTable(
  'login_audit_logs',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id').references(() => usersTable.id, {
      onDelete: 'set null',
    }),
    identifier: varchar('identifier', { length: 191 }).notNull(),
    provider: varchar('provider', { length: 32 }).notNull(),
    role: varchar('role', { length: 20 }).notNull().default('user'),
    outcome: varchar('outcome', { length: 64 }).notNull().default('auth_event'),
    success: boolean('success').notNull().default(false),
    ipAddress: varchar('ip_address', { length: 64 }),
    createdAt: datetime('created_at')
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index('idx_audit_user').on(table.userId),
    index('idx_audit_created').on(table.createdAt),
  ],
);
