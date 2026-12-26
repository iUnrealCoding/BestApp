/**
 * AI Services for Best App — The Goddess Experience
 * Client never holds provider API keys.
 * Real calls go through a server proxy.
 */

import type { UserProfile, DailyNutrition, Workout } from '../types';

export interface FoodAnalysisResult {
  name: string;
  estimatedCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  confidence: 'high' | 'medium' | 'low';
  ingredients?: string[];
  notes?: string;
  isEstimate: true;
}

export interface CoachContext {
  profile: UserProfile | null;
  todayNutrition: DailyNutrition | null;
  recentWorkouts: Workout[];
  totals: { calories: number; protein: number; carbs: number; fat: number };
}

export async function analyzeFoodImage(
  _imageUri: string,
  _notes?: string
): Promise<FoodAnalysisResult> {
  return {
    name: 'Analyzed meal (estimate)',
    estimatedCalories: 450,
    proteinG: 25,
    carbsG: 40,
    fatG: 18,
    fiberG: 6,
    confidence: 'medium',
    ingredients: ['Please review and correct'],
    notes: 'Connect a vision model via server proxy for real analysis. This is a safe placeholder.',
    isEstimate: true,
  };
}

export async function analyzeFoodVoice(transcript: string): Promise<FoodAnalysisResult> {
  const lower = transcript.toLowerCase();
  let calories = 300;
  let protein = 15;
  let name = transcript.slice(0, 60) || 'Voice entry';
  if (lower.includes('chicken')) { calories = 350; protein = 40; name = 'Chicken meal'; }
  if (lower.includes('egg')) { calories = 180; protein = 14; name = 'Eggs'; }
  if (lower.includes('salad')) { calories = 220; protein = 8; name = 'Salad'; }
  if (lower.includes('pizza')) { calories = 600; protein = 20; name = 'Pizza'; }
  if (lower.includes('oat')) { calories = 250; protein = 8; name = 'Oatmeal'; }
  return {
    name,
    estimatedCalories: calories,
    proteinG: protein,
    carbsG: Math.round((calories * 0.4) / 4),
    fatG: Math.round((calories * 0.3) / 9),
    confidence: 'low',
    notes: 'Voice estimate — please correct portions and macros.',
    isEstimate: true,
  };
}

export function buildCoachSystemPrompt(ctx: CoachContext): string {
  const p = ctx.profile;
  return `You are the AI Goddess coach for Best App — a premium fitness and nutrition companion.
You speak with elegant confidence, warmth and clarity. Never give medical advice.
User: ${p?.displayName || 'User'} | Level: ${p?.fitnessLevel || 'unknown'} | Goal: ${p?.primaryGoal || 'general'}
Today: ${ctx.totals.calories} kcal, ${ctx.totals.protein}g protein.
Encourage sustainable progress.`;
}

export async function callCoachLLM(
  _messages: { role: string; content: string }[],
  _systemPrompt: string
): Promise<string> {
  throw new Error('LLM proxy not configured. Set EXPO_PUBLIC_AI_PROXY_URL and implement server-side key handling.');
}
