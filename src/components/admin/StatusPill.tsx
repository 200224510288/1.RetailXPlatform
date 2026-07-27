import { CheckCircle2, AlertTriangle, AlertOctagon, Circle, LucideIcon } from 'lucide-react';
import { chartColors, StatusTone } from '@/lib/chart-colors';

const toneConfig: Record<StatusTone | 'neutral', { icon: LucideIcon; bg: string; fg: string }> = {
  good: { icon: CheckCircle2, bg: 'rgba(12,163,12,0.12)', fg: '#0a7a0a' },
  warning: { icon: AlertTriangle, bg: 'rgba(250,178,25,0.16)', fg: '#8a5c00' },
  serious: { icon: AlertTriangle, bg: 'rgba(236,131,90,0.16)', fg: '#94401f' },
  critical: { icon: AlertOctagon, bg: 'rgba(208,59,59,0.12)', fg: '#ba1a1a' },
  neutral: { icon: Circle, bg: '#e2e3e1', fg: '#404942' },
};

export default function StatusPill({
  tone,
  label,
}: {
  tone: StatusTone | 'neutral';
  label: string;
}) {
  const { icon: Icon, bg, fg } = toneConfig[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap"
      style={{ backgroundColor: bg, color: fg }}
    >
      <Icon className="w-3.5 h-3.5 flex-shrink-0" style={tone === 'neutral' ? { fill: fg, color: fg } : undefined} />
      {label}
    </span>
  );
}

export { chartColors };
