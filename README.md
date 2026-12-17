# Brand Shopee

Premium women's ethnic wear boutique catalogue and mobile-first owner studio, built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Authentication Model

- **Customers (Public Access):** No login, signup, OTP, or account creation required. Customers browse the catalogue, search, filter, view store details, and save wishlists locally in their browser (`localStorage`, device-specific).
- **Owner (Single Admin Account):** Only the shop owner logs in at `/admin/login` using **email and password** through Supabase Auth. Public signup should be disabled in Supabase Auth.

## Project Structure

```text
BrandShopee/
├── backend/                # Hono + Node.js 22 + TypeScript API (Render Web Service)
│   ├── src/
│   │   ├── app.ts          # Hono app, CORS, /health, /api/admin/* route mounting
│   │   ├── index.ts        # Node server entrypoint
│   │   ├── middleware/     # Bearer JWT verification & owner role check
│   │   ├── routes/         # products, brands, promotions, settings, storage
│   │   ├── lib/            # Validation, storage cleanup, slug helpers
│   │   └── types/          # Database TypeScript interfaces
│   ├── tests/              # Backend unit & security tests
│   ├── .env.example        # Backend environment variable template
│   └── package.json
├── frontend/               # Next.js App Router frontend (Vercel)
│   ├── app/                # Pages, layouts, and PWA manifest
│   ├── components/         # Reusable UI components (admin, common, layout, products)
│   ├── lib/                # Supabase clients, api-client (Bearer JWT), services, dev fallback
│   ├── public/             # Static assets, PWA icons, and service worker (sw.js)
│   ├── types/              # TypeScript interfaces
│   ├── middleware.ts       # Session refresh & /admin/* owner-only route protection
│   ├── .env.example        # Frontend environment variable template
│   └── package.json
├── supabase/
│   ├── schema.sql          # Database schema, RLS policies, and storage bucket
│   └── migrations/         # Safe manual migrations (001, 002, 003) for existing databases
├── Brand SHopee UI-UX/     # Approved Google Stitch UI/UX reference designs
└── PRD.md.txt              # Product requirements document
```

## Supabase & Owner Account Setup

1. Create a new Supabase project.
2. Open **Supabase SQL Editor** and run `supabase/schema.sql`.
3. Configure **Authentication → Providers**:
   - Keep **Email** provider enabled (for the single owner account).
   - Disable **Allow new users to sign up** in **Authentication → Providers / Sign Up settings** once the owner account is created (or disable public signups and create the owner via **Authentication → Users → Add user**).
   - No Phone/SMS/Twilio provider is needed.
4. Create the single owner account in **Supabase Dashboard → Authentication → Users → Add user** with email and password.
5. Promote that user to `owner` in the **SQL Editor**:
   ```sql
   update public.profiles
   set role = 'owner'
   where email = 'your-owner-email@example.com';
   ```
   (A partial unique index `idx_profiles_single_owner` ensures at most one owner account can exist.)

## Local Development

### 1. Backend API (`backend/`)

1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Copy `backend/.env.example` to `backend/.env` (or export variables in your shell)
   - Fill in `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `CORS_ORIGIN=http://localhost:3000`
   - Never use `SUPABASE_SERVICE_ROLE_KEY`.
4. Start the backend server (default port `4000`):
   ```bash
   npm run dev
   ```

### 2. Frontend (`frontend/`)

1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Copy `frontend/.env.example` to `frontend/.env.local`
   - Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000`
   - Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Verification Commands

Run from `backend/`:
```bash
npm test
npm run typecheck
npm run build
```

Run from `frontend/`:
```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Deployment (Render Backend + Vercel Frontend)

### 1. Deploy Backend API on Render
1. Create a new **Web Service** on Render connected to this repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm ci && npm run build`.
4. Set **Start Command** to `npm run start`.
5. Add Environment Variables: `NODE_ENV=production`, `NODE_VERSION=22`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `CORS_ORIGIN` (your Vercel production URL).
6. Deploy and verify `GET /health`.

### 2. Deploy Frontend on Vercel
1. Import this repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_BASE_URL` (your Render URL), and `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables.
4. Deploy, then update **Supabase Auth → URL Configuration** with your Vercel URL.
