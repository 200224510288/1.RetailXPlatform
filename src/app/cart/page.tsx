'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Sparkles,
  Ticket,
  ArrowLeft
} from 'lucide-react';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, subtotal } = useCart();
  const [promoCode, setPromoCode] = useState('FRESH30');
  const [promoApplied, setPromoApplied] = useState(true);

  const deliveryFee = subtotal > 15 ? 0 : 2.99;
  const discount = promoApplied ? 2.0 : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f4c5c] tracking-tight flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-[#3a86ff]" /> Your Fresh Cart
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review items in your cold-chain micro-hub delivery slot
          </p>
        </div>
        <Link
          href="/"
          className="text-xs font-semibold text-[#0f4c5c] hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-[#0f4c5c]">Your Cart is Empty</h3>
          <p className="text-xs text-slate-500">
            Explore our farm-fresh produce and cold-pressed juices to add items to your cart.
          </p>
          <Link
            href="/"
            className="inline-block bg-[#0f4c5c] text-white px-6 py-3 rounded-full text-xs font-bold shadow-md hover:bg-[#093440] transition-all"
          >
            Start Shopping Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Cart Item List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span>Produce Item</span>
                <span>Subtotal</span>
              </div>

              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> {item.freshnessScore}% Fresh
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {item.weight}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#0f4c5c] mt-1">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Leaf className="w-3 h-3 text-emerald-500" /> {item.harvestTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-6 self-end sm:self-center">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 text-slate-600 hover:bg-white rounded-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-[#0f4c5c]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 text-slate-600 hover:bg-white rounded-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold text-[#0f4c5c] block">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-[11px] text-red-500 hover:underline flex items-center gap-1 ml-auto mt-0.5"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}

            </div>

            {/* Quality Assurance Banner */}
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs text-emerald-800">
              <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold block">100% Micro-Hub Guarantee</span>
                <span>Items in your cart are reserved in our temperature-controlled hub.</span>
              </div>
            </div>
          </div>

          {/* Order Summary Drawer */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6 sticky top-24">
              <h3 className="text-lg font-extrabold text-[#0f4c5c] border-b border-slate-100 pb-3">
                Order Summary
              </h3>

              {/* Promo Code Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Promo Code</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter Promo Code"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]"
                    />
                  </div>
                  <button
                    onClick={() => setPromoApplied(true)}
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {promoApplied && (
                  <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    ✓ Promo FRESH30 applied (-$2.00)
                  </p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="font-bold text-slate-800">${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Express Cold-Chain Delivery</span>
                  <span className="font-bold text-slate-800">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600 uppercase font-bold">FREE</span>
                    ) : (
                      `$${deliveryFee.toFixed(2)}`
                    )}
                  </span>
                </div>

                {promoApplied && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Fresh Promo Discount</span>
                    <span>-$2.00</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-base font-extrabold text-[#0f4c5c]">
                  <span>Estimated Total</span>
                  <span className="text-2xl">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full bg-[#0f4c5c] hover:bg-[#093440] text-white py-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all hover:shadow-lg"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
