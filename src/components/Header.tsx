'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import {
  ShoppingBag,
  User,
  Search,
  Truck,
  Leaf,
  LogOut,
  UserCheck,
  Settings
} from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems } = useCart();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = localStorage.getItem('user_email');
      const name = localStorage.getItem('user_name');
      setUserEmail(email);
      setUserName(name || (email ? email.split('@')[0] : null));
    }
  }, [pathname]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cognito_jwt_token');
      localStorage.removeItem('cognito_access_token');
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_name');
      localStorage.removeItem('user_id');
      localStorage.removeItem('user_roles');
      document.cookie = 'cognito_jwt_token=; path=/; max-age=0';
      document.cookie = 'user_email=; path=/; max-age=0';
      document.cookie = 'user_name=; path=/; max-age=0';
      document.cookie = 'user_roles=; path=/; max-age=0';
    }
    setUserEmail(null);
    setUserName(null);
    router.push('/login');
  };

  const isStaffOrAdminOrLogin =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/fulfillment') ||
    pathname?.startsWith('/driver') ||
    pathname?.startsWith('/login');

  if (isStaffOrAdminOrLogin) {
    return null;
  }

  const customerNavLinks = [
    { name: 'Store', href: '/' },
    { name: 'My Orders', href: '/orders' },
    { name: 'My Profile', href: '/profile' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs font-sans">
      {/* Customer Top Bar */}
      <div className="bg-[#004527] text-white text-xs py-1.5 px-6 flex justify-between items-center font-medium">
        <div className="flex items-center gap-4 mx-auto md:mx-0">
          <span className="flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-[#aef2c4]" />
            100% Cold-Chain Freshness Guaranteed
          </span>
          <span className="hidden md:inline text-white/40">|</span>
          <span className="hidden md:flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-[#b9f474]" />
            Express 30-Min Delivery Available
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-4 text-white/90">
          {userEmail ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="text-[#aef2c4] font-bold text-xs flex items-center gap-1 hover:underline">
                <User className="w-3.5 h-3.5" /> {userName || userEmail}
              </Link>
              <button
                onClick={handleLogout}
                className="hover:text-amber-300 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Log Out
              </button>
            </div>
          ) : (
            <Link href="/login" className="hover:text-[#aef2c4] font-bold text-xs flex items-center gap-1 transition-colors">
              <User className="w-3.5 h-3.5" /> Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Main Customer Navbar */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3 flex items-center justify-between gap-6">
        {/* Brand Logo */}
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
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-100/80 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#004527]/20 focus:bg-white transition-all placeholder:text-slate-400 text-[#191c1b]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          </div>
        </div>

        {/* Customer Navigation & Actions */}
        <div className="flex items-center gap-6">
          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold">
            {customerNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-[#004527] ${
                  pathname === link.href ? 'text-[#004527] border-b-2 border-[#004527] pb-1' : 'text-[#404942]'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {/* My Profile Button */}
            <Link
              href="/profile"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                pathname === '/profile'
                  ? 'bg-[#004527] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="My Profile & Settings"
            >
              <User className="w-4 h-4 text-[#004527] group-hover:text-white" />
              <span className="hidden sm:inline">Profile</span>
            </Link>

            {userEmail ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 rounded-full text-xs font-bold transition-all cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 bg-[#004527] text-white rounded-full text-xs font-bold hover:bg-[#1b5e3b] transition-all"
                title="Sign In"
              >
                Sign In
              </Link>
            )}

            {/* Cart Button */}
            <Link
              href="/cart"
              className="flex items-center gap-2 bg-[#004527] hover:bg-[#1b5e3b] text-white px-4 py-2 rounded-full text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#aef2c4]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-[#b9f474] text-[#0f2000] text-xs font-extrabold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
