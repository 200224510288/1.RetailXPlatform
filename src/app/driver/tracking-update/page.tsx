'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Navigation,
  CheckCircle2,
  Camera,
  FileCheck,
  Thermometer,
  ShieldCheck,
  ArrowLeft
} from 'lucide-react';

export default function DriverTrackingUpdatePage() {
  const [orderId, setOrderId] = useState('#ORD-9921');
  const [customerName, setCustomerName] = useState('Elena Rodriguez');
  const [notes, setNotes] = useState('Left insulated tote at front doorstep as requested. Cold-chain seal intact.');
  const [photoUploaded, setPhotoUploaded] = useState(false);

  const handleSubmitProof = () => {
    alert(`Proof of Delivery submitted for ${orderId}! Status updated to Delivered.`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Header Bar */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <Link href="/driver/deliveries" className="p-2 hover:bg-[#f3f4f2] rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-[#004527]" />
          </Link>
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Delivery Confirmation & Proof Log</h2>
        </div>
      </header>

      {/* Main Form */}
      <div className="max-w-3xl mx-auto px-6 lg:px-12 mt-8 space-y-6">
        
        <div className="bg-white p-8 rounded-xl border border-[#bfc9bf]/40 shadow-xs space-y-6">
          <div className="flex justify-between items-start pb-4 border-b border-[#bfc9bf]/30">
            <div>
              <span className="font-mono text-xs font-bold text-[#004527]">{orderId}</span>
              <h3 className="text-xl font-extrabold text-[#191c1b]">{customerName}</h3>
              <p className="text-xs text-[#707971]">742 Evergreen Terrace, Springfield</p>
            </div>
            <span className="px-3 py-1 bg-[#b9f474] text-[#0f2000] rounded-full text-xs font-bold font-mono">
              Temp: 2.8°C
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#191c1b] block mb-2">Delivery Notes / Handover Location</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full p-3 rounded-xl border border-[#bfc9bf]/50 bg-[#f9faf8] text-xs focus:ring-2 focus:ring-[#004527]/20 focus:border-[#004527] outline-none"
              ></textarea>
            </div>

            <div>
              <label className="text-xs font-bold text-[#191c1b] block mb-2">Proof of Delivery Photo</label>
              <div
                onClick={() => setPhotoUploaded(!photoUploaded)}
                className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  photoUploaded ? 'border-[#004527] bg-[#aef2c4]/20' : 'border-[#bfc9bf] hover:bg-[#f3f4f2]'
                }`}
              >
                <Camera className={`w-8 h-8 mb-2 ${photoUploaded ? 'text-[#004527]' : 'text-[#707971]'}`} />
                <span className="text-xs font-bold text-[#191c1b]">
                  {photoUploaded ? '✓ Delivery Photo Attached' : 'Tap to Take Photo or Attach File'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmitProof}
            className="w-full py-4 bg-[#004527] text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-[#1b5e3b] transition-all shadow-xs cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-[#aef2c4]" />
            SUBMIT PROOF OF DELIVERY
          </button>
        </div>

      </div>
    </div>
  );
}
