import React from 'react';
import { ThumbsUp, ThumbsDown, AlertTriangle } from 'lucide-react';

export type ChecklistStatus = 'bom' | 'regular' | 'ruim';

interface ChecklistItemProps {
  label: string;
  status: ChecklistStatus | null;
  onStatusChange: (status: ChecklistStatus) => void;
}

const options: { value: ChecklistStatus, label: string, icon: React.ElementType, color: string }[] = [
  { value: 'bom', label: 'Bom', icon: ThumbsUp, color: 'text-emerald-500' },
  { value: 'regular', label: 'Regular', icon: AlertTriangle, color: 'text-amber-500' },
  { value: 'ruim', label: 'Ruim', icon: ThumbsDown, color: 'text-rose-500' },
];

export default function ChecklistItem({ label, status, onStatusChange }: ChecklistItemProps) {
  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">{label}</div>
      <div className="flex gap-2">
        {options.map(opt => (
          <button 
            key={opt.value}
            type="button"
            onClick={() => onStatusChange(opt.value)}
            className={`flex-1 p-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${ 
              status === opt.value 
                ? `${opt.color} bg-opacity-10 bg-current`
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <opt.icon className="w-3.5 h-3.5" />
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
