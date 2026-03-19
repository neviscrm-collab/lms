import React from 'react';

interface Tab { label: string; value: string; count?: number; }
interface TabsProps { tabs: Tab[]; active: string; onChange: (v: string) => void; }

export function Tabs({ tabs, active, onChange }: TabsProps) {
  return (
    <div className="flex border-b border-gray-200 mb-5">
      {tabs.map(tab => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors
            ${active === tab.value
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full
              ${active === tab.value ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
