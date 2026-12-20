'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Donation, Medicine, MedicineRequest, SystemStats, UserProfile } from '@/lib/types';

async function requireActiveAdmin() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { supabase: null, error: 'Authentication required.' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, role, is_active')
    .eq('id', user.id)
    .single();

  if (profileError || !profile || profile.is_active === false || profile.role !== 'admin') {
    return { supabase: null, error: 'Unauthorized: active administrator access required.' };
  }

  return { supabase, error: null };
}

export async function getAdminDashboardData(): Promise<{
  stats: SystemStats | null;
  pendingDonations: Donation[];
  error: string | null;
}> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { stats: null, pendingDonations: [], error: authErr };

  const [
    { count: totalUsers },
    { data: donationsData, error: donErr },
    { data: medicinesData, error: medErr },
    { data: requestsData, error: reqErr },
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('donations')
      .select(
        `
        id, donor_id, medicine_id, status, remarks, submitted_at, approved_at, approved_by,
        donor:profiles!donations_donor_id_fkey(name),
        medicine:medicines(id, name, generic_name, category, quantity, unit, expiry_date, description, image_url, donor_id, status, created_at)
      `
      )
      .order('submitted_at', { ascending: false }),
    supabase.from('medicines').select('id, quantity, status'),
    supabase.from('requests').select('id, status'),
  ]);

  if (donErr || medErr || reqErr) {
    return {
      stats: null,
      pendingDonations: [],
      error: donErr?.message || medErr?.message || reqErr?.message || 'Failed to load dashboard.',
    };
  }

  const donations = (donationsData || [])
    .filter((d) => d.medicine !== null)
    .map((d) => {
      const med = Array.isArray(d.medicine) ? d.medicine[0] : d.medicine;
      const donor = Array.isArray(d.donor) ? d.donor[0] : d.donor;
      const donorName = (donor as { name?: string } | null)?.name || 'Donor';
      return {
        id: d.id,
        donor_id: d.donor_id,
        donor_name: donorName,
        medicine_id: d.medicine_id,
        medicine: { ...(med as Omit<Medicine, 'donor_name'>), donor_name: donorName },
        status: d.status,
        remarks: d.remarks ?? undefined,
        submitted_at: d.submitted_at,
        approved_at: d.approved_at ?? undefined,
        approved_by: d.approved_by ?? undefined,
      } as Donation;
    });

  const meds = medicinesData || [];
  const reqs = requestsData || [];

  const stats: SystemStats = {
    totalUsers: totalUsers || 0,
    totalDonations: donations.length,
    pendingDonations: donations.filter((d) => d.status === 'pending').length,
    approvedMedicines: meds.filter((m) => m.status === 'approved').length,
    activeRequests: reqs.filter((r) => r.status === 'pending' || r.status === 'approved').length,
    fulfilledRequests: reqs.filter((r) => r.status === 'fulfilled').length,
    totalUnitsDonated: meds.reduce((sum, m) => sum + (m.quantity || 0), 0),
  };

  return {
    stats,
    pendingDonations: donations.filter((d) => d.status === 'pending'),
    error: null,
  };
}

export async function getAdminDonations(): Promise<{
  donations: Donation[];
  error: string | null;
}> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { donations: [], error: authErr };

  const { data, error } = await supabase
    .from('donations')
    .select(
      `
      id, donor_id, medicine_id, status, remarks, submitted_at, approved_at, approved_by,
      donor:profiles!donations_donor_id_fkey(name),
      medicine:medicines(id, name, generic_name, category, quantity, unit, expiry_date, description, image_url, donor_id, status, created_at)
    `
    )
    .order('submitted_at', { ascending: false });

  if (error) return { donations: [], error: error.message };

  const donations: Donation[] = (data || [])
    .filter((d) => d.medicine !== null)
    .map((d) => {
      const med = Array.isArray(d.medicine) ? d.medicine[0] : d.medicine;
      const donor = Array.isArray(d.donor) ? d.donor[0] : d.donor;
      const donorName = (donor as { name?: string } | null)?.name || 'Donor';
      return {
        id: d.id,
        donor_id: d.donor_id,
        donor_name: donorName,
        medicine_id: d.medicine_id,
        medicine: { ...(med as Omit<Medicine, 'donor_name'>), donor_name: donorName },
        status: d.status,
        remarks: d.remarks ?? undefined,
        submitted_at: d.submitted_at,
        approved_at: d.approved_at ?? undefined,
        approved_by: d.approved_by ?? undefined,
      };
    });

  return { donations, error: null };
}

export async function reviewDonationAction(
  donationId: string,
  decision: 'approved' | 'rejected',
  remarks?: string
): Promise<{ success: boolean; error?: string }> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { success: false, error: authErr || 'Unauthorized' };

  const { data, error } = await supabase.rpc('review_donation', {
    p_donation_id: donationId,
    p_decision: decision,
    p_remarks: remarks || null,
  });

  if (error || !data?.success) {
    return { success: false, error: data?.error || error?.message || 'Failed to review donation.' };
  }
  return { success: true };
}

export async function getAdminUsers(): Promise<{
  users: UserProfile[];
  error: string | null;
}> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { users: [], error: authErr };

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, role, contact_number, address, is_active, created_at')
    .order('created_at', { ascending: false });

  if (error) return { users: [], error: error.message };

  const users: UserProfile[] = (data || []).map((p) => ({
    ...p,
    email: '',
  }));

  return { users, error: null };
}

