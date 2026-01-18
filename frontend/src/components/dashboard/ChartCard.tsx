import { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export default function ChartCard({ title, children, className }: ChartCardProps) {
  return (
    <div className={`bg-gray-800 rounded-xl p-6 ${className || ''}`}>
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="h-64">{children}</div>
    </div>
  );
}
