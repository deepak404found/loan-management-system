import fs from 'fs';
import path from 'path';
import { connectDatabase } from './config/database.js';
import { syncDatabaseIndexes } from './config/syncIndexes.js';
import { env } from './config/env.js';
import { createApp } from './app.js';

async function bootstrap() {
  const uploadsDir = path.resolve('uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  await connectDatabase();
  await syncDatabaseIndexes();
  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
