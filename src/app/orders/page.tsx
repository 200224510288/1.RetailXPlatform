'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Truck,
  Package,
  MapPin,
  Clock,
  Thermometer,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  ChevronRight,
  Sparkles,
  ArrowLeft
} from 'lucide-react';

const activeOrder = {
  orderId: 'SRX-99824',
  placedAt: 'Today, 10:15 AM',
  estimatedDelivery: '10:45 AM (In 12 minutes)',
  status: 'In Transit',
  freshnessGuarantee: '100% Verified',
  driver: {
    name: 'Carlos Rivera',
    rating: 4.95,
    vehicle: 'EV Insulated Van #4',
    phone: '+1 (555) 901-2345',
    currentTemp: '3.1°C',
    humidity: '84%'
  },
  timeline: [
    { step: 'Order Placed & Verified', time: '10:15 AM', completed: true },
    { step: 'Micro-Hub Cold Packing', time: '10:22 AM', completed: true },
    { step: 'Out for Cold-Chain Transit', time: '10:32 AM', completed: true },
    { step: 'Arriving at Destination', time: 'Est. 10:45 AM', completed: false }
  ],
  items: [
    {
      name: 'Organic Hass Avocados (Pack of 4)',
      quantity: 2,
      price: 12.98,
      freshness: 98,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDFfrvGQnNr_8XJqXhW0Jlv1Fwab0DrOdz4-U54jXzetAIDPl8FJ0bxXWYEVqxpFtN2aYnujPFCXna-gRG7mcpa6N72vPrbWq8tZjtZUrAiJ5u7p86XPDqTaJ69J3ncgk65Ys9u720WW8dhVCaBhOZfjDXtpFu5MG2FlppdZglOmzFMEmGWCaMBCpCf_KQ1XOucABmXigHjE9m8lSA9klVUY0Drbv95O0O1Ig6Ixas5KSjxU4OCM3Z4ooaOaTuNouqUtLB7SBxzDB6N'
    },
    {
      name: 'Farm Fresh Organic Strawberries',
      quantity: 1,
      price: 4.99,
      freshness: 99,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBw_PVuTZWXjNunTPnhgFXyeCCllk-UTBJLS_tSBbIGeS6un-Je03iplJ871q2UpUYWcvOVcNdx8vmQtDFFkeoeHyT0gqO2ouNjYUq9XCjK-OZWdK5EyAMu3LU96MDQJbwSjxPUcCQhaU5hsqJ96Sk4UCZUmVJGfuqldhpayASKge0txZjw5JHa5rpxDiJBqOp_H1qf6mqVVyFcWxSFmSYO_Tn7enVtUmV444oXrcSSuaLwXKAKcLEGCzOo0LwqsC5XktwAL3x1wOqS'
    }
  ]
};

