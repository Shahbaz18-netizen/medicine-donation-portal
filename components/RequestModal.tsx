'use client';

import React, { useState } from 'react';
import { Medicine } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { X, Heart, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';

interface RequestModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const RequestModal: React.FC<RequestModalProps> = ({ medicine, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!medicine) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (quantity <= 0 || quantity > medicine.quantity) {
      setError(`Please specify a quantity between 1 and ${medicine.quantity}.`);
      return;
    }

    if (!reason.trim()) {
      setError('Please provide a brief medical reason or prescription context for this request.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data: res, error: rpcError } = await supabase.rpc('claim_medicine', {
        p_medicine_id: medicine.id,
        p_quantity: quantity,
        p_reason: reason.trim(),
      });

      setSubmitting(false);
      if (rpcError || !res?.success) {
        setError(res?.error || rpcError?.message || 'Failed to submit request.');
      } else {
        setSubmitted(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      }
    } catch {
      setSubmitting(false);
      setError('An unexpected error occurred while submitting your request.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Request Submitted!</h3>
            <p className="text-sm text-slate-600 max-w-xs mx-auto">
              Your claim for <strong>{quantity} units of {medicine.name}</strong> has been logged with the administration team.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Request Medicine</h3>
                <p className="text-xs text-slate-500">
                  Submitting request for <strong className="text-slate-800">{medicine.name}</strong>
                </p>
              </div>
            </div>

            {/* Medicine Brief */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-slate-800">{medicine.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Available Stock:</span>
                <span className="font-semibold text-emerald-700">{medicine.quantity} {medicine.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Batch Expiry Date:</span>
                <span className="font-semibold text-slate-800">{medicine.expiry_date}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Quantity Needed ({medicine.unit}) *
              </label>
              <input
                type="number"
                min={1}
                max={medicine.quantity}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Maximum claimable: {medicine.quantity} units
              </span>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Medical Justification / Reason *
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly state patient condition, dosage requirements, or prescription details..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Terms notice */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-blue-50/50 p-2.5 rounded-xl border border-blue-100">
              <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0" />
              <span>All donated medicines are provided for humanitarian medical treatment only and must not be resold.</span>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
