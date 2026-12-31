import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { env } from './config/env.js';
import { auth } from './config/auth.js';
import { User } from './modules/user/user.model.js';
import { userRouter, adminUserRouter } from './modules/user/user.route.js';
import { cropRouter } from './modules/crop/crop.route.js';
import { batchRouter, adminBatchRouter } from './modules/batch/batch.route.js';
import { orderRouter } from './modules/order/order.route.js';
import { paymentRouter, adminPaymentRouter } from './modules/payment/payment.route.js';
import { aiRouter } from './modules/ai/ai.route.js';
import {
  userStatsRouter,
  operatorStatsRouter,
  adminStatsRouter,
} from './modules/stats/stats.route.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { requestLogger } from './middlewares/requestLogger.js';

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-session-token'],
  })
);

// BetterAuth handler must be mounted before express.json()
app.all('/api/auth/*', toNodeHandler(auth));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'KrishiHaat API Server is running',
  });
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

// Issue JWT from active BetterAuth session (cookie or x-session-token fallback for incognito)
app.get('/api/jwt', async (req, res, next) => {
  try {
    let dbUser = null;

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (session?.user?.email) {
      dbUser = await User.findOne({ email: session.user.email.toLowerCase() }).lean();
    } else if (req.headers['x-session-token']) {
      const sessionToken = String(req.headers['x-session-token']).trim();
      const sessionDoc = await mongoose.connection.db
        .collection('session')
        .findOne({ token: sessionToken, expiresAt: { $gt: new Date() } });

      if (sessionDoc?.userId) {
        dbUser = await User.findById(sessionDoc.userId).lean();
      }
    }

    if (!dbUser) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No active session',
      });
    }

    const token = jwt.sign(
      {
        id: dbUser._id.toString(),
        email: dbUser.email,
        role: dbUser.role,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    res.json({
      success: true,
      token,
      user: dbUser,
    });
  } catch (error) {
    next(error);
  }
});

// Feature routes
app.use('/api/users', userRouter);
app.use('/api/admin/users', adminUserRouter);
app.use('/api/crops', cropRouter);
app.use('/api/batches', batchRouter);
app.use('/api/admin/batches', adminBatchRouter);
app.use('/api/orders', orderRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/admin/payments', adminPaymentRouter);
app.use('/api/ai', aiRouter);
app.use('/api/user/stats', userStatsRouter);
app.use('/api/operator/stats', operatorStatsRouter);
app.use('/api/admin/stats', adminStatsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
