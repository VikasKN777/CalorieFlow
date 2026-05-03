/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Target, Zap, Waves } from 'lucide-react';
import { cn } from '../lib/utils';

interface DailyStatsProps {
  current: number;
  goal: number;
}

export default function DailyStats({ current, goal }: DailyStatsProps) {
  const percentage = Math.min((current / goal) * 100, 100);
  const remaining = goal - current;
  const isOver = remaining < 0;

  return (
    <div className="space-y-6">
      <div className="relative pt-2 pb-8 flex flex-col items-center">
        {/* Simple Progress visualization */}
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={cn(
              "h-full rounded-full transition-colors duration-500",
              isOver ? "bg-rose-500" : "bg-orange-500"
            )}
          />
        </div>
        
        <div className="mt-8 grid grid-cols-3 w-full gap-4">
           <StatBox 
             label="Current" 
             value={current} 
             unit="kcal" 
             icon={<Waves size={14} className="text-orange-300" />} 
           />
           <StatBox 
             label="Target" 
             value={goal} 
             unit="kcal" 
             icon={<Target size={14} className="text-white/20" />} 
           />
           <StatBox 
             label={isOver ? "Over" : "Left"} 
             value={Math.abs(remaining)} 
             unit="kcal" 
             icon={<Zap size={14} className={isOver ? "text-rose-500" : "text-orange-500"} />}
             highlight={isOver ? "red" : "orange"}
           />
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, unit, icon, highlight }: { 
  label: string; 
  value: number; 
  unit: string; 
  icon: React.ReactNode;
  highlight?: 'red' | 'orange';
}) {
  return (
    <div className="bg-surface p-4 rounded-3xl border border-white/5 flex flex-col items-center justify-center">
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest text-white/30">{label}</span>
      </div>
      <div className={cn(
        "text-lg font-mono font-bold leading-none",
        highlight === 'red' ? "text-rose-500" : highlight === 'orange' ? "text-orange-500" : "text-white"
      )}>
        {value.toLocaleString()}
      </div>
      <div className="text-[8px] font-bold text-white/20 uppercase tracking-[0.2em] mt-1">{unit}</div>
    </div>
  );
}
