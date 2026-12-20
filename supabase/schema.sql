-- ============================================================================
-- Online Medicine Donation Portal - Supabase PostgreSQL Schema
-- Phase 1: Database, RLS, Triggers, Atomic Stock RPC, and Storage Policies
-- ============================================================================

-- Enable pgcrypto for gen_random_uuid() if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1.1 profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'donor' CHECK (role IN ('donor', 'receiver', 'admin')),
  contact_number TEXT,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 medicines
CREATE TABLE IF NOT EXISTS public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  generic_name TEXT,
  category TEXT NOT NULL CHECK (
    category IN (
      'Antibiotic',
      'Pain & Fever',
      'Antidiabetic',
      'Cardiovascular',
      'Gastrointestinal',
      'Antiallergy',
      'Vitamins & Supplements',
      'Respiratory',
      'Other'
    )
  ),
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  unit TEXT NOT NULL,
  expiry_date DATE NOT NULL,
  description TEXT,
  image_url TEXT,
  donor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'claimed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.3 donations
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  medicine_id UUID NOT NULL UNIQUE REFERENCES public.medicines(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  remarks TEXT,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.4 requests
CREATE TABLE IF NOT EXISTS public.requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  quantity_requested INTEGER NOT NULL CHECK (quantity_requested > 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_medicines_status ON public.medicines(status);
CREATE INDEX IF NOT EXISTS idx_medicines_category ON public.medicines(category);
CREATE INDEX IF NOT EXISTS idx_medicines_donor_id ON public.medicines(donor_id);
CREATE INDEX IF NOT EXISTS idx_medicines_expiry_date ON public.medicines(expiry_date);
CREATE INDEX IF NOT EXISTS idx_donations_donor_id ON public.donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donations_status ON public.donations(status);
CREATE INDEX IF NOT EXISTS idx_requests_receiver_id ON public.requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_requests_medicine_id ON public.requests(medicine_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON public.requests(status);

-- ============================================================================
-- 3. TIMESTAMP & PROFILE TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_medicines_updated_at ON public.medicines;
CREATE TRIGGER trg_medicines_updated_at
  BEFORE UPDATE ON public.medicines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_requests_updated_at ON public.requests;
CREATE TRIGGER trg_requests_updated_at
  BEFORE UPDATE ON public.requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatic profile creation on auth.users signup
-- Never allows public signup metadata to assign 'admin'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_requested_role TEXT;
  v_safe_role TEXT;
  v_name TEXT;
BEGIN
  v_requested_role := LOWER(COALESCE(NEW.raw_user_meta_data->>'role', 'donor'));

  IF v_requested_role IN ('donor', 'receiver') THEN
    v_safe_role := v_requested_role;
  ELSE
    v_safe_role := 'donor';
  END IF;

  v_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    SPLIT_PART(COALESCE(NEW.email, 'User'), '@', 1)
  );

  INSERT INTO public.profiles (id, name, role, contact_number, address)
  VALUES (
    NEW.id,
    v_name,
    v_safe_role,
    NEW.raw_user_meta_data->>'contact_number',
    NEW.raw_user_meta_data->>'address'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

-- Non-recursive admin check helper
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_active = TRUE
  );
$$;

-- 4.1 profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile safely" ON public.profiles;
CREATE POLICY "Users can update own profile safely"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND is_active = (SELECT p.is_active FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4.2 medicines policies
DROP POLICY IF EXISTS "Public can view approved medicines" ON public.medicines;
CREATE POLICY "Public can view approved medicines"
  ON public.medicines FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

DROP POLICY IF EXISTS "Donors can view own medicines" ON public.medicines;
CREATE POLICY "Donors can view own medicines"
  ON public.medicines FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Donors can insert own medicines" ON public.medicines;
CREATE POLICY "Donors can insert own medicines"
  ON public.medicines FOR INSERT
  TO authenticated
  WITH CHECK (
    donor_id = auth.uid()
    AND status = 'pending'
    AND quantity > 0
    AND expiry_date > CURRENT_DATE
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('donor', 'admin') AND p.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can manage all medicines" ON public.medicines;
CREATE POLICY "Admins can manage all medicines"
  ON public.medicines FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4.3 donations policies
DROP POLICY IF EXISTS "Donors can view own donations" ON public.donations;
CREATE POLICY "Donors can view own donations"
  ON public.donations FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Donors can insert own donations" ON public.donations;
CREATE POLICY "Donors can insert own donations"
  ON public.donations FOR INSERT
  TO authenticated
  WITH CHECK (
    donor_id = auth.uid()
    AND status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('donor', 'admin') AND p.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can manage all donations" ON public.donations;
CREATE POLICY "Admins can manage all donations"
  ON public.donations FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4.4 requests policies
DROP POLICY IF EXISTS "Receivers can view own requests" ON public.requests;
CREATE POLICY "Receivers can view own requests"
  ON public.requests FOR SELECT
  TO authenticated
  USING (receiver_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Receivers can insert own requests" ON public.requests;
CREATE POLICY "Receivers can insert own requests"
  ON public.requests FOR INSERT
  TO authenticated
  WITH CHECK (
    receiver_id = auth.uid()
    AND status = 'pending'
    AND quantity_requested > 0
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'receiver' AND p.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can manage all requests" ON public.requests;
CREATE POLICY "Admins can manage all requests"
  ON public.requests FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 5. ATOMIC STOCK MANAGEMENT (RPC + RESTORATION TRIGGER)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.claim_medicine(
  p_medicine_id UUID,
  p_quantity INTEGER,
  p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_role TEXT;
  v_is_active BOOLEAN;
  v_med RECORD;
  v_request_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required.');
  END IF;

  SELECT role, is_active INTO v_role, v_is_active
  FROM public.profiles
  WHERE id = v_user_id;

  IF v_role IS NULL OR v_role <> 'receiver' OR v_is_active IS NOT TRUE THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only active receiver accounts can request medicines.');
  END IF;

  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Requested quantity must be positive.');
  END IF;

  IF p_reason IS NULL OR LENGTH(TRIM(p_reason)) = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'A reason for the request is required.');
  END IF;

  -- Lock the medicine row to prevent concurrent over-claiming
  SELECT id, donor_id, quantity, status, expiry_date
  INTO v_med
  FROM public.medicines
  WHERE id = p_medicine_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Medicine not found.');
  END IF;

  IF v_med.donor_id = v_user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'You cannot request your own donated medicine.');
  END IF;

  IF v_med.status <> 'approved' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Medicine is not available for requests.');
  END IF;

  IF v_med.expiry_date <= CURRENT_DATE THEN
    RETURN jsonb_build_object('success', false, 'error', 'Expired medicines cannot be requested.');
  END IF;

  IF v_med.quantity < p_quantity THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient medicine stock available.');
  END IF;

  -- Create the pending request
  INSERT INTO public.requests (receiver_id, medicine_id, quantity_requested, reason, status)
  VALUES (v_user_id, p_medicine_id, p_quantity, TRIM(p_reason), 'pending')
  RETURNING id INTO v_request_id;

  -- Reserve stock atomically
  UPDATE public.medicines
  SET
    quantity = quantity - p_quantity,
    status = CASE WHEN (quantity - p_quantity) = 0 THEN 'claimed' ELSE 'approved' END
  WHERE id = p_medicine_id;

  RETURN jsonb_build_object(
    'success', true,
    'request_id', v_request_id,
    'message', 'Medicine requested successfully.'
  );
END;
$$;

-- Restore reserved stock if a pending/approved request is rejected.
-- Fulfilled requests never restore stock.
CREATE OR REPLACE FUNCTION public.restore_medicine_stock_on_request_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status IN ('pending', 'approved') AND NEW.status = 'rejected' THEN
    UPDATE public.medicines
    SET
      quantity = quantity + OLD.quantity_requested,
      status = CASE WHEN status = 'claimed' THEN 'approved' ELSE status END
    WHERE id = OLD.medicine_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_restore_stock_on_request_reject ON public.requests;
CREATE TRIGGER trg_restore_stock_on_request_reject
  AFTER UPDATE OF status ON public.requests
  FOR EACH ROW EXECUTE FUNCTION public.restore_medicine_stock_on_request_status();

-- ============================================================================
-- 6. SUPABASE STORAGE (medicine-images bucket & RLS)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'medicine-images',
  'medicine-images',
  TRUE,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read access for medicine images" ON storage.objects;
CREATE POLICY "Public read access for medicine images"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'medicine-images');

DROP POLICY IF EXISTS "Authenticated users can upload own medicine images" ON storage.objects;
CREATE POLICY "Authenticated users can upload own medicine images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'medicine-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete own medicine images or admin" ON storage.objects;
CREATE POLICY "Users can delete own medicine images or admin"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'medicine-images'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );
