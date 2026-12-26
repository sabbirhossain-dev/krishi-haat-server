import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { clientPromise } from './config/auth.js';
import app from './app.js';

async function startServer() {
  try {
    await connectDB();
    await clientPromise;
    app.listen(env.port, () => {
      console.log(`KrishiHaat server listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
