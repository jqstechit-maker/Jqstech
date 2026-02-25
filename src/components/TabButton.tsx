import React from 'react';

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  icon: React.ElementType;
}

export default function TabButton({ label, isActive, onClick, icon: Icon }: TabButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 px-3 py-4 text-sm font-bold border-b-2 transition-all duration-200 ${ 
        isActive 
          ? 'border-brand-600 text-brand-600'
          : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );
}
