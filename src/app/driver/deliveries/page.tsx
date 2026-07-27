'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import { apiRequest } from '@/lib/api-client';
import {
  Navigation,
  MapPin,
  Phone,
  CheckCircle2,
  Package,
  User,
  Truck,
  RefreshCw,
  XCircle,
  AlertTriangle,
  FileText,
  Clock,
  Filter,
  Check,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

interface OrderItem {
  name?: string;
  product_name?: string;
  quantity?: number;
  qty?: number;
  price?: number;
}

interface OrderRecord {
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

export default function DriverDeliveriesPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [driverIdentity, setDriverIdentity] = useState<string>('Delivery Staff');
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Tab Filtering & Search
  const [activeTab, setActiveTab] = useState<'ALL' | 'MY_STOPS' | 'DELIVERED'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Return Modal State
  const [showReturnModal, setShowReturnModal] = useState<boolean>(false);
  const [returnReason, setReturnReason] = useState<string>('Customer Not Available');
  const [customNotes, setCustomNotes] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchOutForDeliveryOrders = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ status: string; orders: OrderRecord[] }>('/orders');
      if (res && Array.isArray(res.orders)) {
        // Only show orders that are actively OUT_FOR_DELIVERY
        const driverOrders = res.orders.filter((o) =>
          (o.status || '').toUpperCase() === 'OUT_FOR_DELIVERY'
        );
        setOrders(driverOrders);

        if (driverOrders.length > 0 && !selectedOrderId) {
          setSelectedOrderId(driverOrders[0].order_id);
        }
      }
    } catch (err) {
      console.warn('Error fetching driver deliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      let savedName = localStorage.getItem('user_name') || localStorage.getItem('user_email');
      if (!savedName) {
        const matchName = document.cookie.match(/user_name=([^;]+)/);
        const matchEmail = document.cookie.match(/user_email=([^;]+)/);
        if (matchName) savedName = decodeURIComponent(matchName[1]);
        else if (matchEmail) savedName = decodeURIComponent(matchEmail[1]);
      }
      if (savedName) {
        setDriverIdentity(savedName);
      }
    }
    fetchOutForDeliveryOrders();
  }, []);

  const selectedOrder = orders.find((o) => o.order_id === selectedOrderId) || orders[0];

  const handleSelectOrder = async (orderId: string) => {
    setSelectedOrderId(orderId);
    const target = orders.find((o) => o.order_id === orderId);
    if (target) {
      const activeDriver = driverIdentity || 'Delivery Staff';
      try {
        await apiRequest(`/orders/${orderId}/status`, {
          method: 'PUT',
          body: JSON.stringify({
            status: target.status || 'OUT_FOR_DELIVERY',
            driver_name: activeDriver,
            updated_by: activeDriver
          })
        });
        setOrders((prev) =>
          prev.map((o) => (o.order_id === orderId ? { ...o, driver_name: activeDriver, updated_by: activeDriver } : o))
        );
        showToast(`⚡ Order #${orderId} assigned to driver ${activeDriver}`);
      } catch (err) {
        console.warn('Driver claim error:', err);
      }
    }
  };

  const handleUpdateDeliveryStatus = async (orderId: string, newStatus: string, reasonDetails?: string) => {
    if (!orderId) return;
    setUpdating(true);
    try {
      const activeDriver = driverIdentity || 'Delivery Staff';
      const bodyPayload: any = {
        status: newStatus,
        driver_name: activeDriver,
        updated_by: activeDriver
      };
      if (reasonDetails) {
        bodyPayload.return_reason = reasonDetails;
      }

      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify(bodyPayload)
      });

      // When DELIVERED or RETURNED: save to history log and redirect to tracking-update
      if (['DELIVERED', 'RETURNED'].includes(newStatus)) {
        setShowReturnModal(false);

        // Find the full order object and save it to localStorage completed history
        const completedOrder = orders.find(o => o.order_id === orderId);
        if (completedOrder && typeof window !== 'undefined') {
          const historyKey = `driver_completed_${activeDriver}`;
          const existing: OrderRecord[] = JSON.parse(localStorage.getItem(historyKey) || '[]');
          const alreadyThere = existing.some(o => o.order_id === orderId);
          if (!alreadyThere) {
            existing.unshift({
              ...completedOrder,
              status: newStatus,
              driver_name: activeDriver,
              updated_by: activeDriver,
              return_reason: reasonDetails,
              updated_at: new Date().toISOString()
            });
            localStorage.setItem(historyKey, JSON.stringify(existing));
          }
        }

        // Remove completed order from the active list immediately
        setOrders((prev) => prev.filter((o) => o.order_id !== orderId));

        showToast(`✅ Order #${orderId} marked ${newStatus} — moving to Delivery History`);

        // Brief pause so the toast is visible, then redirect to history page
        setTimeout(() => {
          router.push('/driver/tracking-update');
        }, 1200);
        return;
      }

      // For non-terminal status updates (PICKUP etc.) — just update in place
      showToast(`✅ Order #${orderId} status → ${newStatus}`);
      setOrders((prev) =>
        prev.map((o) =>
          o.order_id === orderId
            ? { ...o, status: newStatus, driver_name: activeDriver, updated_by: activeDriver }
            : o
        )
      );
    } catch (err: any) {
      alert('Error updating delivery status: ' + (err.message || err));
    } finally {
      setUpdating(false);
    }
  };

  const handleStartNav = (address: string) => {
    window.open(`https://maps.google.com/?q=${encodeURIComponent(address)}`, '_blank');
  };

  // All fetched orders are OUT_FOR_DELIVERY — no need to filter by status
  const activeUncompletedOrders = orders; // all are active
  const myAssignedStops = orders.filter(
    (o) => (o.driver_name || '').toLowerCase() === driverIdentity.toLowerCase()
  );
  // completedToday is fetched by the history page — show 0 here as badge
  const completedToday: OrderRecord[] = [];

  // Filter by search + tab only (no status filter needed — all are OUT_FOR_DELIVERY)
  const displayedOrders = orders.filter((o) => {
    const matchesSearch =
      searchQuery === '' ||
      o.order_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.customer_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.shipping_address?.street || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'MY_STOPS') {
      return (o.driver_name || '').toLowerCase() === driverIdentity.toLowerCase();
    }
    return true; // ALL tab shows everything
  });

  return (
    <AuthGuard requiredRole="DeliveryStaff">
      <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-24 md:pb-12 flex flex-col">
        
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-50 bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl border border-emerald-400 text-xs font-extrabold flex items-center gap-2.5 animate-bounce">
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Return Reason Modal */}
        {showReturnModal && selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-red-700">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="text-base font-extrabold">Mark Order as RETURNED</h3>
                </div>
                <button
                  onClick={() => setShowReturnModal(false)}
                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-500 font-medium">
                Please select the reason for returning Order <strong className="font-mono text-slate-800">#{selectedOrder.order_id}</strong>:
              </p>

              <div className="space-y-2 text-xs">
                {[
                  'Customer Not Available',
                  'Incorrect Address / Cannot Locate',
                  'Customer Refused Delivery',
                  'Damaged / Defective Goods',
                  'Other Reason'
                ].map((reason) => (
                  <label
                    key={reason}
                    onClick={() => setReturnReason(reason)}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      returnReason === reason
                        ? 'border-red-600 bg-red-50 text-red-900 font-extrabold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="returnReason"
                      checked={returnReason === reason}
                      onChange={() => setReturnReason(reason)}
                      className="accent-red-700"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase">Additional Driver Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Called customer 3 times, neighbor confirmed customer is out of city."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowReturnModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition-all"
                >
                  Cancel
                </button>
                <button
                  disabled={updating}
                  onClick={() =>
                    handleUpdateDeliveryStatus(
                      selectedOrder.order_id,
                      'RETURNED',
                      `${returnReason}${customNotes ? ` - ${customNotes}` : ''}`
                    )
                  }
                  className="flex-1 py-2.5 bg-red-700 hover:bg-red-800 text-white font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  {updating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                  Confirm Return
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Header Bar */}
        <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-[#004527]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#004527] tracking-tight">Driver Dispatch & Deliveries</h2>
              <p className="text-xs text-slate-500 font-bold">{activeUncompletedOrders.length} active delivery stop{activeUncompletedOrders.length === 1 ? '' : 's'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right border-r border-slate-200 pr-3">
              <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Logged-in Driver</span>
              <span className="text-xs font-bold font-mono text-[#004527]">👤 {driverIdentity}</span>
            </div>

            <button
              onClick={fetchOutForDeliveryOrders}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
              title="Refresh Deliveries"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('cognito_jwt_token');
                  localStorage.removeItem('cognito_access_token');
                  localStorage.removeItem('user_email');
                  localStorage.removeItem('user_roles');
                  document.cookie = 'cognito_jwt_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0';
                  document.cookie = 'user_roles=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0';
                }
                window.location.replace('/login');
              }}
              className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </header>

        <div className="bg-white border-b border-slate-200 py-3 px-6 lg:px-12">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  activeTab === 'ALL'
                    ? 'bg-[#004527] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                🚚 Active Dispatch ({activeUncompletedOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('MY_STOPS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  activeTab === 'MY_STOPS'
                    ? 'bg-[#004527] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                👤 My Assigned ({myAssignedStops.length})
              </button>
              <Link
                href="/driver/tracking-update"
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300 transition-all flex items-center gap-1.5"
              >
                ✅ Delivery History ({completedToday.length})
              </Link>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID, customer name..."
              className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#004527] min-w-[220px]"
            />
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left 7 Cols: Active Selected Delivery Card */}
          <div className="lg:col-span-7 space-y-6">
            {selectedOrder ? (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-6 p-6">
                
                {/* Order Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Selected Active Delivery</span>
                    <h3 className="text-xl font-extrabold text-[#004527] font-mono">
                      Order #{selectedOrder.order_id}
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-emerald-800 block mt-0.5">
                      🚚 Assigned Driver: <strong>{selectedOrder.driver_name || driverIdentity}</strong>
                    </span>
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-extrabold rounded-full border ${
                      (selectedOrder.status || '').toUpperCase() === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : (selectedOrder.status || '').toUpperCase() === 'RETURNED'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : 'bg-sky-100 text-sky-800 border-sky-300'
                    }`}
                  >
                    {(selectedOrder.status || 'OUT_FOR_DELIVERY').replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Recipient Details */}
                <div className="bg-[#f8faf8] p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-[#004527] font-extrabold text-sm">
                    <User className="w-4 h-4" />
                    <span>{selectedOrder.customer_name || 'Customer'}</span>
                  </div>

                  <div className="flex items-start gap-2 text-slate-700">
                    <MapPin className="w-4 h-4 text-[#004527] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">
                        {selectedOrder.shipping_address?.street || selectedOrder.shipping_address?.line_1 || '25 Lake Road'}
                      </p>
                      <p className="text-slate-500">{selectedOrder.shipping_address?.city || 'Kandy'}</p>
                    </div>
                  </div>

                  {selectedOrder.shipping_address?.phone && (
                    <div className="flex items-center gap-2 pt-1">
                      <a
                        href={`tel:${selectedOrder.shipping_address.phone}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-bold hover:bg-emerald-100 transition-all cursor-pointer shadow-2xs"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call Customer ({selectedOrder.shipping_address.phone})
                      </a>
                    </div>
                  )}
                </div>

                {/* Items Summary */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Order Items ({selectedOrder.items?.length || 1})</h4>
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 max-h-40 overflow-y-auto">
                    {(selectedOrder.items || []).map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs font-bold text-slate-800">
                        <span>• {it.name || it.product_name || 'Product'}</span>
                        <span className="font-mono text-slate-500">x{it.quantity || it.qty || 1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Return Reason Log if existing */}
                {selectedOrder.return_reason && (
                  <div className="bg-red-50 p-3.5 rounded-2xl border border-red-200 text-xs text-red-900 space-y-1">
                    <span className="font-bold block uppercase text-[10px] text-red-600">Return Reason Logged:</span>
                    <p className="font-medium">{selectedOrder.return_reason}</p>
                  </div>
                )}

                {/* Driver Delivery 3-Status Outcome Picker */}
                <div className="bg-[#f8faf8] p-4 rounded-2xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                      Update Driver Status
                    </span>
                    <span className="text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300">
                      Status: {(selectedOrder.status || 'OUT_FOR_DELIVERY').toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
                    <button
                      disabled={updating}
                      onClick={() => handleUpdateDeliveryStatus(selectedOrder.order_id, 'PICKUP')}
                      className={`py-3 px-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        (selectedOrder.status || '').toUpperCase() === 'PICKUP'
                          ? 'bg-amber-600 text-white border-transparent font-black shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>📦 PICKUP</span>
                    </button>

                    <button
                      disabled={updating}
                      onClick={() => handleUpdateDeliveryStatus(selectedOrder.order_id, 'DELIVERED')}
                      className={`py-3 px-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        (selectedOrder.status || '').toUpperCase() === 'DELIVERED'
                          ? 'bg-emerald-700 text-white border-transparent font-black shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>✅ DELIVERED</span>
                    </button>

                    <button
                      disabled={updating}
                      onClick={() => setShowReturnModal(true)}
                      className={`py-3 px-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        (selectedOrder.status || '').toUpperCase() === 'RETURNED'
                          ? 'bg-red-700 text-white border-transparent font-black shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>🔄 RETURNED</span>
                    </button>
                  </div>
                </div>

                {/* Navigation & Quick Actions */}
                <div className="pt-1 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() =>
                      handleStartNav(
                        `${selectedOrder.shipping_address?.street || ''} ${selectedOrder.shipping_address?.city || ''}`
                      )
                    }
                    className="flex-1 bg-slate-900 text-white py-3.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xs cursor-pointer"
                  >
                    <Navigation className="w-4 h-4 text-emerald-400" /> Start Navigation
                  </button>

                  <button
                    disabled={updating}
                    onClick={() => handleUpdateDeliveryStatus(selectedOrder.order_id, 'DELIVERED')}
                    className="flex-1 bg-[#004527] hover:bg-[#1b5e3b] text-white py-3.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                  >
                    {updating ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-[#aef2c4]" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    )}
                    {updating ? 'SAVING STATUS...' : 'CONFIRM DELIVERED'}
                  </button>
                </div>

              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-[#004527]">
                  <Truck className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-black text-slate-800">No Orders Out for Delivery</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  There are currently no active deliveries assigned. When warehouse staff marks orders as OUT_FOR_DELIVERY, they will appear here.
                </p>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Driver Delivery List */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#004527]">Out For Delivery List</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Showing {displayedOrders.length} of {orders.length} stops
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[10px] font-extrabold rounded-lg">
                  {activeTab}
                </span>
              </div>

              <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1">
                {displayedOrders.map((ord) => {
                  const isSelected = selectedOrderId === ord.order_id;
                  const isDriverMatch = (ord.driver_name || '').toLowerCase() === driverIdentity.toLowerCase();

                  return (
                    <div
                      key={ord.order_id}
                      onClick={() => handleSelectOrder(ord.order_id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-[#004527] bg-[#f0f7f2] shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold font-mono text-xs text-[#004527]">
                            {ord.order_id}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                              (ord.status || '').toUpperCase() === 'DELIVERED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : (ord.status || '').toUpperCase() === 'RETURNED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 truncate">{ord.customer_name || 'Customer'}</p>
                        <p className="text-[10px] text-slate-500 truncate">{ord.shipping_address?.street || 'Delivery Address'}</p>
                        <span
                          className={`text-[9px] font-mono block font-bold ${
                            isDriverMatch ? 'text-emerald-800' : 'text-slate-400'
                          }`}
                        >
                          Driver: {ord.driver_name || driverIdentity}
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectOrder(ord.order_id);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                          isSelected ? 'bg-[#004527] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? 'Active' : 'Select'}
                      </button>
                    </div>
                  );
                })}

                {displayedOrders.length === 0 && (
                  <div className="py-8 text-center text-slate-400 text-xs font-medium">
                    No delivery stops found for tab <strong className="font-extrabold">{activeTab}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

        </main>
      </div>
    </AuthGuard>
  );
}
