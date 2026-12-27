# KrishiHaat — Backend API Server

**KrishiHaat** is a full-stack Farm-to-Home Harvest Pre-Order Platform connecting verified Bangladeshi farmer groups (Operators) directly with city buyers.

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js (Feature-based Modular Pattern)
- **Database:** MongoDB with Mongoose (5 collections: `user`, `crops`, `batches`, `orders`, `payments`)
- **Authentication & Authorization:** BetterAuth (MongoDB Adapter + Google OAuth) + JWT (`verifyToken`, `verifyUser`, `verifyOperator`, `verifyAdmin`)
- **Payment Gateway:** Stripe Checkout (Test Mode) with atomic conditional stock updates (`availableKg`)
- **AI Feature:** Google Gemini API (`@google/genai`) — **KrishiHaat Harvest Assistant** (`POST /api/ai/assistant`) powered by live open batches and active crops from MongoDB

## Test Credentials (Seed Data)
- **Admin:** `admin@krishihaat.com` / `Admin123`
- **Verified Operator:** `rahim.farm@krishihaat.com` / `Operator123`
- **Buyer (User):** `buyer@krishihaat.com` / `Buyer123`

## Setup & Scripts
```bash
npm install
cp .env.example .env
# Fill in MONGODB_URI, STRIPE_SECRET_KEY, GEMINI_API_KEY, etc.
npm run seed
npm run dev
```

## Installed Packages
`express`, `mongoose`, `mongodb`, `better-auth`, `jsonwebtoken`, `cors`, `dotenv`, `stripe`, `@google/genai`
