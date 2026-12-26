import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Button } from '../../src/components/ui/Button';

export default function HomeScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const profile = useAppStore((s) => s.profile);
  const getTodayKey = useAppStore((s) => s.getTodayKey);
  const getOrCreateDailyNutrition = useAppStore((s) => s.getOrCreateDailyNutrition);
  const workouts = useAppStore((s) => s.workouts);
  const addWater = useAppStore((s) => s.addWater);
  const today = getTodayKey();
  const nutrition = getOrCreateDailyNutrition(today);

  const totals = useMemo(() => nutrition.entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.food.calories * e.quantity,
      protein: acc.protein + e.food.proteinG * e.quantity,
      carbs: acc.carbs + e.food.carbsG * e.quantity,
      fat: acc.fat + e.food.fatG * e.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  ), [nutrition.entries]);

  const remaining = Math.max(0, nutrition.calorieTarget - totals.calories);
  const todayWorkout = workouts.find((w) => w.scheduledDate === today || (!w.completedAt && !w.isTemplate));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>{greeting},</Text>
            <Text style={[styles.name, { color: colors.text }]}>{profile?.displayName || 'Goddess'}</Text>
          </View>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.primarySoft }]} onPress={() => router.push('/(tabs)/ai')}>
            <Ionicons name="sparkles" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <Card style={styles.calorieCard}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>TODAY'S ENERGY</Text>
          <View style={styles.calorieRow}>
            <View>
              <Text style={[styles.bigNumber, { color: colors.text }]}>{Math.round(totals.calories)}</Text>
              <Text style={[styles.unit, { color: colors.textSecondary }]}>consumed</Text>
            </View>
            <View style={styles.divider} />
            <View>
              <Text style={[styles.bigNumber, { color: colors.primary }]}>{Math.round(remaining)}</Text>
              <Text style={[styles.unit, { color: colors.textSecondary }]}>remaining</Text>
            </View>
          </View>
          <ProgressBar progress={totals.calories / nutrition.calorieTarget} color={colors.primary} height={10} />
          <Text style={[styles.targetText, { color: colors.textTertiary }]}>Goal: {nutrition.calorieTarget} kcal</Text>
        </Card>

        <View style={styles.macroRow}>
          {[
            { label: 'Protein', value: totals.protein, target: nutrition.proteinTargetG, color: theme.colors.rose[500] },
            { label: 'Carbs', value: totals.carbs, target: nutrition.carbsTargetG, color: theme.colors.champagne[500] },
            { label: 'Fat', value: totals.fat, target: nutrition.fatTargetG, color: theme.colors.lavender[500] },
          ].map((m) => (
            <Card key={m.label} style={styles.macroCard} padding={12}>
              <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>{m.label}</Text>
              <Text style={[styles.macroValue, { color: colors.text }]}>{Math.round(m.value)}g</Text>
              <ProgressBar progress={m.value / m.target} color={m.color} height={6} />
            </Card>
          ))}
        </View>

        <Card style={styles.waterCard}>
          <View style={styles.waterHeader}>
            <Ionicons name="water" size={22} color={theme.colors.info} />
            <Text style={[styles.waterTitle, { color: colors.text }]}>Hydration</Text>
            <Text style={[styles.waterValue, { color: colors.text }]}>{(nutrition.waterMl / 1000).toFixed(1)} L</Text>
          </View>
          <View style={styles.waterButtons}>
            {[250, 500].map((ml) => (
              <TouchableOpacity key={ml} style={[styles.waterBtn, { backgroundColor: colors.primarySoft }]} onPress={() => addWater(today, ml)}>
                <Text style={[styles.waterBtnText, { color: colors.primary }]}>+{ml} ml</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>TODAY'S MOVEMENT</Text>
          {todayWorkout ? (
            <View>
              <Text style={[styles.workoutName, { color: colors.text }]}>{todayWorkout.name}</Text>
              <Text style={[styles.workoutMeta, { color: colors.textSecondary }]}>
                {todayWorkout.exercises.length} exercises · ~{todayWorkout.estimatedDurationMin} min
              </Text>
              <Button title={todayWorkout.completedAt ? 'Completed' : 'Start Workout'} onPress={() => router.push('/(tabs)/workouts')} variant={todayWorkout.completedAt ? 'secondary' : 'primary'} style={{ marginTop: 12 }} />
            </View>
          ) : (
            <View>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No workout scheduled for today</Text>
              <Button title="Browse Workouts" onPress={() => router.push('/(tabs)/workouts')} variant="secondary" style={{ marginTop: 12 }} />
            </View>
          )}
        </Card>

        <Text style={[styles.quickTitle, { color: colors.text }]}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { icon: 'restaurant' as const, label: 'Log Food', route: '/(tabs)/nutrition' },
            { icon: 'camera' as const, label: 'Scan Meal', route: '/(tabs)/nutrition' },
            { icon: 'barbell' as const, label: 'Train', route: '/(tabs)/workouts' },
            { icon: 'chatbubble-ellipses' as const, label: 'Ask AI', route: '/(tabs)/ai' },
          ].map((a) => (
            <TouchableOpacity key={a.label} style={[styles.quickItem, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => router.push(a.route as any)}>
              <Ionicons name={a.icon} size={24} color={colors.primary} />
              <Text style={[styles.quickLabel, { color: colors.text }]}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  greeting: { fontSize: 15, fontWeight: '400' },
  name: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  calorieCard: { marginBottom: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 1.2, marginBottom: 12 },
  calorieRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  bigNumber: { fontSize: 36, fontWeight: '700', letterSpacing: -1 },
  unit: { fontSize: 13, marginTop: 2 },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(128,128,128,0.2)', marginHorizontal: 24 },
  targetText: { fontSize: 12, marginTop: 8, textAlign: 'right' },
  macroRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  macroCard: { flex: 1 },
  macroLabel: { fontSize: 12, marginBottom: 4 },
  macroValue: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  waterCard: { marginBottom: 16 },
  waterHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  waterTitle: { fontSize: 16, fontWeight: '600', flex: 1 },
  waterValue: { fontSize: 16, fontWeight: '700' },
  waterButtons: { flexDirection: 'row', gap: 10 },
  waterBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  waterBtnText: { fontSize: 14, fontWeight: '600' },
  workoutName: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  workoutMeta: { fontSize: 14 },
  emptyText: { fontSize: 15 },
  quickTitle: { fontSize: 18, fontWeight: '600', marginTop: 24, marginBottom: 12 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickItem: { width: '47%', padding: 16, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', gap: 8 },
  quickLabel: { fontSize: 14, fontWeight: '500' },
});
