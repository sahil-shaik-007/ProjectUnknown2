export type WeightUnit = 'kg' | 'lb';

export interface SetEntry {
  id: string;
  weight: number;
  reps: number;
  unit: WeightUnit;
  completedAt: string; // ISO timestamp
}

export interface WorkoutExercise {
  id: string;
  exerciseName: string;
  sets: SetEntry[];
}

export interface Workout {
  id: string;
  name: string;
  date: string; // yyyy-MM-dd
  startTime: string; // ISO timestamp
  endTime: string | null; // ISO timestamp
  exercises: WorkoutExercise[];
}

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface FoodEntry {
  id: string;
  date: string; // yyyy-MM-dd
  time: string; // ISO timestamp
  mealType: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
