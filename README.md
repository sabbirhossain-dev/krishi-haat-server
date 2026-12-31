# 🌱 KrishiHaat — Backend API Server

**KrishiHaat** is the REST API backend for the Farm-to-Home Harvest Pre-Order Platform, built with **Node.js**, **Express.js** (Feature-based Modular Pattern), and **MongoDB with Mongoose**.

---

## 🔗 Live Links & Repositories
- **Live Backend API:** [https://krishi-haat-backend.vercel.app](https://krishi-haat-backend.vercel.app)
- **Live Frontend:** [https://krishi-haat-frontend.vercel.app](https://krishi-haat-frontend.vercel.app)
- **Server Repository:** [krishi-haat-server](https://github.com/sabbirhossain-dev/krishi-haat-server)
- **Client Repository:** [krishi-haat-client](https://github.com/sabbirhossain-dev/krishi-haat-client)

---

## 🧱 Architecture & Database
- **Modular Pattern:** Feature-based modules under `src/modules/` (`user`, `crop`, `batch`, `order`, `payment`, `ai`, `stats`), each with its own `model.js`, `service.js`, `controller.js`, and `route.js`.
- **5 Mongoose Collections:** `user` (BetterAuth + `additionalFields`), `crops`, `batches`, `orders`, `payments`.
- **Authentication & Authorization:** BetterAuth (MongoDB Adapter + Google OAuth) + JWT (`verifyToken` → `401`, `verifyUser` / `verifyOperator` / `verifyVerifiedOperator` / `verifyAdmin` → `403`).
- **No-Overselling Guarantee:** Atomic conditional update (`Batch.findOneAndUpdate` with `availableKg: { $gte: quantityKg }`) after Stripe payment verification; concurrent sold-out orders automatically become `cancelled` / `refund_pending`.
- **MongoDB Aggregation Analytics:** `$match`, `$group`, `$sum`, and `$lookup` pipelines for User, Operator, and Admin dashboards.
- **Google Gemini AI (`@google/genai`):** Server-only `GEMINI_API_KEY` powering **KrishiHaat Harvest Assistant** (bilingual English & Bangla) and **AI Batch Description Writer**.

---

## 📡 API Endpoints Overview
- **Auth & JWT:** `ALL /api/auth/*`, `GET /api/jwt`
- **Users:** `GET /api/users/me`, `PATCH /api/users/profile`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`, `PATCH /api/admin/users/:id`, `DELETE /api/admin/users/:id`
- **Crops:** `GET /api/crops`, `POST /api/crops`, `PATCH /api/crops/:id`, `DELETE /api/crops/:id`
- **Batches:** `GET /api/batches` (Search, Filter, Sort, Pagination), `GET /api/batches/:id`, `POST /api/batches`, `PATCH /api/batches/:id`, `DELETE /api/batches/:id`, `PATCH /api/batches/:id/status`, `GET /api/batches/:id/orders`, `GET /api/admin/batches`
- **Orders & Stripe Payment:** `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/by-tran/:tranId`, `GET /api/payment/success`, `GET /api/payment/cancel`, `GET /api/payments/my`, `GET /api/admin/payments`
- **AI (Gemini):** `POST /api/ai/assistant`, `POST /api/ai/describe-batch`
- **Stats (Aggregation):** `GET /api/user/stats`, `GET /api/operator/stats`, `GET /api/admin/stats`

---

## 🔐 Test Credentials (Seed Data)
- **Admin:** `admin@krishihaat.com` / `Admin123`
- **Operator (Verified):** `rahim.farm@krishihaat.com` / `Operator123`
- **Buyer (User):** `buyer@krishihaat.com` / `Buyer123`

---

## ⚙️ Local Setup & Scripts
```bash
git clone https://github.com/sabbirhossain-dev/krishi-haat-server.git
cd krishi-haat-server
npm install
cp .env.example .env
# Fill in MONGODB_URI, STRIPE_SECRET_KEY, GEMINI_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
npm run seed
npm run dev
```

---

## 📦 Installed Packages
`express`, `mongoose`, `mongodb`, `better-auth`, `jsonwebtoken`, `cors`, `dotenv`, `stripe`, `@google/genai`
