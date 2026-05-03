/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';
import { DayLog } from '../types';

interface DailyChartProps {
  logs: DayLog[];
}

export default function DailyChart({ logs }: DailyChartProps) {
  // Generate last 7 days including today
  const data = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayLog = logs.find(log => isSameDay(new Date(log.date), date));
    
    const totalCalories = dayLog?.meals.reduce((sum, meal) => sum + meal.calories, 0) || 0;
    const goal = dayLog?.dailyGoal || 2000; // Default or saved goal

    return {
      name: format(date, 'EEE'),
      fullDate: format(date, 'MMM d'),
      calories: totalCalories,
      goal: goal,
    };
  }).reverse();

  return (
    <div className="h-[200px] w-full mt-6 bg-surface rounded-3xl p-6 border border-white/5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/30">Weekly Burn</h3>
        <div className="flex gap-4">
           <div className="flex items-center gap-1.5">
             <div className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
             <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Intake</span>
           </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={data.reverse()}>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#141414', 
              borderRadius: '16px', 
              border: '1px solid rgba(255,255,255,0.05)',
              fontSize: '11px',
              fontFamily: 'inherit',
              color: '#fff'
            }}
            itemStyle={{ color: '#f97316' }}
            cursor={{ fill: 'rgba(255, 255, 255, 0.02)' }}
          />
          <Bar 
            dataKey="calories" 
            fill="#f97316" 
            radius={[4, 4, 4, 4]}
            barSize={12}
          />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.2)', fontWeight: 600 }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
