'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminDonations, reviewDonationAction } from '@/lib/services/admin';
import { Donation } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Package, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Eye,
  Filter,
  X
} from 'lucide-react';

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [rejectModalDonation, setRejectModalDonation] = useState<Donation | null>(null);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [inspectDonation, setInspectDonation] = useState<Donation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    const res = await getAdminDonations();
    if (res.error) setError(res.error);
    else setDonations(res.donations);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id: string) => {
    setError(null);
    const res = await reviewDonationAction(id, 'approved');
    if (!res.success) setError(res.error || 'Failed to approve donation.');
    else await loadData();
  };

  const handleRejectConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectModalDonation) {
      setError(null);
      const res = await reviewDonationAction(rejectModalDonation.id, 'rejected', rejectRemarks);
      if (!res.success) {
        setError(res.error || 'Failed to reject donation.');
      } else {
        setRejectModalDonation(null);
        setRejectRemarks('');
        await loadData();
      }
    }
  };

  const filtered = donations.filter((d) => {
    if (filter === 'all') return true;
    return d.status === filter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-700 transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Medicine Verification & Approval Queue
          </h1>
          <p className="text-xs text-slate-500">
            Audit batch integrity, expiration dates, and packaging photos before catalog publication
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                filter === st
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st} ({st === 'all' ? donations.length : donations.filter(d => d.status === st).length})
            </button>
          ))}
        </div>
      </div>

      {/* Main List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filtered.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((don) => (
              <div key={don.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/50 transition">
                <div className="flex items-start gap-4">
                  {don.medicine.image_url ? (
                    <img
                      src={don.medicine.image_url}
                      alt={don.medicine.name}
                      onClick={() => setInspectDonation(don)}
                      className="w-20 h-20 rounded-2xl object-cover bg-slate-100 border border-slate-200 shrink-0 cursor-pointer hover:opacity-90 transition"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Package className="w-8 h-8" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{don.medicine.name}</h3>
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {don.medicine.category}
                      </span>
                    </div>

                    {don.medicine.generic_name && (
                      <p className="text-xs text-slate-500 italic">
                        Formula: {don.medicine.generic_name}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span>Donor: <strong className="text-slate-800">{don.donor_name}</strong></span>
                      <span>•</span>
                      <span>Qty: <strong className="text-slate-800">{don.medicine.quantity} {don.medicine.unit}</strong></span>
                      <span>•</span>
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Expiry: {don.medicine.expiry_date}
                      </span>
                    </div>

                    {don.medicine.description && (
                      <p className="text-xs text-slate-500 line-clamp-1 max-w-xl">
                        Notes: {don.medicine.description}
                      </p>
                    )}

                    {don.remarks && (
                      <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100 inline-block">
                        Rejection reason: {don.remarks}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions & Status */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-end lg:self-center shrink-0">
                  <StatusBadge status={don.status} />

                  <button
                    onClick={() => setInspectDonation(don)}
                    className="p-2 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-xl transition text-xs font-semibold flex items-center gap-1"
                    title="Inspect Photo & Details"
                  >
                    <Eye className="w-4 h-4" /> Inspect
                  </button>

                  {don.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(don.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition cursor-pointer flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve Batch
                      </button>

                      <button
                        onClick={() => {
                          setRejectModalDonation(don);
                          setRejectRemarks('');
                        }}
                        className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No records found for filter &apos;{filter}&apos;</h3>
            <p className="text-xs text-slate-500">All submissions in this category have been processed.</p>
          </div>
        )}
      </div>

      {/* Reject Remarks Modal */}
      {rejectModalDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              onClick={() => setRejectModalDonation(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleRejectConfirm} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Decline Medicine Batch</h3>
                  <p className="text-xs text-slate-500">{rejectModalDonation.medicine.name}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rejection Reason / Audit Remarks *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectRemarks}
                  onChange={(e) => setRejectRemarks(e.target.value)}
                  placeholder="e.g. Expired batch date, packaging foil damaged, temperature seal broken..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModalDonation(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Modal */}
      {inspectDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative space-y-4">
            <button
              onClick={() => setInspectDonation(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900">Batch Inspection Audit</h3>

            {inspectDonation.medicine.image_url && (
              <div className="h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={inspectDonation.medicine.image_url}
                  alt={inspectDonation.medicine.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-2 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Medicine:</span>
                <span className="font-bold text-slate-800">{inspectDonation.medicine.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-blue-700">{inspectDonation.medicine.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Quantity:</span>
                <span className="font-semibold text-slate-800">{inspectDonation.medicine.quantity} {inspectDonation.medicine.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Batch Expiry:</span>
                <span className="font-bold text-emerald-700">{inspectDonation.medicine.expiry_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Submitted by:</span>
                <span className="font-semibold text-slate-800">{inspectDonation.donor_name}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setInspectDonation(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
