'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchReceiverRequests, computeReceiverStats } from '@/lib/services/medicines';
import { MedicineRequest, UserProfile } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  Search, 
  ClipboardList, 
  Package, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Heart
} from 'lucide-react';

export default function ReceiverDashboard() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [myRequests, setMyRequests] = useState<MedicineRequest[]>([]);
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
        setCurrentUser(res.user);
        setMyRequests(res.requests);
      }
      setLoading(false);
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const { total, fulfilled, pending } = computeReceiverStats(myRequests);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Welcome Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200/80">
          Loading your receiver dashboard...
        </div>
      ) : null}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-cyan-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Receiver Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {currentUser?.name || 'Community Receiver'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Access certified medications donated by verified healthcare providers. All treatments are provided at zero cost.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <Link
            href="/receiver/browse"
            className="px-5 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm shadow-md flex items-center gap-2 transition transform active:scale-95"
          >
            <Search className="w-4 h-4" />
            Browse Medicine Catalog
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Requests</span>
          <span className="block text-3xl font-extrabold text-slate-900">{total}</span>
          <span className="text-[11px] text-slate-500 font-medium">Claims submitted</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Pending Review</span>
          <span className="block text-3xl font-extrabold text-amber-600">{pending}</span>
          <span className="text-[11px] text-amber-700/80 font-medium">Under administrative audit</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Fulfilled Claims</span>
          <span className="block text-3xl font-extrabold text-emerald-600">{fulfilled}</span>
          <span className="text-[11px] text-emerald-700/80 font-medium">Dispatched & Delivered</span>
        </div>
      </div>

      {/* Recent Requests */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">My Medicine Claims</h2>
            <p className="text-xs text-slate-500">History and status of requested medication packages</p>
          </div>
          <Link
            href="/receiver/my-requests"
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {myRequests.length > 0 ? (
            myRequests.slice(0, 5).map((req) => (
              <div key={req.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Heart className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">{req.medicine.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-700">
                        {req.medicine.category}
                      </span>
                      <span>•</span>
                      <span>Requested: {req.quantity_requested} units</span>
                      <span>•</span>
                      <span className="text-slate-400">
                        Date: {new Date(req.requested_at).toLocaleDateString()}
                      </span>
                    </div>
                    {req.reason && (
                      <p className="text-xs text-slate-600 italic line-clamp-1">
                        Reason: &quot;{req.reason}&quot;
                      </p>
                    )}
                  </div>
                </div>

                <div className="self-end sm:self-center">
                  <StatusBadge status={req.status} />
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <ClipboardList className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm">You haven&apos;t claimed any medicines yet.</p>
              <Link href="/receiver/browse" className="inline-block mt-2 text-xs font-bold text-blue-600 hover:underline">
                Browse available approved medicines
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
