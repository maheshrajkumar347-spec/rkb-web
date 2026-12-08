import express from 'express';
import { db } from '../drizzle/db.js';
import { quotesInquiriesTable } from '../drizzle/schema.js';
import { inquiryCreateBodySchema } from '../validators/auth-validator.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const parsed = inquiryCreateBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Name, valid email address, and specifications are required.',
    });
  }

  const data = parsed.data;
  const referenceId = `RKB-${Date.now().toString(36).toUpperCase()}`;

  try {
    const [result] = await db.insert(quotesInquiriesTable).values({
      referenceId,
      name: data.name,
      company: data.company || null,
      email: data.email,
      phoneWhatsapp: data.phone || null,
      industry: data.industry || null,
      productName: data.product || null,
      requiredQuantity: data.quantity || null,
      specifications: data.message,
      status: 'new',
    });

    return res.status(201).json({
      id: result.insertId,
      referenceId,
      submittedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[INQUIRY INSERT ERROR]', err);
    return res.status(500).json({ error: 'Failed to store quote inquiry.' });
  }
});

export default router;
