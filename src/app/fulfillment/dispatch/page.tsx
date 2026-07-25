'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Truck,
  PackageCheck,
  CheckCircle2,
  Clock,
  UserPlus,
  MapPin,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

const stagingQueue = [
  { id: 'ORD-9021', customer: 'Sarah Jenkins', toteId: 'TOTE-4491', status: 'Staged at Bin S-01', tempLog: '2.1°C', driver: 'Carlos Rivera (EV Van #04)' },
  { id: 'ORD-9022', customer: 'Alexander Wright', toteId: 'TOTE-4492', status: 'Staged at Bin S-02', tempLog: '1.8°C', driver: 'Elena Rodriguez (Cargo Bike #09)' },
  { id: 'ORD-9023', customer: 'Emily Watson', toteId: 'TOTE-4495', status: 'Packing Verification', tempLog: 'Ambient', driver: 'Unassigned' },
];

export default function FulfillmentDispatchStagingPage() {
  const [queue, setQueue] = useState(stagingQueue);

  const handleHandover = (id: string) => {
    alert(`Handed over Order ${id} to driver dispatch!`);
    setQueue(queue.filter(q => q.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Bar Header */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Fulfillment Staging & Courier Handover</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[#b9f474] text-[#0f2000] rounded-full text-xs font-bold shadow-xs">
            <Truck className="w-4 h-4 text-[#0f2000]" />
            <span>Staging Zone #04 Ready</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 space-y-6">
        
        <div className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs p-6">
          <h3 className="text-xl font-extrabold text-[#004527] mb-4">Staged Insulated Totes Ready for Driver Pickup</h3>
          <p className="text-xs text-[#707971] mb-6">
            Verify IoT cold-chain seal before handing over totes to courier drivers.
          </p>

          <div className="space-y-4">
            {queue.map((item) => (
              <div key={item.id} className="p-5 rounded-xl border border-[#bfc9bf]/30 bg-[#f9faf8] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[#004527]">{item.id}</span>
                    <span className="px-2.5 py-0.5 bg-[#004527]/10 text-[#004527] rounded-md font-mono text-xs font-bold">
                      {item.toteId}
                    </span>
                    <span className="px-2.5 py-0.5 bg-[#b9f474] text-[#0f2000] rounded-full text-[10px] font-bold">
                      {item.tempLog}
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-[#191c1b]">{item.customer}</h4>
                  <p className="text-xs text-[#707971]">Assigned Courier: <strong className="text-[#004527]">{item.driver}</strong></p>
                </div>

                <button
                  onClick={() => handleHandover(item.id)}
                  className="px-5 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-bold hover:bg-[#1b5e3b] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#aef2c4]" />
                  Validate & Handover
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
