# Supabase Setup Guide — Online Medicine Donation Portal

Follow these steps to configure your Supabase backend for Phase 1.

---

## 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New Project**.
3. Choose your organization, enter a **Project Name** (e.g. `medicine-donation-portal`), set a strong **Database Password**, and select a region close to your users.
4. Click **Create new project** and wait 1–2 minutes for provisioning to complete.

---

## 2. Find Your Project URL and Publishable Key
1. In your Supabase Dashboard, open **Project Settings** (gear icon in the left sidebar).
2. Click **API** (or **API Keys**).
3. Copy:
   - **Project URL** (e.g. `https://abcdefghijkl.supabase.co`)
   - **Publishable key** (`sb_publishable_...` or `anon` public key)

> **Security Note:** Never expose your `service_role` / secret key in `.env.local` with a `NEXT_PUBLIC_` prefix or in any browser code.

---

## 3. Configure `.env.local`
1. In `medicine-donation-portal/`, copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
2. Replace the placeholder values with your actual Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key-here
   ```
3. Restart your Next.js dev server (`npm run dev`) after saving `.env.local`.

---

## 4. Execute `schema.sql` in the Supabase SQL Editor
1. In your Supabase Dashboard, open **SQL Editor** from the left sidebar.
2. Click **New query**.
3. Copy the entire contents of `supabase/schema.sql` and paste it into the editor.
4. Click **Run** (or press `Ctrl+Enter` / `Cmd+Enter`).
5. Confirm the query completes with no errors.

---

## 5. Verify Storage Bucket Configuration
Executing `schema.sql` automatically creates the `medicine-images` bucket and its RLS policies:
- **Bucket name:** `medicine-images` (Public read enabled)
- **Max file size:** 5 MB (`5242880` bytes)
- **Allowed MIME types:** `image/jpeg`, `image/png`, `image/webp`
- **Upload path rule:** Authenticated users can only upload/delete inside their own `<user_id>/...` folder.

You can verify this in **Storage → Buckets** in the Supabase Dashboard.

---

## 6. Verify Tables, Triggers, RPC Functions, and RLS
1. **Tables:** Open **Table Editor** and verify `profiles`, `medicines`, `donations`, and `requests` exist.
2. **RLS:** Confirm each table shows **RLS enabled** (shield icon).
3. **Trigger:** In **Database → Triggers**, confirm `on_auth_user_created` is attached to `auth.users` and `trg_restore_stock_on_request_reject` is attached to `public.requests`.
4. **RPC Function:** In **Database → Functions**, confirm `claim_medicine` and `handle_new_user` and `is_admin` are listed.

---

## 7. Securely Create the First Admin Account
Public registration (`handle_new_user()`) intentionally blocks `'admin'` from signup metadata. To create your first admin:

1. Register a normal account through your app's `/register` page (or create a user in **Authentication → Users → Add user**).
2. Open **SQL Editor** and run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE id = (
     SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com'
   );
   ```
3. Verify in **Table Editor → profiles** that the user's `role` is now `admin`.
