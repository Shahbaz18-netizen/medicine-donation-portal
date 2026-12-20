import { createClient } from '@/lib/supabase/client';
import { Donation, Medicine, UserProfile } from '@/lib/types';

export interface DonorStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  totalUnits: number;
}

export interface DonorDonationsResult {
  user: UserProfile | null;
  donations: Donation[];
  error: string | null;
}

export async function fetchDonorDonations(): Promise<DonorDonationsResult> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, donations: [], error: 'Authentication required.' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, name, role, contact_number, address, is_active, created_at')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return { user: null, donations: [], error: 'User profile not found.' };
  }

  if (profile.is_active === false) {
    return { user: null, donations: [], error: 'Your account is currently inactive.' };
  }

  const userProfile: UserProfile = {
    ...profile,
    email: user.email || '',
  };

  const { data: rows, error: donationsError } = await supabase
    .from('donations')
    .select(
      `
      id,
      donor_id,
      medicine_id,
      status,
      remarks,
      submitted_at,
      approved_at,
      approved_by,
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
    .eq('donor_id', user.id)
    .order('submitted_at', { ascending: false });

  if (donationsError) {
    return { user: userProfile, donations: [], error: donationsError.message };
  }

  const donations: Donation[] = (rows || [])
    .filter((row) => row.medicine !== null)
    .map((row) => {
      const med = Array.isArray(row.medicine) ? row.medicine[0] : row.medicine;
      return {
        id: row.id,
        donor_id: row.donor_id,
        donor_name: userProfile.name,
        medicine_id: row.medicine_id,
        medicine: {
          ...(med as Omit<Medicine, 'donor_name'>),
          donor_name: userProfile.name,
        },
        status: row.status,
        remarks: row.remarks ?? undefined,
        submitted_at: row.submitted_at,
        approved_at: row.approved_at ?? undefined,
        approved_by: row.approved_by ?? undefined,
      };
    });

  return { user: userProfile, donations, error: null };
}

export function computeDonorStats(donations: Donation[]): DonorStats {
  return {
    total: donations.length,
    approved: donations.filter((d) => d.status === 'approved').length,
    pending: donations.filter((d) => d.status === 'pending').length,
    rejected: donations.filter((d) => d.status === 'rejected').length,
    totalUnits: donations.reduce((sum, d) => sum + (d.medicine?.quantity || 0), 0),
  };
}
