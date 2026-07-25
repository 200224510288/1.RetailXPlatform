'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Leaf,
  Boxes,
  Truck,
  DollarSign,
  ShieldAlert,
  ArrowUpRight,
  Clock,
  Plus,
  Bell,
  ArrowRight,
  Search,
  Zap,
  Activity,
  MapPin,
  ExternalLink,
  CheckCircle2,
  LogOut,
  Timer,
  Menu
} from 'lucide-react';

const hourlySalesData = [
  { time: '08:00', amount: '8am: $2.4k', heightPct: '40%' },
  { time: '09:00', amount: '9am: $3.6k', heightPct: '60%' },
  { time: '10:00', amount: '10am: $5.1k', heightPct: '85%' },
  { time: '11:00', amount: '11am: $4.5k', heightPct: '75%' },
  { time: '12:00', amount: '12pm: $5.8k', heightPct: '95%' },
  { time: '13:00', amount: '1pm: $4.9k', heightPct: '80%' },
  { time: '14:00', amount: '2pm: $6.2k', heightPct: '100%' },
  { time: '15:00', amount: '3pm: $5.4k', heightPct: '90%' },
  { time: '16:00', amount: '4pm: $4.2k', heightPct: '70%' },
  { time: '17:00', amount: '5pm: $3.1k', heightPct: '50%' },
  { time: '18:00', amount: '6pm: $2.5k', heightPct: '40%' },
  { time: '19:00', amount: '7pm: $1.8k', heightPct: '30%' },
];

const logisticsChain = [
  {
    id: '#ORD-94210',
    origin: 'Verdant Valley Farms',
    temp: '3.2°C (Optimal)',
    tempStatus: 'optimal',
    eta: '14:45 (In 12m)',
    priority: 'EXPRESS',
  },
  {
    id: '#ORD-94211',
    origin: 'Summit Dairy Collective',
    temp: '2.8°C (Optimal)',
    tempStatus: 'optimal',
    eta: '15:10 (In 37m)',
    priority: 'STANDARD',
  },
  {
    id: '#ORD-94212',
    origin: 'Orchard Hills Supply',
    temp: '6.1°C (Warning)',
    tempStatus: 'warning',
    eta: '15:30 (In 57m)',
    priority: 'STANDARD',
  },
];

