'use client';

import React, { useState, useEffect } from 'react';
import { Medicine } from '@/lib/types';
import { StatusBadge } from './StatusBadge';
import { Calendar, Package, Tag, ShieldCheck, Heart, AlertCircle, Check } from 'lucide-react';

interface MedicineCardProps {
  medicine: Medicine;
  onRequestClick?: (medicine: Medicine) => void;
  showRequestButton?: boolean;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({
  medicine,
  onRequestClick,
  showRequestButton = true,
}) => {
  const [imgError, setImgError] = useState(false);

  const [isExpiringSoon, setIsExpiringSoon] = useState(false);

  useEffect(() => {
    const expiryDate = new Date(medicine.expiry_date);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setIsExpiringSoon(diffDays > 0 && diffDays < 90);
  }, [medicine.expiry_date]);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1">
      {/* Medicine Image & Status Badge */}
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
        {medicine.image_url && !imgError ? (
          <img
            src={medicine.image_url}
            alt={medicine.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-400">
            <Package className="w-12 h-12 mb-2 stroke-[1.5]" />
            <span className="text-xs font-medium text-slate-400">Medicine Batch</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-blue-800 shadow-sm backdrop-blur-xs">
            <Tag className="w-3 h-3 text-blue-600" />
            {medicine.category}
          </span>
          <StatusBadge status={medicine.status} />
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition leading-snug line-clamp-1">
              {medicine.name}
            </h3>
            {medicine.generic_name && (
              <p className="text-xs text-slate-500 font-medium italic line-clamp-1">
                {medicine.generic_name}
              </p>
            )}
          </div>

          {medicine.description && (
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {medicine.description}
            </p>
          )}

          {/* Details Grid */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
            {/* Quantity */}
            <div className="bg-slate-50 p-2 rounded-xl">
              <span className="block text-[10px] uppercase font-semibold text-slate-400">
                Available Stock
              </span>
              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                <Package className="w-3.5 h-3.5 text-blue-600" />
                {medicine.quantity} {medicine.unit}
              </span>
            </div>

            {/* Expiry Date */}
            <div className={`p-2 rounded-xl ${isExpiringSoon ? 'bg-amber-50 text-amber-900' : 'bg-slate-50 text-slate-800'}`}>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">
                Expiry Date
              </span>
              <span className={`font-bold flex items-center gap-1 mt-0.5 ${isExpiringSoon ? 'text-amber-700' : 'text-emerald-700'}`}>
                <Calendar className="w-3.5 h-3.5" />
                {medicine.expiry_date}
              </span>
            </div>
          </div>

          {/* Donor info */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="truncate">Donor: <strong className="text-slate-700">{medicine.donor_name}</strong></span>
            <span className="inline-flex items-center gap-0.5 text-emerald-600 font-medium shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" /> Verified
            </span>
          </div>
        </div>

        {/* Action Button */}
        {showRequestButton && medicine.status === 'approved' && (
          <div className="pt-4 mt-3 border-t border-slate-100">
            <button
              onClick={() => onRequestClick && onRequestClick(medicine)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm hover:shadow transition transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Heart className="w-4 h-4" />
              Request This Medicine
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
