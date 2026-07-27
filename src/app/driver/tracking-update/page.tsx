'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import AuthGuard from '@/components/AuthGuard';
import {
  CheckCircle2,
  RotateCcw,
  Truck,
  MapPin,
  User,
  Package,
  Clock,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  Phone,
  FileText,
  TrendingUp,
  Calendar
} from 'lucide-react';

interface OrderItem {
  name?: string;
  product_name?: string;
  quantity?: number;
  qty?: number;
  price?: number;
}

interface CompletedOrder {
  order_id: string;
  customer_name?: string;
  customer_email?: string;
  items?: OrderItem[];
  total?: number;
  shipping_address?: {
    street?: string;
    line_1?: string;
    city?: string;
    phone?: string;
  };
  status?: string;
  driver_name?: string;
  updated_by?: string;
  return_reason?: string;
  created_at?: string;
  updated_at?: string;
}

export default function DriverTrackingUpdatePage() {
  const [completedOrders, setCompletedOrders] = useState<CompletedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [driverIdentity, setDriverIdentity] = useState('Delivery Staff');
  const [selectedOrder, setSelectedOrder] = useState<CompletedOrder | null>(null);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'DELIVERED' | 'RETURNED'>('ALL');

  const loadHistory = async () => {
    setLoading(true);
    try {
      // Get driver identity first
      let driverName = 'Delivery Staff';
      if (typeof window !== 'undefined') {
        driverName = localStorage.getItem('user_name') || localStorage.getItem('user_email') || 'Delivery Staff';
        setDriverIdentity(driverName);
      }

      // Fetch from backend (all orders that are DELIVERED or RETURNED)
      const res = await apiRequest<{ status: string; orders: CompletedOrder[] }>('/orders');
      let serverCompleted: CompletedOrder[] = [];
      if (res && Array.isArray(res.orders)) {
        serverCompleted = res.orders.filter(o =>
          ['DELIVERED', 'RETURNED'].includes((o.status || '').toUpperCase())
        );
      }

      // Also merge with localStorage history (catches orders confirmed during this session)
      let localCompleted: CompletedOrder[] = [];
      if (typeof window !== 'undefined') {
        const historyKey = `driver_completed_${driverName}`;
        try {
          localCompleted = JSON.parse(localStorage.getItem(historyKey) || '[]');
        } catch (e) {}
      }

      // Merge: server is source of truth, local adds any not yet reflected on server
      const merged = [...serverCompleted];
      for (const local of localCompleted) {
        if (!merged.some(o => o.order_id === local.order_id)) {
          merged.unshift(local);
        }
      }

      // Sort by updated_at descending
      merged.sort((a, b) => new Date(b.updated_at || b.created_at || '').getTime() - new Date(a.updated_at || a.created_at || '').getTime());

      setCompletedOrders(merged);
    } catch (err) {
      console.warn('Error loading delivery history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredOrders = completedOrders.filter(o => {
    if (filterStatus === 'ALL') return true;
    return (o.status || '').toUpperCase() === filterStatus;
  });

  const deliveredCount = completedOrders.filter(o => (o.status || '').toUpperCase() === 'DELIVERED').length;
  const returnedCount = completedOrders.filter(o => (o.status || '').toUpperCase() === 'RETURNED').length;
  const totalValue = completedOrders
    .filter(o => (o.status || '').toUpperCase() === 'DELIVERED')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  return (
    <AuthGuard requiredRole="DeliveryStaff">
      <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">

        {/* Header */}
        <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <Link
              href="/driver/deliveries"
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-[#004527]"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-[#004527]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#004527] tracking-tight">Delivery History Log</h2>
              <p className="text-xs text-slate-500 font-bold">Completed & returned deliveries record</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right border-r border-slate-200 pr-3">
              <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Driver</span>
              <span className="text-xs font-bold font-mono text-[#004527]">👤 {driverIdentity}</span>
            </div>
            <button
              onClick={loadHistory}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
              title="Refresh History"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              href="/driver/deliveries"
              className="px-3.5 py-2 bg-[#004527] text-white text-xs font-bold rounded-xl hover:bg-[#1b5e3b] transition-all flex items-center gap-1.5"
            >
              <Truck className="w-3.5 h-3.5" /> Active Deliveries
            </Link>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8 space-y-6">

          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-extrabold uppercase tracking-wider">Delivered</span>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-3xl font-black font-mono text-emerald-700">{deliveredCount}</div>
              <span className="text-[11px] text-slate-400 font-medium">Successfully handed to customers</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-extrabold uppercase tracking-wider">Returned</span>
                <RotateCcw className="w-5 h-5 text-red-500" />
              </div>
              <div className="text-3xl font-black font-mono text-red-600">{returnedCount}</div>
              <span className="text-[11px] text-slate-400 font-medium">Could not complete delivery</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-extrabold uppercase tracking-wider">Total Value Delivered</span>
                <TrendingUp className="w-5 h-5 text-[#004527]" />
              </div>
              <div className="text-3xl font-black font-mono text-[#004527]">${totalValue.toFixed(2)}</div>
              <span className="text-[11px] text-slate-400 font-medium">Gross order value fulfilled</span>
            </div>
          </div>

          {/* Main Content: List + Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Left: History List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-[#004527]">Completed Runs</h3>
                    <span className="text-xs font-mono font-bold text-slate-500">{filteredOrders.length} records</span>
                  </div>
                  {/* Filter Pills */}
                  <div className="flex gap-2">
                    {(['ALL', 'DELIVERED', 'RETURNED'] as const).map(tab => (
                      <button
                        key={tab}
                        onClick={() => setFilterStatus(tab)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                          filterStatus === tab
                            ? tab === 'RETURNED'
                              ? 'bg-red-600 text-white'
                              : 'bg-[#004527] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {tab === 'ALL' ? `All (${completedOrders.length})` : tab === 'DELIVERED' ? `✅ Delivered (${deliveredCount})` : `🔄 Returned (${returnedCount})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
                  {loading ? (
                    <div className="py-12 text-center text-slate-400 space-y-2">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#004527]" />
                      <p className="text-xs font-bold">Loading delivery history...</p>
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 space-y-3 px-6">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto">
                        <Package className="w-6 h-6 text-slate-400" />
                      </div>
                      <p className="text-xs font-bold text-slate-500">No completed deliveries yet.</p>
                      <p className="text-[11px] text-slate-400">When you confirm deliveries, they'll appear here as a permanent record.</p>
                      <Link
                        href="/driver/deliveries"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#004527] text-white text-xs font-bold rounded-xl hover:bg-[#1b5e3b] transition-all"
                      >
                        <Truck className="w-3.5 h-3.5" /> Go to Active Deliveries
                      </Link>
                    </div>
                  ) : (
                    filteredOrders.map(ord => {
                      const isDelivered = (ord.status || '').toUpperCase() === 'DELIVERED';
                      const isSelected = selectedOrder?.order_id === ord.order_id;
                      return (
                        <div
                          key={ord.order_id}
                          onClick={() => setSelectedOrder(isSelected ? null : ord)}
                          className={`p-4 cursor-pointer transition-all hover:bg-slate-50 ${isSelected ? 'bg-emerald-50/60 border-l-4 border-l-[#004527]' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold font-mono text-xs text-[#004527]">{ord.order_id}</span>
                                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                                  isDelivered ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {isDelivered ? '✅ DELIVERED' : '🔄 RETURNED'}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-slate-800 truncate">{ord.customer_name || 'Customer'}</p>
                              <p className="text-[10px] text-slate-500 truncate flex items-center gap-1">
                                <MapPin className="w-3 h-3 flex-shrink-0" />
                                {ord.shipping_address?.street || ord.shipping_address?.line_1 || 'N/A'}, {ord.shipping_address?.city || ''}
                              </p>
                              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3 flex-shrink-0" />
                                {ord.updated_at ? new Date(ord.updated_at).toLocaleString() : ord.created_at ? new Date(ord.created_at).toLocaleString() : 'N/A'}
                              </p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className="font-mono font-extrabold text-sm text-slate-900">${Number(ord.total || 0).toFixed(2)}</span>
                              <p className="text-[10px] text-slate-400 mt-0.5">{ord.items?.length || 0} items</p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Right: Selected Order Detail */}
            <div className="lg:col-span-7">
              {selectedOrder ? (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
                  {/* Detail Header */}
                  <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Delivery Record</span>
                      <h3 className="text-xl font-extrabold text-[#004527] font-mono">{selectedOrder.order_id}</h3>
                      <span className={`inline-flex items-center gap-1 mt-1 px-3 py-1 rounded-full text-xs font-extrabold ${
                        (selectedOrder.status || '').toUpperCase() === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}>
                        {(selectedOrder.status || '').toUpperCase() === 'DELIVERED'
                          ? <><CheckCircle2 className="w-3.5 h-3.5" /> DELIVERED</>
                          : <><RotateCcw className="w-3.5 h-3.5" /> RETURNED</>
                        }
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black font-mono text-[#004527]">${Number(selectedOrder.total || 0).toFixed(2)}</span>
                      <p className="text-xs text-slate-400 mt-0.5">Order Total</p>
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 space-y-0.5">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase">Order Placed</span>
                      <p className="text-xs font-bold text-slate-800">
                        {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 space-y-0.5">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase">Completed At</span>
                      <p className="text-xs font-bold text-slate-800">
                        {selectedOrder.updated_at ? new Date(selectedOrder.updated_at).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Customer & Address */}
                  <div className="bg-[#f8faf8] rounded-2xl border border-slate-200 p-4 space-y-3">
                    <h4 className="text-xs font-extrabold text-[#004527] uppercase tracking-wider">Customer & Delivery Address</h4>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <User className="w-4 h-4 text-[#004527] flex-shrink-0" />
                      {selectedOrder.customer_name || 'Customer'}
                    </div>
                    <div className="flex items-start gap-2 text-xs text-slate-700">
                      <MapPin className="w-4 h-4 text-[#004527] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900">{selectedOrder.shipping_address?.street || selectedOrder.shipping_address?.line_1 || 'N/A'}</p>
                        <p className="text-slate-500">{selectedOrder.shipping_address?.city || ''}</p>
                      </div>
                    </div>
                    {selectedOrder.shipping_address?.phone && (
                      <div className="flex items-center gap-2 text-xs">
                        <Phone className="w-4 h-4 text-[#004527]" />
                        <span className="font-mono font-bold text-slate-700">{selectedOrder.shipping_address.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Driver Info */}
                  <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 space-y-1">
                    <h4 className="text-xs font-extrabold text-[#004527] uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Driver Audit Record
                    </h4>
                    <p className="text-xs text-slate-700 font-bold">
                      Handled by: <span className="font-mono text-[#004527]">{selectedOrder.driver_name || selectedOrder.updated_by || driverIdentity}</span>
                    </p>
                    {selectedOrder.return_reason && (
                      <div className="mt-2 p-3 bg-red-50 rounded-xl border border-red-200">
                        <span className="text-[10px] font-extrabold text-red-600 uppercase block">Return Reason:</span>
                        <p className="text-xs text-red-900 font-medium mt-0.5">{selectedOrder.return_reason}</p>
                      </div>
                    )}
                  </div>

                  {/* Items */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                      Order Items ({selectedOrder.items?.length || 0})
                    </h4>
                    <div className="bg-slate-50 rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden max-h-48 overflow-y-auto">
                      {(!selectedOrder.items || selectedOrder.items.length === 0) ? (
                        <p className="p-4 text-xs text-slate-500">Grocery package</p>
                      ) : (
                        selectedOrder.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center px-4 py-2.5 text-xs">
                            <div className="flex items-center gap-2">
                              <Package className="w-3.5 h-3.5 text-[#004527]" />
                              <span className="font-bold text-slate-800">{it.name || it.product_name || `Item ${idx + 1}`}</span>
                              <span className="text-slate-400">×{it.quantity || it.qty || 1}</span>
                            </div>
                            <span className="font-mono font-extrabold text-[#004527]">
                              ${(Number(it.price || 0) * Number(it.quantity || it.qty || 1)).toFixed(2)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-16 text-center space-y-4">
                  <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-[#004527]">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800">Select a Delivery Record</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                      Click any entry in the list to view full delivery details, customer info, and audit record.
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
