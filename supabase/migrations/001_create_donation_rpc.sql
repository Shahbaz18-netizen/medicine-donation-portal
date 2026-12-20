-- ============================================================================
-- Migration 001: Atomic Medicine + Donation Creation RPC
-- Ensures medicines and donations records are created in a single transaction.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_medicine_donation(
  p_name TEXT,
  p_generic_name TEXT,
  p_category TEXT,
  p_quantity INTEGER,
  p_unit TEXT,
  p_expiry_date DATE,
  p_description TEXT,
  p_image_url TEXT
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
  v_medicine_id UUID;
  v_donation_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required.');
  END IF;

  SELECT role, is_active INTO v_role, v_is_active
  FROM public.profiles
  WHERE id = v_user_id;

  IF v_role IS NULL OR v_role NOT IN ('donor', 'admin') OR v_is_active IS NOT TRUE THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only active donor accounts can submit donations.');
  END IF;

  IF p_name IS NULL OR LENGTH(TRIM(p_name)) = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Medicine name is required.');
  END IF;

  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Quantity must be greater than zero.');
  END IF;

  IF p_unit IS NULL OR LENGTH(TRIM(p_unit)) = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unit packaging is required.');
  END IF;

  IF p_expiry_date IS NULL OR p_expiry_date <= CURRENT_DATE THEN
    RETURN jsonb_build_object('success', false, 'error', 'Expired medicines cannot be donated (SRS REQ-9).');
  END IF;

  INSERT INTO public.medicines (
    name,
    generic_name,
    category,
    quantity,
    unit,
    expiry_date,
    description,
    image_url,
    donor_id,
    status
  )
  VALUES (
    TRIM(p_name),
    NULLIF(TRIM(COALESCE(p_generic_name, '')), ''),
    p_category,
    p_quantity,
    TRIM(p_unit),
    p_expiry_date,
    NULLIF(TRIM(COALESCE(p_description, '')), ''),
    NULLIF(TRIM(COALESCE(p_image_url, '')), ''),
    v_user_id,
    'pending'
  )
  RETURNING id INTO v_medicine_id;

  INSERT INTO public.donations (
    donor_id,
    medicine_id,
    status
  )
  VALUES (
    v_user_id,
    v_medicine_id,
    'pending'
  )
  RETURNING id INTO v_donation_id;

  RETURN jsonb_build_object(
    'success', true,
    'medicine_id', v_medicine_id,
    'donation_id', v_donation_id
  );
END;
$$;
