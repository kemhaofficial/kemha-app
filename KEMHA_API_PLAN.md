# KEMHA B2B Ecommerce — REST API Plan (Version 1)

Step-by-step guide to build the backend API that the Angular frontend
(`fed/KEMHA`) consumes. Build this in a **separate repository**.

---

## 1. Scope (Version 1 — Minimal)s

The v1 API only needs to support:

| Feature | Frontend page | API needs |

| Product catalog | `/products`, `/products/:id` | List products (paginated), get one product |
| Cart | `/cart` | **Client-side only** (NgRx) — no API needed |
| Checkout | `/checkout` → `/payment` | Create order + Stripe payment session |
| Payment result | `/payment/success`, `/payment/failure` | Order status lookup |

**Design decision:** the cart stays in Angular's NgRx store (it already does).
At checkout, the frontend sends the cart contents to the API, which creates an
order and a Stripe Checkout session. This keeps the API minimal — no cart
persistence, no user accounts, no auth tokens for v1.

> Later versions can add: user auth (JWT), server-side carts, order history,
> admin product management. Those are out of scope here.

---

## 2. Tech Stack

| Concern | Choice | Why |

| Runtime | Node.js 20+ LTS | Matches frontend requirements |
| Language | TypeScript | Same language as the Angular app |
| Framework | Express.js | Lightweight, huge ecosystem |
| Dev runner | `tsx` (or `nodemon` + `ts-node`) | No build step during dev |
| Database | MongoDB Atlas (free tier) + Mongoose | Fast to set up, flexible schema |
| Payments | Stripe Checkout (hosted) + webhooks | Most secure, least code, PCI handled by Stripe |
| Validation | `zod` | TypeScript-first schema validation |
| Security | `helmet`, `cors`, `express-rate-limit` | Standard hardening |
| Logging | `morgan` (dev) → keep it simple | Request logging |
| Env config | `dotenv` + `zod`-validated env | Fail fast on missing config |
| API docs | `swagger-ui-express` + `swagger-jsdoc` (optional, nice for testing) | Self-documenting endpoints |

**Alternative if you prefer SQL:** PostgreSQL + Prisma works equally well —
swap Mongoose models for Prisma models; the API contract stays identical.

---

## 3. Project Setup (from scratch)

```bash
# Create the backend repo
mkdir kemha-api && cd kemha-api
git init
npm init -y

# Install dependencies
npm install express mongoose stripe zod dotenv helmet cors express-rate-limit morgan
npm install -D typescript tsx @types/express @types/node @types/cors @types/morgan

# Optional but recommended
npm install swagger-ui-express swagger-jsdoc
npm install -D @types/swagger-ui-express @types/swagger-jsdoc
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

### `package.json` scripts

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "seed": "tsx src/seed.ts",
    "typecheck": "tsc --noEmit"
  }
}
```

---

## 4. Environment Variables

Create `.env` (never commit it; add `.env` to `.gitignore`):

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB (Atlas connection string)
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/kemha

# URLs — must match the Angular environments
CLIENT_URL=http://localhost:4200          # Angular dev server
PROD_CLIENT_URL=https://yourdomain.com    # used in production
API_PUBLIC_URL=http://localhost:3000      # used to build Stripe redirect URLs

# Stripe — get from https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...           # created in step 9
STRIPE_CURRENCY=usd
```

Create `.env.example` with the same keys and placeholder values, and commit
that instead.

---

## 5. Project Structure

```text
kemha-api/
├── src/
│   ├── server.ts               # App entry: express app + listen
│   ├── app.ts                  # Express app setup (middleware, routes)
│   ├── config/
│   │   └── env.ts              # Validated env config (zod)
│   ├── db/
│   │   └── connect.ts          # Mongoose connection
│   ├── models/
│   │   ├── Product.ts
│   │   └── Order.ts
│   ├── routes/
│   │   ├── products.routes.ts
│   │   ├── orders.routes.ts
│   │   └── webhooks.routes.ts
│   ├── controllers/
│   │   ├── products.controller.ts
│   │   ├── orders.controller.ts
│   │   └── webhooks.controller.ts
│   ├── services/
│   │   ├── products.service.ts
│   │   ├── orders.service.ts
│   │   └── stripe.service.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   ├── notFound.ts
│   │   └── validate.ts         # zod validation middleware
│   ├── schemas/
│   │   ├── product.schema.ts   # zod schemas for requests/responses
│   │   └── order.schema.ts
│   └── seed.ts                 # Seed script for sample products
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 6. Core Setup Code

