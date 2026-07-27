'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import {
  Package,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  Truck,
  DollarSign,
  User,
  MapPin,
  X,
  Plus,
  ShieldCheck,
  CreditCard,
  ChevronDown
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
}

interface OrderRecord {
  order_id: string;
  customer_id?: string;
  customer_name?: string;
  customer_email?: string;
  items?: OrderItem[];
  subtotal?: number;
  delivery_fee?: number;
  discount?: number;
  total?: number;
  shipping_address?: {
    street?: string;
    city?: string;
    phone?: string;
    line_1?: string;
  };
  payment_method?: string;
  status?: string;
  driver_name?: string;
  updated_by?: string;
  created_at?: string;
  updated_at?: string;
}

interface DeliveryStaffRecord {
  id?: string;
  user_id?: string;
  email?: string;
  fullName?: string;
  first_name?: string;
  last_name?: string;
  role?: string;
}

const statusOptions = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED'
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [deliveryStaffList, setDeliveryStaffList] = useState<DeliveryStaffRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>('ALL');

  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchDeliveryStaff = async () => {
    try {
      const data = await apiRequest<{ status: string; users: DeliveryStaffRecord[] }>('/users');
      if (data && Array.isArray(data.users)) {
        const staff = data.users.filter((u) => {
          const r = (u.role || '').toLowerCase();
          return r.includes('delivery') || r.includes('driver') || r.includes('staff');
        });
        setDeliveryStaffList(staff);
      }
    } catch (err) {
      console.warn('Error fetching registered delivery staff:', err);
    }
  };

  const fetchAllOrders = async () => {
    setLoading(true);
    try {
      const [ordersRes, refundsRes] = await Promise.all([
        apiRequest<{ status: string; orders: OrderRecord[] }>('/orders').catch(() => ({ orders: [] })),
        apiRequest<{ refunds: Array<{ order_id: string }> }>('/payments/sql/refunds').catch(() => ({ refunds: [] }))
      ]);

      const refundedOrderIds = new Set((refundsRes.refunds || []).map((r) => r.order_id));

      if (ordersRes && Array.isArray(ordersRes.orders)) {
        const mergedOrders = ordersRes.orders.map((ord) => {
          if (refundedOrderIds.has(ord.order_id)) {
            return { ...ord, status: 'REFUNDED' };
          }
          return ord;
        });
        setOrders(mergedOrders);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
    fetchDeliveryStaff();
  }, []);

  // Update order status in DynamoDB
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      showToast(`✅ Order #${orderId} status updated to ${newStatus}`);
      if (selectedOrderModal?.order_id === orderId) {
        setSelectedOrderModal((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      await fetchAllOrders();
    } catch (err: any) {
      alert('Error updating status: ' + (err.message || err));
    }
  };

  // Delete order from DynamoDB
  const handleDeleteOrder = async (orderId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete order #${orderId} from DynamoDB?`)) return;

    try {
      await apiRequest(`/orders/${orderId}`, { method: 'DELETE' });
      showToast(`🗑️ Order #${orderId} deleted from DynamoDB`);
      if (selectedOrderModal?.order_id === orderId) {
        setSelectedOrderModal(null);
      }
      await fetchAllOrders();
    } catch (err: any) {
      alert('Error deleting order: ' + (err.message || err));
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      (o.order_id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.customer_email || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTab =
      selectedStatusTab === 'ALL' ||
      (o.status || 'PENDING').toUpperCase() === selectedStatusTab;

    return matchesSearch && matchesTab;
  });

  // Calculate Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const activeOrdersCount = orders.filter((o) =>
    ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'OUT_FOR_DELIVERY'].includes((o.status || '').toUpperCase())
  ).length;
  const deliveredCount = orders.filter((o) => (o.status || '').toUpperCase() === 'DELIVERED').length;
  const refundedCount = orders.filter((o) => (o.status || '').toUpperCase() === 'REFUNDED').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-[100] bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl border border-emerald-500/30 flex items-center gap-3 text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#aef2c4]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-[#004527] rounded-full text-xs font-bold mb-2 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Store Admin Management (DynamoDB smartretailx-orders)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#004527]">
            All Store Orders Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            View, track, update live status, and manage all customer orders in real-time
          </p>
        </div>

        <button
          onClick={fetchAllOrders}
          className="px-4 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-extrabold shadow-sm hover:bg-[#1b5e3b] transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Orders
        </button>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Total Store Orders</span>
            <Package className="w-5 h-5 text-[#004527]" />
          </div>
          <div className="text-2xl font-black font-mono text-[#004527]">{orders.length}</div>
          <span className="text-[11px] text-slate-400 block font-medium">All DynamoDB Customer Records</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Active In Delivery</span>
            <Truck className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-600">{activeOrdersCount}</div>
          <span className="text-[11px] text-slate-400 block font-medium">Orders currently being fulfilled</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Completed Orders</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-600">{deliveredCount}</div>
          <span className="text-[11px] text-slate-400 block font-medium">Successfully delivered to customers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Total Order Volume</span>
            <DollarSign className="w-5 h-5 text-[#004527]" />
          </div>
          <div className="text-2xl font-black font-mono text-[#004527]">${totalRevenue.toFixed(2)}</div>
          <span className="text-[11px] text-slate-400 block font-medium">Gross revenue across all orders</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Order ID, Customer Name, or Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#004527]"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {['ALL', 'PENDING', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REFUNDED'].map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedStatusTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedStatusTab === tab
                    ? 'bg-[#004527] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'ALL' ? `All (${orders.length})` : tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="text-base font-extrabold text-[#004527]">
            DynamoDB Customer Orders ({filteredOrders.length} Records)
          </h3>
          <span className="text-xs text-slate-400 font-mono">Live Sync</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#004527]" />
            <p className="text-xs font-bold">Querying DynamoDB Order Records...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Package className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-xs font-bold">No order records match your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider">
                  <th className="py-3 px-3">Order ID</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Driver / Staff</th>
                  <th className="py-3 px-3">Line Items</th>
                  <th className="py-3 px-3">Total Paid</th>
                  <th className="py-3 px-3">Live Status</th>
                  <th className="py-3 px-3">Order Date</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((ord) => (
                  <tr
                    key={ord.order_id}
                    onClick={() => setSelectedOrderModal(ord)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-3 font-mono font-extrabold text-[#004527] group-hover:underline">
                      {ord.order_id}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-slate-900">{ord.customer_name || 'Customer'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{ord.customer_email || 'n/a'}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-extrabold text-[#004527] flex items-center gap-1.5 font-mono text-[11px]">
                        <Truck className="w-3.5 h-3.5 text-[#004527] flex-shrink-0" />
                        <span className={`truncate max-w-[140px] px-2 py-0.5 rounded-md ${
                          ord.driver_name && ord.driver_name !== 'Unassigned Driver'
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-bold'
                            : 'text-slate-400 font-normal'
                        }`}>
                          {ord.driver_name || ord.updated_by || 'Unassigned'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-semibold text-slate-600">
                      {ord.items?.length || 1} items
                    </td>

                    <td className="py-3.5 px-3 font-mono font-extrabold text-slate-900 text-sm">
                      ${Number(ord.total || 0).toFixed(2)}
                    </td>

                    <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={(ord.status || 'PENDING').toUpperCase()}
                        onChange={(e) => handleUpdateStatus(ord.order_id, e.target.value)}
                        className="px-2.5 py-1 text-[11px] font-extrabold rounded-lg border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:border-[#004527] cursor-pointer"
                      >
                        {statusOptions.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-3 text-slate-400 text-[11px]">
                      {ord.created_at ? new Date(ord.created_at).toLocaleString() : 'N/A'}
                    </td>

                    <td className="py-3.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedOrderModal(ord)}
                          className="px-3 py-1.5 bg-[#004527] text-white rounded-xl text-[11px] font-bold hover:bg-[#1b5e3b] transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                        <button
                          onClick={(e) => handleDeleteOrder(ord.order_id, e)}
                          className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl border border-red-200 transition-all cursor-pointer"
                          title="Delete from DynamoDB"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Interactive Order Details Modal */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs text-slate-400 font-mono">DynamoDB Record #{selectedOrderModal.order_id}</span>
                <h3 className="text-xl font-black text-[#004527] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#004527]" /> Admin Order Details & Status Control
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderModal(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status Control Buttons */}
            <div className="bg-[#f7f8f6] p-4 rounded-2xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-600 block">Change Status in DynamoDB:</span>
              <div className="flex flex-wrap gap-2">
                {statusOptions.map((st) => (
                  <button
                    key={st}
                    onClick={() => handleUpdateStatus(selectedOrderModal.order_id, st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      (selectedOrderModal.status || 'PENDING').toUpperCase() === st
                        ? 'bg-[#004527] text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer & Address Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                <h4 className="font-extrabold text-[#004527] mb-2 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#004527]" /> Customer Profile
                </h4>
                <p><span className="text-slate-400">Name:</span> <strong className="text-slate-900">{selectedOrderModal.customer_name || 'Customer'}</strong></p>
                <p><span className="text-slate-400">Email:</span> <strong className="text-slate-700 font-mono">{selectedOrderModal.customer_email || 'n/a'}</strong></p>
                <p><span className="text-slate-400">ID:</span> <strong className="text-slate-700 font-mono">{selectedOrderModal.customer_id || 'n/a'}</strong></p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                <h4 className="font-extrabold text-[#004527] mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#004527]" /> Shipping Address
                </h4>
                <p><span className="text-slate-400">Street:</span> <strong className="text-slate-900">{selectedOrderModal.shipping_address?.street || selectedOrderModal.shipping_address?.line_1 || '25 Lake Road'}</strong></p>
                <p><span className="text-slate-400">City:</span> <strong className="text-slate-700">{selectedOrderModal.shipping_address?.city || 'Kandy'}</strong></p>
                {selectedOrderModal.shipping_address?.phone && (
                  <p><span className="text-slate-400">Phone:</span> <strong className="text-slate-700 font-mono">{selectedOrderModal.shipping_address.phone}</strong></p>
                )}
              </div>
            </div>

            {/* Driver & Fulfillment Audit Info Card */}
            <div className="bg-[#f0f7f2] p-4 rounded-2xl border border-emerald-200 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200/60 pb-2">
                <h4 className="font-extrabold text-[#004527] flex items-center gap-1.5 text-sm">
                  <Truck className="w-4 h-4 text-[#004527]" /> Driver & Delivery Audit Tracker
                </h4>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase text-slate-500">Assign Driver:</span>
                  <select
                    value={selectedOrderModal.driver_name || 'Unassigned Driver'}
                    onChange={async (e) => {
                      const newDriver = e.target.value;
                      try {
                        await apiRequest(`/orders/${selectedOrderModal.order_id}/status`, {
                          method: 'PUT',
                          body: JSON.stringify({
                            status: selectedOrderModal.status || 'CONFIRMED',
                            driver_name: newDriver,
                            updated_by: newDriver
                          })
                        });
                        setSelectedOrderModal((prev) => (prev ? { ...prev, driver_name: newDriver, updated_by: newDriver } : null));
                        showToast(`🚚 Registered Staff "${newDriver}" assigned to Order #${selectedOrderModal.order_id}`);
                        await fetchAllOrders();
                      } catch (err: any) {
                        alert('Error assigning driver: ' + (err.message || err));
                      }
                    }}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded-xl text-xs font-mono font-extrabold text-[#004527] focus:outline-none cursor-pointer shadow-2xs"
                  >
                    <option value="Unassigned Driver">-- Select Registered Delivery Staff --</option>
                    {deliveryStaffList.map((u) => {
                      const name = u.fullName || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'Delivery Staff';
                      return (
                        <option key={u.id || u.user_id || u.email} value={name}>
                          🚚 {name} ({u.email || u.role})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Selected & Handled By:</span>
                  <strong className="text-[#004527] font-mono text-xs block truncate">{selectedOrderModal.driver_name || selectedOrderModal.updated_by || 'Unassigned Driver'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Current Order Status:</span>
                  <strong className="text-slate-900 font-mono text-xs block">{selectedOrderModal.status || 'PENDING'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Last Status Update:</span>
                  <strong className="text-slate-700 text-xs block">{selectedOrderModal.updated_at ? new Date(selectedOrderModal.updated_at).toLocaleString() : 'N/A'}</strong>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-xs text-[#004527] uppercase tracking-wider">
                Order Items ({selectedOrderModal.items?.length || 0})
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(!selectedOrderModal.items || selectedOrderModal.items.length === 0) ? (
                  <p className="text-xs text-slate-500 py-2">Grocery Produce Package</p>
                ) : (
                  selectedOrderModal.items.map((it, idx) => {
                    const name = it.name || it.product_name || `Item ${idx + 1}`;
                    const qty = it.quantity || it.qty || 1;
                    const price = Number(it.price || it.unit_price || 4.99);
                    return (
                      <div key={idx} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-[#004527]" />
                          <span className="font-bold text-slate-800">{name}</span>
                          <span className="text-slate-500">x{qty}</span>
                        </div>
                        <span className="font-mono font-extrabold text-[#004527]">${(price * qty).toFixed(2)}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Payment Method</span>
                <span className="font-bold text-slate-800 uppercase">{selectedOrderModal.payment_method || 'CARD'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-slate-800">${Number(selectedOrderModal.subtotal || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-mono font-bold text-slate-800">${Number(selectedOrderModal.delivery_fee || 2.99).toFixed(2)}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline font-bold text-sm text-[#004527]">
                <span>Total Amount</span>
                <span className="text-lg font-mono font-extrabold">${Number(selectedOrderModal.total || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <button
                onClick={() => handleDeleteOrder(selectedOrderModal.order_id)}
                className="px-4 py-2.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4 text-red-600" /> Delete Order Record
              </button>

              <button
                onClick={() => setSelectedOrderModal(null)}
                className="px-6 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-bold hover:bg-[#1b5e3b] transition-all cursor-pointer shadow-xs"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
