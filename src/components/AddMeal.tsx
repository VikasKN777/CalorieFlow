/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Plus, Loader2 } from 'lucide-react';
import { estimateCalories } from '../lib/gemini';
import { Meal } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface AddMealProps {
  onAdd: (meal: Omit<Meal, 'id' | 'timestamp'>) => void;
}

export default function AddMeal({ onAdd }: AddMealProps) {
  const [input, setInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [mode, setMode] = useState<'ai' | 'manual'>('ai');
  const [manualCals, setManualCals] = useState('');

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsAiLoading(true);
    const result = await estimateCalories(input);
    setIsAiLoading(false);

    if (result) {
      onAdd({ ...result, isAiEstimated: true });
      setInput('');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !manualCals) return;

    onAdd({
      name: input,
      calories: parseInt(manualCals),
      isAiEstimated: false,
    });
    setInput('');
    setManualCals('');
  };

  return (
    <div className="bg-surface rounded-3xl p-6 border border-white/5 transition-all duration-300">
      <div className="flex items-center gap-2 mb-8">
        <button
          onClick={() => setMode('ai')}
          className={cn(
            "flex-1 py-3 text-[10px] uppercase tracking-widest font-bold rounded-xl transition-all flex items-center justify-center gap-2",
            mode === 'ai' ? "bg-orange-500 text-white shadow-[0_4px_20px_rgba(249,115,22,0.2)]" : "bg-white/5 text-white/40 hover:text-white"
          )}
        >
          <Sparkles size={14} /> AI Estimate
        </button>
        <button
          onClick={() => setMode('manual')}
          className={cn(
            "flex-1 py-3 text-[10px] uppercase tracking-widest font-bold rounded-xl transition-all flex items-center justify-center gap-2",
            mode === 'manual' ? "bg-orange-500 text-white shadow-[0_4px_20px_rgba(249,115,22,0.2)]" : "bg-white/5 text-white/40 hover:text-white"
          )}
        >
          <Plus size={14} /> Manual
        </button>
      </div>

      <form onSubmit={mode === 'ai' ? handleAiSubmit : handleManualSubmit} className="space-y-5">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-2 block">
            {mode === 'ai' ? 'Describe Consumption' : 'Entry Name'}
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === 'ai' ? "e.g. 2 slices of pepperoni pizza" : "Grilled Salmon"}
            className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-sm text-white placeholder:text-white/10 focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:bg-white/10 transition-all shadow-inner"
            disabled={isAiLoading}
          />
        </div>

        <AnimatePresence mode="wait">
          {mode === 'manual' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-2 block">
                Caloric Value
              </label>
              <input
                type="number"
                value={manualCals}
                onChange={(e) => setManualCals(e.target.value)}
                placeholder="0"
                className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-all shadow-inner"
                disabled={isAiLoading}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={isAiLoading || !input.trim() || (mode === 'manual' && !manualCals)}
          className="w-full bg-white text-black py-4 rounded-2xl text-[11px] uppercase tracking-[0.2em] font-black hover:bg-orange-500 hover:text-white hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-20 disabled:scale-100 flex items-center justify-center gap-2"
        >
          {isAiLoading ? (
            <>
              <Loader2 className="animate-spin" size={16} />
              Analyzing...
            </>
          ) : (
            <>
              {mode === 'ai' ? 'Generate & Log' : 'Post Entry'}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
