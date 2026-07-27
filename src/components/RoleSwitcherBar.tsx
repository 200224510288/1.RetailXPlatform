'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  PackageCheck,
  ShieldCheck,
  Boxes,
  Truck,
  Database,
  UserCheck
} from 'lucide-react';

export default function RoleSwitcherBar() {
  const pathname = usePathname();

  const navs = [
    { name: 'Store Front', href: '/', icon: ShoppingBag, color: 'hover:text-emerald-300' },
    { name: 'My Orders', href: '/orders', icon: PackageCheck, color: 'hover:text-emerald-300' },
    { name: 'My Profile', href: '/profile', icon: UserCheck, color: 'hover:text-teal-300' },
    { name: 'Admin Portal', href: '/admin', icon: ShieldCheck, color: 'hover:text-amber-300' },
    { name: 'Admin Orders', href: '/admin/orders', icon: PackageCheck, color: 'hover:text-[#aef2c4]' },
    { name: 'Admin Finance (SQL)', href: '/admin/finance', icon: Database, color: 'hover:text-emerald-300' },

    { name: 'Fulfillment / Warehouse', href: '/fulfillment', icon: Boxes, color: 'hover:text-blue-300' },

    { name: 'Driver App', href: '/driver/deliveries', icon: Truck, color: 'hover:text-sky-300' },
  ];



  return (
    <div className="bg-slate-900 text-white text-xs py-2 px-4 border-b border-slate-800 shadow-md sticky top-0 z-[100] flex flex-wrap items-center justify-between gap-3 font-sans">
      <div className="flex items-center gap-2 font-bold text-amber-400">
        <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
          Dev Mode
        </span>
        <span className="hidden sm:inline text-slate-300">Cognito Bypassed (All Roles Unlocked)</span>
      </div>

      <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-0.5">
        {navs.map((nav) => {
          const Icon = nav.icon;
          const isActive = pathname === nav.href || (nav.href !== '/' && pathname?.startsWith(nav.href));
          return (
            <Link
              key={nav.href}
              href={nav.href}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : `text-slate-300 bg-slate-800/80 hover:bg-slate-700 ${nav.color}`
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{nav.name}</span>
            </Link>
          );
        })}

        <a
          href="http://localhost:8011"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-500/40 transition-all ml-1"
          title="Open DynamoDB Local Visual Admin UI"
        >
          <Database className="w-3.5 h-3.5 text-purple-300" />
          <span>DynamoDB Admin</span>
        </a>
      </div>
    </div>
  );
}
