'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  Truck,
  Boxes,
  Leaf,
  Zap,
  MapPin,
  Activity,
  Thermometer,
  Package,
  CheckCircle2,
  ArrowRight,
  Timer,
  Download,
  ExternalLink,
} from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';
import Card from '@/components/admin/Card';
import StatCard from '@/components/admin/StatCard';
import TrendAreaChart from '@/components/admin/charts/TrendAreaChart';
import DonutChart from '@/components/admin/charts/DonutChart';
import RankedBarList from '@/components/admin/charts/RankedBarList';

const hourlySalesDay = [
  { label: '8am', value: 2400 },
  { label: '9am', value: 3600 },
  { label: '10am', value: 5100 },
  { label: '11am', value: 4500 },
  { label: '12pm', value: 5800 },
  { label: '1pm', value: 4900 },
  { label: '2pm', value: 6200 },
  { label: '3pm', value: 5400 },
  { label: '4pm', value: 4200 },
  { label: '5pm', value: 3100 },
  { label: '6pm', value: 2500 },
  { label: '7pm', value: 1800 },
];

const hourlySalesWeek = [
  { label: 'Mon', value: 32000 },
  { label: 'Tue', value: 28500 },
  { label: 'Wed', value: 35200 },
  { label: 'Thu', value: 33800 },
  { label: 'Fri', value: 41200 },
  { label: 'Sat', value: 48900 },
  { label: 'Sun', value: 42850 },
];

const categoryPerformance = [
  { label: 'Organic Produce', value: 38 },
  { label: 'Meat & Seafood', value: 22 },
  { label: 'Bakery', value: 18 },
  { label: 'Dairy & Chilled', value: 14 },
  { label: 'Beverages', value: 8 },
];

const topHubs = [
  { label: 'Central Micro-Hub #01', value: 3820, sublabel: 'orders today' },
  { label: 'Downtown Micro-Hub #02', value: 2650, sublabel: 'orders today' },
  { label: 'Eastside Micro-Hub #03', value: 1980, sublabel: 'orders today' },
  { label: 'Northside Micro-Hub #05', value: 1540, sublabel: 'orders today' },
];

const activityFeed = [
  { icon: Truck, tone: '#004527', text: 'Order #ORD-94215 dispatched from Central Hub', time: '2m ago' },
  { icon: Thermometer, tone: '#904d00', text: 'Cold-chain sensor recalibrated at Eastside Hub', time: '8m ago' },
  { icon: Package, tone: '#264400', text: 'New product added: Organic Kale Bunch', time: '15m ago' },
  { icon: CheckCircle2, tone: '#0a7a0a', text: 'Low stock alert cleared for SKU-8822', time: '22m ago' },
  { icon: Truck, tone: '#004527', text: 'Route optimized for 6 express deliveries', time: '34m ago' },
];

const logisticsChain = [
  {
    id: '#ORD-94210',
    origin: 'Verdant Valley Farms',
    temp: '3.2°C',
    tempStatus: 'optimal' as const,
    eta: '14:45',
    etaRelative: 'In 12m',
    priority: 'EXPRESS',
  },
  {
    id: '#ORD-94211',
    origin: 'Summit Dairy Collective',
    temp: '2.8°C',
    tempStatus: 'optimal' as const,
    eta: '15:10',
    etaRelative: 'In 37m',
    priority: 'STANDARD',
  },
  {
    id: '#ORD-94212',
    origin: 'Orchard Hills Supply',
    temp: '6.1°C',
    tempStatus: 'warning' as const,
    eta: '15:30',
    etaRelative: 'In 57m',
    priority: 'STANDARD',
  },
];

