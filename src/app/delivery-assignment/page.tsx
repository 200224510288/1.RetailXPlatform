'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Truck,
  MapPin,
  Users,
  Navigation,
  Sparkles,
  CheckCircle,
  Clock,
  Layers,
  Thermometer,
  ShieldCheck,
  UserPlus,
  Bell,
  Search,
  Filter
} from 'lucide-react';

const liveQueue = [
  { id: 'ORD-9021', customer: 'Sarah Jenkins', destination: '742 Evergreen Terrace, Sector 4', items: '5 Items (3.8kg)', status: 'Pending', tempReq: '1°C - 3°C', time: '10:15 AM' },
  { id: 'ORD-9022', customer: 'Alexander Wright', destination: '128 Pinecrest Blvd, Sector 4', items: '8 Items (5.2kg)', status: 'Cold-Storage', tempReq: '2°C - 4°C', time: '10:22 AM' },
  { id: 'ORD-9023', customer: 'Emily Watson', destination: '901 Maple Street, Sector 2', items: '3 Items (2.1kg)', status: 'Pending', tempReq: 'Ambient', time: '10:30 AM' },
];

const couriers = [
  { id: 'CR-101', name: 'Carlos Rivera', vehicle: 'Refrigerated EV Van #04', tempStatus: '2.8°C Optimal', capacity: '4 / 12 Orders', status: 'Active Dispatch' },
  { id: 'CR-105', name: 'Elena Rodriguez', vehicle: 'Insulated E-Cargo Bike #09', tempStatus: '3.1°C Optimal', capacity: '8 / 8 Orders (Full)', status: 'In Route' },
  { id: 'CR-108', name: 'Marcus Thorne', vehicle: 'Refrigerated EV Van #11', tempStatus: '2.4°C Optimal', capacity: '1 / 12 Orders', status: 'Available' },
];

const systemEvents = [
  { id: 'EVT-441', title: 'Batch #ORD-9021 staged at Micro-Hub #04', time: '2m ago', type: 'Staging' },
  { id: 'EVT-440', title: 'Courier Elena Rodriguez logged arrival at Sector 2', time: '8m ago', type: 'GPS Update' },
  { id: 'EVT-439', title: 'Cold-chain seal SRX-882 validated on Van #04', time: '14m ago', type: 'Telemetry' },
];

export default function DeliveryAssignmentPage() {
  const [activeTab, setActiveTab] = useState('Pending');
  const [selectedCourier, setSelectedCourier] = useState(couriers[0]);
  const [selectedOrderId, setSelectedOrderId] = useState('ORD-9021');

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Bar Header */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Fleet Dispatch & Route Optimizer</h2>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => alert(`Assigned Order ${selectedOrderId} to ${selectedCourier.name}!`)}
            className="px-5 py-2.5 bg-[#004527] text-white font-bold text-xs rounded-xl shadow-xs hover:bg-[#1b5e3b] transition-all flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#aef2c4]" /> Assign Courier ({selectedCourier.name})
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 space-y-8">

        {/* 3-Column Layout: Live Order Queue | Active Couriers | System Events */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Column 1: Live Order Queue */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-[#bfc9bf]/40 shadow-xs">
              <h2 className="text-base font-extrabold text-[#004527]">Live Order Queue</h2>
              
              <div className="flex rounded-lg bg-[#f3f4f2] p-1 text-xs font-bold">
                {['Pending', 'Cold-Storage', 'Dispatched'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                      activeTab === tab ? 'bg-[#004527] text-white' : 'text-[#404942]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {liveQueue.map((order) => {
                const isSelected = order.id === selectedOrderId;
                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#004527] text-white border-[#004527] shadow-xs'
                        : 'bg-white text-[#191c1b] border-[#bfc9bf]/40 hover:border-[#004527]/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`font-mono text-xs font-bold ${isSelected ? 'text-[#aef2c4]' : 'text-[#004527]'}`}>
                        {order.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-[#1b5e3b] text-[#aef2c4]' : 'bg-[#f3f4f2] text-[#404942]'
                      }`}>
                        {order.time}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm">{order.customer}</h4>
                    <p className={`text-xs flex items-center gap-1 my-1 ${isSelected ? 'text-slate-200' : 'text-[#707971]'}`}>
                      <MapPin className="w-3.5 h-3.5 text-[#aef2c4]" /> {order.destination}
                    </p>

                    <div className="flex justify-between items-center text-xs pt-2 border-t border-current/10 font-medium">
                      <span>{order.items}</span>
                      <span className="font-mono">{order.tempReq}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 2: Active Couriers */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-4 rounded-xl border border-[#bfc9bf]/40 shadow-xs flex justify-between items-center">
              <h2 className="text-base font-extrabold text-[#004527]">Active Couriers</h2>
              <span className="text-xs font-bold text-[#004527] bg-[#aef2c4] px-2.5 py-0.5 rounded-full">3 Online</span>
            </div>

            <div className="space-y-3">
              {couriers.map((cour) => {
                const isSelected = cour.id === selectedCourier.id;
                return (
                  <div
                    key={cour.id}
                    onClick={() => setSelectedCourier(cour)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-[#004527] ring-2 ring-[#004527]/20 shadow-xs'
                        : 'bg-white border-[#bfc9bf]/40 hover:border-[#004527]/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-sm text-[#004527]">{cour.name}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-[#aef2c4] text-[#0f2000] rounded-full">
                        {cour.status}
                      </span>
                    </div>

                    <p className="text-xs text-[#707971] mb-2">{cour.vehicle}</p>

                    <div className="flex justify-between items-center text-xs font-mono pt-2 border-t border-[#bfc9bf]/20">
                      <span className="text-[#004527] font-bold">{cour.tempStatus}</span>
                      <span className="text-[#404942] font-semibold">{cour.capacity}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 3: System Events */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white p-4 rounded-xl border border-[#bfc9bf]/40 shadow-xs flex justify-between items-center">
              <h2 className="text-base font-extrabold text-[#004527]">System Events</h2>
              <Bell className="w-4 h-4 text-[#004527]" />
            </div>

            <div className="space-y-3">
              {systemEvents.map((evt) => (
                <div key={evt.id} className="p-3.5 rounded-xl bg-white border border-[#bfc9bf]/30 text-xs space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-mono text-[#707971]">
                    <span>{evt.id}</span>
                    <span>{evt.time}</span>
                  </div>
                  <p className="font-semibold text-[#191c1b]">{evt.title}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
