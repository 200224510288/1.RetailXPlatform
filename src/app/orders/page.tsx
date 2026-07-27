'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import {
  Truck,
  Package,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  RefreshCw,
  ShoppingBag,
  ArrowRight,
  Plus,
  Eye,
  X,
  CreditCard,
  User,
  Trash2
} from 'lucide-react';


interface OrderItem {
  id?: string;
  product_id?: string;
  name?: string;
  product_name?: string;
  quantity?: number;
  qty?: number;
  price?: number;
  unit_price?: number;
  line_total?: number;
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
  status?: string;
  payment_method?: string;
  shipping_address?: any;
  created_at?: string;
  updated_at?: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'live' | 'all'>('live');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderRecord | null>(null);

  // Active customer identity states for strict isolation
  const [currentUserEmail, setCurrentUserEmail] = useState<string>('');
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [currentUserName, setCurrentUserName] = useState<string>('');

  // Fetch live orders directly from local DynamoDB filtered strictly for active customer
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const email = typeof window !== 'undefined' ? localStorage.getItem('user_email') || 'customer1@example.com' : 'customer1@example.com';
      const userId = typeof window !== 'undefined' ? localStorage.getItem('user_id') || 'USR-1001' : 'USR-1001';
      const name = typeof window !== 'undefined' ? localStorage.getItem('user_name') || 'Nimal Perera' : 'Nimal Perera';

      setCurrentUserEmail(email);
      setCurrentUserId(userId);
      setCurrentUserName(name);

      // Query order-service with customer query filters
      let queryPath = '/orders';
      if (email || userId) {
        const params = new URLSearchParams();
        if (userId) params.append('customer_id', userId);
        if (email) params.append('customer_email', email);
        queryPath += `?${params.toString()}`;
      }

      const [data, refundsRes] = await Promise.all([
        apiRequest<{ status: string; orders: OrderRecord[] }>(queryPath).catch(() => null),
        apiRequest<{ refunds: Array<{ order_id: string }> }>('/payments/sql/refunds').catch(() => ({ refunds: [] }))
      ]);

      const refundedOrderIds = new Set((refundsRes?.refunds || []).map((r) => r.order_id));

      // Read locally stored customer orders from localStorage
      let localOrders: OrderRecord[] = [];
      try {
        const rawLocal = localStorage.getItem(`orders_${email}`);
        if (rawLocal) localOrders = JSON.parse(rawLocal);
      } catch (e) {}

      let combinedOrders: OrderRecord[] = [];

      if (data && Array.isArray(data.orders)) {
        combinedOrders = [...data.orders];
      }

      // Merge local orders that are not yet in server list
      for (const locOrd of localOrders) {
        if (!combinedOrders.some(o => o.order_id === locOrd.order_id)) {
          combinedOrders.unshift(locOrd);
        }
      }

      // Apply refund status if applicable
      const finalOrders = combinedOrders.map((ord) => {
        if (refundedOrderIds.has(ord.order_id)) {
          return { ...ord, status: 'REFUNDED' };
        }
        return ord;
      });

