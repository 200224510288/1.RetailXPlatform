'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import AuthGuard from '@/components/AuthGuard';
import {
  PackageCheck,
  Boxes,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Barcode,
  Check,
  Info,
  ShieldCheck,
  ScanLine,
  X,
  Package,
  RefreshCw,
  User,
  MapPin,
  Clock,
  Search,
  Zap,
  ArrowRight,
  Filter,
  Layers,
  ArrowUpDown,
  SlidersHorizontal
} from 'lucide-react';

interface OrderItem {
  id?: string;
  product_id?: string;
  name?: string;
  product_name?: string;
  price?: number;
  unit_price?: number;
  quantity?: number;
  qty?: number;
  weight?: string;
}

interface OrderRecord {
  order_id: string;
  customer_id?: string;
  customer_name?: string;
  customer_email?: string;
  items?: OrderItem[];
  subtotal?: number;
  delivery_fee?: number;
  total?: number;
  shipping_address?: {
    street?: string;
    city?: string;
    phone?: string;
    line_1?: string;
  };
  payment_method?: string;
  status?: string;
  created_at?: string;
}

type SortOption = 'OLDEST_FIRST' | 'NEWEST_FIRST' | 'ITEMS_DESC' | 'ITEMS_ASC' | 'CUSTOMER_AZ';

export default function HighVolumeFulfillmentPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [allRawOrders, setAllRawOrders] = useState<OrderRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [packing, setPacking] = useState<boolean>(false);

  // High-Volume Warehouse Controls
  const [scanQuery, setScanQuery] = useState<string>('');
  const [skuScanQuery, setSkuScanQuery] = useState<string>('');
  const [autoNextMode, setAutoNextMode] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('NEEDS_PACKING');
  const [sortBy, setSortBy] = useState<SortOption>('OLDEST_FIRST');

  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [staffName, setStaffName] = useState<string>('Marcus Vance');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const scanInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch staged / pending orders from DynamoDB
  const fetchStagedOrders = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ status: string; orders: OrderRecord[] }>('/orders');
      if (res && Array.isArray(res.orders)) {
        setAllRawOrders(res.orders);

        // Only show orders confirmed by admin (status != PENDING) to staff fulfillment
        const adminConfirmedOrders = res.orders.filter(
          (o) => (o.status || 'PENDING').toUpperCase() !== 'PENDING'
        );
        setOrders(adminConfirmedOrders);

        const needsPacking = adminConfirmedOrders.filter((o) =>
          ['CONFIRMED', 'PROCESSING'].includes((o.status || '').toUpperCase())
        );

        if (needsPacking.length > 0 && !selectedOrderId) {
          setSelectedOrderId(needsPacking[0].order_id);
        } else if (adminConfirmedOrders.length > 0 && !selectedOrderId) {
          setSelectedOrderId(adminConfirmedOrders[0].order_id);
        } else if (adminConfirmedOrders.length === 0) {
          setSelectedOrderId('');
        }
      }
    } catch (err) {
      console.warn('Error fetching warehouse orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedName = localStorage.getItem('user_name') || localStorage.getItem('user_email');
      if (storedName) setStaffName(storedName);
    }
    fetchStagedOrders();
  }, []);

  const selectedOrder = orders.find((o) => o.order_id === selectedOrderId) || orders[0];

  useEffect(() => {
    if (scanInputRef.current) {
      scanInputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    setCheckedItems({});
  }, [selectedOrderId]);

  const itemsList = selectedOrder?.items || [
    { name: 'Fresh Organic Produce Pack', quantity: 2, price: 4.99, weight: '1kg' },
    { name: 'Artisanal Whole Wheat Bread', quantity: 1, price: 3.49, weight: '500g' }
  ];

  const totalItemsCount = itemsList.reduce((sum, item) => sum + (item.quantity || item.qty || 1), 0);
  const checkedCount = Object.keys(checkedItems).filter((k) => checkedItems[Number(k)]).reduce((sum, k) => {
    const item = itemsList[Number(k)];
    return sum + (item ? (item.quantity || item.qty || 1) : 1);
  }, 0);

  const toggleItemChecked = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const verifyAllItems = () => {
    const allChecked: Record<number, boolean> = {};
    itemsList.forEach((_, idx) => {
      allChecked[idx] = true;
    });
    setCheckedItems(allChecked);
    showToast(`✅ All ${itemsList.length} items marked as verified!`);
  };

  // Handle Handheld Barcode Scanner Submit (Order Scan)
  const handleBarcodeOrderScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanQuery.trim()) return;

    const query = scanQuery.trim().toLowerCase();
    const matched = orders.find((o) =>
      o.order_id.toLowerCase().includes(query) ||
      (o.customer_name || '').toLowerCase().includes(query) ||
      (o.customer_email || '').toLowerCase().includes(query)
    );

    if (matched) {
      setSelectedOrderId(matched.order_id);
      showToast(`⚡ Scanner Loaded Order #${matched.order_id}`);
      setScanQuery('');
    } else {
      alert(`No order found matching "${scanQuery}". Check barcode tag.`);
    }
  };

  // Handle SKU Item Scan
  const handleSkuItemScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skuScanQuery.trim()) return;

    const query = skuScanQuery.trim().toLowerCase();
    let foundIdx = -1;

    itemsList.forEach((it, idx) => {
      const name = (it.name || it.product_name || '').toLowerCase();
      const pId = (it.product_id || '').toLowerCase();
      if ((name.includes(query) || pId.includes(query)) && !checkedItems[idx]) {
        foundIdx = idx;
      }
    });

    if (foundIdx !== -1) {
      setCheckedItems((prev) => ({ ...prev, [foundIdx]: true }));
      showToast(`✓ Verified Item: ${itemsList[foundIdx].name || 'Product'}`);
      setSkuScanQuery('');
    } else {
      showToast(`⚠️ Item "${skuScanQuery}" not in packing list or already checked.`);
    }
  };

  // Complete packing & update status to PACKED in DynamoDB
  const handleCompletePacking = async () => {
    if (!selectedOrder) return;

    // Strict guard: Must verify all items before completing packing
    if (checkedCount < totalItemsCount) {
      showToast(`⛔ Cannot complete packing: ${checkedCount}/${totalItemsCount} units verified.`);
      alert(`⛔ CANNOT COMPLETE PACKING!\n\nVerification Incomplete: Only ${checkedCount} of ${totalItemsCount} units have been verified.\n\nPlease scan or check off all items in the packing list before completing packing.`);
      return;
    }

    setPacking(true);
    try {
      await apiRequest(`/orders/${selectedOrder.order_id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'PACKED' })
      });

      showToast(`🎉 Order #${selectedOrder.order_id} packed & assigned to driver dispatch!`);
      
      const currentId = selectedOrder.order_id;
      await fetchStagedOrders();

      if (autoNextMode) {
        const remaining = sortedQueueOrders.filter((o) =>
          o.order_id !== currentId &&
          ['PENDING', 'CONFIRMED', 'PROCESSING'].includes((o.status || 'PENDING').toUpperCase())
        );
        if (remaining.length > 0) {
          setSelectedOrderId(remaining[0].order_id);
        }
      }
    } catch (err: any) {
      alert('Error updating packing status: ' + (err.message || err));
    } finally {
      setPacking(false);
    }
  };

  // Staff Order Status Update directly from fulfillment station
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      showToast(`✅ Order #${orderId} status updated to ${newStatus}`);
      await fetchStagedOrders();
    } catch (err: any) {
      alert('Error updating order status: ' + (err.message || err));
    }
  };

  // Filter queue for staff (Only Admin Confirmed Orders)
  const filteredOrders = orders.filter((o) => {
    const st = (o.status || '').toUpperCase();
    if (st === 'PENDING') return false; // PENDING orders must be confirmed by admin first!

    if (statusFilter === 'NEEDS_PACKING') {
      return ['CONFIRMED', 'PROCESSING'].includes(st);
    }
    if (statusFilter === 'CONFIRMED') return st === 'CONFIRMED';
    if (statusFilter === 'PROCESSING') return st === 'PROCESSING';
    if (statusFilter === 'PACKED') return st === 'PACKED';
    if (statusFilter === 'OUT_FOR_DELIVERY') return st === 'OUT_FOR_DELIVERY';
    return true;
  });

  // Apply Sorting Mechanism (FIFO Oldest First, LIFO Newest First, Item Count, Customer A-Z)
  const sortedQueueOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy === 'OLDEST_FIRST') {
      return (a.created_at || a.order_id).localeCompare(b.created_at || b.order_id);
    }
    if (sortBy === 'NEWEST_FIRST') {
      return (b.created_at || b.order_id).localeCompare(a.created_at || a.order_id);
    }
    if (sortBy === 'ITEMS_DESC') {
      return (b.items?.length || 0) - (a.items?.length || 0);
    }
    if (sortBy === 'ITEMS_ASC') {
      return (a.items?.length || 0) - (b.items?.length || 0);
    }
    if (sortBy === 'CUSTOMER_AZ') {
      return (a.customer_name || '').localeCompare(b.customer_name || '');
    }
    return 0;
  });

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

        {/* Clean Header */}
        <header className="bg-white border-b border-slate-200 px-6 lg:px-12 py-5 sticky top-0 z-20 shadow-xs">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                <Link href="/admin" className="hover:text-[#004527] transition-colors">Admin Portal</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-slate-900">Warehouse Fulfillment</span>
              </div>
              <h1 className="text-2xl font-black text-[#004527] tracking-tight">
                Packing & Warehouse Station
              </h1>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={fetchStagedOrders}
                className="px-3.5 py-2 bg-slate-100 text-[#004527] font-extrabold text-xs rounded-xl hover:bg-slate-200 transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Queue
              </button>

              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-500">Warehouse Station 04</p>
                <p className="text-xs font-extrabold text-[#004527]">Fulfillment Staff: {staffName}</p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#004527]">
                <Barcode className="w-5 h-5" />
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-6">

          {/* Clean Industrial Barcode Scan Control Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            <form onSubmit={handleBarcodeOrderScan} className="flex items-center gap-3 w-full md:w-auto flex-1">
              <div className="relative flex-1 max-w-md">
                <Barcode className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={scanInputRef}
                  type="text"
                  placeholder="Scan Order Barcode (e.g. ORD-1785...)"
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#004527] text-white text-xs font-extrabold rounded-xl hover:bg-[#1b5e3b] transition-all cursor-pointer whitespace-nowrap shadow-xs"
              >
                Load Order
              </button>
            </form>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={autoNextMode}
                  onChange={(e) => setAutoNextMode(e.target.checked)}
                  className="rounded text-[#004527] cursor-pointer"
                />
                <span>Auto-Load Next Order</span>
              </label>
            </div>
          </div>

          {/* Main Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left 7 Cols: Currently Active Packing Slip */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Active Packing Slip</span>
                    <h2 className="text-lg font-extrabold text-[#004527] font-mono">
                      Order #{selectedOrder?.order_id || 'N/A'}
                    </h2>
                  </div>

                  {selectedOrder && (
                    <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${
                      (selectedOrder.status || '').toUpperCase() === 'PACKED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                      (selectedOrder.status || '').toUpperCase() === 'PROCESSING' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                      (selectedOrder.status || '').toUpperCase() === 'OUT_FOR_DELIVERY' ? 'bg-sky-100 text-sky-800 border-sky-300' :
                      'bg-[#004527] text-white border-transparent'
                    }`}>
                      {(selectedOrder.status || 'CONFIRMED').toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Dedicated Staff Order Status Stepper Component */}
                {selectedOrder && (
                  <div className="p-4 bg-[#f8faf8] border-b border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        Fulfillment Stage Stepper
                      </span>
                      <span className="text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#004527] border border-emerald-300">
                        Current: {(selectedOrder.status || 'CONFIRMED').toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
                      {[
                        { key: 'PROCESSING', label: 'PROCESSING', activeBg: 'bg-amber-600 text-white' },
                        { key: 'PACKED', label: 'PACKED', activeBg: 'bg-emerald-600 text-white' },
                        { key: 'OUT_FOR_DELIVERY', label: 'OUT_FOR_DELIVERY', activeBg: 'bg-sky-600 text-white' },
                      ].map((step) => {
                        const currentSt = (selectedOrder.status || 'CONFIRMED').toUpperCase();
                        const isActive = currentSt === step.key;
                        return (
                          <button
                            key={step.key}
                            onClick={() => handleUpdateOrderStatus(selectedOrder.order_id, step.key)}
                            className={`py-2.5 px-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                              isActive
                                ? `${step.activeBg} border-transparent shadow-xs font-black`
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <span>{step.label}</span>
                            {isActive && <span className="text-[9px] font-mono opacity-90">● Active</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SKU Barcode Item Scan Form */}
                <div className="p-4 bg-slate-50/70 border-b border-slate-200">
                  <form onSubmit={handleSkuItemScan} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <ScanLine className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Scan item barcode/SKU to verify..."
                        value={skuScanQuery}
                        onChange={(e) => setSkuScanQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-[#004527] text-white rounded-xl text-xs font-bold hover:bg-[#1b5e3b] transition-all cursor-pointer whitespace-nowrap"
                    >
                      Verify Item
                    </button>
                    <button
                      type="button"
                      onClick={verifyAllItems}
                      className="px-3.5 py-1.5 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
                      title="Mark all items in this order as verified"
                    >
                      Verify All ({itemsList.length})
                    </button>
                  </form>
                </div>

                {/* Line Items Checklist */}
                <div className="divide-y divide-slate-100 p-2">
                  {itemsList.map((item, idx) => {
                    const itemName = item.name || item.product_name || `Item #${idx + 1}`;
                    const itemId = item.product_id || item.id || `PRD-100${idx + 1}`;
                    const itemQty = item.quantity || item.qty || 1;
                    const itemPrice = Number(item.price || item.unit_price || 4.99);
                    const isChecked = !!checkedItems[idx];

                    return (
                      <div key={idx} className={`p-4 flex items-center justify-between gap-4 rounded-2xl transition-colors ${isChecked ? 'bg-emerald-50/60' : 'hover:bg-slate-50'}`}>
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleItemChecked(idx)}
                            className="w-5 h-5 rounded-md border-slate-300 text-[#004527] focus:ring-[#004527] cursor-pointer"
                          />
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className={`text-xs sm:text-sm font-extrabold ${isChecked ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                {itemName}
                              </h3>
                              <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-100/80 text-[#004527] border border-emerald-300/60">
                                SKU / Item ID: {itemId}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-mono font-semibold">
                              Price: ${itemPrice.toFixed(2)} {item.weight ? `• ${item.weight}` : ''}
                            </span>
                          </div>
                        </div>


                        <div className="flex items-center gap-3">
                          <span className="font-mono font-extrabold text-xs text-[#004527] bg-slate-100 px-2.5 py-1 rounded-lg">
                            Qty: x{itemQty}
                          </span>

                          <button
                            onClick={() => toggleItemChecked(idx)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer border ${
                              isChecked
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {isChecked ? 'Verified ✓' : 'Verify'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Action */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  {checkedCount < totalItemsCount ? (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 animate-bounce" />
                      <span>Verification Incomplete: <strong className="font-mono text-amber-900">{checkedCount}/{totalItemsCount}</strong> units verified</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-extrabold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>All {totalItemsCount} units verified & ready for packing!</span>
                    </div>
                  )}

                  <button
                    disabled={checkedCount < totalItemsCount || packing}
                    onClick={handleCompletePacking}
                    title={checkedCount < totalItemsCount ? `Verify all items (${checkedCount}/${totalItemsCount} verified) to enable packing` : 'Click to complete packing and send to driver dispatch'}
                    className={`px-6 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all shadow-sm ${
                      checkedCount >= totalItemsCount && !packing
                        ? 'bg-[#004527] hover:bg-[#1b5e3b] text-white cursor-pointer shadow-md'
                        : 'bg-slate-200 text-slate-400 border border-slate-300/60 cursor-not-allowed opacity-75'
                    }`}
                  >
                    {packing ? <RefreshCw className="w-4 h-4 animate-spin text-[#aef2c4]" /> : <ShieldCheck className="w-4 h-4" />}
                    {packing ? 'SAVING STATUS...' : 'COMPLETE PACKING'}
                  </button>
                </div>
              </div>

              {/* Order Shipping Summary */}
              {selectedOrder && (
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <h4 className="font-extrabold text-[#004527] mb-1.5 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#004527]" /> Customer Recipient
                    </h4>
                    <p className="font-bold text-slate-900">{selectedOrder.customer_name || 'Customer'}</p>
                    <p className="text-slate-500 font-mono">{selectedOrder.customer_email || 'n/a'}</p>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-[#004527] mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#004527]" /> Delivery Destination
                    </h4>
                    <p className="font-bold text-slate-900">{selectedOrder.shipping_address?.street || selectedOrder.shipping_address?.line_1 || '25 Lake Road'}</p>
                    <p className="text-slate-500">{selectedOrder.shipping_address?.city || 'Kandy'}</p>
                  </div>
                </div>
              )}

            </div>

            {/* Right 5 Cols: Staged Orders Queue & Sorting Mechanism */}
            <div className="lg:col-span-5 space-y-6">
              
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
                
                {/* Header & Controls */}
                <div className="space-y-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-[#004527]">Staged Orders Queue</h3>
                      <p className="text-xs text-slate-400 font-mono">{sortedQueueOrders.length} confirmed orders in queue</p>
                    </div>
                  </div>

                  {/* Sorting Mechanism Bar */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                      <ArrowUpDown className="w-3.5 h-3.5 text-[#004527]" />
                      <span>Sort By:</span>
                    </div>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-[#004527] focus:outline-none focus:border-[#004527] cursor-pointer"
                    >
                      <option value="OLDEST_FIRST">⏳ Oldest First (FIFO Priority)</option>
                      <option value="NEWEST_FIRST">⚡ Newest First (LIFO)</option>
                      <option value="ITEMS_DESC">📦 Most Items (Large Orders)</option>
                      <option value="ITEMS_ASC">📦 Fewest Items (Express Batch)</option>
                      <option value="CUSTOMER_AZ">👤 Customer Name (A-Z)</option>
                    </select>
                  </div>
                </div>

                {/* Queue Cards List */}
                <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1">
                  {sortedQueueOrders.length === 0 ? (
                    (() => {
                      const pendingCount = allRawOrders.filter(o => (o.status || 'PENDING').toUpperCase() === 'PENDING').length;
                      return pendingCount > 0 ? (
                        <div className="bg-[#fcfdfc] rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
                          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto text-amber-700">
                            <ShieldCheck className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Awaiting Admin Confirmation</h4>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                              {pendingCount} order{pendingCount > 1 ? 's are' : ' is'} pending admin confirmation before appearing in the packing queue.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-[#fcfdfc] rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                            <Package className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">No Active Orders</h4>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                              There are currently no orders in the warehouse fulfillment queue.
                            </p>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    sortedQueueOrders.map((ord) => {
                      const isSelected = selectedOrderId === ord.order_id;
                      const st = (ord.status || 'CONFIRMED').toUpperCase();

                      return (
                        <div
                          key={ord.order_id}
                          onClick={() => setSelectedOrderId(ord.order_id)}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'border-[#004527] bg-[#f0f7f2] shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold font-mono text-xs text-[#004527] truncate">
                                {ord.order_id}
                              </span>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                st === 'PACKED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                                st === 'PROCESSING' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                                st === 'OUT_FOR_DELIVERY' ? 'bg-sky-100 text-sky-800 border-sky-300' :
                                'bg-slate-100 text-slate-700 border-slate-200'
                              }`}>
                                {st}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-800 truncate">{ord.customer_name || 'Customer'}</p>
                            <p className="text-[10px] text-slate-400 truncate">{ord.items?.length || 1} items • ${Number(ord.total || 0).toFixed(2)}</p>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrderId(ord.order_id);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                              isSelected
                                ? 'bg-[#004527] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected ? 'Active' : 'Pack'} <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </AuthGuard>
  );
}
