/**
 * Shared domain types for Best App — The Goddess Experience
 */

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type GoalType = 'lose_weight' | 'gain_muscle' | 'maintain' | 'recomp' | 'strength' | 'endurance' | 'general';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Equipment = 'none' | 'dumbbells' | 'barbell' | 'machines' | 'bands' | 'kettlebell' | 'full_gym';

export interface UserProfile {
  id: string;
  displayName: string;
  email?: string;
  fitnessLevel: FitnessLevel;
  primaryGoal: GoalType;
  secondaryGoals: GoalType[];
  availableEquipment: Equipment[];
  preferredUnits: 'metric' | 'imperial';
  dietaryPreferences: string[];
  allergies: string[];
  foodDislikes: string[];
  heightCm?: number;
  currentWeightKg?: number;
  targetWeightKg?: number;
  birthYear?: number;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroups: string[];
  equipment: Equipment[];
  difficulty: FitnessLevel;
  instructions: string[];
  isCustom?: boolean;
  imageUrl?: string;
  animationUrl?: string;
}

export interface WorkoutSet {
  id: string;
  reps?: number;
  weightKg?: number;
  durationSec?: number;
  rir?: number;
  rpe?: number;
  completed: boolean;
  completedAt?: string;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSet[];
  restSec: number;
  notes?: string;
  order: number;
}

export interface Workout {
  id: string;
  name: string;
  description?: string;
  exercises: WorkoutExercise[];
  estimatedDurationMin: number;
  difficulty: FitnessLevel;
  isTemplate: boolean;
  scheduledDate?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  servingSize: number;
  servingUnit: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  sugarG?: number;
  isAIEstimated?: boolean;
  barcode?: string;
}

export interface MealEntry {
  id: string;
  food: FoodItem;
  quantity: number;
  mealType: MealType;
  loggedAt: string;
  photoUri?: string;
  notes?: string;
}

export interface DailyNutrition {
  date: string;
  entries: MealEntry[];
  waterMl: number;
  calorieTarget: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
}

export interface BodyMetric {
  id: string;
  date: string;
  weightKg?: number;
  bodyFatPct?: number;
  measurements?: Record<string, number>;
  photoUri?: string;
  notes?: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  relatedData?: {
    workoutId?: string;
    mealEntryId?: string;
  };
}

export interface DailySummary {
  date: string;
  caloriesConsumed: number;
  caloriesRemaining: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
  workoutCompleted: boolean;
  workoutName?: string;
  steps?: number;
  sleepHours?: number;
}
