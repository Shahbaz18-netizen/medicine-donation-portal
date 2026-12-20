'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { UserProfile } from '@/lib/types';
import { 
  HeartHandshake, 
  Pill, 
  ShieldCheck, 
  Search, 
  PlusCircle, 
  UserCheck, 
  Layers, 
  BarChart3, 
  LogOut, 
  User, 
  Menu, 
  X,
  Sparkles,
  ClipboardList
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount] = useState(0);

  useEffect(() => {
    const supabase = createClient();

    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setCurrentUser(null);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('id, name, role, contact_number, address, is_active, created_at')
        .eq('id', user.id)
        .single();

      if (profile && profile.is_active !== false) {
        setCurrentUser({
          ...profile,
          email: user.email || '',
        } as UserProfile);
      } else {
        setCurrentUser(null);
      }
    };

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setCurrentUser(null);
    router.push('/login');
    router.refresh();
  };

  const role = currentUser?.role || 'guest';

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 border-b border-slate-200/80 shadow-xs">
      {/* Top Notification / Role Switcher Demo Bar */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              IOU IT Capstone (IT 401)
            </span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline text-slate-300">Student: Sahien Ara (ST10200436)</span>
          </div>

          <div className="text-slate-300 font-medium">
            {currentUser ? `Signed in as ${currentUser.name} (${currentUser.role})` : 'Public Portal'}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition transform">
            <Pill className="w-5 h-5 rotate-45" />
          </div>
          <div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-900 to-indigo-700 bg-clip-text text-transparent">
              MediShare
            </span>
            <span className="block text-[10px] text-slate-500 font-medium tracking-tight">
              Online Medicine Portal
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link
            href="/"
            className={`px-3 py-2 rounded-lg transition ${
              pathname === '/' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
            }`}
          >
            Home
          </Link>

          <Link
            href="/receiver/browse"
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
              pathname === '/receiver/browse' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
            }`}
          >
            <Search className="w-4 h-4 text-blue-600" />
            Browse Medicines
          </Link>

          {/* Role specific links */}
          {role === 'donor' && (
            <>
              <Link
                href="/donor/dashboard"
                className={`px-3 py-2 rounded-lg transition ${
                  pathname === '/donor/dashboard' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/donor/donate"
                className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  pathname === '/donor/donate' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                Donate Medicine
              </Link>
              <Link
                href="/donor/my-donations"
                className={`px-3 py-2 rounded-lg transition ${
                  pathname === '/donor/my-donations' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                My Donations
              </Link>
            </>
          )}

          {role === 'receiver' && (
            <>
              <Link
                href="/receiver/dashboard"
                className={`px-3 py-2 rounded-lg transition ${
                  pathname === '/receiver/dashboard' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/receiver/my-requests"
                className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  pathname === '/receiver/my-requests' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                <ClipboardList className="w-4 h-4 text-blue-600" />
                My Requests
              </Link>
            </>
          )}

          {role === 'admin' && (
            <>
              <Link
                href="/admin/dashboard"
                className={`px-3 py-2 rounded-lg transition ${
                  pathname === '/admin/dashboard' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                Admin Dashboard
              </Link>
              <Link
                href="/admin/donations"
                className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  pathname === '/admin/donations' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                Verification Queue
                {pendingCount > 0 && (
                  <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-bold">
                    {pendingCount}
                  </span>
                )}
              </Link>
              <Link
                href="/admin/requests"
                className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  pathname === '/admin/requests' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                Requests
              </Link>
              <Link
                href="/admin/users"
                className={`px-3 py-2 rounded-lg transition ${
                  pathname === '/admin/users' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                Users
              </Link>
              <Link
                href="/admin/reports"
                className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  pathname === '/admin/reports' ? 'text-blue-700 bg-blue-50 font-semibold' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Reports
              </Link>
            </>
          )}
        </nav>

        {/* User Badge / Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left text-xs">
                <span className="block font-semibold text-slate-800 leading-tight">
                  {currentUser.name}
                </span>
                <span className="inline-block text-[10px] uppercase font-bold tracking-wider text-blue-600 bg-blue-50 px-1 rounded">
                  {currentUser.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-rose-200 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-blue-700 rounded-lg transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 text-sm">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 font-medium"
          >
            Home
          </Link>
          <Link
            href="/receiver/browse"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 font-medium"
          >
            Browse Medicines
          </Link>
          {role === 'donor' && (
            <>
              <Link
                href="/donor/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                Donor Dashboard
              </Link>
              <Link
                href="/donor/donate"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-emerald-700 font-medium"
              >
                + Donate Medicine
              </Link>
              <Link
                href="/donor/my-donations"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                My Donations
              </Link>
            </>
          )}
          {role === 'receiver' && (
            <>
              <Link
                href="/receiver/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                Receiver Dashboard
              </Link>
              <Link
                href="/receiver/my-requests"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                My Requests
              </Link>
            </>
          )}
          {role === 'admin' && (
            <>
              <Link
                href="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                Admin Dashboard
              </Link>
              <Link
                href="/admin/donations"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-amber-700 font-medium"
              >
                Review Queue ({pendingCount})
              </Link>
              <Link
                href="/admin/requests"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                Requests & Fulfillment
              </Link>
              <Link
                href="/admin/users"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                Manage Users
              </Link>
              <Link
                href="/admin/reports"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-700 font-medium"
              >
                Reports
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};
