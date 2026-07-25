'use client';

import Link from 'next/link';
import {
  TrendingUp,
  Download,
  ShieldCheck,
  FileText,
  Thermometer,
  Leaf,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Activity,
  Server
} from 'lucide-react';

const auditReports = [
  { id: 'REP-2026-07A', title: 'Monthly Cold-Chain Sensor SLA Audit', period: 'July 2026', metric: '99.98% Compliance', status: 'Passed Audit' },
  { id: 'REP-2026-07B', title: 'Q4 Sustainability Audit & Farm-to-Door Transparency', period: 'July 2026', metric: '99.88% Waste Free', status: 'Passed Audit' },
  { id: 'REP-2026-06C', title: 'Cluster Performance & Micro-Hub Gateway Health', period: 'June 2026', metric: '100% System Uptime', status: 'Exceeds SLA' },
];

export default function ReportsMonitoringPage() {
  return (
    <div className="min-h-screen bg-[#f9faf8] text-[#191c1b] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Navigation */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#bfc9bf]/30">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#004527]/10 text-[#004527] text-xs font-bold mb-1.5">
              <Activity className="w-3.5 h-3.5" /> Technical Oversight & Monitoring
            </div>
            <h1 className="text-2xl font-extrabold text-[#004527] tracking-tight">System Reports & Health</h1>
            <p className="text-xs text-[#404942] mt-0.5 font-medium">
              Cluster Performance, Telemetry Logs & ESG Financial Audit Reports
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => alert('Generating PDF Package...')}
              className="px-4 py-2 bg-[#004527] text-white font-bold text-xs rounded-xl hover:bg-[#1b5e3b] transition-all flex items-center gap-2 shadow-xs"
            >
              <Download className="w-4 h-4 text-[#aef2c4]" /> Export Financial Report
            </button>
          </div>
        </div>

        {/* Cluster & Service Health Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-[#004527] to-[#1b5e3b] text-white p-6 rounded-3xl shadow-md space-y-2">
            <span className="text-xs font-bold text-[#aef2c4] uppercase tracking-wider">Cluster Performance</span>
            <span className="text-3xl font-black block font-mono">100.0%</span>
            <p className="text-xs text-[#aef2c4]">All 14 micro-hub gateways active</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cold-Chain Sensor SLA</span>
            <span className="text-3xl font-black text-emerald-700 font-mono block">99.98%</span>
            <p className="text-xs text-emerald-700 font-bold">Passed thermal regulatory audit</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Farm-to-Door Transparency</span>
            <span className="text-3xl font-black text-[#004527] font-mono block">99.88%</span>
            <p className="text-xs text-slate-500 font-medium">Zero waste food preservation</p>
          </div>
        </div>

        {/* Reports & Logs */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h2 className="text-lg font-extrabold text-[#004527] flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" /> System Logs & Technical Audits
            </h2>
            <button
              onClick={() => alert('Opening Full Audit Log')}
              className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-full hover:bg-slate-200"
            >
              View Full Audit Log
            </button>
          </div>

          <div className="space-y-4">
            {auditReports.map((rep) => (
              <div key={rep.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-[#004527]">{rep.id} • {rep.period}</span>
                  <h4 className="font-extrabold text-base text-slate-900">{rep.title}</h4>
                  <span className="text-xs text-emerald-700 font-bold block">{rep.metric}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {rep.status}
                  </span>

                  <button
                    onClick={() => alert(`Downloading PDF for ${rep.id}`)}
                    className="p-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl transition-colors"
                    title="Generate PDF Package"
                  >
                    <Download className="w-4 h-4 text-[#004527]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
