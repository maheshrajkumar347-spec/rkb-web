import cookieParser from 'cookie-parser';
import express from 'express';
import { env, validateEnvOnStartup } from './config/env.js';
import { runSchemaMigrations, testDatabaseConnection } from './drizzle/db.js';
import {
  blockSensitivePathsMiddleware,
  buildCorsMiddleware,
  buildHelmetMiddleware,
  generalApiLimiter,
} from './middleware/security.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.routes.js';
import inquiryRoutes from './routes/inquiries.js';
import { seedAdminCredentials } from './seedAdmin.js';

validateEnvOnStartup();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(blockSensitivePathsMiddleware);
app.use(buildHelmetMiddleware());
app.use(buildCorsMiddleware());
app.use(cookieParser());
app.use(express.json({ limit: '512kb' }));
app.use('/api', generalApiLimiter);

app.get('/', async (_req, res) => {
  try {
    await testDatabaseConnection();
    return res.json({
      service: 'RK Brush Works API',
      status: 'running',
      database: 'connected',
      frontendUrl: env.frontendPrimaryOrigin,
      endpoints: {
        health: '/api/health',
        authConfig: '/api/auth/config',
        googleLogin: '/api/auth/google/login',
        session: '/api/auth/me',
        inquiries: '/api/inquiries',
        adminOverview: '/api/admin/overview',
      },
    });
  } catch {
    return res.status(503).json({
      service: 'RK Brush Works API',
      status: 'running',
      database: 'disconnected',
      frontendUrl: env.frontendPrimaryOrigin,
    });
  }
});

app.get('/api/health', async (_req, res) => {
  try {
    await testDatabaseConnection();
    return res.json({ ok: true, database: 'connected' });
  } catch (err) {
    console.error('[HEALTH CHECK DB ERROR]', err.message);
    return res.status(500).json({ ok: false, database: 'disconnected' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: 'Route not found.',
    frontendUrl: env.frontendPrimaryOrigin,
  });
});

app.use((err, _req, res, _next) => {
  console.error('[UNHANDLED API ERROR]', err);
  if (err?.message?.includes('CORS')) {
    return res.status(403).json({ error: 'Origin not permitted.' });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`RK Brush Works API listening on http://0.0.0.0:${env.port}`);
  });

  try {
    await runSchemaMigrations();
    await seedAdminCredentials();
    console.log('MySQL Drizzle schema ready & admin security initialized.');
  } catch (err) {
    console.error('MySQL startup warning:', err.message);
    console.error('Verify DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME in server/.env');
  }
}

startServer();
