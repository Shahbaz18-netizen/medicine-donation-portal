'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminDashboardData, reviewDonationAction } from '@/lib/services/admin';
import { SystemStats, Donation } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ShieldCheck, 
  Users, 
  Package, 
  Clock, 
  CheckCircle2, 
  BarChart3, 
  ArrowRight,
  Sparkles,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [pendingDonations, setPendingDonations] = useState<Donation[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      const res = await getAdminDashboardData();
      if (!active) return;
      if (res.error) setError(res.error);
      else {
        setStats(res.stats);
        setPendingDonations(res.pendingDonations);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Admin Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            Central Governance & Pharmacist Audit
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Administrator Control Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Review incoming donation submissions, inspect batch expiry dates, certify inventory, and audit patient claims.
          </p>
        </div>

        <div className="flex items-center gap-2 relative z-10 shrink-0">
          <Link
            href="/admin/donations"
            className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-1.5"
          >
            <Clock className="w-4 h-4" />
            Review Queue ({stats?.pendingDonations || 0})
          </Link>
          <Link
            href="/admin/requests"
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition flex items-center gap-1.5"
          >
            Requests ({stats?.activeRequests || 0})
          </Link>
          <Link
            href="/admin/reports"
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition flex items-center gap-1.5"
          >
            <BarChart3 className="w-4 h-4" />
            Reports
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Donated Units</span>
            <span className="block text-3xl font-extrabold text-slate-900">{stats.totalUnitsDonated}</span>
            <span className="text-[11px] text-slate-500">Across all batches</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 bg-amber-50/20 shadow-xs space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Pending Reviews</span>
            <span className="block text-3xl font-extrabold text-amber-700">{stats.pendingDonations}</span>
            <span className="text-[11px] text-amber-700/80 font-medium">Action required</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Active Live Medicines</span>
            <span className="block text-3xl font-extrabold text-emerald-600">{stats.approvedMedicines}</span>
            <span className="text-[11px] text-emerald-700/80 font-medium">In public catalog</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Claims Fulfilled</span>
            <span className="block text-3xl font-extrabold text-blue-600">{stats.fulfilledRequests}</span>
            <span className="text-[11px] text-blue-700/80 font-medium">Patients helped</span>
          </div>
        </div>
      )}

      {/* Urgent Pending Reviews Queue */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              Pending Donations Awaiting Quality Audit
            </h2>
            <p className="text-xs text-slate-500">Pharmacist verification and expiry validation required</p>
          </div>
          <Link
            href="/admin/donations"
            className="text-xs font-bold text-amber-700 hover:text-amber-800 transition flex items-center gap-1"
          >
            Open Full Queue <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {pendingDonations.length > 0 ? (
            pendingDonations.slice(0, 4).map((don) => (
              <div key={don.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-amber-50/20 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{don.medicine.name}</h3>
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {don.medicine.category}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>Donor: <strong className="text-slate-700">{don.donor_name}</strong></span>
                      <span>•</span>
                      <span>Qty: {don.medicine.quantity} {don.medicine.unit}</span>
                      <span>•</span>
                      <span className="font-semibold text-emerald-700">Exp: {don.medicine.expiry_date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={async () => {
                      const res = await reviewDonationAction(don.id, 'approved');
                      if (!res.success) setError(res.error || 'Failed to approve.');
                      else {
                        const dash = await getAdminDashboardData();
                        if (!dash.error) {
                          setStats(dash.stats);
                          setPendingDonations(dash.pendingDonations);
                        }
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                  >
                    ✓ Approve Batch
                  </button>
                  <button
                    onClick={async () => {
                      const res = await reviewDonationAction(don.id, 'rejected', 'Packaging damaged / seal unverified.');
                      if (!res.success) setError(res.error || 'Failed to reject.');
                      else {
                        const dash = await getAdminDashboardData();
                        if (!dash.error) {
                          setStats(dash.stats);
                          setPendingDonations(dash.pendingDonations);
                        }
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500" />
              <p className="text-sm font-semibold text-slate-700">Verification queue is completely clear!</p>
              <p className="text-xs text-slate-500">All submitted medicine donations have been verified and processed.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
