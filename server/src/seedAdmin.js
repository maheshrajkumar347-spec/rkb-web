import { eq } from 'drizzle-orm';
import { env } from './config/env.js';
import { db } from './drizzle/db.js';
import { adminSecurityTable } from './drizzle/schema.js';

export async function seedAdminCredentials() {
  const adminEmail = env.admin.email;

  const existing = await db
    .select({ id: adminSecurityTable.id })
    .from(adminSecurityTable)
    .where(eq(adminSecurityTable.email, adminEmail))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(adminSecurityTable).values({
      email: adminEmail,
      failedAttempts: 0,
      lockedUntil: null,
    });
  }
}
