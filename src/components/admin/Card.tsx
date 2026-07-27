import { ReactNode } from 'react';

export default function Card({
  children,
  className = '',
  padding = 'p-6 lg:p-7',
}: {
  children: ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-[#e4e6e2] shadow-[0_1px_2px_rgba(16,24,16,0.04),0_8px_24px_-12px_rgba(16,24,16,0.10)] ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
