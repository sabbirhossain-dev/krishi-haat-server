import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/krishihaat',
  betterAuthSecret: process.env.BETTER_AUTH_SECRET || 'dev_better_auth_secret_32_characters_min',
  betterAuthUrl: process.env.BETTER_AUTH_URL || 'http://localhost:5000',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_32_characters_minimum',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  serverUrl: process.env.SERVER_URL || 'http://localhost:5000',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  sslcStoreId: process.env.SSLC_STORE_ID || '',
  sslcStorePass: process.env.SSLC_STORE_PASS || '',
  sslcIsLive: process.env.SSLC_IS_LIVE === 'true',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};
