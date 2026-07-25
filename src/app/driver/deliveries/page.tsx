'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Navigation,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  Thermometer,
  Shield,
  Package,
  Snowflake,
  Filter,
  Bell,
  User,
  History,
  MessageSquare,
  Settings,
  Map,
  Compass,
  Zap,
  ArrowRight
} from 'lucide-react';

const deliveries = [
  {
    id: '#ORD-9921',
    customer: 'Elena Rodriguez',
    address: '742 Evergreen Terrace, Springfield',
    etd: '09:15 AM',
    itemsCount: 14,
    temp: '3.2°C',
    priority: 'High Priority',
    isNextStop: true,
    phone: '+1 (206) 555-0198',
    img: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=300&auto=format&fit=crop&q=80',
    tags: ['Freshness Guaranteed', '14 Items', 'Cold Chain Active']
  },
  {
    id: '#ORD-9925',
    customer: 'Marcus Thorne',
    address: '1201 Ocean Blvd, Suite 405',
    etd: '09:45 AM',
    itemsCount: 6,
    temp: '3.1°C',
    priority: 'Standard Delivery',
    isNextStop: false,
    phone: '+1 (206) 555-0144',
    img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=80',
    tags: ['Standard Delivery', '6 Items']
  },
  {
    id: '#ORD-9932',
    customer: 'Sarah Jenkins',
    address: '45 Oak Lane, Highland Park',
    etd: '10:20 AM',
    itemsCount: 8,
    temp: '3.4°C',
    priority: 'Chilled Goods',
    isNextStop: false,
    isChilled: true,
    phone: '+1 (206) 555-0112',
    img: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=300&auto=format&fit=crop&q=80',
    tags: ['High Fragility', 'Chilled Goods']
  }
];

