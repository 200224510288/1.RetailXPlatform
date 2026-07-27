import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Card from './Card';
import Sparkline from './charts/Sparkline';

export default function StatCard({
  icon: Icon,
  iconBg,
  iconFg,
  label,
  value,
  delta,
  badge,
  helperText,
  trend,
}: {
  icon: LucideIcon;
  iconBg: string;
  iconFg: string;
  label: string;
  value: string;
  delta?: { label: string; direction: 'up' | 'down'; isGood: boolean };
  badge?: string;
  helperText?: string;
  trend?: number[];
}) {
  return (
    <Card className="hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(16,24,16,0.04),0_16px_32px_-16px_rgba(16,24,16,0.16)] transition-all duration-200">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 rounded-xl" style={{ backgroundColor: iconBg, color: iconFg }}>
          <Icon className="w-5 h-5" />
        </div>
        {delta && (
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-0.5 ${
              delta.isGood ? 'text-[#264400] bg-[#b9f474]/50' : 'text-[#ba1a1a] bg-[#ffdad6]'
            }`}
          >
            {delta.direction === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {delta.label}
          </span>
        )}
        {badge && !delta && (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[#264400] bg-[#b9f474]/50">
            <span className="w-1.5 h-1.5 rounded-full bg-[#264400] animate-pulse" />
            {badge}
          </span>
        )}
      </div>

      <p className="text-xs font-bold text-[#404942]">{label}</p>
      <div className="flex items-end justify-between gap-2 mt-1">
        <h3 className="text-2xl font-extrabold text-[#191c1b] tracking-tight font-mono">{value}</h3>
        {trend && <Sparkline data={trend} color={iconFg} />}
      </div>
      {helperText && <p className="text-[12px] text-[#707971] mt-2">{helperText}</p>}
    </Card>
  );
}
