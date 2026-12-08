import express from 'express';
import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../drizzle/db.js';
import { loginAuditLogsTable, quotesInquiriesTable } from '../drizzle/schema.js';
import { requireAuth, requireVerifiedAdmin } from '../middleware/auth.js';
import { getAdminUserVisibilityMetrics } from '../services/auth.services.js';
import { inquiryStatusBodySchema } from '../validators/auth-validator.js';

const router = express.Router();

router.use(requireAuth, requireVerifiedAdmin);

router.get('/overview', async (_req, res) => {
  try {
    const [
      { userStats, users },
      [quoteStats],
      [auditStats],
      inquiries,
      auditLogs,
    ] = await Promise.all([
      getAdminUserVisibilityMetrics(),
      db
        .select({
          totalInquiries: sql`COUNT(*)`,
          newInquiries: sql`SUM(CASE WHEN ${quotesInquiriesTable.status} = 'new' THEN 1 ELSE 0 END)`,
          inReviewInquiries: sql`SUM(CASE WHEN ${quotesInquiriesTable.status} = 'in_review' THEN 1 ELSE 0 END)`,
          quotedInquiries: sql`SUM(CASE WHEN ${quotesInquiriesTable.status} = 'quoted' THEN 1 ELSE 0 END)`,
        })
        .from(quotesInquiriesTable),
      db
        .select({
          totalLogins: sql`COUNT(*)`,
          successfulLogins: sql`SUM(CASE WHEN ${loginAuditLogsTable.success} = 1 THEN 1 ELSE 0 END)`,
          failedLogins: sql`SUM(CASE WHEN ${loginAuditLogsTable.success} = 0 THEN 1 ELSE 0 END)`,
        })
        .from(loginAuditLogsTable),
      db
        .select()
        .from(quotesInquiriesTable)
        .orderBy(desc(quotesInquiriesTable.createdAt))
        .limit(200),
      db
        .select()
        .from(loginAuditLogsTable)
        .orderBy(desc(loginAuditLogsTable.createdAt))
        .limit(150),
    ]);

    return res.json({
      stats: {
        ...userStats,
        totalInquiries: Number(quoteStats?.totalInquiries || 0),
        newInquiries: Number(quoteStats?.newInquiries || 0),
        inReviewInquiries: Number(quoteStats?.inReviewInquiries || 0),
        quotedInquiries: Number(quoteStats?.quotedInquiries || 0),
        totalLogins: Number(auditStats?.totalLogins || 0),
        successfulLogins: Number(auditStats?.successfulLogins || 0),
        failedLogins: Number(auditStats?.failedLogins || 0),
      },
      users,
      inquiries: inquiries.map((item) => ({
        id: item.id,
        reference_id: item.referenceId,
        name: item.name,
        company: item.company,
        email: item.email,
        phone_whatsapp: item.phoneWhatsapp,
        industry: item.industry,
        product_name: item.productName,
        required_quantity: item.requiredQuantity,
        specifications: item.specifications,
        status: item.status,
        created_at: item.createdAt,
      })),
      auditLogs: auditLogs.map((log) => ({
        id: log.id,
        user_id: log.userId,
        identifier: log.identifier,
        provider: log.provider,
        role: log.role,
        outcome: log.outcome,
        success: log.success ? 1 : 0,
        ip_address: log.ipAddress,
        created_at: log.createdAt,
      })),
    });
  } catch (err) {
    console.error('[ADMIN OVERVIEW ERROR]', err);
    return res.status(500).json({ error: 'Could not load admin dashboard data.' });
  }
});

router.patch('/inquiries/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parsed = inquiryStatusBodySchema.safeParse(req.body);

  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    return res.status(400).json({ error: 'Valid inquiry ID and status are required.' });
  }

  try {
    const [result] = await db
      .update(quotesInquiriesTable)
      .set({ status: parsed.data.status })
      .where(eq(quotesInquiriesTable.id, id));

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ ok: true, id, status: parsed.data.status });
  } catch (err) {
    console.error('[INQUIRY STATUS UPDATE ERROR]', err);
    return res.status(500).json({ error: 'Failed to update inquiry status.' });
  }
});

export default router;
