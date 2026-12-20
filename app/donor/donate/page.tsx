'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { submitDonationAction } from './actions';
import { MedicineCategory } from '@/lib/types';
import { 
  HeartHandshake, 
  UploadCloud, 
  Calendar, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Sparkles,
  Info
} from 'lucide-react';

export default function DonatePage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [category, setCategory] = useState<MedicineCategory>('Antibiotic');
  const [quantity, setQuantity] = useState(10);
  const [unit, setUnit] = useState('Strips (10 Tablets)');
  const [expiryDate, setExpiryDate] = useState('2027-12-31');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [isExpired, setIsExpired] = useState(false);

  const resetForm = () => {
    setName('');
    setGenericName('');
    setCategory('Antibiotic');
    setQuantity(10);
    setUnit('Strips (10 Tablets)');
    setExpiryDate('2027-12-31');
    setDescription('');
    setSelectedFile(null);
    setPreviewImage(null);
    setError(null);
    setSuccess(false);
  };

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expObj = new Date(expiryDate);
    setIsExpired(!isNaN(expObj.getTime()) && expObj <= today);
  }, [expiryDate]);

  const categories: MedicineCategory[] = [
    'Antibiotic',
    'Pain & Fever',
    'Antidiabetic',
    'Cardiovascular',
    'Gastrointestinal',
    'Antiallergy',
    'Vitamins & Supplements',
    'Respiratory',
    'Other'
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid image format. Only JPEG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size exceeds the 5 MB maximum limit.');
      return;
    }

    setError(null);
    setSelectedFile(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isExpired) {
      setError('Safety Enforcement (SRS REQ-9): The selected expiration date is in the past or today. Expired medicines cannot be donated.');
      return;
    }

    if (quantity <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('generic_name', genericName);
      formData.append('category', category);
      formData.append('quantity', String(quantity));
      formData.append('unit', unit);
      formData.append('expiry_date', expiryDate);
      formData.append('description', description);
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      const res = await submitDonationAction(formData);
      setSubmitting(false);

      if (!res.success) {
        setError(res.error || 'Failed to submit donation.');
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push('/donor/my-donations');
        }, 1500);
      }
    } catch {
      setSubmitting(false);
      setError('An unexpected error occurred while submitting your donation.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/donor/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-700 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Donor Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden p-6 sm:p-10">
        <div className="flex items-center gap-3 pb-6 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Submit Medicine Donation
            </h1>
            <p className="text-xs text-slate-500">
              Complete batch specifications for administrative safety audit and cataloging
            </p>
          </div>
        </div>

        {success ? (
          <div className="py-16 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Donation Successfully Submitted!</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Your medicine submission has been routed to the administrative verification queue. 
              You will be redirected to your donation tracker momentarily...
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
              >
                Donate Another Medicine
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 pt-6">
            {error && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">Submission Rejected</strong>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* General Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Medicine Brand / Trade Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Augmentin 625mg / Panadol CF"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Active Formula / Generic Name
                </label>
                <input
                  type="text"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder="e.g. Amoxicillin + Clavulanate Potassium"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Category and Units */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Therapeutic Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MedicineCategory)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity Available *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Packaging *
                </label>
                <input
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. Strips, Bottles, Tablets"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Expiry Date (SRS REQ-9 Highlight) */}
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Medicine Expiration Date * (SRS REQ-9 Safety Standard)
                </label>
                {isExpired ? (
                  <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Date Expired (Invalid)
                  </span>
                ) : (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Valid Future Expiry
                  </span>
                )}
              </div>

              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none bg-white font-medium ${
                  isExpired 
                    ? 'border-rose-400 text-rose-800 focus:ring-2 focus:ring-rose-400 bg-rose-50/30' 
                    : 'border-slate-200 text-slate-800 focus:ring-2 focus:ring-blue-500'
                }`}
              />

              <p className="text-[11px] text-slate-500">
                Medicines must have at least 1 month of remaining shelf life. The portal automatically rejects past dates.
              </p>
            </div>

            {/* Description & Storage notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Condition & Storage Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Stored in cool dry place below 25°C. Original factory foil seal is unbroken."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Photo Attachment (Supabase Storage Simulation) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Medicine Package Photo (Supabase Storage)
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
                {previewImage ? (
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0 shadow-xs">
                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                )}

                <div className="space-y-1 text-center sm:text-left flex-1">
                  <span className="text-xs font-bold text-slate-700 block">
                    Upload clear photo showing medicine name & expiry batch
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Supports JPG, PNG up to 5MB. Stored automatically in Supabase &apos;medicine-images&apos; bucket.
                  </p>
                  <label className="inline-block mt-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-blue-600 hover:bg-slate-100 cursor-pointer shadow-2xs">
                    Select File
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <Link
                href="/donor/dashboard"
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={submitting || isExpired}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition transform active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Submitting to Supabase...' : 'Submit Donation for Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
