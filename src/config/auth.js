import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { MongoClient } from 'mongodb';
import { env } from './env.js';

const client = new MongoClient(env.mongodbUri);
const clientPromise = client.connect();
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: env.betterAuthSecret,
  baseURL: env.betterAuthUrl,
  trustedOrigins: Array.from(new Set([env.clientUrl, ...env.allowedOrigins])),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders:
    env.googleClientId && env.googleClientSecret
      ? {
          google: {
            clientId: env.googleClientId,
            clientSecret: env.googleClientSecret,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: {
        type: 'string',
        defaultValue: 'user',
        required: false,
      },
      phone: {
        type: 'string',
        defaultValue: '',
        required: false,
      },
      district: {
        type: 'string',
        defaultValue: '',
        required: false,
      },
      address: {
        type: 'string',
        defaultValue: '',
        required: false,
      },
      farmName: {
        type: 'string',
        defaultValue: '',
        required: false,
      },
      isVerified: {
        type: 'boolean',
        defaultValue: false,
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const allowedRoles = ['user', 'operator'];
          const safeRole = allowedRoles.includes(user.role) ? user.role : 'user';
          return {
            data: {
              ...user,
              role: safeRole,
              isVerified: false,
              farmName: safeRole === 'operator' ? user.farmName || '' : '',
            },
          };
        },
      },
    },
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      secure: env.nodeEnv === 'production',
    },
  },
});

export { clientPromise };
