import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import type {
  UserProfile,
  Workout,
  MealEntry,
  DailyNutrition,
  BodyMetric,
  AIMessage,
} from '../types';

interface AppState {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  completeOnboarding: (profile: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt' | 'onboardingCompleted'>) => void;
  themeMode: 'light' | 'dark' | 'system';
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  workouts: Workout[];
  activeWorkoutId: string | null;
  addWorkout: (workout: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateWorkout: (id: string, partial: Partial<Workout>) => void;
  deleteWorkout: (id: string) => void;
  setActiveWorkout: (id: string | null) => void;
  nutritionByDate: Record<string, DailyNutrition>;
  getOrCreateDailyNutrition: (date: string) => DailyNutrition;
  addMealEntry: (date: string, entry: Omit<MealEntry, 'id'>) => void;
  removeMealEntry: (date: string, entryId: string) => void;
  addWater: (date: string, ml: number) => void;
  bodyMetrics: BodyMetric[];
  addBodyMetric: (metric: Omit<BodyMetric, 'id'>) => void;
  aiMessages: AIMessage[];
  addAIMessage: (message: Omit<AIMessage, 'id' | 'timestamp'>) => void;
  clearAIMessages: () => void;
  getTodayKey: () => string;
}

const defaultTargets = {
  calorieTarget: 2000,
  proteinTargetG: 140,
  carbsTargetG: 200,
  fatTargetG: 65,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: null,
      themeMode: 'system',
      workouts: [],
      activeWorkoutId: null,
      nutritionByDate: {},
      bodyMetrics: [],
      aiMessages: [],

      setProfile: (profile) => set({ profile }),
      updateProfile: (partial) =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, ...partial, updatedAt: new Date().toISOString() }
            : null,
        })),

      completeOnboarding: (data) => {
        const now = new Date().toISOString();
        const profile: UserProfile = {
          ...data,
          id: uuidv4(),
          onboardingCompleted: true,
          createdAt: now,
          updatedAt: now,
        };
        set({ profile });
      },

      setThemeMode: (mode) => set({ themeMode: mode }),

      addWorkout: (workoutData) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        const workout: Workout = {
          ...workoutData,
          id,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ workouts: [...state.workouts, workout] }));
        return id;
      },

      updateWorkout: (id, partial) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === id ? { ...w, ...partial, updatedAt: new Date().toISOString() } : w
          ),
        })),

      deleteWorkout: (id) =>
        set((state) => ({
          workouts: state.workouts.filter((w) => w.id !== id),
          activeWorkoutId: state.activeWorkoutId === id ? null : state.activeWorkoutId,
        })),

      setActiveWorkout: (id) => set({ activeWorkoutId: id }),

      getOrCreateDailyNutrition: (date) => {
        const existing = get().nutritionByDate[date];
        if (existing) return existing;
        const fresh: DailyNutrition = {
          date,
          entries: [],
          waterMl: 0,
          ...defaultTargets,
        };
        set((state) => ({
          nutritionByDate: { ...state.nutritionByDate, [date]: fresh },
        }));
        return fresh;
      },

      addMealEntry: (date, entryData) => {
        const id = uuidv4();
        const entry: MealEntry = { ...entryData, id };
        set((state) => {
          const current = state.nutritionByDate[date] || {
            date,
            entries: [],
            waterMl: 0,
            ...defaultTargets,
          };
          return {
            nutritionByDate: {
              ...state.nutritionByDate,
              [date]: {
                ...current,
                entries: [...current.entries, entry],
              },
            },
          };
        });
      },

      removeMealEntry: (date, entryId) =>
        set((state) => {
          const current = state.nutritionByDate[date];
          if (!current) return state;
          return {
            nutritionByDate: {
              ...state.nutritionByDate,
              [date]: {
                ...current,
                entries: current.entries.filter((e) => e.id !== entryId),
              },
            },
          };
        }),

      addWater: (date, ml) =>
        set((state) => {
          const current = state.nutritionByDate[date] || {
            date,
            entries: [],
            waterMl: 0,
            ...defaultTargets,
          };
          return {
            nutritionByDate: {
              ...state.nutritionByDate,
              [date]: { ...current, waterMl: current.waterMl + ml },
            },
          };
        }),

      addBodyMetric: (metricData) => {
        const metric: BodyMetric = { ...metricData, id: uuidv4() };
        set((state) => ({ bodyMetrics: [...state.bodyMetrics, metric] }));
      },

      addAIMessage: (msg) => {
        const message: AIMessage = {
          ...msg,
          id: uuidv4(),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ aiMessages: [...state.aiMessages, message] }));
      },

      clearAIMessages: () => set({ aiMessages: [] }),

      getTodayKey: () => new Date().toISOString().slice(0, 10),
    }),
    {
      name: 'best-app-goddess-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
        themeMode: state.themeMode,
        workouts: state.workouts,
        nutritionByDate: state.nutritionByDate,
        bodyMetrics: state.bodyMetrics,
        aiMessages: state.aiMessages,
      }),
    }
  )
);
