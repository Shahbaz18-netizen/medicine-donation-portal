import React from 'react';
import Link from 'next/link';
import { Pill, Heart, Shield, GraduationCap, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-sm mt-auto">
      {/* Upper Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand & Purpose */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Pill className="w-5 h-5 rotate-45" />
            </div>
            <span className="text-xl font-bold text-white">MediShare Portal</span>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-md">
            A digital healthcare bridge facilitating safe, verified donations of surplus unexpired 
            medicines from generous donors to underserved patients and healthcare shelters at zero cost.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              SRS REQ-9 Expiry Safety Enforced
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-blue-400 font-medium">
              <Shield className="w-3.5 h-3.5" />
              Admin Verified Batches
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Portal Navigation</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/receiver/browse" className="hover:text-white transition">
                Browse Medicine Catalog
              </Link>
            </li>
            <li>
              <Link href="/donor/donate" className="hover:text-white transition">
                Submit Medicine Donation
              </Link>
            </li>
            <li>
              <Link href="/donor/dashboard" className="hover:text-white transition">
                Donor Dashboard
              </Link>
            </li>
            <li>
              <Link href="/admin/dashboard" className="hover:text-white transition">
                Administrative Panel
              </Link>
            </li>
          </ul>
        </div>

        {/* Capstone Metadata */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            Academic Metadata
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li><strong className="text-slate-300">Course:</strong> IT Capstone (IT 401)</li>
            <li><strong className="text-slate-300">Student:</strong> Sahien Ara</li>
            <li><strong className="text-slate-300">Student ID:</strong> ST10200436</li>
            <li><strong className="text-slate-300">Institution:</strong> International Open University</li>
            <li><strong className="text-slate-300">Tech Stack:</strong> Next.js 14 + Supabase</li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© 2026 Online Medicine Donation Portal. Developed for IOU IT Capstone Deliverable 1.</p>
          <p className="flex items-center gap-1">
            Built with Islamic humanitarian values for community welfare <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
