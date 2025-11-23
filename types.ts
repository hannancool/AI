export enum Gender {
  Male = '男',
  Female = '女',
  Other = '其他'
}

export enum ActivityLevel {
  Sedentary = '久坐少动',
  LightlyActive = '轻度活动',
  ModeratelyActive = '中度活动',
  VeryActive = '高度活跃',
  SuperActive = '专业运动级'
}

export interface UserProfile {
  age: number;
  gender: Gender;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  goal: string; // e.g., "Lose weight", "Build muscle"
}

export interface MacroNutrients {
  protein: number;
  carbs: number;
  fats: number;
}

export interface Meal {
  type: string;
  name: string;
  calories: number;
  description: string;
  macros: MacroNutrients;
}

export interface Workout {
  name: string;
  duration: string;
  intensity: string;
  description: string;
}

export interface HealthPlan {
  bmi: number;
  idealBmiRange: string;
  bmr: number;
  tdee: number;
  targetCalories: number;
  analysis: string;
  macros: MacroNutrients;
  meals: Meal[];
  workouts: Workout[];
}

export interface HistoryItem {
  timestamp: number;
  profile: UserProfile;
  plan: HealthPlan;
}

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  weight: number;
}

// New Types for Workout Logging
export interface WorkoutSet {
  weight: number;
  reps: number;
}

export interface WorkoutLog {
  id: string;
  timestamp: number;
  name: string;
  sets: WorkoutSet[];
  duration: number; // minutes
}