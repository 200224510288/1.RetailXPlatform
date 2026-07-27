'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import {
  Boxes,
  AlertTriangle,
  Thermometer,
  Truck,
  Download,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
  PlusCircle,
  MinusCircle,
  PackageCheck
} from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';
import StatCard from '@/components/admin/StatCard';
import StatusPill from '@/components/admin/StatusPill';

interface InventoryItem {
  id: string;
  product_id: string;
  warehouse_id?: string;
  name: string;
  category?: string;
  stock: number;
  quantity?: number;
  price?: number;
  weight?: string;
  bin_location?: string;
  freshnessScore?: number;
}

export default function InventoryManagementPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState<'ALL' | 'UNALLOCATED' | 'ALLOCATED'>('ALL');

  // Modals & State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form Fields for Add/Edit
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [warehouseId, setWarehouseId] = useState('WH-KANDY-01');
  const [category, setCategory] = useState('Fresh Produce');
  const [stock, setStock] = useState('100');
  const [price, setPrice] = useState('4.99');
  const [reserveQty, setReserveQty] = useState('5');

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ status: string; inventory?: InventoryItem[]; products?: InventoryItem[] }>('/inventory');
      const items = data?.inventory || data?.products || [];
      setInventory(items);
    } catch (err) {
      console.warn('Failed to fetch inventory from DynamoDB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const unallocatedItems = inventory.filter(
    (i) => !i.bin_location || i.bin_location === 'UNASSIGNED' || i.bin_location.toUpperCase() === 'PENDING'
  );

  const filteredInventory = inventory.filter((i) => {
    const matchesSearch =
      (i.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (i.product_id || i.id || '').toLowerCase().includes(search.toLowerCase()) ||
      (i.bin_location || '').toLowerCase().includes(search.toLowerCase());

    const isUnallocated = !i.bin_location || i.bin_location === 'UNASSIGNED' || i.bin_location.toUpperCase() === 'PENDING';

    if (locationFilter === 'UNALLOCATED') return matchesSearch && isUnallocated;
    if (locationFilter === 'ALLOCATED') return matchesSearch && !isUnallocated;
    return matchesSearch;
  });


  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };



  // Quick Adjust Stock
  const handleAdjustStock = async (item: InventoryItem, delta: number) => {
    const currentQty = item.quantity || item.stock || 0;
    const newQty = Math.max(0, currentQty + delta);
    try {
      await apiRequest('/inventory/update', {
        method: 'PUT',
        body: JSON.stringify({
          product_id: item.product_id || item.id,
          quantity: newQty
        })
      });
      showToast(`📦 Updated stock for ${item.name} to ${newQty}`);
      await fetchInventory();
    } catch (err: any) {
      alert('Stock adjustment error: ' + (err.message || err));
    }
  };

  // Submit Reserve Stock
  const handleReserveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setSubmitting(true);
    try {
      const res = await apiRequest<{ status: string; message?: string; remaining?: number }>('/inventory/reserve', {
        method: 'POST',
        body: JSON.stringify({
          product_id: selectedItem.product_id || selectedItem.id,
          quantity: parseInt(reserveQty || '1', 10)
        })
      });

      if (res.status === 'SUCCESS') {
        showToast(`📦 Reserved ${reserveQty} units of ${selectedItem.name}. Remaining: ${res.remaining}`);
        setShowReserveModal(false);
        await fetchInventory();
      } else {
        alert(res.message || 'Reserve failed');
      }
    } catch (err: any) {
      alert('Reserve error: ' + (err.message || err));
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Stock Item
  const handleDeleteItem = async (item: InventoryItem) => {
    if (confirm(`Are you sure you want to delete inventory record for "${item.name}" from DynamoDB?`)) {
      try {
        await apiRequest(`/inventory/${item.product_id || item.id}`, { method: 'DELETE' });
        showToast(`🗑️ Removed ${item.name} from inventory.`);
        await fetchInventory();
      } catch (err: any) {
        alert('Delete failed: ' + (err.message || err));
      }
    }
  };

  // filteredInventory is defined above with location + search filters

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] pb-16 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#aef2c4]/40 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#b9f474]" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      <PageHeader
        eyebrowIcon={Boxes}
        eyebrow="Micro-Hub Stock Control"
        title="Inventory Dashboard & Stock Control"
        subtitle="Full stock management & telemetry connected to Amazon DynamoDB smartretailx-inventory"
        search={{ value: search, onChange: setSearch, placeholder: 'Filter by SKU or item name...' }}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchInventory}
              className="px-3.5 py-2 bg-white text-[#004527] font-bold text-xs rounded-xl border border-[#bfc9bf]/50 hover:bg-[#f3f4f2] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        }
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        {/* Telemetry Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Boxes} iconBg="#e2e3e1" iconFg="#004527" label="Total Stock SKUs" value={String(inventory.length)} helperText="Live DynamoDB Table" />
          <StatCard
            icon={AlertTriangle}
            iconBg={unallocatedItems.length > 0 ? '#ffdad6' : '#e2e3e1'}
            iconFg={unallocatedItems.length > 0 ? '#ba1a1a' : '#004527'}
            label="Unallocated Locations"
            value={String(unallocatedItems.length)}
            helperText="Awaiting Staff Bin Assignment"
          />
          <StatCard icon={Truck} iconBg="#e2e3e1" iconFg="#404942" label="Active Micro-Hubs" value="WH-KANDY-01" helperText="Central Micro-Hub" />
          <StatCard icon={AlertTriangle} iconBg="#ffdad6" iconFg="#ba1a1a" label="Reorder Alerts" value={String(inventory.filter(i => (i.stock || 0) < 50).length)} helperText="Low Stock Items (<50)" />
        </div>

        {/* Unallocated Location Alert Banner */}
        {unallocatedItems.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-800 flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-sm font-extrabold block">
                  {unallocatedItems.length} Products Awaiting Warehouse Location Assignment!
                </strong>
                <span className="text-amber-800">
                  These items were added by Admins or purchased and are pending warehouse bin placement by fulfillment staff.
                </span>
              </div>
            </div>

            <button
              onClick={() => setLocationFilter('UNALLOCATED')}
              className="px-4 py-2 bg-amber-800 text-white rounded-xl text-xs font-extrabold hover:bg-amber-900 transition-all cursor-pointer whitespace-nowrap"
            >
              View Unallocated ({unallocatedItems.length})
            </button>
          </div>
        )}

        {/* Inventory Items Table with Actions */}
        <div className="bg-white rounded-2xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#bfc9bf]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-bold text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <span>Real-Time Supermarket Inventory (DynamoDB <code className="font-mono text-[#004527]">smartretailx-inventory</code>)</span>
            </div>

            {/* Location Filter Tabs */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setLocationFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  locationFilter === 'ALL' ? 'bg-[#004527] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All ({inventory.length})
              </button>
              <button
                onClick={() => setLocationFilter('UNALLOCATED')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  locationFilter === 'UNALLOCATED' ? 'bg-amber-800 text-white' : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                }`}
              >
                Unallocated ({unallocatedItems.length})
              </button>
              <button
                onClick={() => setLocationFilter('ALLOCATED')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  locationFilter === 'ALLOCATED' ? 'bg-[#004527] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Assigned Bins ({inventory.length - unallocatedItems.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] font-extrabold text-[#404942] uppercase text-[10px] tracking-wider border-b border-[#bfc9bf]/30">
                  <th className="py-3 px-6">SKU / Item Name</th>
                  <th className="py-3 px-4">Warehouse Hub</th>
                  <th className="py-3 px-4">Warehouse Bin Location</th>
                  <th className="py-3 px-4">Stock Level</th>
                  <th className="py-3 px-4">Unit Price</th>
                  <th className="py-3 px-6 text-right">Quick Inventory Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bfc9bf]/20">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-bold">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#004527] mb-2" />
                      Loading live inventory from DynamoDB...
                    </td>
                  </tr>
                ) : filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-bold">
                      No inventory items found matching filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const isUnassigned = !item.bin_location || item.bin_location === 'UNASSIGNED' || item.bin_location.toUpperCase() === 'PENDING';

                    return (
                      <tr key={item.id || item.product_id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-6 font-extrabold text-[#191c1b]">
                          {item.name}
                          <span className="block text-[10px] font-mono text-slate-400 font-normal">{item.product_id || item.id}</span>
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-600">
                          <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold">
                            {item.warehouse_id || 'WH-KANDY-01'}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-semibold">
                          {isUnassigned ? (
                            <span className="bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full text-[10px] font-mono font-extrabold">
                              ⚠️ UNASSIGNED (Pending Staff)
                            </span>
                          ) : (
                            <span className="bg-emerald-100 text-[#004527] border border-emerald-300 px-2.5 py-1 rounded-full text-[10px] font-mono font-extrabold">
                              {item.bin_location}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-[#004527] font-mono">{item.stock ?? 100}</span>
                            <span className="text-slate-500 text-[10px]">units</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-extrabold text-slate-900 font-mono">
                          ${typeof item.price === 'number' ? item.price.toFixed(2) : '4.99'}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleAdjustStock(item, -10)}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-md font-bold text-[10px] transition-all cursor-pointer flex items-center gap-1"
                              title="Decrease Stock by 10"
                            >
                              <MinusCircle className="w-3 h-3" /> -10
                            </button>
                            <button
                              onClick={() => handleAdjustStock(item, +10)}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-md font-bold text-[10px] transition-all cursor-pointer flex items-center gap-1"
                              title="Increase Stock by 10"
                            >
                              <PlusCircle className="w-3 h-3" /> +10
                            </button>
                            <button
                              onClick={() => {
                                setSelectedItem(item);
                                setReserveQty('5');
                                setShowReserveModal(true);
                              }}
                              className="px-2.5 py-1 bg-[#004527] hover:bg-[#1b5e3b] text-white rounded-md font-bold text-[10px] transition-all cursor-pointer flex items-center gap-1"
                              title="Reserve Stock Allocation"
                            >
                              <PackageCheck className="w-3 h-3 text-[#aef2c4]" /> Reserve
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RESERVE STOCK MODAL */}
      {showReserveModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#004527]">Reserve Stock Allocation</h3>
              <button onClick={() => setShowReserveModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReserveStock} className="space-y-4 pt-4 text-xs font-bold text-slate-700">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] font-mono">{selectedItem.product_id || selectedItem.id}</span>
                <span className="font-extrabold text-slate-900 text-sm">{selectedItem.name}</span>
                <span className="block text-emerald-700 font-bold text-[11px] mt-1">Available Stock: {selectedItem.stock} units</span>
              </div>

              <div>
                <label className="block mb-1 text-slate-800">Quantity to Reserve *</label>
                <input
                  type="number"
                  min="1"
                  max={selectedItem.stock}
                  required
                  value={reserveQty}
                  onChange={(e) => setReserveQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900 font-mono text-sm"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setShowReserveModal(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-full transition-colors cursor-pointer">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#004527] hover:bg-[#1b5e3b] text-white font-extrabold rounded-full shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#aef2c4]" /> : <PackageCheck className="w-3.5 h-3.5 text-[#aef2c4]" />}
                  {submitting ? 'Reserving...' : 'Confirm Reserve'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
