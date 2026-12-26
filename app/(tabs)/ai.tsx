import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';
import {
  buildCoachSystemPrompt,
  callCoachLLM,
  isAIConfigured,
  type CoachContext,
} from '../../src/services/ai';

const SUGGESTIONS = [
  'How am I doing this week?',
  'Suggest a workout for today',
  'What should I eat for dinner?',
  'Help me recover better',
  'Explain progressive overload',
];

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
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const today = getTodayKey();
  const nutrition = getOrCreateDailyNutrition(today);
  const totals = nutrition.entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.food.calories * e.quantity,
      protein: acc.protein + e.food.proteinG * e.quantity,
      carbs: acc.carbs + e.food.carbsG * e.quantity,
      fat: acc.fat + e.food.fatG * e.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const ctx: CoachContext = {
    profile,
    todayNutrition: nutrition,
    recentWorkouts: workouts,
    totals,
  };

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userText = text.trim();
    addAIMessage({ role: 'user', content: userText });
    setInput('');
    setLoading(true);
    scrollRef.current?.scrollToEnd({ animated: true });

    try {
      if (!isAIConfigured()) {
        addAIMessage({
          role: 'assistant',
          content:
            'AI is not configured yet. Add your Gemini key to the .env file as EXPO_PUBLIC_GEMINI_API_KEY and restart Expo.',
        });
        return;
      }

      const history = [
        ...aiMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: userText },
      ];
      const system = buildCoachSystemPrompt(ctx);
      const reply = await callCoachLLM(history, system);
      addAIMessage({ role: 'assistant', content: reply });
    } catch (err: any) {
      const msg = err?.message || 'Something went wrong talking to the Goddess.';
      addAIMessage({
        role: 'assistant',
        content: `I had trouble reaching the AI: ${msg}\n\nPlease check your connection and API key.`,
      });
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>AI Goddess</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {isAIConfigured() ? 'Powered by Gemini · live' : 'Configure Gemini key to go live'}
          </Text>
        </View>
        {aiMessages.length > 0 && (
          <TouchableOpacity onPress={clearAIMessages}>
            <Text style={{ color: colors.primary, fontWeight: '500' }}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messages}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {aiMessages.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="sparkles" size={48} color={colors.primary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Hello, {profile?.displayName || 'Goddess'}
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                I can see your workouts, nutrition and goals. Ask me anything — I am live with Gemini.
              </Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.chip, { backgroundColor: colors.primarySoft }]}
                    onPress={() => send(s)}
                    disabled={loading}
                  >
                    <Text style={[styles.chipText, { color: colors.primary }]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          {aiMessages.map((m) => (
            <View
              key={m.id}
              style={[
                styles.bubble,
                m.role === 'user'
                  ? [styles.userBubble, { backgroundColor: colors.primary }]
                  : [styles.assistantBubble, { backgroundColor: colors.surface, borderColor: colors.border }],
              ]}
            >
              <Text style={[styles.bubbleText, { color: m.role === 'user' ? '#fff' : colors.text }]}>
                {m.content}
              </Text>
            </View>
          ))}
          {loading && (
            <View style={[styles.bubble, styles.assistantBubble, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <ActivityIndicator color={colors.primary} />
            </View>
          )}
        </ScrollView>
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
            placeholder="Ask your Goddess coach..."
            placeholderTextColor={colors.textTertiary}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            editable={!loading}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: loading ? 0.6 : 1 }]}
            onPress={() => send(input)}
            disabled={loading}
          >
            <Ionicons name="arrow-up" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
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
  assistantBubble: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
