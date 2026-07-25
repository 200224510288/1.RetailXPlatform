'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Boxes,
  Thermometer,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
  ScanLine,
  MapPin,
  RefreshCw,
  Clock
} from 'lucide-react';

const hubInventoryData = [
  { id: 'SKU-7701', name: 'Organic Greek Yogurt - Plain', category: 'Cold Storage (<4°C)', qty: 42, bin: 'Bin C-04', tempStatus: '2.1°C (Optimal)', exp: '14 Oct' },
  { id: 'SKU-7702', name: 'Wild Atlantic Salmon Fillet', category: 'Cold Storage (<2°C)', qty: 18, bin: 'Bin C-12', tempStatus: '1.4°C (Optimal)', exp: '11 Oct' },
  { id: 'SKU-8810', name: 'Cold-Pressed Extra Virgin Olive Oil', category: 'Ambient (Zone A)', qty: 65, bin: 'Bin A-08', tempStatus: 'Ambient', exp: '20 Nov' },
  { id: 'SKU-8812', name: 'Artisanal Whole Grain Sourdough Loaf', category: 'Ambient (Zone A)', qty: 24, bin: 'Bin A-02', tempStatus: 'Ambient', exp: '10 Oct' },
  { id: 'SKU-9905', name: 'Organic Hass Avocados (4-Pack)', category: 'Cold Storage (<5°C)', qty: 8, bin: 'Bin C-01', tempStatus: '3.8°C (Low Stock)', exp: '09 Oct' },
];

export default function StaffHubInventoryPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [inventory, setInventory] = useState(hubInventoryData);

  const filteredItems = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || item.id.toLowerCase().includes(search.toLowerCase()) || item.bin.toLowerCase().includes(search.toLowerCase());
    if (categoryFilter === 'All') return matchesSearch;
    if (categoryFilter === 'Cold Storage') return matchesSearch && item.category.includes('Cold');
    if (categoryFilter === 'Ambient') return matchesSearch && item.category.includes('Ambient');
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Bar Header */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Micro-Hub Stock & Bin Locations</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[#b9f474] text-[#0f2000] rounded-full text-xs font-bold shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-[#0f2000]" />
            <span>Station #04 Stock Sync Active</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 space-y-6">
        
        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-xl border border-[#bfc9bf]/40 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-[#f3f4f2] rounded-xl border border-[#bfc9bf]/40 w-full sm:w-80">
            <Search className="w-4 h-4 text-[#707971]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by SKU, item name or bin..."
              className="bg-transparent border-none outline-none text-xs w-full text-[#191c1b] placeholder-[#707971]"
            />
          </div>

          <div className="flex items-center gap-2">
            {['All', 'Cold Storage', 'Ambient'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  categoryFilter === cat ? 'bg-[#004527] text-white shadow-xs' : 'bg-[#f3f4f2] text-[#404942] hover:bg-[#e2e3e1]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Inventory List Table */}
        <div className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-[#bfc9bf]/30 flex justify-between items-center">
            <h3 className="text-xl font-extrabold text-[#004527]">Station Bin Inventory</h3>
            <span className="text-xs font-bold text-[#707971]">{filteredItems.length} SKUs Listed</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] text-[#707971] text-xs font-bold uppercase tracking-wider border-b border-[#bfc9bf]/30">
                  <th className="px-6 py-4">SKU & Item Name</th>
                  <th className="px-6 py-4">Bin Location</th>
                  <th className="px-6 py-4">Stock Level</th>
                  <th className="px-6 py-4">Cold-Chain Status</th>
                  <th className="px-6 py-4">Expiry Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bfc9bf]/20 text-xs font-medium">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f3f4f2]/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-[11px] text-[#004527] block">{item.id}</span>
                      <span className="font-bold text-sm text-[#191c1b]">{item.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-[#004527]/10 text-[#004527] rounded-lg font-bold font-mono text-xs">
                        {item.bin}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono font-extrabold text-sm text-[#191c1b]">
                      {item.qty} units
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-bold ${item.tempStatus.includes('Low') ? 'text-[#904d00]' : 'text-[#004527]'}`}>
                        {item.tempStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#707971] font-bold">{item.exp}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => alert(`Verified bin location for ${item.name}`)}
                        className="px-3 py-1.5 bg-[#004527] text-white rounded-lg text-xs font-bold hover:bg-[#1b5e3b] transition-all cursor-pointer"
                      >
                        Verify Bin
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
