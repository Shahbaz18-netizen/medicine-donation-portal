import { createClient } from '@/lib/supabase/client';
import { Medicine, MedicineRequest, UserProfile } from '@/lib/types';

export interface ApprovedMedicinesResult {
  medicines: Medicine[];
  error: string | null;
}

export interface ReceiverRequestsResult {
  user: UserProfile | null;
  requests: MedicineRequest[];
  error: string | null;
}

export interface ReceiverStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  fulfilled: number;
}

export async function fetchApprovedMedicines(options?: {
  search?: string;
  category?: string;
}): Promise<ApprovedMedicinesResult> {
  const supabase = createClient();
  const todayIso = new Date().toISOString().split('T')[0];

  let query = supabase
    .from('medicines')
    .select(
      'id, name, generic_name, category, quantity, unit, expiry_date, description, image_url, donor_id, status, created_at'
    )
    .eq('status', 'approved')
    .gt('quantity', 0)
    .gt('expiry_date', todayIso)
    .order('created_at', { ascending: false });

  if (options?.category && options.category !== 'All') {
    query = query.eq('category', options.category);
  }

  const trimmedSearch = options?.search?.trim();
  if (trimmedSearch) {
    const safePattern = `%${trimmedSearch.replace(/[%_]/g, '')}%`;
    query = query.or(`name.ilike.${safePattern},generic_name.ilike.${safePattern}`);
  }

  const { data, error } = await query;

  if (error) {
    return { medicines: [], error: error.message };
  }

  const medicines: Medicine[] = (data || []).map((row) => ({
    ...row,
    donor_name: 'Verified Donor',
  })) as Medicine[];

  return { medicines, error: null };
}

export async function fetchReceiverRequests(): Promise<ReceiverRequestsResult> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, requests: [], error: 'Authentication required.' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, name, role, contact_number, address, is_active, created_at')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return { user: null, requests: [], error: 'User profile not found.' };
  }

  if (profile.is_active === false) {
    return { user: null, requests: [], error: 'Your account is currently inactive.' };
  }

  const userProfile: UserProfile = {
    ...profile,
    email: user.email || '',
  };

  const { data: rows, error: requestsError } = await supabase
    .from('requests')
    .select(
      `
      id,
      receiver_id,
      medicine_id,
      quantity_requested,
      reason,
      status,
      requested_at,
      updated_at,
      medicine:medicines (
        id,
        name,
        generic_name,
        category,
        quantity,
        unit,
        expiry_date,
        description,
        image_url,
        donor_id,
        status,
        created_at
      )
    `
    )
    .eq('receiver_id', user.id)
    .order('requested_at', { ascending: false });

  if (requestsError) {
    return { user: userProfile, requests: [], error: requestsError.message };
  }

  const requests: MedicineRequest[] = (rows || [])
    .filter((row) => row.medicine !== null)
    .map((row) => {
      const med = Array.isArray(row.medicine) ? row.medicine[0] : row.medicine;
      return {
        id: row.id,
        receiver_id: row.receiver_id,
        receiver_name: userProfile.name,
        receiver_contact: userProfile.contact_number,
        medicine_id: row.medicine_id,
        medicine: {
          ...(med as Omit<Medicine, 'donor_name'>),
          donor_name: 'Verified Donor',
        },
        quantity_requested: row.quantity_requested,
        reason: row.reason,
        status: row.status,
        requested_at: row.requested_at,
        updated_at: row.updated_at,
      };
    });

  return { user: userProfile, requests, error: null };
}

export function computeReceiverStats(requests: MedicineRequest[]): ReceiverStats {
  return {
    total: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
    fulfilled: requests.filter((r) => r.status === 'fulfilled').length,
  };
}
