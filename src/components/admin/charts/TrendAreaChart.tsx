'use client';

import { useRef, useState } from 'react';
import { chartColors } from '@/lib/chart-colors';

const VB_W = 600;
const VB_H = 220;
const PAD_L = 8;
const PAD_R = 8;
const PAD_T = 12;
const PAD_B = 28;

export default function TrendAreaChart({
  data,
  color = '#004527',
  valueFormatter = (v: number) => `$${(v / 1000).toFixed(1)}k`,
  labelEvery = 2,
}: {
  data: { label: string; value: number }[];
  color?: string;
  valueFormatter?: (v: number) => string;
  labelEvery?: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const values = data.map((d) => d.value);
  const max = Math.max(...values);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const innerW = VB_W - PAD_L - PAD_R;
  const innerH = VB_H - PAD_T - PAD_B;

  const points = data.map((d, i) => {
    const x = PAD_L + (i / (data.length - 1)) * innerW;
    const y = PAD_T + (1 - (d.value - min) / range) * innerH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${PAD_T + innerH} L${points[0].x.toFixed(1)},${PAD_T + innerH} Z`;

  const gridLines = [0, 0.33, 0.66, 1].map((t) => PAD_T + t * innerH);
  const gridValues = [max, min + (max - min) * 0.66, min + (max - min) * 0.33, min];

  const handleMove = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    const x = ratio * VB_W;
    let nearest = 0;
    let nearestDist = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(p.x - x);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    setHoverIdx(nearest);
  };

  const active = hoverIdx !== null ? points[hoverIdx] : null;
  const tooltipLeftPct = active ? (active.x / VB_W) * 100 : 0;
  const tooltipAlign = tooltipLeftPct > 70 ? 'right' : tooltipLeftPct < 15 ? 'left' : 'center';

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="w-full h-56 touch-none cursor-crosshair"
        onPointerMove={(e) => handleMove(e.clientX)}
        onPointerLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.16} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        {gridLines.map((y, i) => (
          <g key={i}>
            <line x1={PAD_L} y1={y} x2={VB_W - PAD_R} y2={y} stroke={chartColors.gridline} strokeWidth={1} />
            <text x={0} y={y - 4} fontSize={9} fill={chartColors.mutedText} fontFamily="monospace">
              {valueFormatter(gridValues[i])}
            </text>
          </g>
        ))}

        <path d={areaPath} fill="url(#areaFill)" stroke="none" />
        <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text
              key={i}
              x={p.x}
              y={VB_H - 8}
              fontSize={9}
              textAnchor="middle"
              fill={chartColors.mutedText}
              fontFamily="monospace"
            >
              {p.label}
            </text>
          ) : null
        )}

        {active && (
          <>
            <line x1={active.x} y1={PAD_T} x2={active.x} y2={PAD_T + innerH} stroke={chartColors.axis} strokeWidth={1} />
            <circle cx={active.x} cy={active.y} r={5} fill={color} stroke="#ffffff" strokeWidth={2} />
          </>
        )}
      </svg>

      {active && (
        <div
          className="absolute top-2 bg-[#191c1b] text-white text-[11px] px-3 py-2 rounded-lg shadow-lg pointer-events-none whitespace-nowrap z-10"
          style={{
            left: tooltipAlign === 'center' ? `${tooltipLeftPct}%` : tooltipAlign === 'left' ? '4%' : undefined,
            right: tooltipAlign === 'right' ? '4%' : undefined,
            transform: tooltipAlign === 'center' ? 'translateX(-50%)' : undefined,
          }}
        >
          <span className="font-mono font-bold">{valueFormatter(active.value)}</span>
          <span className="opacity-70 ml-1.5">{active.label}</span>
        </div>
      )}
    </div>
  );
}
