'use client';

import {
  Download,
  FileText,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';
import Card from '@/components/admin/Card';
import StatCard from '@/components/admin/StatCard';

const auditReports = [
  { id: 'REP-2026-07A', title: 'Monthly Cold-Chain Sensor SLA Audit', period: 'July 2026', metric: '99.98% Compliance', status: 'Passed Audit' },
  { id: 'REP-2026-07B', title: 'Q4 Sustainability Audit & Farm-to-Door Transparency', period: 'July 2026', metric: '99.88% Waste Free', status: 'Passed Audit' },
  { id: 'REP-2026-06C', title: 'Cluster Performance & Micro-Hub Gateway Health', period: 'June 2026', metric: '100% System Uptime', status: 'Exceeds SLA' },
];

export default function ReportsMonitoringPage() {
  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] pb-16">
      <PageHeader
        eyebrowIcon={Activity}
        eyebrow="Technical Oversight & Monitoring"
        title="System Reports & Health"
        subtitle="Cluster performance, telemetry logs & ESG audit reports"
        actions={
          <button
            onClick={() => alert('Generating PDF Package...')}
            className="px-4 py-2 bg-[#004527] text-white font-bold text-xs rounded-xl hover:bg-[#1b5e3b] transition-all flex items-center gap-2 shadow-xs"
          >
            <Download className="w-4 h-4 text-[#aef2c4]" /> Export Financial Report
          </button>
        }
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mt-6 space-y-6">
        {/* Cluster & Service Health Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-[#004527] to-[#0a3d24] text-white border-none shadow-lg space-y-2">
            <span className="text-xs font-bold text-[#aef2c4] uppercase tracking-wider">Cluster Performance</span>
            <span className="text-3xl font-black block font-mono">100.0%</span>
            <p className="text-xs text-[#aef2c4]">All 14 micro-hub gateways active</p>
          </Card>

          <StatCard
            icon={CheckCircle2}
            iconBg="rgba(12,163,12,0.12)"
            iconFg="#0a7a0a"
            label="Cold-Chain Sensor SLA"
            value="99.98%"
            helperText="Passed thermal regulatory audit"
            trend={[99.7, 99.8, 99.75, 99.9, 99.85, 99.92, 99.88, 99.95, 99.9, 99.97, 99.94, 99.98]}
          />

          <StatCard
            icon={FileText}
            iconBg="rgba(0,69,39,0.10)"
            iconFg="#004527"
            label="Farm-to-Door Transparency"
            value="99.88%"
            helperText="Zero waste food preservation"
            trend={[99.5, 99.6, 99.55, 99.7, 99.65, 99.75, 99.7, 99.8, 99.78, 99.85, 99.82, 99.88]}
          />
        </div>

        {/* Reports & Logs */}
        <Card className="space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-[#e4e6e2]">
            <h2 className="text-lg font-extrabold text-[#004527] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0a7a0a]" /> System Logs & Technical Audits
            </h2>
            <button
              onClick={() => alert('Opening Full Audit Log')}
              className="px-3.5 py-1.5 bg-[#f3f4f2] text-[#404942] text-xs font-bold rounded-full hover:bg-[#e2e3e1] transition-colors"
            >
              View Full Audit Log
            </button>
          </div>

          <div className="space-y-4">
            {auditReports.map((rep) => (
              <div key={rep.id} className="p-5 rounded-2xl bg-[#f7f8f6] border border-[#e4e6e2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-[#004527]">{rep.id} • {rep.period}</span>
                  <h4 className="font-extrabold text-base text-[#191c1b]">{rep.title}</h4>
                  <span className="text-xs text-[#0a7a0a] font-bold block">{rep.metric}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-[#0ca30c]/10 text-[#0a7a0a] text-xs font-bold rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {rep.status}
                  </span>

                  <button
                    onClick={() => alert(`Downloading PDF for ${rep.id}`)}
                    className="p-2.5 bg-white border border-[#e4e6e2] hover:bg-[#f3f4f2] text-[#404942] rounded-xl transition-colors"
                    title="Generate PDF Package"
                  >
                    <Download className="w-4 h-4 text-[#004527]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

      </div>
    </div>
  );
}
