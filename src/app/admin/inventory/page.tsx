'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Boxes,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  Thermometer,
  Sparkles,
  ArrowLeft,
  Plus,
  Download
} from 'lucide-react';

const inventoryData = [
  { id: 'SKU-8820', name: 'Organic Hass Avocados', category: 'Organic Produce', stock: 142, minThreshold: 50, hub: 'Central Micro-Hub #01', shelfLifeHours: 72, freshnessScore: 98, status: 'Optimal' },
  { id: 'SKU-8822', name: 'Farm Fresh Organic Strawberries', category: 'Organic Produce', stock: 24, minThreshold: 40, hub: 'Northside Micro-Hub #05', shelfLifeHours: 18, freshnessScore: 94, status: 'Low Stock' },
  { id: 'SKU-8825', name: 'Crisp Hydroponic Butter Lettuce', category: 'Organic Produce', stock: 88, minThreshold: 30, hub: 'Downtown Micro-Hub #02', shelfLifeHours: 48, freshnessScore: 97, status: 'Optimal' },
  { id: 'SKU-8829', name: 'Cold-Pressed Green Detox Juice', category: 'Cold-Pressed Juices', stock: 60, minThreshold: 20, hub: 'Central Micro-Hub #01', shelfLifeHours: 96, freshnessScore: 100, status: 'Optimal' },
  { id: 'SKU-8831', name: 'Artisanal Whole Grain Sourdough', category: 'Bakery', stock: 12, minThreshold: 25, hub: 'Eastside Micro-Hub #03', shelfLifeHours: 12, freshnessScore: 92, status: 'Reorder Urgently' },
  { id: 'SKU-8835', name: 'Pro13 Roasted Coffee Beans', category: 'Artisan Goods', stock: 210, minThreshold: 40, hub: 'Central Micro-Hub #01', shelfLifeHours: 720, freshnessScore: 100, status: 'Optimal' },
];

export default function InventoryManagementPage() {
  const [search, setSearch] = useState('');
  const [selectedHub, setSelectedHub] = useState('All Micro-Hubs');

  const filteredInventory = inventoryData.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f9faf8] text-[#191c1b] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Navigation */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#bfc9bf]/30">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#004527]/10 text-[#004527] text-xs font-bold mb-1.5">
              <Boxes className="w-3.5 h-3.5" /> Micro-Hub Stock Control
            </div>
            <h1 className="text-2xl font-extrabold text-[#004527] tracking-tight">Inventory Dashboard</h1>
            <p className="text-xs text-[#404942] mt-0.5 font-medium">
              Stock Inventory Management & Real-Time Cold-Chain Telemetry Status
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => alert('Exporting Inventory CSV...')}
              className="px-4 py-2 bg-white text-[#004527] font-bold text-xs rounded-xl border border-[#bfc9bf]/50 hover:bg-[#f3f4f2] transition-all flex items-center gap-2 shadow-xs"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button
              onClick={() => alert('Add Product modal opened')}
              className="px-4 py-2 bg-[#004527] text-white font-bold text-xs rounded-xl hover:bg-[#1b5e3b] transition-all flex items-center gap-2 shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#aef2c4]" /> Add Product
            </button>
          </div>
        </div>

        {/* 4 Stats Cards from Stitch admin_inventory.html */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Total Stock Units</span>
            <span className="text-3xl font-black text-[#004527] font-mono block">12,482</span>
            <p className="text-[11px] text-slate-500 font-medium">Across 14 active micro-hubs</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Cold-Chain Status</span>
            <span className="text-3xl font-black text-emerald-700 font-mono block">98.2%</span>
            <p className="text-[11px] text-emerald-700 font-bold">-1.2°C mean Variance</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Low Stock Warning</span>
            <span className="text-3xl font-black text-amber-600 font-mono block">142 Items</span>
            <p className="text-[11px] text-amber-700 font-bold">Auto-reorder queued</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Daily Produce Intake</span>
            <span className="text-3xl font-black text-[#004527] font-mono block">4.2 Tons</span>
            <p className="text-[11px] text-slate-500 font-medium">Verified farm partners</p>
          </div>
        </div>

        {/* Controls & Search */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Filter by SKU or Item Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-full text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#004527]/30"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 font-bold">Micro-Hub:</span>
            <select
              value={selectedHub}
              onChange={(e) => setSelectedHub(e.target.value)}
              className="px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-full text-xs text-slate-800 font-bold focus:outline-none"
            >
              <option>All Micro-Hubs</option>
              <option>Central Micro-Hub #01</option>
              <option>Downtown Micro-Hub #02</option>
              <option>Eastside Micro-Hub #03</option>
              <option>Northside Micro-Hub #05</option>
            </select>
          </div>
        </div>

        {/* Stock Inventory Table from Stitch */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[#f9faf8] text-[#004527] font-extrabold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">SKU & Item Name</th>
                  <th className="px-6 py-4">Micro-Hub Location</th>
                  <th className="px-6 py-4">Current Stock / Min</th>
                  <th className="px-6 py-4">Freshness Score</th>
                  <th className="px-6 py-4">Shelf-Life Remaining</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-[11px] text-[#004527] block">{item.id}</span>
                      <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-semibold">{item.hub}</td>
                    <td className="px-6 py-4">
                      <span className="font-extrabold text-slate-900">{item.stock} units</span>
                      <span className="text-[10px] text-slate-400 block">Min Threshold: {item.minThreshold}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-extrabold text-emerald-700 font-mono text-sm">{item.freshnessScore}%</span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold">{item.shelfLifeHours} Hours</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.status === 'Optimal'
                            ? 'bg-emerald-100 text-emerald-900'
                            : item.status === 'Low Stock'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => alert(`Reordered stock batch for ${item.name}`)}
                        className="px-3.5 py-1.5 bg-[#004527] hover:bg-[#1b5e3b] text-white text-[11px] font-extrabold rounded-xl transition-colors"
                      >
                        Restock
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
