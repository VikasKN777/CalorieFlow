/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { format, startOfDay } from 'date-fns';
import { Settings as SettingsIcon, Utensils, History as HistoryIcon, LayoutDashboard } from 'lucide-react';
import { Meal, DayLog } from './types';
import DailyStats from './components/DailyStats';
import AddMeal from './components/AddMeal';
import MealList from './components/MealList';
import DailyChart from './components/DailyChart';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const STORAGE_KEY = 'calorie_flow_data';

export default function App() {
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [activeTab, setActiveTab] = useState<'track' | 'history' | 'stats'>('track');
  const [goal, setGoal] = useState(2000);
  const [showSettings, setShowSettings] = useState(false);

  // Initialize data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLogs(parsed.logs || []);
        if (parsed.goal) setGoal(parsed.goal);
      } catch (e) {
        console.error("Failed to load data", e);
      }
    }
  }, []);

  // Sync data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ logs, goal }));
  }, [logs, goal]);

  const today = format(startOfDay(new Date()), 'yyyy-MM-dd');
  const todayLog = logs.find(log => log.date === today) || { date: today, meals: [], dailyGoal: goal };
  const currentIntake = todayLog.meals.reduce((sum, meal) => sum + meal.calories, 0);

  const handleAddMeal = (mealBase: Omit<Meal, 'id' | 'timestamp'>) => {
    const newMeal: Meal = {
      ...mealBase,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
    };

    setLogs(prev => {
      const existing = prev.find(l => l.date === today);
      if (existing) {
        return prev.map(l => l.date === today ? { ...l, meals: [...l.meals, newMeal] } : l);
      } else {
        return [...prev, { date: today, meals: [newMeal], dailyGoal: goal }];
      }
    });
  };

  const handleRemoveMeal = (id: string) => {
    setLogs(prev => prev.map(l => l.date === today ? { ...l, meals: l.meals.filter(m => m.id !== id) } : l));
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-paper flex flex-col selection:bg-orange-500/30 selection:text-orange-200">
      {/* Header */}
      <header className="p-8 pb-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 rounded bg-orange-500 flex items-center justify-center">
                <div className="w-2 h-2 border-2 border-white rounded-full"></div>
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.4em] text-white underline decoration-orange-500/50 decoration-2 underline-offset-4">KINETIC</span>
            </div>
            <h1 className="text-3xl font-light tracking-tight text-white">
              {format(new Date(), 'MMM d')}<span className="text-white/20 font-serif italic text-2xl ml-1">{format(new Date(), 'EEEE')}</span>
            </h1>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-4 bg-white/5 rounded-3xl border border-white/5 text-white/40 hover:text-orange-500 transition-all active:scale-95"
          >
            <SettingsIcon size={20} strokeWidth={1.5} />
          </button>
        </div>

        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-surface-dim rounded-[32px] border border-white/5 p-6 mb-8 shadow-2xl"
            >
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-3 block">Daily Target Phase</label>
              <div className="flex gap-3">
                <input 
                  type="number" 
                  value={goal}
                  onChange={(e) => setGoal(Number(e.target.value))}
                  className="flex-1 bg-white/5 border border-white/5 rounded-2xl px-5 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500/50"
                  placeholder="2000"
                />
                <button 
                  onClick={() => setShowSettings(false)}
                  className="bg-orange-500 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20"
                >
                  Sync
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-8 pb-32 overflow-y-auto overflow-x-hidden scrollbar-hide">
        <AnimatePresence mode="wait">
          {activeTab === 'track' && (
            <motion.div
              key="track"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <DailyStats current={currentIntake} goal={goal} />
              <div className="mt-8">
                <AddMeal onAdd={handleAddMeal} />
              </div>
              <div className="mt-8">
                <MealList meals={todayLog.meals} onRemove={handleRemoveMeal} />
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
               <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-8 px-1">Metrics</h2>
               <DailyChart logs={logs} />
               <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="bg-surface p-6 rounded-3xl border border-white/5">
                    <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest mb-2">Weekly Average</p>
                    <p className="text-2xl font-mono font-bold text-white">{Math.round(logs.reduce((s, l) => s + l.meals.reduce((mS, m) => mS + m.calories, 0), 0) / Math.max(logs.length, 1))} <span className="text-[10px] text-white/20">kcal</span></p>
                  </div>
                  <div className="bg-surface p-6 rounded-3xl border border-white/5">
                    <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest mb-2">Strictness</p>
                    <p className="text-2xl font-mono font-bold text-orange-500">{Math.round((logs.filter(l => l.meals.reduce((s, m) => s+m.calories, 0) <= l.dailyGoal).length / Math.max(logs.length, 1)) * 100)}%</p>
                  </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
             <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
               <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-8 px-1">Archives</h2>
               {logs.filter(l => l.date !== today).sort((a,b) => b.date.localeCompare(a.date)).map(log => (
                 <div key={log.date} className="bg-surface p-5 rounded-[24px] border border-white/5 flex items-center justify-between">
                    <div>
                       <p className="text-sm font-bold text-white/90">{format(new Date(log.date), 'MMM d')}</p>
                       <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">{format(new Date(log.date), 'EEEE')}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-sm font-mono font-bold text-white">{log.meals.reduce((s, m) => s + m.calories, 0)} <span className="text-[9px] text-white/20">kcal</span></p>
                       <p className={cn("text-[9px] font-bold uppercase tracking-widest mt-1", log.meals.reduce((s, m) => s + m.calories, 0) > log.dailyGoal ? "text-rose-500" : "text-orange-500")}>
                         {log.meals.reduce((s, m) => s + m.calories, 0) > log.dailyGoal ? "Surplus" : "Deficit"}
                       </p>
                    </div>
                 </div>
               ))}
               {logs.length <= 1 && (
                 <div className="text-center py-24 text-white/5">
                   <p className="text-sm font-bold uppercase tracking-[0.5em]">No History</p>
                 </div>
               )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <div className="fixed bottom-10 left-8 right-8 pointer-events-none flex justify-center">
        <nav className="pointer-events-auto h-16 bg-surface/80 backdrop-blur-2xl border border-white/5 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center justify-around px-8 gap-12 border-t-white/10">
          <NavButton 
            active={activeTab === 'track'} 
            onClick={() => setActiveTab('track')} 
            icon={<Utensils size={20} strokeWidth={activeTab === 'track' ? 2.5 : 1.5} />} 
          />
          <NavButton 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')} 
            icon={<LayoutDashboard size={20} strokeWidth={activeTab === 'stats' ? 2.5 : 1.5} />} 
          />
          <NavButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            icon={<HistoryIcon size={20} strokeWidth={activeTab === 'history' ? 2.5 : 1.5} />} 
          />
        </nav>
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon }: { active: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center transition-all duration-500",
        active ? "text-orange-500 scale-125" : "text-white/20 hover:text-white/40"
      )}
    >
      {icon}
      {active && (
        <motion.div 
          layoutId="nav-dot"
          className="absolute -bottom-2 w-1 h-1 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" 
        />
      )}
    </button>
  );
}
