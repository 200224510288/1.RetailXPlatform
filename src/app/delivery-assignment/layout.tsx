'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Boxes,
  Receipt,
  BarChart3,
  Settings,
  HelpCircle,
  PackageCheck,
  LogOut,
  Truck,
  Package,
  Navigation
} from 'lucide-react';

const fulfillmentNavItems = [
  { href: '/fulfillment', label: 'Orders & Packing', icon: Receipt },
  { href: '/delivery-assignment', label: 'Fleet Dispatch', icon: Truck },
  { href: '/driver/deliveries', label: 'Driver Route', icon: Navigation },
  { href: '/admin/inventory', label: 'Micro-Hub Inventory', icon: Boxes },
  { href: '/admin/products', label: 'Products Catalog', icon: Package },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

export default function DeliveryAssignmentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out of SmartRetailX Fulfillment Portal?')) {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f7f8f6] text-[#191c1b] font-sans">
      {/* Sidebar Navigation Anchor */}
      <aside className="hidden md:flex flex-col h-screen w-64 bg-[#f3f4f2] border-r border-[#bfc9bf]/40 py-6 flex-shrink-0 sticky top-0 z-30 justify-between">
        <div>
          {/* Brand Header */}
          <div className="px-6 pb-6 border-b border-[#bfc9bf]/30">
            <Link href="/fulfillment" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#004527] text-white flex items-center justify-center font-bold shadow-xs">
                <Truck className="w-5 h-5 text-[#aef2c4]" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#004527] tracking-tight leading-tight">
                  SmartRetailX
                </h1>
                <p className="text-[10px] font-bold text-[#707971] uppercase tracking-widest">Fleet Portal</p>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 pt-6 space-y-1">
            {fulfillmentNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 mx-1 rounded-lg text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#004527] text-white shadow-xs translate-x-1'
                      : 'text-[#404942] hover:bg-[#e2e3e1] hover:text-[#004527]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#aef2c4]' : 'text-[#707971]'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Area */}
        <div className="px-3 space-y-3">
          <div className="border-t border-[#bfc9bf]/30 pt-3 space-y-0.5">
            <button
              onClick={() => alert('System Settings opened')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-[#404942] hover:bg-[#e2e3e1] hover:text-[#004527] transition-all cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#707971]" />
              <span>Settings</span>
            </button>
            <button
              onClick={() => alert('Support portal opened')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-[#404942] hover:bg-[#e2e3e1] hover:text-[#004527] transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#707971]" />
              <span>Support</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6] transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#ba1a1a]" />
              <span>Log Out</span>
            </button>
          </div>

          {/* User Profile Footer */}
          <div className="p-3 bg-white rounded-xl flex items-center justify-between border border-[#bfc9bf]/30 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#1b5e3b] text-[#aef2c4] flex items-center justify-center text-xs font-extrabold shadow-xs flex-shrink-0">
                CR
              </div>
              <div className="truncate">
                <p className="text-xs font-extrabold text-[#191c1b] truncate">Carlos Rivera</p>
                <p className="text-[10px] font-bold text-[#707971] uppercase tracking-wider">Fleet Dispatcher</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-[#707971] hover:text-[#ba1a1a] hover:bg-[#ffdad6] rounded-lg transition-colors cursor-pointer"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
