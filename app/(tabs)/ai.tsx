import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';

const SUGGESTIONS = [
  'How am I doing this week?',
  'Suggest a workout for today',
  'What should I eat for dinner?',
  'Help me recover better',
  'Explain progressive overload',
];

function generateLocalResponse(userMessage: string, profile: any, nutrition: any, workouts: any[], totals: { calories: number; protein: number }): string {
  const lower = userMessage.toLowerCase();
  const name = profile?.displayName || 'Goddess';
  if (lower.includes('how am i') || lower.includes('progress') || lower.includes('this week')) {
    return `Here is a snapshot, ${name}:\n\n• Calories today: ${Math.round(totals.calories)} / ${nutrition?.calorieTarget || 2000}\n• Protein: ${Math.round(totals.protein)}g\n• Workouts logged: ${workouts.filter((w) => w.completedAt).length}\n\nFocus on protein and 3–4 training sessions this week. Consistency compounds.`;
  }
  if (lower.includes('workout') || lower.includes('train') || lower.includes('exercise')) {
    return `Try the Full Body Goddess routine from the Workouts tab:\n\n1. Goblet Squats – 3×12\n2. Push-ups – 3×8–10\n3. Romanian Deadlifts – 3×10\n4. Dumbbell Rows – 3×12\n5. Plank – 3×30s\n\nRest 60–75s between sets. Move with control.`;
  }
  if (lower.includes('eat') || lower.includes('dinner') || lower.includes('meal') || lower.includes('food')) {
    const remaining = (nutrition?.calorieTarget || 2000) - totals.calories;
    const proteinLeft = (nutrition?.proteinTargetG || 140) - totals.protein;
    return `Today's numbers:\n\n• ~${Math.round(remaining)} kcal remaining\n• ~${Math.round(Math.max(0, proteinLeft))}g protein still needed\n\nSimple dinner: grilled chicken or salmon, vegetables, rice or potatoes, a little healthy fat.`;
  }
  if (lower.includes('recover') || lower.includes('rest') || lower.includes('sore')) {
    return `Recovery is where the magic happens, ${name}.\n\n• 7–9 hours sleep\n• 2.5–3.5 L water\n• Enough protein and calories\n• Light walking or mobility on rest days\n• Listen to your body\n\nRest is part of the training.`;
  }
  if (lower.includes('progressive overload')) {
    return `Progressive overload means gradually increasing demand so muscles keep adapting.\n\nProgress by: adding weight, more reps, extra set, better form, or slightly less rest.\n\nTrack your sets and celebrate small wins.`;
  }
  return `I am here for you, ${name}. I can help with workout suggestions, nutrition guidance using your log, recovery advice, and training concepts.\n\nAsk me anything. When a real AI provider is connected, I become even more powerful while using only data you authorize.`;
}

export default function AIScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const profile = useAppStore((s) => s.profile);
  const aiMessages = useAppStore((s) => s.aiMessages);
  const addAIMessage = useAppStore((s) => s.addAIMessage);
  const clearAIMessages = useAppStore((s) => s.clearAIMessages);
  const getTodayKey = useAppStore((s) => s.getTodayKey);
  const getOrCreateDailyNutrition = useAppStore((s) => s.getOrCreateDailyNutrition);
  const workouts = useAppStore((s) => s.workouts);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const today = getTodayKey();
  const nutrition = getOrCreateDailyNutrition(today);
  const totals = nutrition.entries.reduce(
    (acc, e) => ({ calories: acc.calories + e.food.calories * e.quantity, protein: acc.protein + e.food.proteinG * e.quantity }),
    { calories: 0, protein: 0 }
  );

  const send = (text: string) => {
    if (!text.trim()) return;
    addAIMessage({ role: 'user', content: text.trim() });
    setInput('');
    setTimeout(() => {
      const reply = generateLocalResponse(text, profile, nutrition, workouts, totals);
      addAIMessage({ role: 'assistant', content: reply });
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 600);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>AI Goddess</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your personal coach</Text>
        </View>
        {aiMessages.length > 0 && (
          <TouchableOpacity onPress={clearAIMessages}>
            <Text style={{ color: colors.primary, fontWeight: '500' }}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.messages} showsVerticalScrollIndicator={false} onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          {aiMessages.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="sparkles" size={48} color={colors.primary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Hello, {profile?.displayName || 'Goddess'}</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>I can see your workouts, nutrition and goals. Ask me anything.</Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map((s) => (
                  <TouchableOpacity key={s} style={[styles.chip, { backgroundColor: colors.primarySoft }]} onPress={() => send(s)}>
                    <Text style={[styles.chipText, { color: colors.primary }]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          {aiMessages.map((m) => (
            <View key={m.id} style={[styles.bubble, m.role === 'user' ? [styles.userBubble, { backgroundColor: colors.primary }] : [styles.assistantBubble, { backgroundColor: colors.surface, borderColor: colors.border }]]}>
              <Text style={[styles.bubbleText, { color: m.role === 'user' ? '#fff' : colors.text }]}>{m.content}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <TextInput style={[styles.input, { color: colors.text, backgroundColor: colors.background }]} placeholder="Ask your Goddess coach..." placeholderTextColor={colors.textTertiary} value={input} onChangeText={setInput} multiline maxLength={500} />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: colors.primary }]} onPress={() => send(input)}>
            <Ionicons name="arrow-up" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 2 },
  messages: { padding: 20, paddingBottom: 20 },
  emptyState: { alignItems: 'center', paddingTop: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '700', marginTop: 16 },
  emptyText: { fontSize: 15, textAlign: 'center', marginTop: 8, marginHorizontal: 20 },
  suggestions: { marginTop: 24, gap: 10, width: '100%' },
  chip: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14 },
  chipText: { fontSize: 14, fontWeight: '500' },
  bubble: { maxWidth: '85%', padding: 14, borderRadius: 18, marginBottom: 12 },
  userBubble: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  assistantBubble: { alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: StyleSheet.hairlineWidth },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, borderTopWidth: StyleSheet.hairlineWidth, gap: 10 },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
