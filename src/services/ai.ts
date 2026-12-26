/**
 * AI Services for Best App — The Goddess Experience
 * Powered by Google Gemini
 *
 * Keys are loaded from environment variables only.
 * Never hardcode secrets in source.
 */

import type { UserProfile, DailyNutrition, Workout } from '../types';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
const GEMINI_MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL ?? 'gemini-3.5-flash-lite';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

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
  isEstimate: boolean;
}

export interface CoachContext {
  profile: UserProfile | null;
  todayNutrition: DailyNutrition | null;
  recentWorkouts: Workout[];
  totals: { calories: number; protein: number; carbs: number; fat: number };
}

async function callGemini(
  contents: { role: string; parts: { text: string }[] }[],
  systemInstruction?: string,
  temperature = 0.7
): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured. Add EXPO_PUBLIC_GEMINI_API_KEY to your .env file.');
  }

  const body: Record<string, unknown> = {
    contents: contents.map((c) => ({
      role: c.role === 'assistant' ? 'model' : 'user',
      parts: c.parts,
    })),
    generationConfig: {
      temperature,
      maxOutputTokens: 1024,
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const url = `${GEMINI_BASE}/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Gemini error:', res.status, errText);
    throw new Error(`Gemini API error ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') ||
    '';

  if (!text) {
    throw new Error('Empty response from Gemini');
  }

  return text.trim();
}

export async function analyzeFoodImage(
  _imageUri: string,
  notes?: string
): Promise<FoodAnalysisResult> {
  const prompt = `You are a precise nutrition analyst for a fitness app.
Analyze this meal description and return ONLY valid JSON (no markdown):
{
  "name": "short food name",
  "estimatedCalories": number,
  "proteinG": number,
  "carbsG": number,
  "fatG": number,
  "fiberG": number,
  "confidence": "high" | "medium" | "low",
  "ingredients": ["item1", "item2"],
  "notes": "optional note"
}
Meal notes: ${notes || 'Photo of a meal (image analysis requested)'}`;

  try {
    const raw = await callGemini([{ role: 'user', parts: [{ text: prompt }] }], undefined, 0.2);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        name: parsed.name || 'Meal',
        estimatedCalories: Number(parsed.estimatedCalories) || 400,
        proteinG: Number(parsed.proteinG) || 20,
        carbsG: Number(parsed.carbsG) || 40,
        fatG: Number(parsed.fatG) || 15,
        fiberG: Number(parsed.fiberG) || 5,
        confidence: parsed.confidence || 'medium',
        ingredients: parsed.ingredients || [],
        notes: parsed.notes,
        isEstimate: true,
      };
    }
  } catch (e) {
    console.warn('Food image analysis fallback', e);
  }

  return {
    name: 'Analyzed meal (estimate)',
    estimatedCalories: 450,
    proteinG: 25,
    carbsG: 40,
    fatG: 18,
    fiberG: 6,
    confidence: 'low',
    notes: 'Could not reach AI — please correct macros manually.',
    isEstimate: true,
  };
}

export async function analyzeFoodVoice(transcript: string): Promise<FoodAnalysisResult> {
  const prompt = `You are a precise nutrition analyst. Parse this spoken food log into JSON only (no markdown):
{
  "name": "short food name",
  "estimatedCalories": number,
  "proteinG": number,
  "carbsG": number,
  "fatG": number,
  "fiberG": number,
  "confidence": "high" | "medium" | "low",
  "ingredients": ["..."],
  "notes": "optional"
}
Spoken log: "${transcript}"`;

  try {
    const raw = await callGemini([{ role: 'user', parts: [{ text: prompt }] }], undefined, 0.2);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        name: parsed.name || transcript.slice(0, 40),
        estimatedCalories: Number(parsed.estimatedCalories) || 300,
        proteinG: Number(parsed.proteinG) || 15,
        carbsG: Number(parsed.carbsG) || 30,
        fatG: Number(parsed.fatG) || 10,
        fiberG: Number(parsed.fiberG) || 3,
        confidence: parsed.confidence || 'medium',
        ingredients: parsed.ingredients || [],
        notes: parsed.notes,
        isEstimate: true,
      };
    }
  } catch (e) {
    console.warn('Voice food analysis fallback', e);
  }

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
    notes: 'Offline estimate — please correct portions.',
    isEstimate: true,
  };
}

export function buildCoachSystemPrompt(ctx: CoachContext): string {
  const p = ctx.profile;
  const n = ctx.todayNutrition;
  return `You are the AI Goddess coach for Best App — a premium fitness and nutrition companion.
Speak with elegant confidence, warmth, and clarity. Be concise but insightful. Never give medical advice.
Encourage sustainable progress. Use the user's real data when relevant.

User profile:
- Name: ${p?.displayName || 'User'}
- Level: ${p?.fitnessLevel || 'unknown'}
- Primary goal: ${p?.primaryGoal || 'general'}
- Equipment: ${(p?.availableEquipment || []).join(', ') || 'not set'}

Today's nutrition so far:
- Calories: ${ctx.totals.calories} / ${n?.calorieTarget || 2000}
- Protein: ${ctx.totals.protein}g / ${n?.proteinTargetG || 140}g
- Carbs: ${ctx.totals.carbs}g / ${n?.carbsTargetG || 200}g
- Fat: ${ctx.totals.fat}g / ${n?.fatTargetG || 65}g
- Water: ${n?.waterMl || 0} ml

Recent completed workouts: ${
    ctx.recentWorkouts.filter((w) => w.completedAt).length
  } logged.

Style: feminine, sophisticated, supportive — like a private coach at a luxury wellness club.`;
}

export async function callCoachLLM(
  messages: { role: string; content: string }[],
  systemPrompt: string
): Promise<string> {
  const contents = messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

  if (contents.length === 0 || contents[0].role !== 'user') {
    contents.unshift({ role: 'user', parts: [{ text: 'Hello' }] });
  }

  return callGemini(contents, systemPrompt, 0.75);
}

export async function generateWorkoutSuggestion(ctx: CoachContext): Promise<string> {
  const system = buildCoachSystemPrompt(ctx);
  return callCoachLLM(
    [
      {
        role: 'user',
        content:
          'Suggest one complete workout session tailored to my level, goals, and available equipment. Include exercises, sets, reps, and rest. Keep it practical and elegant.',
      },
    ],
    system
  );
}

export function isAIConfigured(): boolean {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY.length > 10);
}
