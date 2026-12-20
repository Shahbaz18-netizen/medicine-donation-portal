'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { MedicineCategory } from '@/lib/types';

const VALID_CATEGORIES: MedicineCategory[] = [
  'Antibiotic',
  'Pain & Fever',
  'Antidiabetic',
  'Cardiovascular',
  'Gastrointestinal',
  'Antiallergy',
  'Vitamins & Supplements',
  'Respiratory',
  'Other',
];

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface SubmitDonationResult {
  success: boolean;
  error?: string;
  donationId?: string;
}

export async function submitDonationAction(
  formData: FormData
): Promise<SubmitDonationResult> {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: 'You must be signed in to submit a donation.' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single();

  if (profileError || !profile || profile.is_active === false) {
    return { success: false, error: 'Your account is inactive or unavailable.' };
  }

  if (profile.role !== 'donor' && profile.role !== 'admin') {
    return { success: false, error: 'Only donor accounts can submit medicine donations.' };
  }

  const name = String(formData.get('name') ?? '').trim();
  const genericName = String(formData.get('generic_name') ?? '').trim();
  const category = String(formData.get('category') ?? '') as MedicineCategory;
  const quantityRaw = Number(formData.get('quantity'));
  const unit = String(formData.get('unit') ?? '').trim();
  const expiryDate = String(formData.get('expiry_date') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const imageFile = formData.get('image') as File | null;

  if (!name) {
    return { success: false, error: 'Medicine name is required.' };
  }
  if (!VALID_CATEGORIES.includes(category)) {
    return { success: false, error: 'Please select a valid therapeutic category.' };
  }
  if (!Number.isInteger(quantityRaw) || quantityRaw <= 0) {
    return { success: false, error: 'Quantity must be a positive whole number.' };
  }
  if (!unit) {
    return { success: false, error: 'Unit packaging is required.' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expObj = new Date(expiryDate);
  if (!expiryDate || Number.isNaN(expObj.getTime()) || expObj <= today) {
    return {
      success: false,
      error:
        'Safety Enforcement (SRS REQ-9): Expiration date must be in the future. Expired medicines cannot be donated.',
    };
  }

  let uploadedPath: string | null = null;
  let publicImageUrl: string | null = null;

  if (imageFile && imageFile.size > 0) {
    if (!ALLOWED_MIME_TYPES.includes(imageFile.type)) {
      return {
        success: false,
        error: 'Invalid image format. Only JPEG, PNG, and WebP images are allowed.',
      };
    }
    if (imageFile.size > MAX_IMAGE_BYTES) {
      return {
        success: false,
        error: 'Image size exceeds the 5 MB maximum limit.',
      };
    }

    const ext =
      imageFile.type === 'image/png'
        ? 'png'
        : imageFile.type === 'image/webp'
          ? 'webp'
          : 'jpg';
    const filePath = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('medicine-images')
      .upload(filePath, imageFile, {
        contentType: imageFile.type,
        upsert: false,
      });

    if (uploadError || !uploadData) {
      return {
        success: false,
        error: uploadError?.message || 'Failed to upload medicine image.',
      };
    }

    uploadedPath = uploadData.path;
    const { data: urlData } = supabase.storage
      .from('medicine-images')
      .getPublicUrl(uploadData.path);
    publicImageUrl = urlData.publicUrl;
  }

  const { data: rpcResult, error: rpcError } = await supabase.rpc(
    'create_medicine_donation',
    {
      p_name: name,
      p_generic_name: genericName || null,
      p_category: category,
      p_quantity: quantityRaw,
      p_unit: unit,
      p_expiry_date: expiryDate,
      p_description: description || null,
      p_image_url: publicImageUrl,
    }
  );

  if (rpcError || !rpcResult?.success) {
    if (uploadedPath) {
      await supabase.storage.from('medicine-images').remove([uploadedPath]);
    }
    return {
      success: false,
      error: rpcResult?.error || rpcError?.message || 'Failed to save donation record.',
    };
  }

  return {
    success: true,
    donationId: rpcResult.donation_id,
  };
}
