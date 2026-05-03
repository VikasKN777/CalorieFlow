/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Meal {
  id: string;
  name: string;
  calories: number;
  timestamp: number;
  isAiEstimated?: boolean;
}

export interface DayLog {
  date: string; // ISO string for the day (e.g., 2024-05-03)
  meals: Meal[];
  dailyGoal: number;
}
