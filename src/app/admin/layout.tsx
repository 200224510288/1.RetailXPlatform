'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Boxes,
  BarChart3,
  Settings,
  HelpCircle,
  Plus,
  Package,
  Sparkles,
  LogOut,
  Truck,
  X,
  Circle,
  MapPin
} from 'lucide-react';
import { AdminShellContext } from '@/components/admin/AdminShellContext';
import AuthGuard from '@/components/AuthGuard';

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Customer Orders', icon: Package },
  { href: '/admin/users', label: 'Users & Roles', icon: Users },
  { href: '/admin/products', label: 'Products', icon: Boxes },
  { href: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { href: '/admin/locations', label: 'Bin Locations', icon: MapPin },
  { href: '/admin/finance', label: 'Finance & Invoices (SQL)', icon: BarChart3 },
];



function SidebarContent({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  const router = useRouter();

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out of SmartRetailX Admin Portal?')) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cognito_jwt_token');
        localStorage.removeItem('cognito_access_token');
        localStorage.removeItem('user_email');
        localStorage.removeItem('user_roles');
        document.cookie = 'cognito_jwt_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0';
        document.cookie = 'user_roles=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0';
      }
      window.location.replace('/login');
    }
  };

  return (
    <>
      <div>
        {/* Brand Header */}
        <div className="px-6 pb-6 border-b border-[#bfc9bf]/30">
          <Link href="/admin" onClick={onNavigate} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#004527] to-[#0a3d24] text-white flex items-center justify-center font-bold shadow-md shadow-[#004527]/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-[#aef2c4]" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#004527] tracking-tight leading-tight">
                SmartRetailX
              </h1>
              <p className="text-[10px] font-bold text-[#707971] uppercase tracking-widest">Super Admin</p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 pt-6 space-y-1">
          <div className="px-4 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#707971]">
            Administration
          </div>
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`relative flex items-center gap-3 px-4 py-3 mx-1 rounded-lg text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#1b5e3b] text-white shadow-sm'
                    : 'text-[#404942] hover:bg-[#e2e3e1] hover:text-[#004527]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-[-4px] top-1/2 -translate-y-1/2 h-5 w-1 rounded-full bg-[#b9f474]" />
                )}
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#aef2c4]' : 'text-[#707971]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* CTA Action Button */}
        <div className="px-4 mt-6">
          <Link
            href={pathname === '/admin/users' ? '/admin/users' : '/admin/products'}
            onClick={(e) => {
              onNavigate?.();
              if (pathname === '/admin/users') {
                e.preventDefault();
                alert('Add User Modal opened');
              }
            }}
            className="w-full bg-[#ffa454] text-[#713b00] py-3 px-4 rounded-lg font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#ffb877] transition-all shadow-sm shadow-[#ffa454]/30"
          >
            <Plus className="w-4 h-4" />
            {pathname === '/admin/users' ? 'Add User' : 'Add Product'}
          </Link>
        </div>
      </div>

      {/* Footer Area */}
      <div className="px-3 space-y-3">
        <div className="flex items-center gap-2 mx-1 px-4 py-2 rounded-lg bg-[#b9f474]/30 text-[#264400] text-[11px] font-bold">
          <Circle className="w-2 h-2 fill-current animate-pulse" />
          All systems operational
        </div>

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
            <div className="w-9 h-9 rounded-full bg-[#004527] text-[#aef2c4] flex items-center justify-center text-xs font-extrabold shadow-xs flex-shrink-0">
              JD
            </div>
            <div className="truncate">
              <p className="text-xs font-extrabold text-[#191c1b] truncate">John Doe</p>
              <p className="text-[10px] font-bold text-[#707971] uppercase tracking-wider">Super Admin</p>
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
    </>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <AdminShellContext.Provider value={{ openMobileNav: () => setMobileNavOpen(true) }}>
      <div className="min-h-screen flex bg-[#f7f8f6] text-[#191c1b] font-sans">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col h-screen w-64 bg-[#f3f4f2] border-r border-[#bfc9bf]/40 py-6 flex-shrink-0 sticky top-0 z-30 justify-between">
          <SidebarContent pathname={pathname} />
        </aside>

        {/* Mobile Drawer */}
        <div
          className={`lg:hidden fixed inset-0 z-50 flex transition-opacity duration-200 ${
            mobileNavOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          aria-hidden={!mobileNavOpen}
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div
            className={`relative w-72 max-w-[80vw] h-full bg-[#f3f4f2] flex flex-col justify-between py-6 shadow-2xl transition-transform duration-200 ${
              mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#404942] hover:bg-[#e2e3e1] rounded-full transition-colors cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex-1 overflow-y-auto flex flex-col justify-between">
              <SidebarContent pathname={pathname} onNavigate={() => setMobileNavOpen(false)} />
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 flex flex-col h-screen overflow-y-auto">
          <AuthGuard requiredRole="StoreAdmin">
            {children}
          </AuthGuard>
        </div>
      </div>
    </AdminShellContext.Provider>
  );
}
