import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;   /* Tailwind bg color e.g. "bg-blue-50" */
  iconColor: string; /* Tailwind text color e.g. "text-blue-600" */
  sub?: string;
  trend?: { value: number; up: boolean };
}

export function StatCard({ label, value, icon, color, iconColor, sub, trend }: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
          {trend && (
            <p className={`text-xs font-medium mt-1.5 flex items-center gap-1 ${trend.up ? 'text-emerald-600' : 'text-red-500'}`}>
              <span>{trend.up ? '↑' : '↓'}</span>
              {Math.abs(trend.value)}% vs last month
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl ${color} ${iconColor} flex items-center justify-center flex-shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