const pastOrders = [
  {
    orderId: 'SRX-98412',
    date: 'July 22, 2026',
    total: 24.47,
    itemsCount: 4,
    status: 'Delivered (3.4°C Logged)'
  },
  {
    orderId: 'SRX-97105',
    date: 'July 18, 2026',
    total: 18.90,
    itemsCount: 3,
    status: 'Delivered (2.9°C Logged)'
  }
];

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<'live' | 'past'>('live');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f4c5c] tracking-tight flex items-center gap-3">
            <Truck className="w-8 h-8 text-[#3a86ff]" /> Live Orders & Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time IoT temperature telemetry and driver dispatch status
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            onClick={() => setActiveTab('live')}
            className={`py-2 px-5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'live'
                ? 'bg-[#0f4c5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Tracking (1)
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`py-2 px-5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'past'
                ? 'bg-[#0f4c5c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Past Orders ({pastOrders.length})
          </button>
        </div>
      </div>

      {activeTab === 'live' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Status & Map Box */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Order Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
              
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Order Number</span>
                  <h3 className="text-2xl font-black text-[#0f4c5c]">{activeOrder.orderId}</h3>
                </div>
                <div className="text-right">
                  <span className="bg-emerald-500/15 text-emerald-700 text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 border border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    {activeOrder.status}
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    ETA: {activeOrder.estimatedDelivery}
                  </span>
                </div>
              </div>

              {/* Live Tracking Map Simulation */}
              <div className="relative aspect-21/9 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 p-6 text-white flex flex-col justify-between">
                {/* Simulated Map Background */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
                
                <div className="relative z-10 flex justify-between items-start">
                  <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-mono">
                    <span className="text-emerald-400 font-bold">GPS ACTIVE:</span> 37.7749° N, 122.4194° W
                  </div>

                  <div className="bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                    <Thermometer className="w-3.5 h-3.5" /> Fleet Temp: {activeOrder.driver.currentTemp}
                  </div>
                </div>

                {/* Dispatch Progress Visual Bar */}
                <div className="relative z-10 space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>Central Micro-Hub</span>
                    <span className="text-emerald-400 font-bold">Your Delivery Address (0.4 mi away)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                    <div className="h-full bg-gradient-to-r from-blue-500 via-teal-400 to-emerald-400 rounded-full w-3/4 animate-pulse"></div>
                  </div>
                </div>
              </div>

              {/* Progress Steps Timeline */}
              <div className="space-y-4 pt-2">
                <h4 className="font-bold text-xs text-[#0f4c5c] uppercase tracking-wider">
                  Fulfillment & Transit Milestones
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {activeOrder.timeline.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border text-xs ${
                        item.completed
                          ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        {item.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Clock className="w-4 h-4 text-slate-400" />
                        )}
                        <span className="line-clamp-1">{item.step}</span>
                      </div>
                      <span className="text-[11px] block text-slate-500">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Order Items List */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-sm text-[#0f4c5c]">Items in this Shipment</h4>
              <div className="space-y-3">
                {activeOrder.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <img src={it.image} alt={it.name} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <h5 className="font-bold text-xs text-[#0f4c5c]">{it.name}</h5>
                        <span className="text-[11px] text-slate-500">Qty: {it.quantity}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-xs text-slate-800">${it.price.toFixed(2)}</span>
                      <span className="text-[10px] text-emerald-600 font-bold block">
                        {it.freshness}% Fresh Score
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Side: Driver & Telemetry Details */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Driver Profile */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-sm text-[#0f4c5c] border-b border-slate-100 pb-3">
                Assigned Delivery Courier
              </h4>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0f4c5c] to-[#3a86ff] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  CR
                </div>
                <div>
                  <h5 className="font-bold text-sm text-slate-900">{activeOrder.driver.name}</h5>
                  <span className="text-xs text-slate-500 font-medium">★ {activeOrder.driver.rating} Courier Rating</span>
                  <span className="text-[11px] text-slate-400 block">{activeOrder.driver.vehicle}</span>
                </div>
              </div>

              <div className="pt-2">
                <button className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-[#0f4c5c] rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors">
                  <PhoneCall className="w-4 h-4" /> Call Driver ({activeOrder.driver.phone})
                </button>
              </div>
            </div>

            {/* IoT Telemetry Box */}
            <div className="bg-gradient-to-br from-[#0f4c5c] to-[#115d70] text-white rounded-3xl p-6 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-300">
                  Live IoT Sensor Log
                </h4>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                  <span className="text-[10px] text-slate-300 block">Compartment Temp</span>
                  <strong className="text-xl font-black text-white">{activeOrder.driver.currentTemp}</strong>
                  <span className="text-[9px] text-emerald-400 block font-semibold">Target: 2°C - 5°C</span>
                </div>

                <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                  <span className="text-[10px] text-slate-300 block">Relative Humidity</span>
                  <strong className="text-xl font-black text-white">{activeOrder.driver.humidity}</strong>
                  <span className="text-[9px] text-emerald-400 block font-semibold">Optimal Range</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-200 leading-tight">
                Our IoT telemetry guarantees zero temperature spikes during the entire trip.
              </p>
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-bold text-[#0f4c5c] mb-4">Past Order History</h3>
          <div className="space-y-3">
            {pastOrders.map((ord) => (
              <div
                key={ord.orderId}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200/60"
              >
                <div>
                  <span className="font-bold text-sm text-[#0f4c5c] block">{ord.orderId}</span>
                  <span className="text-xs text-slate-500">{ord.date} • {ord.itemsCount} items</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-sm text-slate-900 block">${ord.total.toFixed(2)}</span>
                  <span className="text-[11px] text-emerald-600 font-semibold">{ord.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
