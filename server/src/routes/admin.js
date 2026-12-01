import express from 'express';
import { pool } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req, res) => {
  try {
    const [[userStats]] = await pool.query(
      `SELECT
         COUNT(*) AS totalUsers,
         SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS newUsers7d
       FROM users`,
    );
    const [[quoteStats]] = await pool.query(
      `SELECT
         COUNT(*) AS totalInquiries,
         SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newInquiries,
         SUM(CASE WHEN status = 'in_review' THEN 1 ELSE 0 END) AS inReviewInquiries,
         SUM(CASE WHEN status = 'quoted' THEN 1 ELSE 0 END) AS quotedInquiries
       FROM quotes_inquiries`,
    );
    const [[auditStats]] = await pool.query(
      `SELECT
         COUNT(*) AS totalLogins,
         SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) AS successfulLogins,
         SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) AS failedLogins
       FROM login_audit_logs`,
    );

    const [users] = await pool.query(
      `SELECT id, name, email, phone, auth_provider, role, is_verified, created_at, last_login_at
       FROM users
       ORDER BY COALESCE(last_login_at, created_at) DESC
       LIMIT 100`,
    );

    const [inquiries] = await pool.query(
      `SELECT id, reference_id, name, company, email, phone_whatsapp, industry, product_name, required_quantity, specifications, status, created_at
       FROM quotes_inquiries
       ORDER BY created_at DESC
       LIMIT 200`,
    );

    const [auditLogs] = await pool.query(
      `SELECT id, user_id, identifier, provider, role, success, ip_address, created_at
       FROM login_audit_logs
       ORDER BY created_at DESC
       LIMIT 150`,
    );

    res.json({
      stats: {
        totalUsers: Number(userStats?.totalUsers || 0),
        newUsers7d: Number(userStats?.newUsers7d || 0),
        totalInquiries: Number(quoteStats?.totalInquiries || 0),
        newInquiries: Number(quoteStats?.newInquiries || 0),
        inReviewInquiries: Number(quoteStats?.inReviewInquiries || 0),
        quotedInquiries: Number(quoteStats?.quotedInquiries || 0),
        totalLogins: Number(auditStats?.totalLogins || 0),
        successfulLogins: Number(auditStats?.successfulLogins || 0),
        failedLogins: Number(auditStats?.failedLogins || 0),
      },
      users,
      inquiries,
      auditLogs,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Could not load admin dashboard data.' });
  }
});

router.patch('/inquiries/:id', async (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '').trim();
  const allowed = new Set(['new', 'in_review', 'quoted', 'closed']);

  if (!Number.isInteger(id) || id <= 0 || !allowed.has(status)) {
    return res.status(400).json({ error: 'Valid inquiry ID and status are required.' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE quotes_inquiries SET status = ? WHERE id = ?',
      [status, id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ ok: true, id, status });
  } catch (err) {
    console.error('Update inquiry status error:', err);
    return res.status(500).json({ error: 'Failed to update inquiry status.' });
  }
});

export default router;
