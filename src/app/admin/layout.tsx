'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Boxes,
  Receipt,
  BarChart3,
  Settings,
  HelpCircle,
  Plus,
  Package,
  Sparkles,
  LogOut,
  Truck
} from 'lucide-react';

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users & Roles', icon: Users },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { href: '/admin/reports', label: 'Reports & Audit', icon: BarChart3 },
  { href: '/delivery-assignment', label: 'Fleet Dispatch', icon: Truck },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out of SmartRetailX Admin Portal?')) {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f7f8f6] text-[#191c1b] font-sans">
      {/* SideNavBar Anchor matching Stitch Admin Design */}
      <aside className="hidden md:flex flex-col h-screen w-64 bg-[#f3f4f2] border-r border-[#bfc9bf]/40 py-6 flex-shrink-0 sticky top-0 z-30 justify-between">
        <div>
          {/* Brand Header */}
          <div className="px-6 pb-6 border-b border-[#bfc9bf]/30">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#004527] text-white flex items-center justify-center font-bold shadow-xs">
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
                  className={`flex items-center gap-3 px-4 py-3 mx-1 rounded-lg text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#1b5e3b] text-white shadow-xs translate-x-1'
                      : 'text-[#404942] hover:bg-[#e2e3e1] hover:text-[#004527]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#aef2c4]' : 'text-[#707971]'}`} />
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
                if (pathname === '/admin/users') {
                  e.preventDefault();
                  alert('Add User Modal opened');
                }
              }}
              className="w-full bg-[#ffa454] text-[#713b00] py-3 px-4 rounded-lg font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              {pathname === '/admin/users' ? 'Add User' : 'Add Product'}
            </Link>
          </div>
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
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
