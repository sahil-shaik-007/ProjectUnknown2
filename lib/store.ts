import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from './id';
import { FoodEntry, MealType, NutritionGoals, SetEntry, Workout, WeightUnit } from './types';

export const DEFAULT_EXERCISES = [
  'Dumbbell Bench Press',
  'Incline Dumbbell Press',
  'Dumbbell Shoulder Press',
  'Dumbbell Lateral Raise',
  'Dumbbell Bicep Curl',
  'Hammer Curl',
  'Dumbbell Row',
  'Goblet Squat',
  'Romanian Deadlift',
  'Dumbbell Fly',
  'Tricep Overhead Extension',
  'Walking Lunge',
  'Dumbbell Deadlift',
  'Plank',
];

interface VoltState {
  workouts: Workout[];
  foodEntries: FoodEntry[];
  exerciseCatalog: string[];
  weightUnit: WeightUnit;
  nutritionGoals: NutritionGoals;

  startWorkout: (name: string) => string;
  deleteWorkout: (workoutId: string) => void;
  renameWorkout: (workoutId: string, name: string) => void;
  finishWorkout: (workoutId: string) => void;

  addExerciseToWorkout: (workoutId: string, exerciseName: string) => string;
  removeExerciseFromWorkout: (workoutId: string, workoutExerciseId: string) => void;

  addSet: (
    workoutId: string,
    workoutExerciseId: string,
    entry: Omit<SetEntry, 'id' | 'completedAt'>
  ) => void;
  updateSet: (
    workoutId: string,
    workoutExerciseId: string,
    setId: string,
    patch: Partial<Pick<SetEntry, 'weight' | 'reps'>>
  ) => void;
  deleteSet: (workoutId: string, workoutExerciseId: string, setId: string) => void;

  addCustomExercise: (name: string) => void;
  setWeightUnit: (unit: WeightUnit) => void;

  addFoodEntry: (entry: Omit<FoodEntry, 'id'>) => void;
  deleteFoodEntry: (id: string) => void;
  updateNutritionGoals: (goals: Partial<NutritionGoals>) => void;
  resetAll: () => void;
}

