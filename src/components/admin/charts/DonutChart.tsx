'use client';

import { useState } from 'react';
import { chartColors } from '@/lib/chart-colors';

const SIZE = 160;
const CENTER = SIZE / 2;
const RADIUS = 58;
const STROKE = 20;
const GAP = 1.6; // percentage-unit gap between adjacent segments

export default function DonutChart({
  data,
  centerLabel,
  centerValue,
}: {
  data: { label: string; value: number }[];
  centerLabel: string;
  centerValue: string;
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  let cumulative = 0;
  const segments = data.map((d, i) => {
    const pct = (d.value / total) * 100;
    const seg = { ...d, pct, offset: cumulative, color: chartColors.categorical[i % chartColors.categorical.length] };
    cumulative += pct;
    return seg;
  });

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative flex-shrink-0">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
            <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="#f0f1ee" strokeWidth={STROKE} />
            {segments.map((seg, i) => {
              const isActive = activeIdx === i;
              const dashLen = Math.max(seg.pct - GAP, 0.5);
              const circumference = 2 * Math.PI * RADIUS;
              return (
                <circle
                  key={seg.label}
                  cx={CENTER}
                  cy={CENTER}
                  r={RADIUS}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isActive ? STROKE + 3 : STROKE}
                  strokeDasharray={`${(dashLen / 100) * circumference} ${circumference}`}
                  strokeDashoffset={-(seg.offset / 100) * circumference}
                  strokeLinecap="butt"
                  className="transition-all duration-150 cursor-pointer"
                  onPointerEnter={() => setActiveIdx(i)}
                  onPointerLeave={() => setActiveIdx(null)}
                />
              );
            })}
          </g>
          <text x={CENTER} y={CENTER - 6} textAnchor="middle" fontSize={18} fontWeight={800} fill="#191c1b" fontFamily="monospace">
            {activeIdx !== null ? `${segments[activeIdx].pct.toFixed(0)}%` : centerValue}
          </text>
          <text x={CENTER} y={CENTER + 12} textAnchor="middle" fontSize={9} fontWeight={700} fill="#707971">
            {activeIdx !== null ? segments[activeIdx].label : centerLabel}
          </text>
        </svg>
      </div>

      <div className="w-full space-y-2.5">
        {segments.map((seg, i) => (
          <div
            key={seg.label}
            onPointerEnter={() => setActiveIdx(i)}
            onPointerLeave={() => setActiveIdx(null)}
            className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg transition-colors cursor-default ${
              activeIdx === i ? 'bg-[#f3f4f2]' : ''
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="text-xs font-bold text-[#191c1b] truncate">{seg.label}</span>
            </div>
            <span className="text-xs font-mono font-extrabold text-[#404942] flex-shrink-0">{seg.pct.toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
