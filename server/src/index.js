import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { runSchemaMigrations, testDatabaseConnection } from './db.js';
import { seedAdminCredentials } from './seedAdmin.js';
import authRoutes from './routes/auth.js';
import inquiryRoutes from './routes/inquiries.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT || 5000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5174';

app.use(
  cors({
    origin: [FRONTEND_ORIGIN, 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await testDatabaseConnection();
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, database: 'disconnected', error: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);

async function startServer() {
  try {
    await runSchemaMigrations();
    await seedAdminCredentials();
    console.log('MySQL schema ready & admin credentials synced.');
  } catch (err) {
    console.error('MySQL startup warning:', err.message);
    console.error('Verify DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME in server/.env');
  }

  app.listen(PORT, () => {
    console.log(`RK Brush Works API listening on http://localhost:${PORT}`);
  });
}

startServer();
