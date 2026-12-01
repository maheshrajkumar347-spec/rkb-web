import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const {
    name = '',
    company = '',
    email = '',
    phone = '',
    industry = '',
    product = '',
    quantity = '',
    message = '',
  } = req.body || {};

  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanMessage = String(message).trim();

  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !cleanMessage) {
    return res.status(400).json({
      error: 'Name, valid email address, and brush specifications are required.',
    });
  }

  const referenceId = `RKB-${Date.now().toString(36).toUpperCase()}`;

  try {
    const [result] = await pool.query(
      `INSERT INTO quotes_inquiries
       (reference_id, name, company, email, phone_whatsapp, industry, product_name, required_quantity, specifications, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      [
        referenceId,
        cleanName.slice(0, 160),
        String(company).trim().slice(0, 160) || null,
        cleanEmail.slice(0, 191),
        String(phone).trim().slice(0, 40) || null,
        String(industry).trim().slice(0, 120) || null,
        String(product).trim().slice(0, 191) || null,
        String(quantity).trim().slice(0, 120) || null,
        cleanMessage,
      ],
    );

    return res.status(201).json({
      id: result.insertId,
      referenceId,
      submittedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Inquiry insert error:', err);
    return res.status(500).json({ error: 'Failed to store quote inquiry.' });
  }
});

export default router;
