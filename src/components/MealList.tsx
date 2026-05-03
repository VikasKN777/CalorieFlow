/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { format } from 'date-fns';
import { Meal } from '../types';
import { Sparkles, Trash2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MealListProps {
  meals: Meal[];
  onRemove: (id: string) => void;
}

export default function MealList({ meals, onRemove }: MealListProps) {
  const sortedMeals = [...meals].sort((a, b) => b.timestamp - a.timestamp);

  if (meals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-white/10">
        <Clock size={40} strokeWidth={1} className="mb-2" />
        <p className="text-sm font-medium">Clear Slate</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 mt-8">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-4 px-1">Timeline</h3>
      <AnimatePresence initial={false}>
        {sortedMeals.map((meal) => (
          <motion.div
            key={meal.id}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: -20 }}
            className="flex items-center justify-between p-5 bg-surface rounded-2xl border border-white/5 group hover:border-orange-500/20 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center text-orange-500 italic font-serif text-lg">
                {meal.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="text-sm font-semibold capitalize text-white/90">{meal.name}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-white/30 font-bold uppercase tracking-tighter">
                    {format(meal.timestamp, 'h:mm a')}
                  </span>
                  {meal.isAiEstimated && (
                    <Sparkles size={10} className="text-orange-400" />
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-base font-mono font-bold leading-none text-white">{meal.calories}</div>
                <div className="text-[8px] font-bold text-white/20 uppercase tracking-[0.2em] mt-1">kcal</div>
              </div>
              <button
                onClick={() => onRemove(meal.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-white/10 hover:text-rose-500 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
