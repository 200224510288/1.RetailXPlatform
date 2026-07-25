'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  PackageCheck,
  Thermometer,
  Boxes,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Barcode,
  Check,
  Info,
  Sun,
  ShieldCheck,
  ScanLine,
  X
} from 'lucide-react';

const coldItemsData = [
  {
    id: 'YOG-772-B',
    name: 'Organic Greek Yogurt - Plain',
    weight: '500g',
    qty: 'x2',
    img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=300&auto=format&fit=crop&q=80',
    tag: 'COLD',
    expiry: '14 Oct',
    checked: false
  },
  {
    id: 'FSH-441-S',
    name: 'Wild Atlantic Salmon Fillet',
    weight: '250g',
    qty: 'x1',
    img: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=300&auto=format&fit=crop&q=80',
    tag: 'COLD',
    expiry: 'Fresh Pack',
    checked: false
  }
];

const ambientItemsData = [
  {
    id: 'OIL-990-V',
    name: 'Cold-Pressed Extra Virgin Olive Oil',
    weight: '750ml',
    qty: 'x1',
    img: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&auto=format&fit=crop&q=80',
    tag: 'AMBIENT',
    checked: false
  }
];

export default function OrderFulfillmentPage() {
  const [coldItems, setColdItems] = useState(coldItemsData);
  const [ambientItems, setAmbientItems] = useState(ambientItemsData);
  const [showModal, setShowModal] = useState(false);
  const [activeItemForModal, setActiveItemForModal] = useState<string | null>(null);

  const toggleColdItem = (id: string) => {
    const updated = coldItems.map(item => {
      if (item.id === id) {
        const nextState = !item.checked;
        if (nextState) {
          setActiveItemForModal(item.name);
          setShowModal(true);
        }
        return { ...item, checked: nextState };
      }
      return item;
    });
    setColdItems(updated);
  };

  const toggleAmbientItem = (id: string) => {
    setAmbientItems(ambientItems.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const coldCheckedCount = coldItems.filter(i => i.checked).length;
  const ambientCheckedCount = ambientItems.filter(i => i.checked).length;
  const totalChecked = coldCheckedCount + ambientCheckedCount;
  const totalItemsCount = 3;

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Header & Breadcrumbs */}
      <header className="bg-white border-b border-[#bfc9bf]/30 px-6 lg:px-12 py-6 sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <nav className="flex items-center gap-2 text-xs font-bold text-[#707971] mb-2">
              <Link href="/admin" className="hover:text-[#004527] transition-colors">Orders</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#191c1b]">Order #SRX-8942-F</span>
            </nav>
            <h1 className="text-2xl font-extrabold text-[#004527] tracking-tight">Packing & Fulfillment Station</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-[#707971]">Station 04 • Micro-Hub Central</p>
              <p className="text-sm font-extrabold text-[#004527]">Fulfillment Agent: Marcus Vance</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#f3f4f2] border border-[#bfc9bf]/40 flex items-center justify-center text-[#004527] shadow-xs">
              <Barcode className="w-6 h-6" />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 space-y-8">
        
        {/* Fulfillment Progress Stepper */}
        <div className="mb-8 flex items-center justify-between max-w-4xl mx-auto relative px-4">
          <div className="absolute top-1/2 left-0 w-full h-[2px] bg-[#e2e3e1] -z-10 -translate-y-1/2"></div>
          <div className="absolute top-1/2 left-0 w-[50%] h-[2px] bg-[#004527] -z-10 -translate-y-1/2 transition-all duration-500"></div>

          {/* Step 1 */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#004527] text-white flex items-center justify-center font-bold shadow-xs">
              <Check className="w-5 h-5 text-[#aef2c4]" />
            </div>
            <span className="text-xs font-bold text-[#004527]">Picking</span>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#1b5e3b] text-white flex items-center justify-center font-bold ring-4 ring-[#aef2c4]/50 shadow-xs">
              <PackageCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-bold text-[#004527]">Packing</span>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#e2e3e1] border-2 border-[#bfc9bf] text-[#707971] flex items-center justify-center font-bold text-sm">
              3
            </div>
            <span className="text-xs font-bold text-[#707971]">Quality Check</span>
          </div>

          {/* Step 4 */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#e2e3e1] border-2 border-[#bfc9bf] text-[#707971] flex items-center justify-center font-bold text-sm">
              4
            </div>
            <span className="text-xs font-bold text-[#707971]">Labeling</span>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Items Checklist (Left Column) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Cold Storage Section */}
            <section className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
              <div className="bg-blue-50/70 px-6 py-4 flex items-center justify-between border-b border-[#bfc9bf]/30">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg text-blue-700">
                    <Thermometer className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#191c1b]">Cold Storage Items</h2>
                    <span className="text-xs font-bold text-blue-800">Refrigerated Pouch • 2 Items</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-900 bg-blue-100 px-3 py-1.5 rounded-full">
                  <Thermometer className="w-3.5 h-3.5" /> Target: &lt; 4°C
                </div>
              </div>

              <div className="divide-y divide-[#bfc9bf]/20">
                {coldItems.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:bg-[#f9faf8] transition-colors">
                    <div className="relative w-24 h-24 rounded-xl bg-slate-100 border border-[#bfc9bf]/30 overflow-hidden flex-shrink-0">
                      <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                      <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-blue-600 text-white rounded text-[9px] font-bold">
                        {item.tag}
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-base font-bold text-[#191c1b]">{item.name}</h3>
                          <p className="text-xs font-mono text-[#707971]">{item.weight} • SKU: {item.id}</p>
                        </div>
                        <span className="text-xl font-black text-[#004527] font-mono">{item.qty}</span>
                      </div>

                      <div className="flex flex-wrap gap-4 items-center pt-1">
                        <label className="flex items-center gap-2.5 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleColdItem(item.id)}
                            className="w-5 h-5 rounded border-[#bfc9bf] text-[#004527] focus:ring-[#004527] transition-all cursor-pointer"
                          />
                          <span className="text-xs font-bold text-[#404942] group-hover:text-[#004527]">
                            Freshness Check (Exp: {item.expiry})
                          </span>
                        </label>

                        <button
                          onClick={() => {
                            toggleColdItem(item.id);
                            alert(`Barcode scanned for ${item.name}`);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f3f4f2] border border-[#bfc9bf]/50 rounded-lg text-xs font-bold text-[#404942] hover:bg-[#e2e3e1] transition-all cursor-pointer"
                        >
                          <ScanLine className="w-3.5 h-3.5" />
                          Scan Barcode
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Ambient Storage Section */}
            <section className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
              <div className="bg-[#f3f4f2] px-6 py-4 flex items-center justify-between border-b border-[#bfc9bf]/30">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-800">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#191c1b]">Ambient Storage Items</h2>
                    <span className="text-xs font-bold text-[#707971]">Standard Packaging • 1 Item</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#404942]">
                  Zone: A-14
                </div>
              </div>

              <div className="divide-y divide-[#bfc9bf]/20">
                {ambientItems.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:bg-[#f9faf8] transition-colors">
                    <div className="relative w-24 h-24 rounded-xl bg-slate-100 border border-[#bfc9bf]/30 overflow-hidden flex-shrink-0">
                      <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-base font-bold text-[#191c1b]">{item.name}</h3>
                          <p className="text-xs font-mono text-[#707971]">{item.weight} • SKU: {item.id}</p>
                        </div>
                        <span className="text-xl font-black text-[#004527] font-mono">{item.qty}</span>
                      </div>

                      <div className="flex flex-wrap gap-4 items-center pt-1">
                        <label className="flex items-center gap-2.5 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleAmbientItem(item.id)}
                            className="w-5 h-5 rounded border-[#bfc9bf] text-[#004527] focus:ring-[#004527] transition-all cursor-pointer"
                          />
                          <span className="text-xs font-bold text-[#404942] group-hover:text-[#004527]">
                            Glass Integrity & Seal Check
                          </span>
                        </label>

                        <button
                          onClick={() => {
                            toggleAmbientItem(item.id);
                            alert(`Barcode scanned for ${item.name}`);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f3f4f2] border border-[#bfc9bf]/50 rounded-lg text-xs font-bold text-[#404942] hover:bg-[#e2e3e1] transition-all cursor-pointer"
                        >
                          <ScanLine className="w-3.5 h-3.5" />
                          Scan Barcode
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* Right Column: Scanning Simulation & Packing Summary */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Scanning Station Simulation Box */}
            <div className="bg-[#191c1b] text-white rounded-xl p-6 shadow-md relative overflow-hidden flex flex-col justify-between border border-slate-800">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold text-[#bfc9bf] tracking-widest">Scanning Station</span>
                  <span className="px-2 py-0.5 bg-[#b9f474]/20 border border-[#b9f474] text-[#b9f474] rounded text-[10px] font-bold">READY</span>
                </div>
                <h4 className="text-lg font-bold tracking-tight mb-1">Scan Package or Item</h4>
                <p className="text-xs text-[#bfc9bf]">Position barcode within the frame below to verify.</p>
              </div>

              {/* Viewfinder */}
              <div className="my-6 relative border-2 border-white/20 rounded-lg h-36 flex items-center justify-center overflow-hidden bg-black/60">
                <div className="scanner-line"></div>
                <QrCode className="w-16 h-16 text-white/20 animate-pulse" />
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#b9f474]"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#b9f474]"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#b9f474]"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#b9f474]"></div>
              </div>

              <button
                onClick={() => {
                  const input = prompt('Enter SKU barcode manually:');
                  if (input) alert(`SKU ${input} validated!`);
                }}
                className="w-full py-3 bg-[#ffa454] text-[#713b00] rounded-lg font-extrabold text-xs hover:bg-[#ffb77d] transition-all cursor-pointer"
              >
                MANUAL SKU ENTRY
              </button>
            </div>

            {/* Packing Stats Card */}
            <div className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs p-6 space-y-6">
              <h4 className="text-base font-bold text-[#191c1b]">Packing Stats</h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[#f3f4f2] rounded-lg text-xs">
                  <span className="text-[#707971] font-bold">Packed Items</span>
                  <span className="font-mono font-extrabold text-lg text-[#004527]">{totalChecked} / {totalItemsCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#f3f4f2] rounded-lg text-xs">
                  <span className="text-[#707971] font-bold">Packaging Type</span>
                  <span className="font-bold text-[#191c1b]">Standard Insulated Box</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#f3f4f2] rounded-lg text-xs">
                  <span className="text-[#707971] font-bold">Estimated Weight</span>
                  <span className="font-bold text-[#191c1b]">2.45 kg</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  disabled={totalChecked < totalItemsCount}
                  onClick={() => alert('COMPLETE PACKING: Order #SRX-8942-F packed successfully & assigned to driver dispatch!')}
                  className={`w-full py-3.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all shadow-xs ${
                    totalChecked === totalItemsCount
                      ? 'bg-[#004527] hover:bg-[#1b5e3b] text-white cursor-pointer'
                      : 'bg-[#e2e3e1] text-[#707971] cursor-not-allowed'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  COMPLETE PACKING
                </button>

                <button
                  onClick={() => alert('Reported missing item to warehouse lead.')}
                  className="w-full py-3 bg-white text-[#ba1a1a] border border-[#ba1a1a]/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#ffdad6]/40 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  REPORT MISSING ITEM
                </button>
              </div>

              <div className="pt-4 border-t border-[#bfc9bf]/30">
                <div className="flex items-start gap-2.5 p-3 bg-[#b9f474]/20 rounded-lg text-xs text-[#264400]">
                  <Info className="w-4 h-4 flex-shrink-0 text-[#264400] mt-0.5" />
                  <p className="font-medium">
                    Customer requested "Minimal Plastic" packaging. Use paper-based buffers where possible.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Freshness Prompt Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-6">
            <div className="w-16 h-16 bg-[#004527]/10 rounded-full flex items-center justify-center mx-auto text-[#004527]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-[#191c1b]">Freshness Verification</h3>
              <p className="text-xs text-[#404942]">
                Please confirm <strong>{activeItemForModal}</strong> has a remaining shelf life of at least 7 days and the cold-seal is intact.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 bg-[#f3f4f2] text-[#404942] rounded-xl text-xs font-bold hover:bg-[#e2e3e1] transition-all cursor-pointer"
              >
                DENY (REJECT)
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 bg-[#004527] text-white rounded-xl text-xs font-bold hover:bg-[#1b5e3b] transition-all cursor-pointer shadow-xs"
              >
                CONFIRM FRESH
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
