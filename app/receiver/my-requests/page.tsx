'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchReceiverRequests } from '@/lib/services/medicines';
import { MedicineRequest } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ClipboardList, 
  ArrowLeft, 
  Package, 
  Calendar, 
  Search, 
  CheckCircle2, 
  Clock, 
  Building2 
} from 'lucide-react';

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<MedicineRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      const res = await fetchReceiverRequests();
      if (!active) return;
      if (res.error) {
        setError(res.error);
      } else {
        setRequests(res.requests);
      }
      setLoading(false);
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/receiver/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-700 transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Medicine Requests
          </h1>
          <p className="text-xs text-slate-500">
            Monitor fulfillment and approval progress for your claimed medication units
          </p>
        </div>

        <Link
          href="/receiver/browse"
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition self-start sm:self-center"
        >
          <Search className="w-4 h-4" />
          Claim More Medicines
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading your requests...
          </div>
        ) : requests.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {requests.map((req) => (
              <div key={req.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/50 transition">
                <div className="flex items-start gap-4">
                  {req.medicine.image_url ? (
                    <img
                      src={req.medicine.image_url}
                      alt={req.medicine.name}
                      className="w-16 h-16 rounded-2xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Package className="w-8 h-8" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{req.medicine.name}</h3>
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {req.medicine.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      <strong>Claimed Quantity:</strong> {req.quantity_requested} units
                    </p>

                    {req.reason && (
                      <p className="text-xs text-slate-500 italic max-w-xl">
                        &quot;{req.reason}&quot;
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>Submitted: {new Date(req.requested_at).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Batch Expiry: {req.medicine.expiry_date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-end md:self-center shrink-0">
                  <StatusBadge status={req.status} />
                  {req.status === 'approved' && (
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                      Ready for Collection
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No requests submitted yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven&apos;t claimed any medicines from the portal. Visit the catalog to find required treatments.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