export default function AdminDashboardPage() {
  const [timeFilter, setTimeFilter] = useState<'day' | 'week'>('day');
  const [search, setSearch] = useState('');
  const [alerts, setAlerts] = useState([
    {
      id: 'ALT-1',
      name: 'Organic Avocados',
      detail: 'Shelf life: 4h left',
      img: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&auto=format&fit=crop&q=80',
      action: 'Mark Clear',
    },
    {
      id: 'ALT-2',
      name: 'A2 Whole Milk',
      detail: 'Batch ID: #XR-992',
      img: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&auto=format&fit=crop&q=80',
      action: 'Discount',
    },
  ]);

  const handleClearAlert = (id: string) => {
    setAlerts(alerts.filter((a) => a.id !== id));
  };

  const handleProcessAllAlerts = () => {
    alert('Processed all freshness threshold alerts successfully!');
    setAlerts([]);
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      <PageHeader
        eyebrowIcon={Zap}
        eyebrow="Live Operations"
        title="Overview"
        subtitle="Real-time throughput across 14 micro-hubs"
        search={{ value: search, onChange: setSearch, placeholder: 'Global SKU search...' }}
        actions={
          <>
            <span className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#b9f474] text-[#0f2000] rounded-full shadow-xs text-xs font-bold">
              <Zap className="w-3.5 h-3.5 fill-current" />
              Active Ops
            </span>
            <button
              onClick={() => alert('Exporting performance report...')}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-[#bfc9bf]/50 rounded-full text-xs font-bold text-[#404942] hover:bg-[#f3f4f2] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
          </>
        }
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mt-6 space-y-6">
        {/* KPI Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={DollarSign}
            iconBg="rgba(0,69,39,0.10)"
            iconFg="#004527"
            label="Daily Sales"
            value="$42,850"
            delta={{ label: '+12.5%', direction: 'up', isGood: true }}
            helperText="vs $38,090 yesterday"
            trend={[28, 31, 27, 33, 36, 34, 38, 35, 40, 37, 41, 43]}
          />
          <StatCard
            icon={Truck}
            iconBg="rgba(255,164,84,0.20)"
            iconFg="#904d00"
            label="Active Orders"
            value="184"
            badge="Live"
            helperText="24 express delivery"
            trend={[12, 15, 14, 18, 16, 20, 17, 19, 21, 18, 20, 18]}
          />
          <StatCard
            icon={Boxes}
            iconBg="rgba(38,68,0,0.10)"
            iconFg="#264400"
            label="Inventory Health"
            value="94%"
            delta={{ label: '-4 Items', direction: 'down', isGood: false }}
            helperText="Optimal stock levels"
            trend={[98, 97, 97, 96, 97, 95, 96, 95, 94, 95, 94, 94]}
          />
          <StatCard
            icon={Leaf}
            iconBg="rgba(8,82,48,0.10)"
            iconFg="#004527"
            label="Freshness Rating"
            value="A+"
            delta={{ label: 'Stable', direction: 'up', isGood: true }}
            helperText="Logistics optimization peak"
            trend={[93, 95, 94, 96, 95, 97, 96, 98, 97, 98, 99, 98]}
          />
        </section>

        {/* Hourly performance + freshness alert */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
              <div>
                <h3 className="text-lg font-bold text-[#191c1b] tracking-tight">Hourly Performance</h3>
                <p className="text-xs text-[#404942] mt-0.5">Real-time throughput and order volume</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setTimeFilter('day')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    timeFilter === 'day' ? 'bg-[#e7e8e6] text-[#191c1b]' : 'hover:bg-[#f3f4f2] text-[#404942]'
                  }`}
                >
                  Day
                </button>
                <button
                  onClick={() => setTimeFilter('week')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    timeFilter === 'week' ? 'bg-[#e7e8e6] text-[#191c1b]' : 'hover:bg-[#f3f4f2] text-[#404942]'
                  }`}
                >
                  Week
                </button>
              </div>
            </div>
            <TrendAreaChart data={timeFilter === 'day' ? hourlySalesDay : hourlySalesWeek} color="#004527" />
          </Card>

          {/* Freshness Alert Widget */}
          <Card className="bg-gradient-to-br from-[#085230] to-[#053a20] text-white flex flex-col justify-between border-none shadow-lg">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Timer className="w-5 h-5 text-[#b9f474]" />
                <h3 className="text-lg font-bold tracking-tight">Freshness Alert</h3>
              </div>
              <p className="text-xs opacity-90 mb-6">
                These items are nearing cold-chain threshold or expiration.
              </p>

              {alerts.length === 0 ? (
                <div className="py-12 text-center space-y-2 bg-white/5 rounded-xl border border-white/10">
                  <CheckCircle2 className="w-8 h-8 text-[#b9f474] mx-auto" />
                  <p className="text-xs font-semibold text-[#aef2c4]">All thresholds normal!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {alerts.map((alt) => (
                    <div
                      key={alt.id}
                      className="flex items-center justify-between p-3 bg-white/10 rounded-lg border border-white/20 backdrop-blur-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={alt.img}
                          alt={alt.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-white">{alt.name}</p>
                          <p className="text-[11px] opacity-70">{alt.detail}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleClearAlert(alt.id)}
                        className="text-[#b9f474] text-[12px] font-bold underline hover:text-white transition-colors cursor-pointer"
                      >
                        {alt.action}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleProcessAllAlerts}
              className="mt-8 w-full bg-[#b9f474] text-[#0f2000] py-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 hover:bg-white transition-colors cursor-pointer"
            >
              Process All Alerts
              <ArrowRight className="w-4 h-4" />
            </button>
          </Card>
        </div>

        {/* Category split, top hubs, live activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <h3 className="text-lg font-bold text-[#191c1b] tracking-tight mb-1">Category Performance</h3>
            <p className="text-xs text-[#404942] mb-5">Share of sales this week</p>
            <DonutChart data={categoryPerformance} centerLabel="Total Orders" centerValue="12.4K" />
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-[#191c1b] tracking-tight mb-1">Top Micro-Hubs</h3>
            <p className="text-xs text-[#404942] mb-5">Ranked by order throughput today</p>
            <RankedBarList data={topHubs} color="#004527" />
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-[#191c1b] tracking-tight mb-1">Live Activity</h3>
            <p className="text-xs text-[#404942] mb-5">Latest events across the network</p>
            <div className="space-y-4">
              {activityFeed.map((event, i) => {
                const Icon = event.icon;
                return (
                  <div key={i} className="flex items-start gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: `${event.tone}1a`, color: event.tone }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#191c1b] leading-snug">{event.text}</p>
                      <p className="text-[11px] text-[#707971] mt-0.5">{event.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Logistics and Orders Table */}
        <Card padding="" className="overflow-hidden">
          <div className="p-6 lg:p-8 border-b border-[#bfc9bf]/30 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-[#191c1b] tracking-tight">Recent Logistics Chain</h3>
              <p className="text-xs text-[#404942] mt-0.5">Real-time status of the farm-to-doorstep journey</p>
            </div>
            <Link
              href="/admin/reports"
              className="flex items-center gap-2 text-[#004527] font-bold text-xs hover:underline flex-shrink-0"
            >
              View Detailed Log
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] text-[#404942] text-[11px] uppercase font-bold tracking-wider">
                  <th className="px-8 py-4">Order ID</th>
                  <th className="px-8 py-4">Route Origin</th>
                  <th className="px-8 py-4">Cold-Chain Status</th>
                  <th className="px-8 py-4">Est. Arrival</th>
                  <th className="px-8 py-4">Priority</th>
                  <th className="px-8 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bfc9bf]/30 text-xs">
                {logisticsChain.map((row) => (
                  <tr key={row.id} className="hover:bg-[#f3f4f2]/50 transition-colors">
                    <td className="px-8 py-5 font-mono font-bold text-[#191c1b]">{row.id}</td>
                    <td className="px-8 py-5 text-[#191c1b]">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-[#004527]/10 flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-3.5 h-3.5 text-[#004527]" />
                        </span>
                        <span className="font-semibold">{row.origin}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-16 h-2 bg-[#edeeec] rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              row.tempStatus === 'optimal' ? 'bg-[#0ca30c] w-[85%]' : 'bg-[#fab219] w-[45%]'
                            }`}
                          />
                        </div>
                        <span
                          className={`font-bold ${row.tempStatus === 'optimal' ? 'text-[#0a7a0a]' : 'text-[#8a5c00]'}`}
                        >
                          {row.temp}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-[#191c1b]">
                      <span className="font-bold">{row.eta}</span>
                      <span className="text-[#707971] ml-1.5">{row.etaRelative}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          row.priority === 'EXPRESS'
                            ? 'bg-[#ffdcc3] text-[#2f1500]'
                            : 'bg-[#e2e3e1] text-[#404942]'
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <button
                        onClick={() => alert(`Tracking details for ${row.id}`)}
                        className="p-2 hover:bg-[#004527]/10 rounded-full text-[#004527] transition-colors cursor-pointer"
                        title="Monitoring"
                      >
                        <Activity className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
