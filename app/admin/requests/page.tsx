'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminRequests, updateRequestStatusAction } from '@/lib/services/admin';
import { MedicineRequest } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import {
  ArrowLeft,
  ClipboardList,
  Package,
  Calendar,
  CheckCircle2,
  XCircle,
  Truck,
  Phone,
  User,
} from 'lucide-react';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<MedicineRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'fulfilled' | 'rejected'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadRequests = async () => {
    setLoading(true);
    const res = await getAdminRequests();
    if (res.error) setError(res.error);
    else setRequests(res.requests);
    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleStatusChange = async (
    id: string,
    newStatus: 'approved' | 'rejected' | 'fulfilled'
  ) => {
    setError(null);
    setUpdatingId(id);
    const res = await updateRequestStatusAction(id, newStatus);
    setUpdatingId(null);
    if (!res.success) {
      setError(res.error || 'Failed to update request.');
    } else {
      await loadRequests();
    }
  };

  const filtered = requests.filter((r) => (filter === 'all' ? true : r.status === filter));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-700 transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Receiver Requests & Fulfillment
          </h1>
          <p className="text-xs text-slate-500">
            Approve receiver claims, mark medicines as fulfilled, or reject requests to restore stock
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['all', 'pending', 'approved', 'fulfilled', 'rejected'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition cursor-pointer ${
              filter === st
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st} ({st === 'all' ? requests.length : requests.filter((r) => r.status === st).length})
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading receiver requests...
          </div>
        ) : filtered.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((req) => (
              <div
                key={req.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/50 transition"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{req.medicine.name}</h3>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {req.receiver_name}
                      </span>
                      {req.receiver_contact && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {req.receiver_contact}
                        </span>
                      )}
                      <span>
                        Qty: <strong className="text-slate-700">{req.quantity_requested}</strong> {req.medicine.unit}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(req.requested_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <strong>Reason:</strong> {req.reason}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.status === 'pending' && (
                    <>
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleStatusChange(req.id, 'approved')}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleStatusChange(req.id, 'fulfilled')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Mark Fulfilled
                      </button>
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleStatusChange(req.id, 'rejected')}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </>
                  )}
                  {req.status === 'approved' && (
                    <>
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleStatusChange(req.id, 'fulfilled')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Mark Fulfilled
                      </button>
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleStatusChange(req.id, 'rejected')}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center space-y-2">
            <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-600">No requests found</p>
            <p className="text-xs text-slate-400">
              Receiver medicine claims will appear here for fulfillment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
