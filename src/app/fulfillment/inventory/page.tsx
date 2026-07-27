'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import AuthGuard from '@/components/AuthGuard';
import {
  Boxes,
  Search,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Package,
  ChevronRight,
  MapPin,
  Edit3,
  Plus,
  X,
  ShieldCheck,
  PlusCircle,
  MinusCircle
} from 'lucide-react';

interface ProductItem {
  id?: string;
  product_id?: string;
  name?: string;
  category?: string;
  price?: number;
  stock?: number;
  stock_quantity?: number;
  bin_location?: string;
}

interface WarehouseLocation {
  location_id: string;
  name: string;
  zone: string;
  type: string;
  capacity: number;
  status: string;
  description?: string;
}

export default function StaffHubInventoryPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<string>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit Stock / Bin Modal State
  const [editingItem, setEditingItem] = useState<ProductItem | null>(null);
  const [editStock, setEditStock] = useState<number>(0);
  const [editBin, setEditBin] = useState<string>('');

  // Add Item Modal State
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Fresh Produce');
  const [newStock, setNewStock] = useState(50);
  const [newPrice, setNewPrice] = useState(4.99);
  const [newBin, setNewBin] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch live inventory stock & locations in parallel
  const fetchLiveInventory = async () => {
    setLoading(true);
    try {
      const [invRes, locRes] = await Promise.all([
        apiRequest<{ status: string; inventory?: ProductItem[]; products?: ProductItem[] }>('/inventory'),
        apiRequest<{ status: string; locations: WarehouseLocation[] }>('/locations').catch(() => null),
      ]);
      const items = invRes?.inventory || invRes?.products || [];
      if (Array.isArray(items) && items.length > 0) {
        setProducts(items);
      } else {
        const prodRes = await apiRequest<{ status: string; products: ProductItem[] }>('/products');
        if (prodRes && Array.isArray(prodRes.products)) setProducts(prodRes.products);
      }
      if (locRes && Array.isArray(locRes.locations)) setLocations(locRes.locations);
    } catch (err) {
      console.warn('Error fetching inventory data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveInventory();
  }, []);

  const categories = [
    'All',
    'Fresh Produce',
    'Dairy & Eggs',
    'Bakery & Pastry',
    'Beverages & Juices',
    'Pantry & Staples',
    'Snacks & Confectionery',
    'Frozen Foods',
    'Meat & Seafood',
    'General Grocery'
  ];

  const filteredItems = products.filter((item, idx) => {
    const pId = (item.id || item.product_id || '').toLowerCase();
    const pName = (item.name || '').toLowerCase();
    const realBin = (item.bin_location || '').trim();
    const isUnassigned = !realBin || realBin === 'UNASSIGNED' || realBin.toUpperCase() === 'PENDING';
    const binLoc = realBin.toLowerCase();
    let pCat = item.category || 'General Grocery';
    if (pCat === 'Organic Produce') pCat = 'Fresh Produce';

    const pStock = Number(item.stock_quantity || item.stock || 25);

    // Search filter - when actively searching, bypass all other filters
    const matchesSearch = pId.includes(search.toLowerCase()) || pName.includes(search.toLowerCase()) || binLoc.includes(search.toLowerCase());

    // If user is actively typing a search, only apply search filter
    if (search.trim()) return matchesSearch;

    // Category filter
    const matchesCategory = categoryFilter === 'All' || pCat === categoryFilter;

    // Stock level filter
    let matchesStock = true;
    if (stockFilter === 'IN_STOCK') matchesStock = pStock >= 10;
    if (stockFilter === 'LOW_STOCK') matchesStock = pStock < 10;

    // Zone filter
    let matchesZone = true;
    if (zoneFilter === 'UNASSIGNED') matchesZone = isUnassigned;
    if (zoneFilter === 'ZONE_A') matchesZone = !isUnassigned && (binLoc.includes('bin a') || binLoc.includes('a-'));
    if (zoneFilter === 'ZONE_B') matchesZone = !isUnassigned && (binLoc.includes('bin b') || binLoc.includes('b-'));
    if (zoneFilter === 'ZONE_C') matchesZone = !isUnassigned && (binLoc.includes('bin c') || binLoc.includes('c-'));
    if (zoneFilter === 'ZONE_D') matchesZone = !isUnassigned && (binLoc.includes('bin d') || binLoc.includes('d-'));

    return matchesCategory && matchesStock && matchesZone;
  });


  // Save Stock & Bin Location Update to DynamoDB
  const handleSaveStock = async () => {
    if (!editingItem) return;
    const pId = editingItem.id || editingItem.product_id;
    if (!pId) return;

    try {
      await apiRequest(`/inventory/${pId}/stock`, {
        method: 'PUT',
        body: JSON.stringify({
          stock: editStock,
          bin_location: editBin
        })
      });

      showToast(`✅ Stock updated for SKU ${pId}: ${editStock} units in ${editBin}`);
      setEditingItem(null);
      await fetchLiveInventory();
    } catch (err: any) {
      alert('Failed to update stock in DynamoDB: ' + (err.message || err));
    }
  };

  // Add New Stock Item
  const handleAddNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const skuId = `PRD-${Date.now().toString().slice(-4)}`;
    try {
      await apiRequest('/inventory', {
        method: 'POST',
        body: JSON.stringify({
          product_id: skuId,
          name: newName,
          category: newCategory,
          stock: Number(newStock),
          price: Number(newPrice),
          bin_location: newBin
        })
      });

      showToast(`🎉 New SKU ${skuId} (${newName}) created in inventory!`);
      setShowAddModal(false);
      setNewName('');
      await fetchLiveInventory();
    } catch (err: any) {
      alert('Error creating item: ' + (err.message || err));
    }
  };

  return (
    <AuthGuard requiredRole="WarehouseStaff">
      <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16 space-y-6">
        
        {/* Toast Banner */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-[100] bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl border border-emerald-500/30 flex items-center gap-3 text-xs font-bold animate-bounce">
            <CheckCircle2 className="w-4 h-4 text-[#aef2c4]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Navigation */}
        <header className="bg-white border-b border-slate-200 px-6 lg:px-12 py-5 sticky top-0 z-20 shadow-xs">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                <Link href="/fulfillment" className="hover:text-[#004527] transition-colors">Fulfillment Station</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-slate-900">Warehouse Inventory & Bin Locations</span>
              </div>
              <h1 className="text-2xl font-black text-[#004527] tracking-tight">
                Warehouse Stock & Bin Location Management
              </h1>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={fetchLiveInventory}
                className="px-4 py-2 bg-slate-100 text-[#004527] font-extrabold text-xs rounded-xl hover:bg-slate-200 transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Stock
              </button>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 text-emerald-900 rounded-xl text-xs font-bold border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-[#004527]" />
                <span>Central Inventory Ledger (Live)</span>
              </div>
            </div>

          </div>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-6">
          
          {/* Multi-Criterion Warehouse Filter Control Bar */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              
              {/* Search Bar */}
              <div className={`flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border w-full md:w-80 transition-colors ${search ? 'border-[#004527] bg-emerald-50/30' : 'border-slate-200'}`}>
                <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU, product name, or bin..."
                  className="bg-transparent border-none outline-none text-xs w-full text-slate-900 placeholder-slate-400 font-bold"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer flex-shrink-0"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {search && (
                <p className="text-[11px] text-[#004527] font-bold md:hidden">
                  Showing all matches - filters paused
                </p>
              )}

              {/* Multi-Filter Dropdowns */}
              <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
                {/* Category Dropdown */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500 hidden sm:inline">Category:</span>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-[#004527] focus:outline-none focus:border-[#004527] cursor-pointer"
                  >
                    <option value="All">All Product Categories</option>
                    {categories.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stock Level Filter */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500 hidden sm:inline">Stock Status:</span>
                  <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value)}
                    className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-[#004527] focus:outline-none focus:border-[#004527] cursor-pointer"
                  >
                    <option value="ALL">All Stock Levels</option>
                    <option value="IN_STOCK">In Stock (&ge; 10 units)</option>
                    <option value="LOW_STOCK">Low Stock (&lt; 10 units)</option>
                  </select>
                </div>

                {/* Bin Zone Filter */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500 hidden sm:inline">Zone:</span>
                  <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-[#004527] focus:outline-none focus:border-[#004527] cursor-pointer"
                  >
                    <option value="ALL">All Warehouse Locations</option>
                    <option value="UNASSIGNED">⚠️ Unallocated (Pending Staff)</option>
                    <option value="ZONE_A">Zone A (Bin A-*)</option>
                    <option value="ZONE_B">Zone B (Bin B-*)</option>
                    <option value="ZONE_C">Zone C (Bin C-*)</option>
                  </select>
                </div>


                {/* Reset Filters Button - always visible when any filter is active */}
                {(search || categoryFilter !== 'All' || stockFilter !== 'ALL' || zoneFilter !== 'ALL') && (
                  <button
                    onClick={() => {
                      setSearch('');
                      setCategoryFilter('All');
                      setStockFilter('ALL');
                      setZoneFilter('ALL');
                    }}
                    className="px-3 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl text-xs font-extrabold transition-all cursor-pointer border border-red-200 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Reset All
                  </button>
                )}
              </div>

            </div>
          </div>


          {/* Inventory Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base font-extrabold text-[#004527]">Warehouse Stock Ledger</h3>
                <p className="text-xs text-slate-400 font-mono">Synced directly with DynamoDB table smartretailx-inventory</p>
              </div>
              <span className="text-xs font-extrabold px-3 py-1 bg-slate-200 text-slate-700 rounded-full font-mono">
                {filteredItems.length} Active SKUs
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 text-slate-500 text-[11px] font-extrabold uppercase tracking-wider border-b border-slate-200">
                    <th className="px-6 py-3.5">SKU & Product Title</th>
                    <th className="px-6 py-3.5">Category</th>
                    <th className="px-6 py-3.5">Warehouse Bin</th>
                    <th className="px-6 py-3.5">Stock Level</th>
                    <th className="px-6 py-3.5">Unit Price</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredItems.map((item, idx) => {
                    const pId = item.id || item.product_id || `PRD-100${idx + 1}`;
                    const pStock = Number(item.stock_quantity || item.stock || 25);
                    const rawBin = (item.bin_location || '').trim();
                    const isUnassigned = !rawBin || rawBin === 'UNASSIGNED' || rawBin.toUpperCase() === 'PENDING';

                    return (
                      <tr key={pId} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-900">
                          <div>
                            <p className="text-sm font-extrabold text-slate-900">{item.name || 'Retail Product'}</p>
                            <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-[#004527]">
                              SKU: {pId}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 font-bold text-slate-600">
                          {item.category === 'Organic Produce' || !item.category ? 'Fresh Produce' : item.category}
                        </td>

                        <td className="px-6 py-4 font-mono font-extrabold text-[#004527]">
                          {isUnassigned ? (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 font-sans font-bold text-[11px] inline-flex items-center gap-1">
                              ⚠️ UNASSIGNED (Pending)
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5 text-[#004527]">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{rawBin}</span>
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-mono font-extrabold ${
                              pStock < 10
                                ? 'bg-red-100 text-red-800 border border-red-300'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}
                          >
                            {pStock} units {pStock < 10 ? '(Low Stock)' : ''}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-mono font-extrabold text-slate-900">
                          ${Number(item.price || 4.99).toFixed(2)}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              setEditingItem(item);
                              setEditStock(pStock);
                              setEditBin(rawBin || 'UNASSIGNED');
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-[#004527] hover:text-white text-slate-700 font-extrabold text-xs rounded-xl transition-all flex items-center gap-1 ml-auto cursor-pointer border border-slate-200"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Adjust Stock & Bin
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Edit Stock Level & Bin Location Modal */}
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase font-mono">Inventory Stock Adjust</span>
                  <h3 className="text-base font-extrabold text-[#004527]">
                    {editingItem.name || 'Product'}
                  </h3>
                </div>
                <button
                  onClick={() => setEditingItem(null)}
                  className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Live Current Status Summary Banner */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold">Active System Stock:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-extrabold ${editStock < 10 ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'}`}>
                      {editStock} units {editStock < 10 ? '(Low Stock)' : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold">Current Assigned Bin:</span>
                    <span className="font-mono font-extrabold text-[#004527] bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200/60 text-xs">
                      {editingItem.bin_location || editBin || 'UNASSIGNED'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Update Stock Quantity (Units):</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setEditStock((prev) => Math.max(0, prev - 5))}
                      className="p-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 font-extrabold cursor-pointer"
                    >
                      -5
                    </button>
                    <input
                      type="number"
                      value={editStock}
                      onChange={(e) => setEditStock(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-center font-mono font-extrabold text-base text-[#004527]"
                    />
                    <button
                      onClick={() => setEditStock((prev) => prev + 10)}
                      className="p-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 font-extrabold cursor-pointer"
                    >
                      +10
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-2">Warehouse Bin Location:</label>
                  {locations.length > 0 ? (
                    <>
                      <select
                        value={editBin}
                        onChange={e => setEditBin(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527] cursor-pointer text-xs"
                      >
                        <option value="">-- Select a bin location --</option>
                        <option value="UNASSIGNED">⚠️ Mark as Unassigned</option>
                        {/* Fallback option if current assigned bin is custom/unlisted */}
                        {editBin && editBin !== 'UNASSIGNED' && !locations.some(l => l.name === editBin) && (
                          <option value={editBin}>📍 {editBin} (Current Assignment)</option>
                        )}
                        {['Zone A','Zone B','Zone C','Zone D','Zone E'].map(zone => {
                          const zoneLocs = locations.filter(l => l.zone === zone && l.status !== 'MAINTENANCE');
                          return zoneLocs.length > 0 ? (
                            <optgroup key={zone} label={`--- ${zone} ---`}>
                              {zoneLocs.map(loc => (
                                <option key={loc.location_id} value={loc.name}>
                                  {loc.name}  .  {loc.type}  .  Cap: {loc.capacity}
                                </option>
                              ))}
                            </optgroup>
                          ) : null;
                        })}
                      </select>
                      {editBin && editBin !== 'UNASSIGNED' && (() => {
                        const sel = locations.find(l => l.name === editBin);
                        return sel ? (
                          <p className="text-[11px] text-slate-400 mt-1 font-bold">
                            [Box] {sel.type} . Capacity: {sel.capacity} units{sel.description ? ` . ${sel.description}` : ''}
                          </p>
                        ) : null;
                      })()}
                    </>
                  ) : (
                    <input
                      type="text"
                      value={editBin}
                      onChange={e => setEditBin(e.target.value)}
                      placeholder="e.g. Bin A-04 (no locations configured yet)"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 text-xs"
                    />
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveStock}
                  className="flex-1 py-3 bg-[#004527] text-white rounded-2xl text-xs font-bold hover:bg-[#1b5e3b] cursor-pointer shadow-xs"
                >
                  Save to DynamoDB
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AuthGuard>
  );
}

