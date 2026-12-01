import { runSchemaMigrations } from './db.js';
import { seedAdminCredentials } from './seedAdmin.js';

async function main() {
  await runSchemaMigrations();
  await seedAdminCredentials();
  console.log('Database schema migrated and admin security seeded.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
