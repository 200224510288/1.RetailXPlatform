'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PhoneCall } from 'lucide-react';
export default function Footer() {
  const pathname = usePathname();

  const isStaffOrAdminOrLogin =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/fulfillment') ||
    pathname?.startsWith('/driver') ||
    pathname?.startsWith('/login');

  if (isStaffOrAdminOrLogin) {
    return null;
  }

  return (
    <footer className="bg-[#0f4c5c] text-white pt-12 pb-8 border-t border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 py-10">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="inline-flex items-center px-3 py-2 bg-white rounded-2xl shadow-sm border border-white/20">
                <img src="/logo.png" alt="SmartRetailX Logo" className="h-7 w-auto object-contain" />
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm mb-4">
              Next-generation retail platform ensuring optimal produce freshness through AI-driven cold chain monitoring, micro-hub fulfillment, and real-time tracking.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <PhoneCall className="w-4 h-4" /> 24/7 Freshness Hotline: +1 (800) 555-FRESH
            </div>
          </div>

          <div>
            <h5 className="font-semibold text-sm mb-3 text-slate-200">Produce Categories</h5>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/" className="hover:text-white transition-colors">Organic Vegetables</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Fresh Fruits</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Dairy & Farm Eggs</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Cold-Pressed Juices</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Artisanal Bakery</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-sm mb-3 text-slate-200">Customer Care</h5>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/orders" className="hover:text-white transition-colors">Live Order Tracking</Link></li>
              <li><Link href="/cart" className="hover:text-white transition-colors">My Cart</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Account Login</Link></li>
              <li><Link href="/checkout" className="hover:text-white transition-colors">Delivery FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-sm mb-3 text-slate-200">Platform Portal</h5>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/login" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Fulfillment Portal</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Fleet Driver App</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">System Health Status</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-700/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 SmartRetailX Freshness Platform. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-200 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-200 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-200 cursor-pointer">Cold Chain SLA</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
