export default function RankedBarList({
  data,
  color = '#004527',
  valueFormatter = (v: number) => v.toLocaleString(),
}: {
  data: { label: string; value: number; sublabel?: string }[];
  color?: string;
  valueFormatter?: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="space-y-4">
      {data.map((d) => (
        <div key={d.label}>
          <div className="flex items-baseline justify-between gap-2 mb-1">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#191c1b] truncate">{d.label}</span>
              {d.sublabel && <span className="text-[10px] text-[#707971] ml-1.5">{d.sublabel}</span>}
            </div>
            <span className="text-xs font-mono font-extrabold text-[#191c1b] flex-shrink-0">{valueFormatter(d.value)}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#f0f1ee] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(d.value / max) * 100}%`, backgroundColor: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
