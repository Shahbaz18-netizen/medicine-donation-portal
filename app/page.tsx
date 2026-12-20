'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchApprovedMedicines } from '@/lib/services/medicines';
import { Medicine, SystemStats } from '@/lib/types';
import { MedicineCard } from '@/components/MedicineCard';
import { RequestModal } from '@/components/RequestModal';
import { 
  HeartHandshake, 
  ShieldCheck, 
  Pill, 
  Search, 
  ArrowRight, 
  Sparkles, 
  CalendarCheck, 
  Users, 
  Heart, 
  Building2, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  FileCheck2
} from 'lucide-react';

export default function HomePage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [modalMedicine, setModalMedicine] = useState<Medicine | null>(null);

  const loadData = async () => {
    const res = await fetchApprovedMedicines();
    const meds = res.medicines || [];
    setMedicines(meds);
    setStats({
      totalUsers: 0,
      totalDonations: meds.length,
      pendingDonations: 0,
      approvedMedicines: meds.length,
      activeRequests: 0,
      fulfilledRequests: 0,
      totalUnitsDonated: meds.reduce((sum, m) => sum + (m.quantity || 0), 0),
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const categories = ['All', 'Antibiotic', 'Pain & Fever', 'Antidiabetic', 'Cardiovascular'];

  const filteredMedicines = medicines.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.generic_name && m.generic_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.description && m.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 flex flex-col">
      {/* ──────────────── HERO SECTION ──────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Ambient background glowing circles */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold text-emerald-300">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Empowering Healthcare Through Generosity | 100% Free Access
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Bridging Surplus Medicines with{' '}
            <span className="bg-gradient-to-r from-teal-300 via-emerald-400 to-cyan-300 bg-clip-text text-transparent">
              Lives in Need
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            A secure digital platform where verified donors list unexpired surplus medicines,
            pharmacists conduct batch safety inspections, and patients access essential treatments at zero cost.
          </p>

          {/* Call to Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/donor/donate"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition transform active:scale-95 flex items-center gap-2"
            >
              <HeartHandshake className="w-5 h-5" />
              Donate Surplus Medicines
            </Link>

            <Link
              href="/receiver/browse"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md transition flex items-center gap-2"
            >
              <Search className="w-5 h-5 text-cyan-300" />
              Browse Available Catalog
            </Link>
          </div>

          {/* Live System Stats Grid */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto pt-12 text-left">
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl">
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">
                  {stats.totalUnitsDonated}+
                </span>
                <span className="text-xs text-slate-400 font-medium">Medicine Units Donated</span>
              </div>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl">
                <span className="block text-2xl sm:text-3xl font-extrabold text-emerald-400">
                  {stats.approvedMedicines}
                </span>
                <span className="text-xs text-slate-400 font-medium">Approved Active Batches</span>
              </div>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl">
                <span className="block text-2xl sm:text-3xl font-extrabold text-cyan-400">
                  {stats.fulfilledRequests}
                </span>
                <span className="text-xs text-slate-400 font-medium">Patient Claims Fulfilled</span>
              </div>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl">
                <span className="block text-2xl sm:text-3xl font-extrabold text-amber-400">
                  100%
                </span>
                <span className="text-xs text-slate-400 font-medium">SRS REQ-9 Expiry Safety</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ──────────────── BROWSE LIVE MEDICINES CATALOG PREVIEW ──────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md mb-2">
              <Pill className="w-3.5 h-3.5" />
              Verified Inventory
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Approved Medicines Ready for Claim
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Every item has passed administrative expiry verification and pharmacist inspection.
            </p>
          </div>

          <Link
            href="/receiver/browse"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 transition"
          >
            View Complete Directory <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by medicine or generic name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Medicine Cards Grid */}
        {filteredMedicines.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMedicines.slice(0, 6).map((med) => (
              <MedicineCard
                key={med.id}
                medicine={med}
                onRequestClick={(m) => setModalMedicine(m)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
            <Pill className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No matching medicines found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search terms or category filter to discover available donated medications.
            </p>
          </div>
        )}
      </section>

      {/* ──────────────── 3-STEP WORKFLOW ──────────────── */}
      <section className="bg-slate-100/70 border-y border-slate-200/80 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
              Process Lifecycle
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              How the MediShare Protocol Works
            </h2>
            <p className="text-sm text-slate-600">
              A transparent, 3-tier workflow ensuring expired medicines are never distributed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900">Donor Submits Batch</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Donors list surplus medicines with packaging photos, quantity, and batch dates. 
                The system automatically validates that the expiry date is in the future per <strong>SRS REQ-9</strong>.
              </p>
              <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md inline-block">
                ✓ Automated Expiry Date Gatekeeper
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-lg">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900">Admin Quality Certification</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Supervising pharmacists inspect packaging seals, expiration margins, and storage remarks in the 
                verification queue before approving publication to the public catalog.
              </p>
              <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md inline-block">
                ✓ Professional Verification Queue
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900">Receiver Claim & Fulfillment</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Patients and community clinics browse approved items, submit quantity requests with clinical justifications, 
                and receive medications at zero charge.
              </p>
              <div className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md inline-block">
                ✓ Zero Cost Humanitarian Benefit
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────── SAFETY & COMPLIANCE BANNER ──────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              SRS REQ-9 Safety Guarantee
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Zero Tolerance for Expired Pharmaceuticals
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Patient safety is paramount. The platform enforces multi-layered software checks and 
              administrative human oversight so that any medication nearing or past expiration is 
              strictly excluded from circulation.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row gap-3">
            <Link
              href="/donor/donate"
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm text-center shadow-md transition"
            >
              Start a Donation
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm text-center border border-white/20 transition"
            >
              Access Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Request Modal */}
      <RequestModal
        medicine={modalMedicine}
        onClose={() => setModalMedicine(null)}
        onSuccess={() => {
          loadData();
        }}
      />
    </div>
  );
}
