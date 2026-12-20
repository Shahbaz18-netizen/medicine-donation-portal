'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchDonorDonations } from '@/lib/services/donations';
import { Donation } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { PlusCircle, Package, Calendar, Clock, ArrowLeft, Filter, Tag } from 'lucide-react';

export default function MyDonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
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
        setDonations(res.donations);
      }
      setLoading(false);
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const filtered = donations.filter(d => {
    if (filter === 'all') return true;
    return d.status === filter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/donor/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-700 transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Medicine Donations
          </h1>
          <p className="text-xs text-slate-500">
            Real-time status tracking for all your submitted medication batches
          </p>
        </div>

        <Link
          href="/donor/donate"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition self-start sm:self-center"
        >
          <PlusCircle className="w-4 h-4" />
          Donate Another Medicine
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition ${
              filter === st
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st} ({st === 'all' ? donations.length : donations.filter(d => d.status === st).length})
          </button>
        ))}
      </div>

      {/* Donations List / Table */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading your donations...
          </div>
        ) : filtered.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((don) => (
              <div key={don.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/50 transition">
                <div className="flex items-start gap-4">
                  {/* Photo or icon */}
                  {don.medicine.image_url ? (
                    <img
                      src={don.medicine.image_url}
                      alt={don.medicine.name}
                      className="w-16 h-16 rounded-2xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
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
                        {don.medicine.generic_name}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Units: {don.medicine.quantity} {don.medicine.unit}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-semibold text-emerald-700">
                        <Calendar className="w-3.5 h-3.5" /> Expiry: {don.medicine.expiry_date}
                      </span>
                      <span>•</span>
                      <span className="text-slate-400">
                        Submitted: {new Date(don.submitted_at).toLocaleDateString()}
                      </span>
                    </div>

                    {don.remarks && (
                      <div className="mt-2 text-xs text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-100 max-w-lg">
                        <strong>Reviewer Remarks:</strong> {don.remarks}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-end md:self-center shrink-0">
                  <StatusBadge status={don.status} />
                  {don.status === 'approved' && (
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                      Published Live
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No donations matching this filter</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven&apos;t recorded any donations under the &apos;{filter}&apos; status yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