### `src/config/env.ts` — validated environment

```ts
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z.string().min(1),
  CLIENT_URL: z.string().url(),
  PROD_CLIENT_URL: z.string().url().optional(),
  API_PUBLIC_URL: z.string().url(),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().optional(), // set after step 9
  STRIPE_CURRENCY: z.string().default('usd'),
});

export const env = envSchema.parse(process.env);
```

### `src/db/connect.ts`

```ts
import mongoose from 'mongoose';
import { env } from '../config/env';

export async function connectDB(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI);
  console.log('MongoDB connected');
}
```

### `src/server.ts`

```ts
import { app } from './app';
import { connectDB } from './db/connect';
import { env } from './config/env';

connectDB()
  .then(() => {
    app.listen(env.PORT, () => {
      console.log(`API listening on http://localhost:${env.PORT}/api/v1`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
```

---

## 7. Data Models

The `Product` model **must match the Angular interface** in
`src/app/store/products/state.ts`:

```ts
// src/models/Product.ts
import { Schema, model } from 'mongoose';

const productSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 }, // major units (e.g. 19.99)
    currency: { type: String, default: 'USD' },
    category: { type: String, required: true, index: true },
    imageUrl: { type: String, default: '' },
    stockQuantity: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product = model('Product', productSchema);
```

```ts
// src/models/Order.ts
import { Schema, model } from 'mongoose';

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: String,
    name: String,
    price: Number,      // snapshot at purchase time (never trust client)
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    customerEmail: { type: String, required: true },
    customerName: String,
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    currency: { type: String, default: 'usd' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'cancelled'],
      default: 'pending',
    },
    stripeSessionId: { type: String, index: true },
    stripePaymentIntentId: String,
  },
  { timestamps: true }
);

export const Order = model('Order', orderSchema);
```

> **Important:** prices are snapshotted server-side from the database.
Never trust prices sent by the client.

---

## 8. API Contract

Base URL: `http://localhost:3000/api/v1` (matches `environment.ts`:
`apiUrl: 'http://localhost:3000/api'` + `apiVersion: 'v1'`).

### 8.1 Health check

```http
GET /api/v1/health
→ 200 { "status": "ok", "timestamp": "..." }
```

### 8.2 Products

```http
GET /api/v1/products?page=1&pageSize=12&category=Electronics&search=adapter&sort=price_asc
```

Query params (all optional):

| Param | Type | Default | Notes |

| `page` | int ≥ 1 | 1 | |
| `pageSize` | int 1–50 | 12 | matches frontend `PAGE_SIZE` |
| `category` | string | — | exact match |
| `search` | string | — | case-insensitive match on name/description/sku |
| `sort` | string | `name_asc` | `name_asc`, `name_desc`, `price_asc`, `price_desc`, `newest` |
| `inStock` | boolean | — | `true` → `stockQuantity > 0` |

Response:

```json
{
  "data": [
    {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "sku": "ELE-1001",
      "name": "Pro Adapter 1",
      "description": "Commercial-grade electronics product...",
      "price": 57,
      "currency": "USD",
      "category": "Electronics",
      "imageUrl": "",
      "stockQuantity": 13,
      "isActive": true
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 12,
    "total": 36,
    "totalPages": 3
  }
}
```

> Note: `id` is returned as a **string** (Mongo ObjectId). The Angular `Product`
> interface currently uses `id: number` — either keep numeric IDs via a
> `productNumber` field, or update the frontend interface during refactor.
> Recommend updating the frontend to `id: string` (ObjectIds are the norm).

```http
GET /api/v1/products/:id
→ 200 { ...product }   or   404 { "error": "Product not found" }
```

Only `isActive: true` products are returned by list/detail endpoints.

### 8.3 Checkout (create order + Stripe session)

```http
POST /api/v1/orders/checkout
Content-Type: application/json
```

Request body (cart contents from NgRx + customer info):

```json
{
  "customerEmail": "buyer@company.com",
  "customerName": "John Doe",
  "shippingAddress": {
    "line1": "123 Industrial Ave",
    "city": "Austin",
    "state": "TX",
    "postalCode": "78701",
    "country": "US"
  },
  "items": [
    { "productId": "665f1a2b3c4d5e6f7a8b9c0d", "quantity": 2 }
  ]
}
```

Server logic:

