'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchApprovedMedicines } from '@/lib/services/medicines';
import { Medicine } from '@/lib/types';
import { MedicineCard } from '@/components/MedicineCard';
import { RequestModal } from '@/components/RequestModal';
import { 
  Search, 
  Filter, 
  Pill, 
  ShieldCheck, 
  ArrowLeft, 
  SlidersHorizontal,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export default function BrowseMedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [modalMedicine, setModalMedicine] = useState<Medicine | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (searchTerm = search, cat = category) => {
    setLoading(true);
    setError(null);
    const res = await fetchApprovedMedicines({ search: searchTerm, category: cat });
    if (res.error) {
      setError(res.error);
    } else {
      setMedicines(res.medicines);
    }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData(search, category);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, category]);

  const categories = [
    'All',
    'Antibiotic',
    'Pain & Fever',
    'Antidiabetic',
    'Cardiovascular',
    'Gastrointestinal',
    'Antiallergy',
    'Vitamins & Supplements',
    'Respiratory',
  ];

  const filtered = medicines;

  const handleRequestSuccess = () => {
    setToastMessage('Medicine claim request successfully sent to administrator!');
    loadData(search, category);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-sm font-bold animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% Free Humanitarian Medicine Distribution
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Browse Approved Medicines Catalog
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Search by brand name or chemical compound. All displayed batches have undergone administrative 
          verification and have verified future expiration dates.
        </p>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by brand name, generic formula (e.g. Amoxicillin, Metformin)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span>Showing: <strong>{filtered.length}</strong> items</span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                category === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Medicines Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((med) => (
            <MedicineCard
              key={med.id}
              medicine={med}
              onRequestClick={(m) => setModalMedicine(m)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200/80 space-y-3">
          <Pill className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No available medicines found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try searching for a different keyword or check back later as new donations are approved by administrators daily.
          </p>
        </div>
      )}

      {/* Request Modal */}
      <RequestModal
        medicine={modalMedicine}
        onClose={() => setModalMedicine(null)}
        onSuccess={handleRequestSuccess}
      />
    </div>
  );
}
