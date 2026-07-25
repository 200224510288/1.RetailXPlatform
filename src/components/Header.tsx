'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import {
  ShoppingBag,
  User,
  Search,
  MapPin,
  Truck,
  Leaf,
  ChevronDown,
  LayoutDashboard,
  PackageCheck,
  Navigation,
  FileText
} from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);

  const isStaffOrAdminOrLogin =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/fulfillment') ||
    pathname?.startsWith('/driver') ||
    pathname?.startsWith('/delivery-assignment') ||
    pathname?.startsWith('/login');

  if (isStaffOrAdminOrLogin) {
    return null;
  }

  const navLinks = [
    { name: 'Store', href: '/' },
    { name: 'My Orders', href: '/orders' },
    { name: 'Admin Dashboard', href: '/admin' },
    { name: 'Fulfillment Packing', href: '/fulfillment' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top Banner */}
      <div className="bg-[#0f4c5c] text-white text-xs py-1.5 px-4 flex justify-between items-center font-medium">
        <div className="flex items-center gap-4 mx-auto md:mx-0">
          <span className="flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            100% Cold-Chain Freshness Guaranteed
          </span>
          <span className="hidden md:inline text-slate-300">|</span>
          <span className="hidden md:flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-blue-300" />
            Express 30-Min Delivery Available
          </span>
        </div>
        <div className="hidden md:flex items-center gap-4 text-slate-200">
          {/* Quick Module / Role Switcher Menu */}
          <div className="relative">
            <button
              onClick={() => setPortalMenuOpen(!portalMenuOpen)}
              className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded-full text-emerald-300 font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400" /> Switch Module Portal <ChevronDown className="w-3 h-3" />
            </button>

            {portalMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 text-slate-800 z-50">
                <span className="px-3 py-1 text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                  Select Role Portal
                </span>
                
                <Link
                  href="/"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl hover:bg-slate-100 text-[#0f4c5c]"
                >
                  🛒 Customer Store
                </Link>
                
                <Link
                  href="/admin"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl hover:bg-purple-50 text-purple-900"
                >
                  📊 Admin Dashboard
                </Link>

                <Link
                  href="/fulfillment"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl hover:bg-emerald-50 text-emerald-900"
                >
                  📦 Order Fulfillment & Packing
                </Link>

                <Link
                  href="/delivery-assignment"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl hover:bg-blue-50 text-blue-900"
                >
                  🚚 Fleet Dispatch & Route Assign
                </Link>

                <Link
                  href="/driver/deliveries"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl hover:bg-amber-50 text-amber-900"
                >
                  🛵 Driver Mobile App
                </Link>

                <Link
                  href="/admin/reports"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl hover:bg-slate-100 text-slate-700"
                >
                  📈 System Audit Reports
                </Link>
              </div>
            )}
          </div>

          <Link href="/login" className="hover:underline text-emerald-300 font-semibold">
            Role Login
          </Link>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-6">
        {/* Official Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src="/logo.png"
            alt="SmartRetailX Logo"
            className="h-10 w-auto object-contain group-hover:scale-105 transition-transform"
          />
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-lg hidden md:block">
          <div className="relative">
            <input
              type="text"
              placeholder="Search organic produce, fresh dairy, cold-pressed juices..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100/80 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]/30 focus:bg-white transition-all placeholder:text-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          </div>
        </div>

        {/* Navigation & Actions */}
        <div className="flex items-center gap-6">
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-[#3a86ff] ${
                  pathname === link.href ? 'text-[#0f4c5c] font-semibold border-b-2 border-[#0f4c5c] pb-0.5' : 'text-slate-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="p-2 text-slate-700 hover:text-[#0f4c5c] hover:bg-slate-100 rounded-full transition-colors relative"
              title="Account & Role Switcher"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              href="/cart"
              className="flex items-center gap-2 bg-[#0f4c5c] hover:bg-[#093440] text-white px-4 py-2 rounded-full text-sm font-medium shadow-sm transition-all hover:shadow"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
