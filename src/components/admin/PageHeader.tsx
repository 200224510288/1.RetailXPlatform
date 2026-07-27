'use client';

import { ReactNode } from 'react';
import { Menu, Search, Bell, LucideIcon } from 'lucide-react';
import { useAdminShell } from './AdminShellContext';

export default function PageHeader({
  eyebrowIcon: EyebrowIcon,
  eyebrow,
  title,
  subtitle,
  search,
  actions,
}: {
  eyebrowIcon?: LucideIcon;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  search?: { value: string; onChange: (v: string) => void; placeholder?: string };
  actions?: ReactNode;
}) {
  const { openMobileNav } = useAdminShell();

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#e4e6e2]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-4 lg:py-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <button
              onClick={openMobileNav}
              className="lg:hidden mt-0.5 p-2 -ml-2 text-[#004527] hover:bg-[#f0f1ee] rounded-lg transition-colors cursor-pointer flex-shrink-0"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              {eyebrow && (
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#004527]/70 mb-1">
                  {EyebrowIcon && <EyebrowIcon className="w-3.5 h-3.5" />}
                  {eyebrow}
                </div>
              )}
              <h1 className="text-xl lg:text-2xl font-extrabold text-[#191c1b] tracking-tight truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#707971] mt-0.5 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              className="relative p-2.5 text-[#404942] hover:text-[#004527] bg-[#f3f4f2] rounded-full hover:bg-[#e2e3e1] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#ba1a1a] rounded-full ring-2 ring-white" />
            </button>
          </div>
        </div>

        {(search || actions) && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {search && (
              <div className="flex-1 sm:max-w-sm flex items-center gap-2 bg-[#f3f4f2] rounded-full px-4 py-2.5 border border-transparent focus-within:border-[#004527]/40 focus-within:bg-white focus-within:shadow-sm transition-all">
                <Search className="w-4 h-4 text-[#707971] flex-shrink-0" />
                <input
                  type="text"
                  value={search.value}
                  onChange={(e) => search.onChange(e.target.value)}
                  placeholder={search.placeholder ?? 'Search...'}
                  className="bg-transparent border-none outline-none text-xs w-full text-[#191c1b] placeholder-[#707971]"
                />
              </div>
            )}
            {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
          </div>
        )}
      </div>
    </header>
  );
}
