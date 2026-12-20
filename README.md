# Online Medicine Donation Portal (MediShare)

A full-stack medicine donation web app built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Supabase**.

## Features
- **Donor:** Donate medicines with image upload, future-expiry check, and status tracking.
- **Receiver:** Browse/search approved medicines and submit claims with atomic stock reservation.
- **Admin:** Approve/reject donations, fulfill receiver requests, manage users, and export CSV reports.

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and add your Supabase URL and Publishable Key.
3. Run the SQL files in order in your **Supabase SQL Editor** (`supabase/schema.sql`, `supabase/migrations/001_create_donation_rpc.sql`, `supabase/migrations/002_admin_rpcs.sql`).
4. Start the app:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