export async function toggleUserActiveAction(
  targetUserId: string
): Promise<{ success: boolean; is_active?: boolean; error?: string }> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { success: false, error: authErr || 'Unauthorized' };

  const { data, error } = await supabase.rpc('toggle_user_active', {
    p_target_user_id: targetUserId,
  });

  if (error || !data?.success) {
    return { success: false, error: data?.error || error?.message || 'Failed to update user.' };
  }
  return { success: true, is_active: data.is_active };
}

export async function getAdminReportsData(): Promise<{
  stats: SystemStats | null;
  medicines: Medicine[];
  donations: Donation[];
  requests: MedicineRequest[];
  error: string | null;
}> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) {
    return { stats: null, medicines: [], donations: [], requests: [], error: authErr };
  }

  const [dashRes, { data: medsData, error: medErr }, { data: reqsData, error: reqErr }] =
    await Promise.all([
      getAdminDashboardData(),
      supabase
        .from('medicines')
        .select(
          'id, name, generic_name, category, quantity, unit, expiry_date, description, image_url, donor_id, status, created_at'
        )
        .order('created_at', { ascending: false }),
      supabase
        .from('requests')
        .select(
          `
          id, receiver_id, medicine_id, quantity_requested, reason, status, requested_at, updated_at,
          receiver:profiles!requests_receiver_id_fkey(name, contact_number),
          medicine:medicines(id, name, generic_name, category, quantity, unit, expiry_date, description, image_url, donor_id, status, created_at)
        `
        )
        .order('requested_at', { ascending: false }),
    ]);

  if (dashRes.error || medErr || reqErr) {
    return {
      stats: null,
      medicines: [],
      donations: [],
      requests: [],
      error: dashRes.error || medErr?.message || reqErr?.message || 'Failed to load reports.',
    };
  }

  const { donations } = await getAdminDonations();

  const medicines: Medicine[] = (medsData || []).map((m) => ({
    ...m,
    donor_name: 'Donor',
  })) as Medicine[];

  const requests: MedicineRequest[] = (reqsData || [])
    .filter((r) => r.medicine !== null)
    .map((r) => {
      const med = Array.isArray(r.medicine) ? r.medicine[0] : r.medicine;
      const rec = Array.isArray(r.receiver) ? r.receiver[0] : r.receiver;
      const recObj = rec as { name?: string; contact_number?: string } | null;
      return {
        id: r.id,
        receiver_id: r.receiver_id,
        receiver_name: recObj?.name || 'Receiver',
        receiver_contact: recObj?.contact_number ?? undefined,
        medicine_id: r.medicine_id,
        medicine: { ...(med as Omit<Medicine, 'donor_name'>), donor_name: 'Donor' },
        quantity_requested: r.quantity_requested,
        reason: r.reason,
        status: r.status,
        requested_at: r.requested_at,
        updated_at: r.updated_at,
      };
    });

  return {
    stats: dashRes.stats,
    medicines,
    donations,
    requests,
    error: null,
  };
}

export async function getAdminRequests(): Promise<{
  requests: MedicineRequest[];
  error: string | null;
}> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { requests: [], error: authErr };

  const { data, error } = await supabase
    .from('requests')
    .select(
      `
      id, receiver_id, medicine_id, quantity_requested, reason, status, requested_at, updated_at,
      receiver:profiles!requests_receiver_id_fkey(name, contact_number),
      medicine:medicines(id, name, generic_name, category, quantity, unit, expiry_date, description, image_url, donor_id, status, created_at)
    `
    )
    .order('requested_at', { ascending: false });

  if (error) return { requests: [], error: error.message };

  const requests: MedicineRequest[] = (data || [])
    .filter((r) => r.medicine !== null)
    .map((r) => {
      const med = Array.isArray(r.medicine) ? r.medicine[0] : r.medicine;
      const rec = Array.isArray(r.receiver) ? r.receiver[0] : r.receiver;
      const recObj = rec as { name?: string; contact_number?: string } | null;
      return {
        id: r.id,
        receiver_id: r.receiver_id,
        receiver_name: recObj?.name || 'Receiver',
        receiver_contact: recObj?.contact_number ?? undefined,
        medicine_id: r.medicine_id,
        medicine: { ...(med as Omit<Medicine, 'donor_name'>), donor_name: 'Donor' },
        quantity_requested: r.quantity_requested,
        reason: r.reason,
        status: r.status,
        requested_at: r.requested_at,
        updated_at: r.updated_at,
      };
    });

  return { requests, error: null };
}

export async function updateRequestStatusAction(
  requestId: string,
  newStatus: 'approved' | 'rejected' | 'fulfilled'
): Promise<{ success: boolean; error?: string }> {
  const { supabase, error: authErr } = await requireActiveAdmin();
  if (!supabase) return { success: false, error: authErr || 'Unauthorized' };

  const { data, error } = await supabase.rpc('update_request_status', {
    p_request_id: requestId,
    p_new_status: newStatus,
  });

  if (error || !data?.success) {
    return {
      success: false,
      error: data?.error || error?.message || 'Failed to update request status.',
    };
  }
  return { success: true };
}