export default function AdminDashboardPage() {
  const [timeFilter, setTimeFilter] = useState<'day' | 'week'>('day');
  const [alerts, setAlerts] = useState([
    {
      id: 'ALT-1',
      name: 'Organic Avocados',
      detail: 'Shelf life: 4h left',
      img: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&auto=format&fit=crop&q=80',
      action: 'Mark Clear'
    },
    {
      id: 'ALT-2',
      name: 'A2 Whole Milk',
      detail: 'Batch ID: #XR-992',
      img: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&auto=format&fit=crop&q=80',
      action: 'Discount'
    }
  ]);

  const handleClearAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const handleProcessAllAlerts = () => {
    alert('Processed all freshness threshold alerts successfully!');
    setAlerts([]);
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Navigation (Header) */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="md:hidden">
            <Menu className="w-6 h-6 text-[#004527]" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Overview</h2>
        </div>

        <div className="flex items-center gap-4 lg:gap-6">
          <div className="hidden lg:flex bg-[#f3f4f2] rounded-full px-4 py-2 items-center gap-2 border border-[#bfc9bf]/50 focus-within:border-[#004527] focus-within:ring-2 focus-within:ring-[#004527]/20 transition-all">
            <Search className="w-4 h-4 text-[#707971]" />
            <input
              type="text"
              placeholder="Global SKU Search..."
              className="bg-transparent border-none outline-none text-xs w-64 text-[#191c1b] placeholder-[#707971]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2.5 text-[#404942] hover:text-[#004527] bg-[#f3f4f2] rounded-full hover:bg-[#e2e3e1] transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#ba1a1a] rounded-full ring-2 ring-white"></span>
            </button>

            <div className="h-6 w-[1px] bg-[#bfc9bf]/40"></div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[#b9f474] text-[#0f2000] rounded-full shadow-xs">
              <Zap className="w-3.5 h-3.5 fill-current text-[#0f2000]" />
              <span className="text-xs font-bold tracking-wide">Active Ops</span>
            </div>

            <Link
              href="/login"
              className="p-2 text-[#707971] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/50 rounded-full transition-colors ml-1"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 space-y-8">
        
        {/* KPI Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* KPI Card 1: Daily Sales */}
          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/40 shadow-xs hover:-translate-y-1 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#004527]/10 text-[#004527] rounded-lg">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-[#264400] bg-[#b9f474]/50 px-2.5 py-1 rounded-full flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" /> +12.5%
              </span>
            </div>
            <p className="text-xs font-bold text-[#404942]">Daily Sales</p>
            <h3 className="text-2xl font-extrabold text-[#191c1b] tracking-tight mt-1 font-mono">$42,850</h3>
            <p className="text-[12px] text-[#707971] mt-2">vs $38,090 yesterday</p>
          </div>

          {/* KPI Card 2: Active Orders */}
          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/40 shadow-xs hover:-translate-y-1 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#ffa454]/20 text-[#904d00] rounded-lg">
                <Truck className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-[#264400] bg-[#b9f474]/50 px-2.5 py-1 rounded-full">
                Live
              </span>
            </div>
            <p className="text-xs font-bold text-[#404942]">Active Orders</p>
            <h3 className="text-2xl font-extrabold text-[#191c1b] tracking-tight mt-1 font-mono">184</h3>
            <p className="text-[12px] text-[#707971] mt-2">24 express delivery</p>
          </div>

          {/* KPI Card 3: Inventory Health */}
          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/40 shadow-xs hover:-translate-y-1 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#264400]/10 text-[#264400] rounded-lg">
                <Boxes className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-[#ba1a1a] bg-[#ffdad6] px-2.5 py-1 rounded-full">
                -4 Items
              </span>
            </div>
            <p className="text-xs font-bold text-[#404942]">Inventory Health</p>
            <h3 className="text-2xl font-extrabold text-[#191c1b] tracking-tight mt-1 font-mono">94%</h3>
            <p className="text-[12px] text-[#707971] mt-2">Optimal stock levels</p>
          </div>

          {/* KPI Card 4: Freshness Rating */}
          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/40 shadow-xs hover:-translate-y-1 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#085230]/10 text-[#004527] rounded-lg">
                <Leaf className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-[#004527] bg-[#aef2c4] px-2.5 py-1 rounded-full">
                Stable
              </span>
            </div>
            <p className="text-xs font-bold text-[#404942]">Freshness Rating</p>
            <h3 className="text-2xl font-extrabold text-[#191c1b] tracking-tight mt-1 font-mono">A+</h3>
            <p className="text-[12px] text-[#707971] mt-2">Logistics optimization peak</p>
          </div>

        </section>

        {/* Main Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Hourly Performance Chart (Bento Large) */}
          <div className="lg:col-span-2 bg-white p-6 lg:p-8 rounded-xl border border-[#bfc9bf]/40 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-[#191c1b] tracking-tight">Hourly Performance</h3>
                  <p className="text-xs text-[#404942] mt-0.5">Real-time throughput and order volume</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTimeFilter('day')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                      timeFilter === 'day' ? 'bg-[#e7e8e6] text-[#191c1b]' : 'hover:bg-[#f3f4f2] text-[#404942]'
                    }`}
                  >
                    Day
                  </button>
                  <button
                    onClick={() => setTimeFilter('week')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                      timeFilter === 'week' ? 'bg-[#e7e8e6] text-[#191c1b]' : 'hover:bg-[#f3f4f2] text-[#404942]'
                    }`}
                  >
                    Week
                  </button>
                </div>
              </div>

              {/* Bar Chart Visualization */}
              <div className="h-64 w-full flex items-end justify-between gap-2 pt-8 bg-gradient-to-b from-transparent to-[#92d5a9]/10 rounded-xl px-2">
                {hourlySalesData.map((item) => (
                  <div key={item.time} className="w-full flex flex-col items-center group relative h-full justify-end">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#191c1b] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-md font-mono">
                      {item.amount}
                    </div>
                    <div
                      style={{ height: item.heightPct }}
                      className="w-full bg-[#004527]/20 group-hover:bg-[#004527]/40 rounded-t-lg transition-all cursor-pointer"
                    ></div>
                  </div>
                ))}
              </div>

              {/* Timeline Labels */}
              <div className="flex justify-between mt-4 text-[12px] font-mono text-[#404942]">
                <span>08:00</span>
                <span>10:00</span>
                <span>12:00</span>
                <span>14:00</span>
                <span>16:00</span>
                <span>18:00</span>
                <span>20:00</span>
                <span>22:00</span>
              </div>
            </div>
          </div>

          {/* Freshness Alert Widget */}
          <div className="bg-[#085230] p-6 lg:p-8 rounded-xl shadow-lg text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Timer className="w-5 h-5 text-[#b9f474]" />
                <h3 className="text-xl font-bold tracking-tight">Freshness Alert</h3>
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
          </div>

        </div>

        {/* Logistics and Orders Table */}
        <section className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
          <div className="p-6 lg:p-8 border-b border-[#bfc9bf]/30 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-[#191c1b] tracking-tight">Recent Logistics Chain</h3>
              <p className="text-xs text-[#404942] mt-0.5">Real-time status of the farm-to-doorstep journey</p>
            </div>
            <Link
              href="/admin/reports"
              className="flex items-center gap-2 text-[#004527] font-bold text-xs hover:underline"
            >
              View Detailed Log
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] text-[#404942] text-[12px] uppercase font-bold tracking-wider">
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
                        <MapPin className="w-4 h-4 text-[#004527]" />
                        <span>{row.origin}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-[#edeeec] rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              row.tempStatus === 'optimal' ? 'bg-[#004527] w-[85%]' : 'bg-[#ffa454] w-[45%]'
                            }`}
                          ></div>
                        </div>
                        <span
                          className={`font-bold ${
                            row.tempStatus === 'optimal' ? 'text-[#004527]' : 'text-[#904d00]'
                          }`}
                        >
                          {row.temp}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-[#191c1b]">{row.eta}</td>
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
        </section>

      </div>
    </div>
  );
}
