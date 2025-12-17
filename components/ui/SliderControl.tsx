import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface SliderControlProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min: number;
  max: number;
  step?: number;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1
}) => {
  return (
    <div className="mb-4">
      <div className="flex justify-between mb-1 text-xs font-medium text-slate-500 uppercase tracking-wider">
        <span>{label}</span>
        <span>{Math.round(value)}</span>
      </div>
      <div className="flex items-center gap-3">
        <button 
          onClick={() => onChange(Math.max(min, value - step))}
          className="p-1 rounded-full hover:bg-slate-100 active:bg-slate-200 text-slate-600"
        >
          <Minus size={16} />
        </button>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
        />
        <button 
          onClick={() => onChange(Math.min(max, value + step))}
          className="p-1 rounded-full hover:bg-slate-100 active:bg-slate-200 text-slate-600"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
};