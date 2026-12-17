# Brand Shopee

Premium women's ethnic wear boutique catalogue and mobile-first owner studio, built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Authentication Model

- **Customers (Public Access):** No login, signup, OTP, or account creation required. Customers browse the catalogue, search, filter, view store details, and save wishlists locally in their browser (`localStorage`, device-specific).
- **Owner (Single Admin Account):** Only the shop owner logs in at `/admin/login` using **email and password** through Supabase Auth. Public signup should be disabled in Supabase Auth.

## Project Structure

```text
BrandShopee/
├── frontend/               # Next.js App Router frontend (public catalogue + /admin owner studio)
│   ├── app/                # Pages, layouts, and PWA manifest
│   ├── components/         # Reusable UI components (admin, common, layout, products)
│   ├── lib/                # Supabase clients, services, constants, and dev fallback
│   ├── public/             # Static assets, PWA icons, and service worker (sw.js)
│   ├── types/              # TypeScript interfaces
│   ├── middleware.ts       # Session refresh & /admin/* owner-only route protection
│   ├── .env.example        # Environment variable template
│   └── package.json
├── supabase/
│   ├── schema.sql          # Database schema, RLS policies, and storage bucket
│   └── migrations/         # Safe manual migrations (001, 002) for existing databases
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
   - Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL`
   - Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Verification Commands

Run from `frontend/`:
```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Vercel Deployment

1. Import this repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables.
4. Deploy.
