export type UserRole = 'donor' | 'receiver' | 'admin' | 'guest';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  contact_number?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
}

export type MedicineCategory = 
  | 'Antibiotic'
  | 'Pain & Fever'
  | 'Antidiabetic'
  | 'Cardiovascular'
  | 'Gastrointestinal'
  | 'Antiallergy'
  | 'Vitamins & Supplements'
  | 'Respiratory'
  | 'Other';

export type DonationStatus = 'pending' | 'approved' | 'rejected';
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';

export interface Medicine {
  id: string;
  name: string;
  generic_name?: string;
  category: MedicineCategory;
  quantity: number;
  unit: string; // e.g. "Strips", "Tablets", "Bottles", "Boxes"
  expiry_date: string; // YYYY-MM-DD
  description?: string;
  image_url?: string;
  donor_id: string;
  donor_name: string;
  status: 'pending' | 'approved' | 'rejected' | 'claimed';
  created_at: string;
}

export interface Donation {
  id: string;
  donor_id: string;
  donor_name: string;
  medicine_id: string;
  medicine: Medicine;
  status: DonationStatus;
  remarks?: string;
  submitted_at: string;
  approved_at?: string;
  approved_by?: string;
}

export interface MedicineRequest {
  id: string;
  receiver_id: string;
  receiver_name: string;
  receiver_contact?: string;
  medicine_id: string;
  medicine: Medicine;
  quantity_requested: number;
  reason: string;
  status: RequestStatus;
  requested_at: string;
  updated_at?: string;
}

export interface SystemStats {
  totalUsers: number;
  totalDonations: number;
  pendingDonations: number;
  approvedMedicines: number;
  activeRequests: number;
  fulfilledRequests: number;
  totalUnitsDonated: number;
}
