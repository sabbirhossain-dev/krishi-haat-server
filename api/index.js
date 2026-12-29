import { connectDB } from '../src/config/db.js';
import { clientPromise } from '../src/config/auth.js';
import app from '../src/app.js';

export default async function handler(req, res) {
  await connectDB();
  await clientPromise;
  return app(req, res);
}