export default function DriverDeliveriesPage() {
  const [navigatingId, setNavigatingId] = useState<string | null>(null);

  const handleStartNav = (id: string, address: string) => {
    setNavigatingId(id);
    window.open(`https://maps.google.com/?q=${encodeURIComponent(address)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-24 md:pb-12 flex flex-col">
      {/* Top Header Bar */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Driver Route & Dispatch</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end text-xs font-bold">
            <span className="text-[#904d00]">Refrigerated EV Van #04</span>
            <span className="text-[10px] font-mono text-[#707971]">Temp Log: 2.8°C (Optimal)</span>
          </div>
          <button className="p-2 text-[#404942] hover:bg-[#f3f4f2] rounded-full transition-colors relative cursor-pointer">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#ba1a1a] rounded-full"></span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Column: Route Overview & Progress */}
        <div className="w-full md:w-1/3 flex flex-col gap-6">
          <section className="bg-white rounded-xl p-6 border border-[#bfc9bf]/40 shadow-xs space-y-6">
            <h2 className="text-xl font-extrabold text-[#004527] tracking-tight">Today's Route</h2>
            
            {/* Shift Progress Card */}
            <div className="bg-[#004527]/10 p-4 rounded-xl border border-[#004527]/20 space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-[#004527]">
                <span>Shift Progress</span>
                <span className="font-mono">4 / 12 Stops</span>
              </div>
              <div className="w-full bg-[#e2e3e1] h-3 rounded-full overflow-hidden">
                <div className="bg-[#004527] h-full rounded-full transition-all duration-1000" style={{ width: '33.3%' }}></div>
              </div>
              <div className="flex justify-between text-[11px] text-[#404942] font-medium pt-1">
                <span>Started 08:00 AM</span>
                <span>Est. Completion: 04:30 PM</span>
              </div>
            </div>

            {/* Route Map Visual Box */}
            <div className="relative rounded-xl overflow-hidden h-56 bg-slate-900 border border-[#bfc9bf]/40 group shadow-xs">
              <img
                src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=600&auto=format&fit=crop&q=80"
                alt="City Route Map"
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30"></div>
              
              <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-white/40 flex items-center justify-between shadow-md">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#004527]" />
                  <span className="text-xs font-bold text-[#191c1b]">12.4 miles left</span>
                </div>
                <a
                  href={`https://maps.google.com/?q=San+Francisco+Delivery+Route`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#904d00] text-white px-3.5 py-1.5 rounded-full text-xs font-bold hover:bg-[#713b00] transition-colors shadow-xs"
                >
                  View Full Map
                </a>
              </div>
            </div>

            {/* Quick Stats Bento */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#f3f4f2] p-4 rounded-xl border border-[#bfc9bf]/40">
                <span className="text-[10px] uppercase font-bold text-[#707971] block mb-1">Total Weight</span>
                <span className="text-xl font-extrabold text-[#004527] font-mono">420kg</span>
              </div>
              <div className="bg-[#f3f4f2] p-4 rounded-xl border border-[#bfc9bf]/40">
                <span className="text-[10px] uppercase font-bold text-[#707971] block mb-1">Cold Chain</span>
                <span className="text-xl font-extrabold text-[#264400] font-mono">8 Items</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Delivery List */}
        <div className="w-full md:w-2/3 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-[#191c1b] tracking-tight">Assigned Deliveries</h3>
            <button className="bg-[#e7e8e6] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#404942] hover:bg-[#e2e3e1] transition-colors">
              <Filter className="w-3.5 h-3.5" /> Priority
            </button>
          </div>

          {/* List Area */}
          <div className="flex flex-col gap-5">
            {deliveries.map((stop) => (
              <div
                key={stop.id}
                className={`rounded-2xl p-6 shadow-xs transition-all relative ${
                  stop.isNextStop
                    ? 'bg-white border-2 border-[#904d00] shadow-md'
                    : stop.isChilled
                    ? 'bg-blue-50/40 border border-blue-200'
                    : 'bg-white border border-[#bfc9bf]/40'
                }`}
              >
                {stop.isNextStop && (
                  <div className="absolute top-0 right-0 bg-[#904d00] text-white px-4 py-1 rounded-bl-xl rounded-tr-xl text-[10px] font-extrabold uppercase tracking-widest">
                    Next Stop • High Priority
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Thumbnail */}
                  <div className="w-24 h-24 rounded-xl bg-slate-100 flex-shrink-0 relative overflow-hidden border border-[#bfc9bf]/30">
                    <img src={stop.img} alt={stop.customer} className="w-full h-full object-cover" />
                    {stop.isChilled && (
                      <div className="absolute bottom-1 right-1 bg-blue-600 text-white p-1 rounded-md">
                        <Snowflake className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-lg font-bold text-[#191c1b]">{stop.customer}</h4>
                        <p className="text-xs text-[#707971] flex items-center gap-1 mt-0.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-[#004527]" /> {stop.address}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-mono font-black text-[#004527]">{stop.id}</span>
                        <p className="text-xs text-[#904d00] font-bold">ETD: {stop.etd}</p>
                      </div>
                    </div>

                    {/* Tag Pills */}
                    <div className="flex flex-wrap gap-2">
                      {stop.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-[#b9f474]/40 text-[#0f2000] px-3 py-1 rounded-full text-[11px] font-bold border border-[#b9f474]/50"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Live Temperature Monitor for Chilled Goods */}
                    {stop.isChilled && (
                      <div className="bg-white/80 rounded-xl p-3 border border-blue-200 flex items-center gap-4">
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between text-[11px] font-bold text-blue-900">
                            <span>Cold Chain Sensor</span>
                            <span>{stop.temp} (Optimal)</span>
                          </div>
                          <div className="w-full bg-blue-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full" style={{ width: '75%' }}></div>
                          </div>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleStartNav(stop.id, stop.address)}
                        className="flex-1 bg-[#904d00] text-white py-3 rounded-xl font-bold text-xs hover:bg-[#713b00] active:scale-98 transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                      >
                        <Navigation className="w-4 h-4" />
                        {navigatingId === stop.id ? 'Navigating...' : 'Start Navigation'}
                      </button>

                      <a
                        href={`tel:${stop.phone}`}
                        className="p-3 bg-[#f3f4f2] text-[#404942] hover:bg-[#e2e3e1] rounded-xl transition-colors cursor-pointer"
                        title="Call Customer"
                      >
                        <Phone className="w-4 h-4" />
                      </a>

                      <Link
                        href="/driver/tracking-update"
                        className="px-4 py-3 bg-[#004527] text-white rounded-xl text-xs font-bold hover:bg-[#1b5e3b] transition-colors flex items-center gap-1.5"
                      >
                        Update Log <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

      </main>

      {/* Mobile Bottom Navigation Shell */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#bfc9bf]/30 shadow-lg h-16 flex items-center justify-around z-50">
        <Link href="/driver/deliveries" className="flex flex-col items-center gap-1 text-[#004527]">
          <Compass className="w-5 h-5" />
          <span className="text-[10px] font-bold">Route</span>
        </Link>
        <Link href="/delivery-assignment" className="flex flex-col items-center gap-1 text-[#707971]">
          <History className="w-5 h-5" />
          <span className="text-[10px] font-medium">History</span>
        </Link>
        <Link href="/admin/reports" className="flex flex-col items-center gap-1 text-[#707971]">
          <MessageSquare className="w-5 h-5" />
          <span className="text-[10px] font-medium">Support</span>
        </Link>
        <Link href="/admin" className="flex flex-col items-center gap-1 text-[#707971]">
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-medium">Admin</span>
        </Link>
      </nav>

    </div>
  );
}
