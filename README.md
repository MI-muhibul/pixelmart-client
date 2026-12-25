# PixelMart — Digital Product Marketplace

Multi-vendor digital product marketplace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **Better Auth**.

- **Live Site URL:** https://pixelmart-client-umber.vercel.app
- **Live API URL:** https://pixelmart-server-cyan.vercel.app
- **Server Repository:** https://github.com/MI-muhibul/pixelmart-server

## Key Features
- **Public Storefront:** Editorial Home page with reusable search, digital asset previews, Featured (6), Trending, Featured Creators, Customer Reviews, How It Works, AI Product Finder, `/explore` with URL-synced search/filters/sorting/pagination, and `/products/[id]` with gallery and verified reviews.
- **Role-Based Dashboards:**
  - **Buyer (`/dashboard/buyer`):** Overview KPIs, My Purchases with secure asset downloads, Wishlist, My Reviews (create/edit/delete), and Profile.
  - **Seller (`/dashboard/seller`):** Overview KPIs + Recharts monthly earnings chart, Add Product (private file upload), My Products (with Admin rejection reasons), Sales, Earnings (90% net / 10% fee), Reviews, and Seller Profile + Verification request.
  - **Admin (`/dashboard/admin`):** Overview KPIs + 3 Recharts charts, User Management (role/block with last-admin guard), Seller Applications & Verifications, Product Moderation, Order & Payment Auditing, and Review Moderation.
- **Checkout & Payments:** Persistent Cart, `/checkout` summary (Subtotal, Discount, Final Amount), Stripe Checkout redirect, and `/payment/{success,failed,cancelled}` verification pages.
- **Optional Differentiators:** Wishlist, 3-Product Side-by-Side Comparison (`/compare`), and Seller Verification Badge.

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
