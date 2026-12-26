# PixelMart — Digital Product Marketplace

Multi-vendor digital product marketplace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **Better Auth**.

- **Live Site URL:** https://pixelmart-client-umber.vercel.app
- **Live API URL:** https://pixelmart-server-cyan.vercel.app
- **Server Repository:** https://github.com/MI-muhibul/pixelmart-server

## Key Features
- **Public Storefront:** Editorial Home page with reusable search, digital asset previews, Featured (6), Trending, Featured Creators, Customer Reviews, How It Works, AI Product Finder, `/explore` with 100+ seeded products, URL-synced search/filters/effective-price sorting/20-per-page pagination, and `/products/[id]` with gallery and verified reviews.
- **Authentication & Device Upload:** Better Auth email/password + Google OAuth, role-based redirects, and direct device photo upload (canvas-compressed JPEG or optional imgbb) on registration and profile editing.
- **Role-Based Dashboards:**
  - **Buyer (`/dashboard/buyer`):** Overview KPIs, My Purchases with secure asset downloads, Wishlist, My Reviews (create/edit/delete), and Profile.
  - **Seller (`/dashboard/seller`):** Overview KPIs + Recharts monthly earnings chart, Add Product (private file upload), My Products (with Admin rejection reasons), Sales, Earnings (90% net / 10% fee), Reviews, and Seller Profile + Verification request.
  - **Admin (`/dashboard/admin`):** Overview KPIs + 3 Recharts charts, User Management (role/block with last-admin guard), Seller Applications & Verifications, Product Moderation, Order & Payment Auditing, and Review Moderation.
- **Checkout & Payments:** Persistent Cart, `/checkout` summary (Subtotal, Discount, Final Amount), Stripe & SSLCommerz Checkout integration, and `/payment/{success,failed,cancelled}` verification pages.
- **Optional Differentiators:** Wishlist, 3-Product Side-by-Side Comparison (`/compare`), and Seller Verification Badge.

## Demo Accounts
- **Admin:** `admin@pixelmart.studio` / `Admin123!` (also `admin2@pixelmart.studio`)
- **Seller:** `seller1@pixelmart.studio` / `Seller123!` (also `seller2..4@pixelmart.studio`)
- **Buyer:** `buyer1@pixelmart.studio` / `Buyer123!` (also `buyer2..5@pixelmart.studio`)

## NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`, `tailwindcss`
- `better-auth`, `framer-motion`, `lucide-react`, `recharts`, `sonner`
- `clsx`, `tailwind-merge`, `class-variance-authority`

## Environment Variables
Copy `.env.example` to `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_IMGBB_API_KEY=
```

## Scripts
```bash
npm install
npm run dev      # start Next.js dev server
npm run build    # production build
npm start        # start production server
```
