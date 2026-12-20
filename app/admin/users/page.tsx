'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminUsers, toggleUserActiveAction } from '@/lib/services/admin';
import { UserProfile } from '@/lib/types';
import { 
  Users, 
  ArrowLeft, 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  Mail, 
  Phone, 
  MapPin, 
  Search 
} from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    const res = await getAdminUsers();
    if (res.error) setError(res.error);
    else setUsers(res.users);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleStatus = async (id: string) => {
    setError(null);
    const res = await toggleUserActiveAction(id);
    if (!res.success) {
      setError(res.error || 'Failed to update user status.');
    } else {
      setUsers(users.map(u => u.id === id ? { ...u, is_active: res.is_active ?? !u.is_active } : u));
    }
  };

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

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
            User Management Roster
          </h1>
          <p className="text-xs text-slate-500">
            Inspect donor and receiver registrations and manage active permissions
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((u) => (
            <div key={u.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/50 transition">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base shrink-0 ${
                  u.role === 'admin' 
                    ? 'bg-amber-100 text-amber-800' 
                    : u.role === 'donor' 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {u.name.charAt(0)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{u.name}</h3>
                    <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-md ${
                      u.role === 'admin'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : u.role === 'donor'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-blue-50 text-blue-800 border border-blue-200'
                    }`}>
                      {u.role}
                    </span>
                    {u.is_active ? (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Active
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                        Suspended
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {u.email}</span>
                    {u.contact_number && (
                      <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {u.contact_number}</span>
                    )}
                    {u.address && (
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {u.address}</span>
                    )}
                  </div>
                </div>
              </div>

              {u.role !== 'admin' && (
                <div className="self-end md:self-center shrink-0">
                  <button
                    onClick={() => toggleStatus(u.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      u.is_active
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {u.is_active ? (
                      <>
                        <UserX className="w-4 h-4" /> Deactivate Account
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" /> Reactivate Account
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