      setOrders(finalOrders);
    } catch (err) {
      console.warn('Failed to fetch customer orders from DynamoDB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Quick action to seed a new test order directly into DynamoDB and localStorage for persistent verification
  const handleCreateTestOrder = async () => {
    setSeeding(true);
    const loggedInEmail = typeof window !== 'undefined' ? localStorage.getItem('user_email') || 'alokasilva2023@gmail.com' : 'alokasilva2023@gmail.com';
    const loggedInName = typeof window !== 'undefined' ? localStorage.getItem('user_name') || 'Aloka Silva' : 'Aloka Silva';
    const loggedInUserId = typeof window !== 'undefined' ? localStorage.getItem('user_id') || 'a113ed1a-e001-7061-5958-3bb56644a7b0' : 'a113ed1a-e001-7061-5958-3bb56644a7b0';

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    const newTestOrder: OrderRecord = {
      order_id: orderId,
      customer_id: loggedInUserId,
      customer_name: loggedInName,
      customer_email: loggedInEmail,
      items: [
        { product_id: 'PRD-1001', name: 'Fresh Red Apples', quantity: 2, price: 4.99 },
        { product_id: 'PRD-1002', name: 'Fresh Milk 1L', quantity: 1, price: 3.49 }
      ],
      subtotal: 13.47,
      delivery_fee: 2.99,
      total: 16.46,
      payment_method: 'card',
      status: 'PENDING',
      shipping_address: { street: '25 Lake Road', city: 'Kandy', phone: '+94771234567' },
      created_at: new Date().toISOString()
    };

    try {
      // Save locally first
      try {
        const rawLocal = localStorage.getItem(`orders_${loggedInEmail}`);
        const existingLocal: OrderRecord[] = rawLocal ? JSON.parse(rawLocal) : [];
        existingLocal.unshift(newTestOrder);
        localStorage.setItem(`orders_${loggedInEmail}`, JSON.stringify(existingLocal));
      } catch (e) {}

      // Send to server proxy
      await apiRequest<{ status: string; order: OrderRecord }>('/orders', {
        method: 'POST',
        body: JSON.stringify(newTestOrder)
      }).catch(() => null);

      showToast(`🎉 Created Order #${orderId} under ${loggedInName}!`);
      await fetchOrders();
    } catch (err: any) {
      alert('Error creating order: ' + (err.message || err));
    } finally {
      setSeeding(false);
    }
  };

  // Request Refund for order (PostgreSQL refunds table dual-write)
  const handleRequestRefund = async (orderId: string, amount?: number) => {
    const reason = window.prompt(`Please enter reason for requesting refund on Order #${orderId}:`, 'Customer return request');
    if (!reason) return;

    try {
      setLoading(true);
      const res = await apiRequest<{ status: string; message: string }>(`/payments/refund`, {
        method: 'POST',
        body: JSON.stringify({
          order_id: orderId,
          amount: amount || 15.00,
          reason,
          requested_by: currentUserName || currentUserEmail || 'Customer'
        })
      });

      if (res && res.status === 'SUCCESS') {
        showToast(`💸 Refund for Order #${orderId} processed in PostgreSQL & DynamoDB!`);
        if (selectedOrderModal?.order_id === orderId) {
          setSelectedOrderModal((prev) => prev ? { ...prev, status: 'REFUNDED' } : null);
        }
        await fetchOrders();
      }
    } catch (err: any) {
      alert('Refund error: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // Delete a single order from DynamoDB

  const handleDeleteSingleOrder = async (orderId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete order #${orderId} from your DynamoDB records?`)) {
      return;
    }

    try {
      await apiRequest(`/orders/${orderId}`, { method: 'DELETE' });
      showToast(`🗑️ Deleted Order #${orderId} from DynamoDB!`);
      if (selectedOrderModal?.order_id === orderId) {
        setSelectedOrderModal(null);
      }
      await fetchOrders();
    } catch (err: any) {
      alert(`Error deleting order: ${err.message || err}`);
    }
  };

  // Delete all past completed/cancelled orders for active customer
  const handleDeleteAllPastOrders = async () => {
    const pastOrders = orders.filter((o) =>
      o.status && ['DELIVERED', 'COMPLETED', 'CANCELLED'].includes(o.status.toUpperCase())
    );

    if (pastOrders.length === 0) {
      alert('You have no past completed or cancelled orders to delete.');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete all ${pastOrders.length} past order records from DynamoDB?`)) {
      return;
    }

    try {
      setLoading(true);
      for (const ord of pastOrders) {
        await apiRequest(`/orders/${ord.order_id}`, { method: 'DELETE' });
      }
      showToast(`🗑️ Deleted ${pastOrders.length} past order records from DynamoDB!`);
      await fetchOrders();
    } catch (err: any) {
      alert(`Error deleting past orders: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };


  // Standard Milestone Evaluator based on live DynamoDB status
  const getOrderMilestones = (statusStr?: string) => {
    const s = (statusStr || 'PENDING').toUpperCase();
    return [
      {
        step: 'Order Placed',
        detail: 'Received in Database',
        completed: true
      },
      {
        step: 'Payment Confirmed',
        detail: 'Verified & Authorized',
        completed: s !== 'CANCELLED'
      },
      {
        step: 'Order Packing & Processing',
        detail: s === 'PROCESSING' ? 'In Progress' : ['PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(s) ? 'Completed' : 'Pending',
        completed: ['PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(s)
      },
      {
        step: 'Out for Delivery',
        detail: s === 'OUT_FOR_DELIVERY' ? 'In Transit' : s === 'DELIVERED' ? 'Completed' : 'Pending',
        completed: ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(s)
      },
      {
        step: 'Order Delivered',
        detail: s === 'DELIVERED' ? 'Handed to Customer' : 'Awaiting Delivery',
        completed: s === 'DELIVERED'
      }
    ];
  };

  // Active (Live/In-transit) orders vs Completed orders
  const liveOrders = orders.filter(
    (o) => !o.status || ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'IN_TRANSIT'].includes(o.status.toUpperCase())
  );

  const activeOrder = liveOrders.length > 0 ? liveOrders[0] : orders.length > 0 ? orders[0] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 relative font-sans">
      
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#aef2c4]/40 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#b9f474]" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#004527] tracking-tight flex items-center gap-3">
            <Truck className="w-8 h-8 text-[#004527]" /> Live Orders & Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time status updates synced directly from local DynamoDB database table <code className="font-mono text-[#004527] font-bold">smartretailx-orders</code>
          </p>
          {currentUserEmail && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-[#004527] rounded-full border border-emerald-200 text-[11px] font-bold mt-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Private Customer Session: Showing orders for {currentUserName || currentUserEmail} ({currentUserEmail})</span>
            </div>
          )}
        </div>


        {/* Action Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={fetchOrders}
            className="px-3.5 py-2 bg-white text-[#004527] font-bold text-xs rounded-xl border border-[#bfc9bf]/50 hover:bg-[#f3f4f2] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>

          <button
            onClick={handleCreateTestOrder}
            disabled={seeding}
            className="px-4 py-2 bg-[#ffa454] text-[#713b00] font-extrabold text-xs rounded-xl hover:bg-[#ffb877] transition-all flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
          >
            {seeding ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            {seeding ? 'Saving...' : 'Create Order in DB'}
          </button>

          <button
            onClick={handleDeleteAllPastOrders}
            className="px-3.5 py-2 bg-red-50 text-red-700 hover:bg-red-100 font-extrabold text-xs rounded-xl border border-red-200 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            title="Delete all past completed/cancelled orders"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" /> Delete Past Orders
          </button>


          {/* Tab Selector */}
          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              onClick={() => setActiveTab('live')}
              className={`py-1.5 px-4 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'live'
                  ? 'bg-[#004527] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Shipments ({liveOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`py-1.5 px-4 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#004527] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Orders ({orders.length})
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center text-slate-500 font-bold">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#004527] mb-3" />
          Querying live orders from Amazon DynamoDB...
        </div>
      ) : orders.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 bg-emerald-50 text-[#004527] rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-xl font-extrabold text-[#191c1b]">No Orders Found in DynamoDB</h3>
            <p className="text-xs text-slate-500">
              You don't have any orders saved in your local database yet. Complete a checkout or click "Create Order in DB" above!
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={handleCreateTestOrder}
              className="bg-[#ffa454] text-[#713b00] px-6 py-2.5 rounded-full text-xs font-extrabold shadow-md hover:bg-[#ffb877] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Test Order in DB
            </button>
            <Link
              href="/"
              className="bg-[#004527] text-white px-6 py-2.5 rounded-full text-xs font-extrabold shadow-md hover:bg-[#1b5e3b] transition-all flex items-center gap-2"
            >
              Shop Fresh Catalogue <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : activeTab === 'live' && activeOrder ? (
        /* Live Tracking View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Status & Order Details */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
              
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-400 font-medium">DynamoDB Order ID</span>
                  <h3 className="text-2xl font-black text-[#004527] font-mono">{activeOrder.order_id}</h3>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    Placed: {activeOrder.created_at ? new Date(activeOrder.created_at).toLocaleString() : 'Just Now'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="bg-emerald-500/15 text-emerald-700 text-xs font-extrabold px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 border border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    {activeOrder.status || 'PENDING'}
                  </span>
                  <span className="text-xs text-[#004527] font-extrabold font-mono block mt-1">
                    Total: ${activeOrder.total ? Number(activeOrder.total).toFixed(2) : '0.00'}
                  </span>
                </div>
              </div>

              {/* Standard Progress Steps Timeline */}
              <div className="space-y-4 pt-2">
                <h4 className="font-bold text-xs text-[#004527] uppercase tracking-wider">
                  Order Fulfillment Status Milestones
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {getOrderMilestones(activeOrder.status).map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border text-xs flex flex-col justify-between ${
                        item.completed
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950 font-bold'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {item.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        )}
                        <span className="line-clamp-1 text-[11px]">{item.step}</span>
                      </div>
                      <span className="text-[10px] block text-slate-500 font-normal">{item.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Order Items List from DB */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-sm text-[#004527] border-b border-slate-100 pb-3">
                Items in Order ({activeOrder.items?.length || 0})
              </h4>
              <div className="space-y-3">
                {(!activeOrder.items || activeOrder.items.length === 0) ? (
                  <p className="text-xs text-slate-500 py-2">Fresh Grocery Selection Package</p>
                ) : (
                  activeOrder.items.map((it, idx) => {
                    const name = it.name || it.product_name || `Product ${it.product_id || it.id || idx + 1}`;
                    const qty = it.quantity || it.qty || 1;
                    const price = Number(it.price || it.unit_price || 4.99);
                    return (
                      <div key={idx} className="flex items-center justify-between p-3 bg-[#f7f8f6] rounded-2xl border border-slate-200/60">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#004527]/10 text-[#004527] flex items-center justify-center font-bold">
                            <Package className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-bold text-xs text-slate-900">{name}</h5>
                            <span className="text-[11px] text-slate-500">Qty: {qty} • Price: ${price.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="text-right font-mono font-extrabold text-[#004527] text-xs">
                          ${(price * qty).toFixed(2)}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Customer & Payment Summary Info */}
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-sm text-[#004527] border-b border-slate-100 pb-3">
                Order Recipient & Address
              </h4>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Customer Name</span>
                  <strong className="text-slate-900 font-bold">{activeOrder.customer_name || 'Nimal Perera'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Customer Email</span>
                  <strong className="text-slate-700 font-mono">{activeOrder.customer_email || 'customer1@example.com'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Delivery Address</span>
                  <strong className="text-slate-700 font-bold">
                    {activeOrder.shipping_address?.street || '25 Lake Road'}, {activeOrder.shipping_address?.city || 'Kandy'}
                  </strong>
                </div>
                {activeOrder.shipping_address?.phone && (
                  <div>
                    <span className="text-slate-400 block font-medium">Contact Phone</span>
                    <strong className="text-slate-700 font-mono">{activeOrder.shipping_address.phone}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Order Payment & Total Summary Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3 text-xs">
              <h4 className="font-bold text-sm text-[#004527] border-b border-slate-100 pb-3">
                Payment & Price Summary
              </h4>
              
              <div className="flex justify-between text-slate-600">
                <span>Payment Method</span>
                <span className="font-bold text-slate-800 uppercase">{activeOrder.payment_method || 'Credit Card'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-slate-800">${activeOrder.subtotal ? Number(activeOrder.subtotal).toFixed(2) : '0.00'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-mono font-bold text-slate-800">${activeOrder.delivery_fee ? Number(activeOrder.delivery_fee).toFixed(2) : '2.99'}</span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline font-bold text-sm text-[#004527]">
                <span>Order Total</span>
                <span className="text-lg font-mono font-extrabold">${activeOrder.total ? Number(activeOrder.total).toFixed(2) : '0.00'}</span>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* All Orders Table View */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="text-lg font-extrabold text-[#004527]">DynamoDB Order History ({orders.length} Records)</h3>
            <button
              onClick={handleCreateTestOrder}
              disabled={seeding}
              className="bg-[#ffa454] text-[#713b00] px-4 py-1.5 rounded-full text-xs font-bold shadow-xs hover:bg-[#ffb877] transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Create Order
            </button>
          </div>

          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.order_id}
                onClick={() => setSelectedOrderModal(ord)}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[#f7f8f6] hover:bg-slate-100/80 rounded-2xl border border-slate-200/60 gap-3 transition-colors cursor-pointer group"
              >
                <div>
                  <span className="font-extrabold font-mono text-sm text-[#004527] group-hover:underline flex items-center gap-2">
                    {ord.order_id}
                    <Eye className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004527]" />
                  </span>
                  <span className="text-xs text-slate-600 font-medium">
                    {ord.customer_name || 'Customer'} • {ord.customer_email || 'n/a'}
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Placed: {ord.created_at ? new Date(ord.created_at).toLocaleString() : 'N/A'} • {ord.items?.length || 1} items
                  </span>
                </div>

                <div className="flex items-center gap-4 sm:text-right justify-between sm:justify-end">
                  <div>
                    <span className="font-extrabold text-sm text-slate-900 font-mono block">
                      ${ord.total ? Number(ord.total).toFixed(2) : '0.00'}
                    </span>
                    <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {ord.status || 'PENDING'}
                    </span>
                  </div>

                  <button
                    onClick={(e) => { e.stopPropagation(); setSelectedOrderModal(ord); }}
                    className="px-3 py-1.5 bg-[#004527] text-white rounded-xl text-xs font-bold shadow-xs hover:bg-[#1b5e3b] transition-all cursor-pointer hidden sm:flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>

                  <button
                    onClick={(e) => handleDeleteSingleOrder(ord.order_id, e)}
                    className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-bold border border-red-200 transition-all cursor-pointer"
                    title="Delete this order record from DynamoDB"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pop-up Order Details Modal for All Orders Tab */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs text-slate-400 font-mono">DynamoDB Record #{selectedOrderModal.order_id}</span>
                <h3 className="text-xl font-black text-[#004527] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#004527]" /> Order Summary & Fulfillment Details
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderModal(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status & Milestones */}
            <div className="space-y-3 bg-[#f7f8f6] p-4 rounded-2xl border border-slate-200">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500">Live Status:</span>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-300">
                  {selectedOrderModal.status || 'PENDING'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
                {getOrderMilestones(selectedOrderModal.status).map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border text-[11px] ${
                      m.completed ? 'bg-emerald-50 border-emerald-200 text-emerald-950 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-bold mb-0.5">
                      {m.completed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" /> : <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
                      <span className="truncate">{m.step}</span>
                    </div>
                    <span className="text-[9px] block text-slate-500 font-normal">{m.detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recipient & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                <h4 className="font-extrabold text-[#004527] mb-2 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#004527]" /> Customer Recipient
                </h4>
                <p><span className="text-slate-400">Name:</span> <strong className="text-slate-900">{selectedOrderModal.customer_name || 'Customer'}</strong></p>
                <p><span className="text-slate-400">Email:</span> <strong className="text-slate-700 font-mono">{selectedOrderModal.customer_email || 'n/a'}</strong></p>
                <p><span className="text-slate-400">Placed:</span> <strong className="text-slate-700">{selectedOrderModal.created_at ? new Date(selectedOrderModal.created_at).toLocaleString() : 'N/A'}</strong></p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                <h4 className="font-extrabold text-[#004527] mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#004527]" /> Delivery Address
                </h4>
                <p><span className="text-slate-400">Street:</span> <strong className="text-slate-900">{selectedOrderModal.shipping_address?.street || '25 Lake Road'}</strong></p>
                <p><span className="text-slate-400">City:</span> <strong className="text-slate-700">{selectedOrderModal.shipping_address?.city || 'Kandy'}</strong></p>
                {selectedOrderModal.shipping_address?.phone && (
                  <p><span className="text-slate-400">Phone:</span> <strong className="text-slate-700 font-mono">{selectedOrderModal.shipping_address.phone}</strong></p>
                )}
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-xs text-[#004527] uppercase tracking-wider">
                Order Line Items ({selectedOrderModal.items?.length || 0})
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(!selectedOrderModal.items || selectedOrderModal.items.length === 0) ? (
                  <p className="text-xs text-slate-500 py-2">Fresh Grocery Produce Package</p>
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

            {/* Price Breakdown */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Payment Method</span>
                <span className="font-bold text-slate-800 uppercase">{selectedOrderModal.payment_method || 'Credit Card'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-slate-800">${selectedOrderModal.subtotal ? Number(selectedOrderModal.subtotal).toFixed(2) : '0.00'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-mono font-bold text-slate-800">${selectedOrderModal.delivery_fee ? Number(selectedOrderModal.delivery_fee).toFixed(2) : '2.99'}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline font-bold text-sm text-[#004527]">
                <span>Total Paid</span>
                <span className="text-lg font-mono font-extrabold">${selectedOrderModal.total ? Number(selectedOrderModal.total).toFixed(2) : '0.00'}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRequestRefund(selectedOrderModal.order_id, Number(selectedOrderModal.total || 0))}
                  disabled={selectedOrderModal.status === 'REFUNDED'}
                  className="px-4 py-2.5 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                  {selectedOrderModal.status === 'REFUNDED' ? 'Order Refunded' : 'Request Refund'}
                </button>

                <button
                  onClick={() => handleDeleteSingleOrder(selectedOrderModal.order_id)}
                  className="px-4 py-2.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4 text-red-600" /> Delete Record
                </button>
              </div>

              <button
                onClick={() => setSelectedOrderModal(null)}
                className="px-6 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-bold hover:bg-[#1b5e3b] transition-all cursor-pointer shadow-xs"
              >
                Close Order Details
              </button>
            </div>


          </div>
        </div>
      )}

    </div>
  );
}