1. Validate body with zod.
2. Look up each `productId` in MongoDB — **ignore client-sent prices**.
3. Check `isActive` and `stockQuantity >= quantity` for every item.
4. Compute `subtotal`, `shipping` (flat rate, e.g. `$25`, free over `$500` —
   configurable via env), `tax` (0 for v1, or your state's rate).
5. Create `Order` doc with `status: 'pending'`.
6. Create a **Stripe Checkout Session** (`mode: 'payment'`) with line items,
   `success_url` → `{CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
   `cancel_url` → `{CLIENT_URL}/payment/failure`.
7. Save `stripeSessionId` on the order.
8. Return:

```json
{
  "orderId": "665f...",
  "orderNumber": "KEMHA-2026-0042",
  "checkoutUrl": "https://checkout.stripe.com/c/pay/cs_test_..."
}
```

Frontend then does `window.location.href = checkoutUrl` (or
`router.navigateByUrl`).

### 8.4 Order status (for success page)

```http
GET /api/v1/orders/:id            # by Mongo id or orderNumber
→ 200 {
    "id": "...",
    "orderNumber": "KEMHA-2026-0042",
    "status": "paid",
    "total": 114.5,
    "currency": "USD",
    "items": [...],
    "createdAt": "..."
  }
```

Use this on `/payment/success` to display the confirmed order. Optionally
accept `?session_id=` and look up by `stripeSessionId` instead.

### 8.5 Stripe webhook

```http
POST /api/v1/webhooks/stripe
Stripe-Signature: t=...,v1=...
```

**Critical:** this route must receive the **raw request body** for signature
verification. Mount it *before* `express.json()`:

```ts
// in app.ts — order matters!
app.post('/api/v1/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhook);
app.use(express.json());
```

Handle these events:

| Event | Action |

| `checkout.session.completed` | If `payment_status === 'paid'` → set order `status: 'paid'`, save `stripePaymentIntentId`. Decrement `stockQuantity` for each item. |
| `checkout.session.expired` / `async_payment_failed` | Set order `status: 'failed'` |
| `charge.refunded` (later) | Set `status: 'cancelled'` + restock |

Always verify the signature:

```ts
const event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
```

Return `200` quickly; do DB work after (Stripe retries on non-2xx/timeout).

---

## 9. Step-by-Step Build Order

### Step 1 — Scaffold & run

```bash
npm run dev   # should print "API listening on http://localhost:3000/api/v1"
```

### Step 2 — Connect MongoDB Atlas

1. Create a free cluster at <https://cloud.mongodb.com>.
2. Create a database user → copy the connection string into `MONGODB_URI`.
3. Network access → allow `0.0.0.0/0` for dev (restrict in prod).

### Step 3 — Wire `app.ts`

```ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import productRoutes from './routes/products.routes';
import orderRoutes from './routes/orders.routes';
import webhookRoutes from './routes/webhooks.routes';
import { notFound } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Webhook BEFORE json parser (needs raw body)
app.use('/api/v1/webhooks', webhookRoutes);

app.use(express.json({ limit: '1mb' }));

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);

app.use(notFound);
app.use(errorHandler);
```

### Step 4 — Products endpoints

`src/routes/products.routes.ts` + controller + service. The service builds a
Mongoose query from the validated query params, applies `.skip().limit()`,
and returns `{ data, pagination }`. Remember `isActive: true` filter.

### Step 5 — Seed products

Write `src/seed.ts` that clears and inserts ~36 products matching the
frontend's mock generator (`src/app/store/products/effects.ts`) so the UI
looks identical when you switch from mocks to real data. Run `npm run seed`.

### Step 6 — Orders + Stripe Checkout

`src/services/stripe.service.ts`:

```ts
import Stripe from 'stripe';
import { env } from '../config/env';

export const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export async function createCheckoutSession(order: any) {
  const clientUrl = env.NODE_ENV === 'production' ? env.PROD_CLIENT_URL! : env.CLIENT_URL;

  return stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: order.customerEmail,
    line_items: order.items.map((i: any) => ({
      quantity: i.quantity,
      price_data: {
        currency: env.STRIPE_CURRENCY,
        unit_amount: Math.round(i.price * 100), // cents!
        product_data: { name: i.name, ...(i.sku ? { metadata: { sku: i.sku } } : {}) },
      },
    })),
    metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
    success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientUrl}/payment/failure`,
  });
}
```

### Step 7 — Test checkout locally

Use Stripe test card `4242 4242 4242 4242`, any future expiry, any CVC/ZIP.
Watch the order flip `pending → paid` via the webhook (step 8).

### Step 8 — Stripe webhook locally

Install Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/v1/webhooks/stripe
# prints whsec_... → put it in STRIPE_WEBHOOK_SECRET, restart server
stripe trigger checkout.session.completed   # test event
```

### Step 9 — Frontend integration (in the Angular repo)

1. `environment.ts` already points at `http://localhost:3000/api` — no change needed for dev.
2. Replace the mock seams in `src/app/store/products/effects.ts`
   (`fetchProducts`, `fetchProduct`) with real `HttpService` calls:
   `GET products?page=&pageSize=12&...` and `GET products/:id`.
3. Checkout component: `POST orders/checkout` → redirect to `checkoutUrl`.
4. Success component: read `session_id` query param → `GET orders?session_id=` or
   `GET orders/:id` to display order details.
5. Product `id` type change (`number → string`) will ripple through
   `Product`, `CartItem`, product detail route param, and effects — handle
   during the frontend refactor you mentioned.

### Step 10 — Deploy

**Recommended: Render or Railway** (free/cheap tiers, git-push deploys).

1. Push repo to GitHub.
2. Create a **Web Service** → connect repo → build `npm run build`, start `npm start`.
   (Or use `tsx src/server.ts` as start command to skip the build.)
3. Add env vars in the dashboard (all of `.env`, production values).
4. Update MongoDB Atlas → Network Access → add the host's outbound IPs
   (Render/Railway provide static IPs on paid tiers; on free tiers allow `0.0.0.0/0`
   and rely on DB auth + strong password).
5. Create the **production Stripe webhook**: Stripe Dashboard → Developers →
   Webhooks → add `https://api.yourdomain.com/api/v1/webhooks/stripe`,
   subscribe to `checkout.session.completed` (+ the failure events).
   Copy the new `whsec_` into `STRIPE_WEBHOOK_SECRET`.
6. Update Angular `environment.prod.ts`: `apiUrl: 'https://api.yourdomain.com/api'`,
   `PROD_CLIENT_URL` to your deployed frontend domain, and Stripe
   `success_url`/`cancel_url` will follow automatically.
7. Update CORS: allow both `CLIENT_URL` and `PROD_CLIENT_URL` — make `cors`
   origin an array:
   `origin: [env.CLIENT_URL, env.PROD_CLIENT_URL].filter(Boolean)`.

**Alternative:** Fly.io, Railway, or a VPS with PM2 (`pm2 start dist/server.js`).

---

## 10. Security Checklist

- [ ] `.env` in `.gitignore`; `.env.example` committed with placeholders
- [ ] Stripe **secret** key never leaves the server; frontend only ever sees
      the hosted Checkout URL (no Stripe.js needed at all with Checkout)
- [ ] Webhook signature verified with `constructEvent` + raw body
- [ ] All request bodies validated with zod before touching the DB
- [ ] Prices/stock read from DB, never from client
- [ ] `helmet()` + CORS locked to your frontend origin(s)
- [ ] Rate limit checkout endpoint (`express-rate-limit`, e.g. 10 req/min/IP)
- [ ] HTTPS only in production (Render/Railway provide it automatically)
- [ ] MongoDB Atlas: strong password, restrict IPs where possible
- [ ] Idempotency: if the same checkout is submitted twice, return the
      existing pending session instead of creating duplicate orders
      (check for an existing `pending` order with same email+items, or use
      Stripe idempotency keys)

---

## 11. Nice-to-Haves (skip for v1, plan for v2)

- `GET /api/v1/categories` — for filter dropdowns
- `POST /api/v1/orders/:id/cancel` — cancel pending orders
- Order confirmation email (Stripe can send receipts automatically — enable
  in Dashboard → Settings → Emails, zero code needed)
- `GET /api/v1/products/:id/reviews` — v3 territory
- Admin endpoints + auth (JWT) for product CRUD — v2+
- Swagger UI at `/api/docs` for easy endpoint testing

---

## 12. Quick Reference — All Endpoints

| Method | Path | Auth | Purpose |

| GET | `/api/v1/health` | — | Health check |
| GET | `/api/v1/products` | — | List products (paginated/filtered) |
| GET | `/api/v1/products/:id` | — | Product detail |
| POST | `/api/v1/orders/checkout` | — | Create order + Stripe Checkout session |
| GET | `/api/v1/orders/:id` | — | Order status/details |
| POST | `/api/v1/webhooks/stripe` | Stripe signature | Payment lifecycle events |

That's the entire v1 API surface — 6 endpoints.
