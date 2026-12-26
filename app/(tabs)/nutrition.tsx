import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Button } from '../../src/components/ui/Button';
import type { MealType, FoodItem } from '../../src/types';

const QUICK_FOODS: FoodItem[] = [
  { id: 'qf1', name: 'Chicken Breast (100g)', servingSize: 100, servingUnit: 'g', calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 },
  { id: 'qf2', name: 'Eggs (2 large)', servingSize: 2, servingUnit: 'eggs', calories: 140, proteinG: 12, carbsG: 1, fatG: 10 },
  { id: 'qf3', name: 'Greek Yogurt (150g)', servingSize: 150, servingUnit: 'g', calories: 130, proteinG: 15, carbsG: 8, fatG: 4 },
  { id: 'qf4', name: 'Oatmeal (40g dry)', servingSize: 40, servingUnit: 'g', calories: 150, proteinG: 5, carbsG: 27, fatG: 3 },
  { id: 'qf5', name: 'Banana', servingSize: 1, servingUnit: 'medium', calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.4 },
  { id: 'qf6', name: 'Salmon (100g)', servingSize: 100, servingUnit: 'g', calories: 208, proteinG: 20, carbsG: 0, fatG: 13 },
  { id: 'qf7', name: 'Avocado (1/2)', servingSize: 0.5, servingUnit: 'fruit', calories: 160, proteinG: 2, carbsG: 9, fatG: 15 },
  { id: 'qf8', name: 'Rice (100g cooked)', servingSize: 100, servingUnit: 'g', calories: 130, proteinG: 2.7, carbsG: 28, fatG: 0.3 },
];

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function NutritionScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const getTodayKey = useAppStore((s) => s.getTodayKey);
  const getOrCreateDailyNutrition = useAppStore((s) => s.getOrCreateDailyNutrition);
  const addMealEntry = useAppStore((s) => s.addMealEntry);
  const removeMealEntry = useAppStore((s) => s.removeMealEntry);
  const today = getTodayKey();
  const nutrition = getOrCreateDailyNutrition(today);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [customName, setCustomName] = useState('');
  const [customCals, setCustomCals] = useState('');
  const [customProtein, setCustomProtein] = useState('');

  const totals = useMemo(() => nutrition.entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.food.calories * e.quantity,
      protein: acc.protein + e.food.proteinG * e.quantity,
      carbs: acc.carbs + e.food.carbsG * e.quantity,
      fat: acc.fat + e.food.fatG * e.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  ), [nutrition.entries]);

  const byMeal = useMemo(() => {
    const map: Record<MealType, typeof nutrition.entries> = { breakfast: [], lunch: [], dinner: [], snack: [] };
    nutrition.entries.forEach((e) => map[e.mealType].push(e));
    return map;
  }, [nutrition.entries]);

  const handleQuickAdd = (food: FoodItem) => {
    addMealEntry(today, { food, quantity: 1, mealType: selectedMeal, loggedAt: new Date().toISOString() });
    setShowAdd(false);
  };

  const handleCustomAdd = () => {
    if (!customName.trim() || !customCals) return;
    const food: FoodItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      servingSize: 1,
      servingUnit: 'serving',
      calories: parseFloat(customCals) || 0,
      proteinG: parseFloat(customProtein) || 0,
      carbsG: 0,
      fatG: 0,
    };
    addMealEntry(today, { food, quantity: 1, mealType: selectedMeal, loggedAt: new Date().toISOString() });
    setCustomName('');
    setCustomCals('');
    setCustomProtein('');
    setShowAdd(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Nutrition</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={() => setShowAdd(true)}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={styles.summaryCard}>
          <Text style={[styles.summaryCals, { color: colors.text }]}>
            {Math.round(totals.calories)}<Text style={[styles.summaryTarget, { color: colors.textSecondary }]}> / {nutrition.calorieTarget} kcal</Text>
          </Text>
          <ProgressBar progress={totals.calories / nutrition.calorieTarget} color={colors.primary} height={10} />
          <View style={styles.macroSummary}>
            <Text style={{ color: colors.textSecondary }}>P {Math.round(totals.protein)}g</Text>
            <Text style={{ color: colors.textSecondary }}>C {Math.round(totals.carbs)}g</Text>
            <Text style={{ color: colors.textSecondary }}>F {Math.round(totals.fat)}g</Text>
          </View>
        </Card>
        {MEAL_TYPES.map((meal) => (
          <View key={meal} style={styles.mealSection}>
            <View style={styles.mealHeader}>
              <Text style={[styles.mealTitle, { color: colors.text }]}>{meal.charAt(0).toUpperCase() + meal.slice(1)}</Text>
              <TouchableOpacity onPress={() => { setSelectedMeal(meal); setShowAdd(true); }}>
                <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>
            {byMeal[meal].length === 0 ? (
              <Text style={[styles.emptyMeal, { color: colors.textTertiary }]}>No items logged</Text>
            ) : (
              byMeal[meal].map((entry) => (
                <Card key={entry.id} style={styles.entryCard} padding={12}>
                  <View style={styles.entryRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.entryName, { color: colors.text }]}>{entry.food.name}</Text>
                      <Text style={[styles.entryMacros, { color: colors.textSecondary }]}>
                        {Math.round(entry.food.calories * entry.quantity)} kcal · {Math.round(entry.food.proteinG * entry.quantity)}g protein
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => Alert.alert('Remove?', entry.food.name, [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => removeMealEntry(today, entry.id) }])}>
                      <Ionicons name="close-circle" size={22} color={colors.textTertiary} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>
        ))}
      </ScrollView>
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add to {selectedMeal}</Text>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Quick foods</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {QUICK_FOODS.map((f) => (
                <TouchableOpacity key={f.id} style={[styles.quickFood, { backgroundColor: colors.primarySoft }]} onPress={() => handleQuickAdd(f)}>
                  <Text style={[styles.quickFoodName, { color: colors.primary }]} numberOfLines={2}>{f.name}</Text>
                  <Text style={[styles.quickFoodCals, { color: colors.textSecondary }]}>{f.calories} kcal</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Custom entry</Text>
            <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} placeholder="Food name" placeholderTextColor={colors.textTertiary} value={customName} onChangeText={setCustomName} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput style={[styles.input, { flex: 1, color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} placeholder="Calories" placeholderTextColor={colors.textTertiary} keyboardType="numeric" value={customCals} onChangeText={setCustomCals} />
              <TextInput style={[styles.input, { flex: 1, color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} placeholder="Protein (g)" placeholderTextColor={colors.textTertiary} keyboardType="numeric" value={customProtein} onChangeText={setCustomProtein} />
            </View>
            <View style={styles.modalActions}>
              <Button title="Cancel" onPress={() => setShowAdd(false)} variant="ghost" style={{ flex: 1 }} />
              <Button title="Add Custom" onPress={handleCustomAdd} variant="primary" style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, paddingBottom: 40 },
  summaryCard: { marginBottom: 24 },
  summaryCals: { fontSize: 32, fontWeight: '700', marginBottom: 12 },
  summaryTarget: { fontSize: 18, fontWeight: '400' },
  macroSummary: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  mealSection: { marginBottom: 20 },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  mealTitle: { fontSize: 18, fontWeight: '600' },
  emptyMeal: { fontSize: 14, marginBottom: 8 },
  entryCard: { marginBottom: 8 },
  entryRow: { flexDirection: 'row', alignItems: 'center' },
  entryName: { fontSize: 15, fontWeight: '500' },
  entryMacros: { fontSize: 13, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  subLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8, letterSpacing: 0.5 },
  quickFood: { width: 120, padding: 12, borderRadius: 12, marginRight: 10 },
  quickFoodName: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  quickFoodCals: { fontSize: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 12 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
