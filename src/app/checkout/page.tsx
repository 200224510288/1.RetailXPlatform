'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import {
  CreditCard,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Truck,
  ArrowRight,
  ChevronRight
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal, clearCart } = useCart();
  const [deliverySlot, setDeliverySlot] = useState('express');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isPlacing, setIsPlacing] = useState(false);

  const total = subtotal + 2.99;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlacing(true);
    setTimeout(() => {
      clearCart();
      router.push('/orders');
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0f4c5c]">Store</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/cart" className="hover:text-[#0f4c5c]">Cart</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#0f4c5c]">Checkout & Payment</span>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#0f4c5c] tracking-tight">
          Secure Checkout
        </h1>
        <p className="text-xs text-[#3a86ff] font-semibold mt-1 flex items-center gap-1">
          <ShieldCheck className="w-4 h-4 text-emerald-500" /> 256-Bit Encrypted Cold-Chain Dispatch
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Form Sections */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Step 1: Delivery Address */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-8 h-8 rounded-full bg-[#0f4c5c] text-white flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h3 className="text-lg font-bold text-[#0f4c5c] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#3a86ff]" /> Delivery Address
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                <input
                  type="text"
                  defaultValue="Jane"
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                <input
                  type="text"
                  defaultValue="Doe"
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  defaultValue="742 Evergreen Terrace, Suite 4B"
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City / Hub Region</label>
                <input
                  type="text"
                  defaultValue="Central District"
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number for Live Updates</label>
                <input
                  type="tel"
                  defaultValue="+1 (555) 234-5678"
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Delivery Time Window */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-8 h-8 rounded-full bg-[#0f4c5c] text-white flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h3 className="text-lg font-bold text-[#0f4c5c] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#3a86ff]" /> Cold-Chain Delivery Slot
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'express',
                  title: 'Express 30-Min',
                  time: 'Arrives in ~25 mins',
                  desc: 'Insulated EV Fleet',
                  badge: 'Recommended'
                },
                {
                  id: 'morning',
                  title: 'Tomorrow Morning',
                  time: '8:00 AM - 10:00 AM',
                  desc: 'Fresh Morning Batch',
                },
                {
                  id: 'evening',
                  title: 'Tomorrow Evening',
                  time: '5:00 PM - 7:00 PM',
                  desc: 'Evening Fresh Dispatch',
                }
              ].map((slot) => (
                <div
                  key={slot.id}
                  onClick={() => setDeliverySlot(slot.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    deliverySlot === slot.id
                      ? 'border-[#0f4c5c] bg-[#0f4c5c]/5 ring-1 ring-[#0f4c5c]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {slot.badge && (
                    <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full mb-2 inline-block">
                      {slot.badge}
                    </span>
                  )}
                  <h4 className="font-bold text-xs text-[#0f4c5c]">{slot.title}</h4>
                  <p className="text-[11px] font-bold text-slate-800 mt-1">{slot.time}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{slot.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Payment Method */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-8 h-8 rounded-full bg-[#0f4c5c] text-white flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h3 className="text-lg font-bold text-[#0f4c5c] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#3a86ff]" /> Payment Details
              </h3>
            </div>

            <div className="flex gap-3 mb-4">
              {[
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'apple', label: 'Apple Pay' },
                { id: 'cod', label: 'Cash on Delivery' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl border transition-all ${
                    paymentMethod === m.id
                      ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white shadow-xs'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    defaultValue="Jane Doe"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    defaultValue="•••• •••• •••• 4242"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      defaultValue="12/28"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">CVC / CVV</label>
                    <input
                      type="password"
                      defaultValue="888"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6 sticky top-24">
            <h3 className="text-lg font-extrabold text-[#0f4c5c] border-b border-slate-100 pb-3">
              Summary ({cart.length} Items)
            </h3>

            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0f4c5c]">{item.quantity}x</span>
                    <span className="text-slate-700 truncate max-w-[140px]">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Total</span>
                <span className="font-bold text-slate-800">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Cold-Chain Handling Fee</span>
                <span className="font-bold text-slate-800">$2.99</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-base font-extrabold text-[#0f4c5c]">
                <span>Total Amount</span>
                <span className="text-2xl">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPlacing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
            >
              {isPlacing ? (
                <span>Dispatching Order...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Confirm & Pay ${total.toFixed(2)}
                </>
              )}
            </button>

            <p className="text-[10px] text-slate-400 text-center">
              By confirming, you agree to SmartRetailX Terms of Freshness and Cold-Chain SLA.
            </p>
          </div>
        </div>

      </form>
    </div>
  );
}
