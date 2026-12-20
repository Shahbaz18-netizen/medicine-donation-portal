-- ============================================================================
-- Migration 002: Admin Verification, User Management & Request Status RPCs
-- ============================================================================

-- 1. Atomic Donation Approval / Rejection
CREATE OR REPLACE FUNCTION public.review_donation(
  p_donation_id UUID,
  p_decision TEXT,
  p_remarks TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_admin_id UUID;
  v_don RECORD;
  v_med RECORD;
BEGIN
  v_admin_id := auth.uid();
  IF v_admin_id IS NULL OR NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: active admin required.');
  END IF;

  IF p_decision NOT IN ('approved', 'rejected') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid decision. Must be approved or rejected.');
  END IF;

  SELECT id, medicine_id, status INTO v_don
  FROM public.donations
  WHERE id = p_donation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Donation not found.');
  END IF;

  IF v_don.status <> 'pending' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Donation has already been reviewed.');
  END IF;

  SELECT id, expiry_date, quantity INTO v_med
  FROM public.medicines
  WHERE id = v_don.medicine_id
  FOR UPDATE;

  IF p_decision = 'approved' THEN
    IF v_med.expiry_date <= CURRENT_DATE THEN
      RETURN jsonb_build_object('success', false, 'error', 'Cannot approve an expired medicine.');
    END IF;
    IF v_med.quantity <= 0 THEN
      RETURN jsonb_build_object('success', false, 'error', 'Cannot approve a medicine with zero quantity.');
    END IF;

    UPDATE public.donations
    SET
      status = 'approved',
      remarks = NULLIF(TRIM(COALESCE(p_remarks, '')), ''),
      approved_by = v_admin_id,
      approved_at = NOW()
    WHERE id = p_donation_id;

    UPDATE public.medicines
    SET status = 'approved'
    WHERE id = v_don.medicine_id;
  ELSE
    UPDATE public.donations
    SET
      status = 'rejected',
      remarks = NULLIF(TRIM(COALESCE(p_remarks, '')), '')
    WHERE id = p_donation_id;

    UPDATE public.medicines
    SET status = 'rejected'
    WHERE id = v_don.medicine_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'status', p_decision);
END;
$$;

-- 2. Safe User Activation / Deactivation
CREATE OR REPLACE FUNCTION public.toggle_user_active(
  p_target_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_admin_id UUID;
  v_target RECORD;
  v_active_admins INTEGER;
  v_new_state BOOLEAN;
BEGIN
  v_admin_id := auth.uid();
  IF v_admin_id IS NULL OR NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: active admin required.');
  END IF;

  IF p_target_user_id = v_admin_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'You cannot deactivate your own admin account.');
  END IF;

  SELECT id, role, is_active INTO v_target
  FROM public.profiles
  WHERE id = p_target_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'User profile not found.');
  END IF;

  IF v_target.role = 'admin' AND v_target.is_active = TRUE THEN
    SELECT COUNT(*) INTO v_active_admins
    FROM public.profiles
    WHERE role = 'admin' AND is_active = TRUE;

    IF v_active_admins <= 1 THEN
      RETURN jsonb_build_object('success', false, 'error', 'Cannot deactivate the last active administrator.');
    END IF;
  END IF;

  v_new_state := NOT v_target.is_active;

  UPDATE public.profiles
  SET is_active = v_new_state
  WHERE id = p_target_user_id;

  RETURN jsonb_build_object('success', true, 'is_active', v_new_state);
END;
$$;

-- 3. Safe Request Status Transition (relies on trg_restore_stock_on_request_reject)
CREATE OR REPLACE FUNCTION public.update_request_status(
  p_request_id UUID,
  p_new_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_admin_id UUID;
  v_req RECORD;
BEGIN
  v_admin_id := auth.uid();
  IF v_admin_id IS NULL OR NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: active admin required.');
  END IF;

  IF p_new_status NOT IN ('approved', 'rejected', 'fulfilled') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid request status.');
  END IF;

  SELECT id, status INTO v_req
  FROM public.requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Request not found.');
  END IF;

  IF v_req.status IN ('rejected', 'fulfilled') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot modify a request that is already rejected or fulfilled.');
  END IF;

  UPDATE public.requests
  SET status = p_new_status
  WHERE id = p_request_id;

  RETURN jsonb_build_object('success', true, 'status', p_new_status);
END;
$$;
