'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchDonorDonations, computeDonorStats } from '@/lib/services/donations';
import { Donation, UserProfile } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  HeartHandshake, 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Package, 
  Calendar,
  Sparkles,
  Building2
} from 'lucide-react';

export default function DonorDashboard() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [myDonations, setMyDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      const res = await fetchDonorDonations();
      if (!active) return;
      if (res.error) {
        setError(res.error);
      } else {
        setCurrentUser(res.user);
        setMyDonations(res.donations);
      }
      setLoading(false);
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const { total, approved, pending, rejected } = computeDonorStats(myDonations);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Welcome Header */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200/80">
          Loading your donor dashboard...
        </div>
      ) : null}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Donor Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser?.name || 'Dr. Sahien Ara'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Track your surplus medicine batches, inspect verification status, or donate new medicine packages to help community patients.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <Link
            href="/donor/donate"
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md flex items-center gap-2 transition transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            Submit New Donation
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Donated</span>
          <span className="block text-3xl font-extrabold text-slate-900">{total}</span>
          <span className="text-[11px] text-slate-500 font-medium">Batches logged in system</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Approved & Active</span>
          <span className="block text-3xl font-extrabold text-emerald-600">{approved}</span>
          <span className="text-[11px] text-emerald-700/80 font-medium">Published in public catalog</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Pending Review</span>
          <span className="block text-3xl font-extrabold text-amber-600">{pending}</span>
          <span className="text-[11px] text-amber-700/80 font-medium">Awaiting pharmacist audit</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Declined / Archived</span>
          <span className="block text-3xl font-extrabold text-slate-600">{rejected}</span>
          <span className="text-[11px] text-slate-400 font-medium">Remarks provided</span>
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Donation Submissions</h2>
            <p className="text-xs text-slate-500">Live verification status of your medicine batches</p>
          </div>
          <Link
            href="/donor/my-donations"
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {myDonations.length > 0 ? (
            myDonations.slice(0, 5).map((don) => (
              <div key={don.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">{don.medicine.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-700">
                        {don.medicine.category}
                      </span>
                      <span>•</span>
                      <span>{don.medicine.quantity} {don.medicine.unit}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-slate-600 font-medium">
                        <Calendar className="w-3.5 h-3.5" /> Exp: {don.medicine.expiry_date}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <StatusBadge status={don.status} />
                  {don.remarks && (
                    <span className="text-[11px] text-rose-600 italic bg-rose-50 px-2.5 py-1 rounded-md">
                      Reason: {don.remarks}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <Package className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm">You haven&apos;t submitted any medicine donations yet.</p>
              <Link href="/donor/donate" className="inline-block mt-2 text-xs font-bold text-blue-600 hover:underline">
                Submit your first donation
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
