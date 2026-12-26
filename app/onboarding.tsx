import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/useAppStore';
import { theme } from '../src/theme';
import { Button } from '../src/components/ui/Button';
import type { FitnessLevel, GoalType, Equipment } from '../src/types';

const GOALS: { value: GoalType; label: string }[] = [
  { value: 'lose_weight', label: 'Lose Weight' },
  { value: 'gain_muscle', label: 'Gain Muscle' },
  { value: 'strength', label: 'Get Stronger' },
  { value: 'recomp', label: 'Body Recomp' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'general', label: 'General Wellness' },
];

const LEVELS: { value: FitnessLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const EQUIPMENT: { value: Equipment; label: string }[] = [
  { value: 'none', label: 'Bodyweight only' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'bands', label: 'Resistance bands' },
  { value: 'full_gym', label: 'Full gym' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('beginner');
  const [primaryGoal, setPrimaryGoal] = useState<GoalType>('general');
  const [equipment, setEquipment] = useState<Equipment[]>(['none']);

  const toggleEquipment = (eq: Equipment) => {
    setEquipment((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]
    );
  };

  const finish = () => {
    completeOnboarding({
      displayName: displayName.trim() || 'Goddess',
      fitnessLevel,
      primaryGoal,
      secondaryGoals: [],
      availableEquipment: equipment,
      preferredUnits: 'metric',
      dietaryPreferences: [],
      allergies: [],
      foodDislikes: [],
    });
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.brand, { color: colors.primary }]}>BEST APP</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>The Goddess Experience</Text>

        {step === 0 && (
          <View style={styles.step}>
            <Text style={[styles.heading, { color: colors.text }]}>What should we call you?</Text>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
              placeholder="Your name or nickname"
              placeholderTextColor={colors.textTertiary}
              value={displayName}
              onChangeText={setDisplayName}
              autoFocus
            />
            <Button title="Continue" onPress={() => setStep(1)} variant="primary" size="lg" style={{ marginTop: 24 }} />
          </View>
        )}

        {step === 1 && (
          <View style={styles.step}>
            <Text style={[styles.heading, { color: colors.text }]}>Your experience level</Text>
            {LEVELS.map((l) => (
              <TouchableOpacity
                key={l.value}
                style={[styles.option, {
                  backgroundColor: fitnessLevel === l.value ? colors.primarySoft : colors.surface,
                  borderColor: fitnessLevel === l.value ? colors.primary : colors.border,
                }]}
                onPress={() => setFitnessLevel(l.value)}
              >
                <Text style={[styles.optionText, {
                  color: fitnessLevel === l.value ? colors.primary : colors.text,
                  fontWeight: fitnessLevel === l.value ? '600' : '400',
                }]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
            <Button title="Continue" onPress={() => setStep(2)} variant="primary" size="lg" style={{ marginTop: 24 }} />
          </View>
        )}

        {step === 2 && (
          <View style={styles.step}>
            <Text style={[styles.heading, { color: colors.text }]}>Primary goal</Text>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g.value}
                style={[styles.option, {
                  backgroundColor: primaryGoal === g.value ? colors.primarySoft : colors.surface,
                  borderColor: primaryGoal === g.value ? colors.primary : colors.border,
                }]}
                onPress={() => setPrimaryGoal(g.value)}
              >
                <Text style={[styles.optionText, {
                  color: primaryGoal === g.value ? colors.primary : colors.text,
                  fontWeight: primaryGoal === g.value ? '600' : '400',
                }]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
            <Button title="Continue" onPress={() => setStep(3)} variant="primary" size="lg" style={{ marginTop: 24 }} />
          </View>
        )}

        {step === 3 && (
          <View style={styles.step}>
            <Text style={[styles.heading, { color: colors.text }]}>Available equipment</Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>Select all that apply</Text>
            {EQUIPMENT.map((eq) => (
              <TouchableOpacity
                key={eq.value}
                style={[styles.option, {
                  backgroundColor: equipment.includes(eq.value) ? colors.primarySoft : colors.surface,
                  borderColor: equipment.includes(eq.value) ? colors.primary : colors.border,
                }]}
                onPress={() => toggleEquipment(eq.value)}
              >
                <Text style={[styles.optionText, {
                  color: equipment.includes(eq.value) ? colors.primary : colors.text,
                  fontWeight: equipment.includes(eq.value) ? '600' : '400',
                }]}>{eq.label}</Text>
              </TouchableOpacity>
            ))}
            <Button title="Enter the Goddess Experience" onPress={finish} variant="accent" size="lg" style={{ marginTop: 24 }} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, paddingTop: 40 },
  brand: { fontSize: 13, fontWeight: '700', letterSpacing: 3, textAlign: 'center' },
  tagline: { fontSize: 15, textAlign: 'center', marginTop: 4, marginBottom: 40 },
  step: {},
  heading: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5, marginBottom: 8 },
  sub: { fontSize: 14, marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 14, padding: 16, fontSize: 17, marginTop: 16 },
  option: { padding: 16, borderRadius: 14, borderWidth: 1.5, marginBottom: 10 },
  optionText: { fontSize: 16 },
});