export const useVoltStore = create<VoltState>()(
  persist(
    (set, get) => ({
      workouts: [],
      foodEntries: [],
      exerciseCatalog: DEFAULT_EXERCISES,
      weightUnit: 'kg',
      nutritionGoals: { calories: 2200, protein: 150, carbs: 220, fat: 70 },

      startWorkout: (name) => {
        const id = generateId();
        const now = new Date();
        const workout: Workout = {
          id,
          name: name.trim() || 'Workout',
          date: now.toISOString().slice(0, 10),
          startTime: now.toISOString(),
          endTime: null,
          exercises: [],
        };
        set((s) => ({ workouts: [workout, ...s.workouts] }));
        return id;
      },

      deleteWorkout: (workoutId) =>
        set((s) => ({ workouts: s.workouts.filter((w) => w.id !== workoutId) })),

      renameWorkout: (workoutId, name) =>
        set((s) => ({
          workouts: s.workouts.map((w) => (w.id === workoutId ? { ...w, name } : w)),
        })),

      finishWorkout: (workoutId) =>
        set((s) => ({
          workouts: s.workouts.map((w) =>
            w.id === workoutId ? { ...w, endTime: new Date().toISOString() } : w
          ),
        })),

      addExerciseToWorkout: (workoutId, exerciseName) => {
        const weId = generateId();
        set((s) => ({
          workouts: s.workouts.map((w) =>
            w.id === workoutId
              ? {
                  ...w,
                  exercises: [...w.exercises, { id: weId, exerciseName, sets: [] }],
                }
              : w
          ),
        }));
        const catalog = get().exerciseCatalog;
        if (!catalog.includes(exerciseName)) {
          set({ exerciseCatalog: [...catalog, exerciseName] });
        }
        return weId;
      },

      removeExerciseFromWorkout: (workoutId, workoutExerciseId) =>
        set((s) => ({
          workouts: s.workouts.map((w) =>
            w.id === workoutId
              ? { ...w, exercises: w.exercises.filter((e) => e.id !== workoutExerciseId) }
              : w
          ),
        })),

      addSet: (workoutId, workoutExerciseId, entry) =>
        set((s) => ({
          workouts: s.workouts.map((w) => {
            if (w.id !== workoutId) return w;
            return {
              ...w,
              exercises: w.exercises.map((e) => {
                if (e.id !== workoutExerciseId) return e;
                const newSet: SetEntry = {
                  ...entry,
                  id: generateId(),
                  completedAt: new Date().toISOString(),
                };
                return { ...e, sets: [...e.sets, newSet] };
              }),
            };
          }),
        })),

      updateSet: (workoutId, workoutExerciseId, setId, patch) =>
        set((s) => ({
          workouts: s.workouts.map((w) => {
            if (w.id !== workoutId) return w;
            return {
              ...w,
              exercises: w.exercises.map((e) => {
                if (e.id !== workoutExerciseId) return e;
                return {
                  ...e,
                  sets: e.sets.map((st) => (st.id === setId ? { ...st, ...patch } : st)),
                };
              }),
            };
          }),
        })),

      deleteSet: (workoutId, workoutExerciseId, setId) =>
        set((s) => ({
          workouts: s.workouts.map((w) => {
            if (w.id !== workoutId) return w;
            return {
              ...w,
              exercises: w.exercises.map((e) => {
                if (e.id !== workoutExerciseId) return e;
                return { ...e, sets: e.sets.filter((st) => st.id !== setId) };
              }),
            };
          }),
        })),

      addCustomExercise: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const catalog = get().exerciseCatalog;
        if (!catalog.includes(trimmed)) set({ exerciseCatalog: [...catalog, trimmed] });
      },

      setWeightUnit: (unit) => set({ weightUnit: unit }),

      addFoodEntry: (entry) =>
        set((s) => ({ foodEntries: [{ ...entry, id: generateId() }, ...s.foodEntries] })),

      deleteFoodEntry: (id) =>
        set((s) => ({ foodEntries: s.foodEntries.filter((f) => f.id !== id) })),

      updateNutritionGoals: (goals) =>
        set((s) => ({ nutritionGoals: { ...s.nutritionGoals, ...goals } })),

      resetAll: () =>
        set({
          workouts: [],
          foodEntries: [],
          exerciseCatalog: DEFAULT_EXERCISES,
          weightUnit: 'kg',
          nutritionGoals: { calories: 2200, protein: 150, carbs: 220, fat: 70 },
        }),
    }),
    {
      name: 'volt-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        workouts: s.workouts,
        foodEntries: s.foodEntries,
        exerciseCatalog: s.exerciseCatalog,
        weightUnit: s.weightUnit,
        nutritionGoals: s.nutritionGoals,
      }),
    }
  )
);

export type ExercisePoint = {
  date: string;
  startTime: string;
  maxWeight: number;
  volume: number;
  unit: WeightUnit;
};

export function getExerciseHistory(workouts: Workout[], exerciseName: string): ExercisePoint[] {
  const points: ExercisePoint[] = [];
  for (const w of workouts) {
    for (const e of w.exercises) {
      if (e.exerciseName !== exerciseName || e.sets.length === 0) continue;
      const maxWeight = Math.max(...e.sets.map((s) => s.weight));
      const volume = e.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
      points.push({ date: w.date, startTime: w.startTime, maxWeight, volume, unit: e.sets[0].unit });
    }
  }
  return points.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function distinctLoggedExercises(workouts: Workout[]): string[] {
  const set = new Set<string>();
  for (const w of workouts) for (const e of w.exercises) if (e.sets.length) set.add(e.exerciseName);
  return Array.from(set);
}

export function mealTypeForNow(): MealType {
  const h = new Date().getHours();
  if (h < 11) return 'Breakfast';
  if (h < 16) return 'Lunch';
  if (h < 21) return 'Dinner';
  return 'Snack';
}
