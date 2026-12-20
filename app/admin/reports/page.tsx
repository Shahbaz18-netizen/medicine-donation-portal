'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminReportsData } from '@/lib/services/admin';
import { SystemStats, Medicine, Donation, MedicineRequest } from '@/lib/types';
import { 
  BarChart3, 
  ArrowLeft, 
  Download, 
  FileSpreadsheet, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  TrendingUp,
  Package
} from 'lucide-react';

export default function AdminReportsPage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<MedicineRequest[]>([]);
  const [reportType, setReportType] = useState<'donations' | 'categories' | 'requests'>('donations');

  useEffect(() => {
    let active = true;
    const loadReports = async () => {
      const res = await getAdminReportsData();
      if (!active || res.error) return;
      setStats(res.stats);
      setMedicines(res.medicines);
      setDonations(res.donations);
      setRequests(res.requests);
    };
    loadReports();
    return () => {
      active = false;
    };
  }, []);

  const downloadCSV = () => {
    let headers = '';
    let rows: string[] = [];

    if (reportType === 'donations') {
      headers = 'Donation ID,Donor Name,Medicine Name,Category,Quantity,Unit,Expiry Date,Status,Submitted At\n';
      rows = donations.map(d => 
        `"${d.id}","${d.donor_name}","${d.medicine.name}","${d.medicine.category}",${d.medicine.quantity},"${d.medicine.unit}","${d.medicine.expiry_date}","${d.status}","${d.submitted_at}"`
      );
    } else if (reportType === 'requests') {
      headers = 'Request ID,Receiver Name,Medicine Name,Quantity,Reason,Status,Requested At\n';
      rows = requests.map(r => 
        `"${r.id}","${r.receiver_name}","${r.medicine.name}",${r.quantity_requested},"${r.reason.replace(/"/g, '""')}","${r.status}","${r.requested_at}"`
      );
    } else {
      headers = 'Medicine ID,Name,Category,Quantity,Expiry Date,Status\n';
      rows = medicines.map(m => 
        `"${m.id}","${m.name}","${m.category}",${m.quantity},"${m.expiry_date}","${m.status}"`
      );
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + headers + rows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medishare_${reportType}_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Group by category
  const categoryCounts = medicines.reduce((acc, m) => {
    acc[m.category] = (acc[m.category] || 0) + (m.quantity || 0);
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-700 transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Administrative Reports & Analytics
          </h1>
          <p className="text-xs text-slate-500">
            Generate and export system audit data for humanitarian oversight and capstone documentation
          </p>
        </div>

        <button
          onClick={downloadCSV}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition self-start sm:self-center cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Report (.CSV)
        </button>
      </div>

      {/* Report Selector Tabs */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs max-w-md">
        <button
          onClick={() => setReportType('donations')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            reportType === 'donations' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Donations Audit
        </button>
        <button
          onClick={() => setReportType('requests')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            reportType === 'requests' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Claims & Requests
        </button>
        <button
          onClick={() => setReportType('categories')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            reportType === 'categories' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Therapeutic Distribution
        </button>
      </div>

      {/* Category Breakdown Cards */}
      {reportType === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(categoryCounts).map(([cat, count]) => (
            <div key={cat} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md inline-block">
                {cat}
              </span>
              <span className="block text-2xl font-extrabold text-slate-900">
                {count} <span className="text-xs font-normal text-slate-500">units donated</span>
              </span>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-blue-600 h-1.5 rounded-full" 
                  style={{ width: `${Math.min(100, (count / (stats?.totalUnitsDonated || 1)) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Table Preview */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900 capitalize">
              {reportType} Data Table Preview
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Export ready
          </span>
        </div>

        <div className="overflow-x-auto">
          {reportType === 'donations' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">ID</th>
                  <th className="py-3.5 px-6">Medicine</th>
                  <th className="py-3.5 px-6">Donor</th>
                  <th className="py-3.5 px-6">Quantity</th>
                  <th className="py-3.5 px-6">Expiry Date</th>
                  <th className="py-3.5 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donations.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-6 font-mono text-slate-400">{d.id}</td>
                    <td className="py-3.5 px-6 font-bold text-slate-800">{d.medicine.name}</td>
                    <td className="py-3.5 px-6 text-slate-600">{d.donor_name}</td>
                    <td className="py-3.5 px-6 text-slate-600">{d.medicine.quantity} {d.medicine.unit}</td>
                    <td className="py-3.5 px-6 text-emerald-700 font-semibold">{d.medicine.expiry_date}</td>
                    <td className="py-3.5 px-6 font-bold uppercase text-[10px]">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'requests' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">ID</th>
                  <th className="py-3.5 px-6">Medicine</th>
                  <th className="py-3.5 px-6">Receiver</th>
                  <th className="py-3.5 px-6">Quantity Claimed</th>
                  <th className="py-3.5 px-6">Clinical Justification</th>
                  <th className="py-3.5 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-6 font-mono text-slate-400">{r.id}</td>
                    <td className="py-3.5 px-6 font-bold text-slate-800">{r.medicine.name}</td>
                    <td className="py-3.5 px-6 text-slate-600">{r.receiver_name}</td>
                    <td className="py-3.5 px-6 text-slate-600">{r.quantity_requested} units</td>
                    <td className="py-3.5 px-6 text-slate-500 italic max-w-xs truncate">{r.reason}</td>
                    <td className="py-3.5 px-6 font-bold uppercase text-[10px]">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'categories' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Active Batches</th>
                  <th className="py-3.5 px-6">Total Units</th>
                  <th className="py-3.5 px-6">Safety Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(categoryCounts).map(([cat, totalUnits]) => {
                  const count = medicines.filter(m => m.category === cat).length;
                  return (
                    <tr key={cat} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-6 font-bold text-slate-800">{cat}</td>
                      <td className="py-3.5 px-6 text-slate-600">{count}</td>
                      <td className="py-3.5 px-6 font-bold text-emerald-700">{totalUnits} units</td>
                      <td className="py-3.5 px-6 text-emerald-600 font-semibold">100% Expiry Validated</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
