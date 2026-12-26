import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import type { FitnessLevel } from '../../src/types';

const STARTER_TEMPLATES = [
  {
    name: 'Full Body Goddess',
    description: 'Balanced full-body session for strength & grace',
    difficulty: 'beginner' as FitnessLevel,
    estimatedDurationMin: 45,
    exercises: [
      { exerciseName: 'Goblet Squat', sets: 3, reps: 12, restSec: 60 },
      { exerciseName: 'Push-ups', sets: 3, reps: 10, restSec: 60 },
      { exerciseName: 'Romanian Deadlift', sets: 3, reps: 10, restSec: 75 },
      { exerciseName: 'Dumbbell Row', sets: 3, reps: 12, restSec: 60 },
      { exerciseName: 'Plank', sets: 3, durationSec: 30, restSec: 45 },
    ],
  },
  {
    name: 'Lower Body Sculpt',
    description: 'Legs & glutes focused',
    difficulty: 'intermediate' as FitnessLevel,
    estimatedDurationMin: 50,
    exercises: [
      { exerciseName: 'Barbell Back Squat', sets: 4, reps: 8, restSec: 90 },
      { exerciseName: 'Romanian Deadlift', sets: 3, reps: 10, restSec: 75 },
      { exerciseName: 'Walking Lunges', sets: 3, reps: 12, restSec: 60 },
      { exerciseName: 'Hip Thrust', sets: 3, reps: 12, restSec: 60 },
      { exerciseName: 'Calf Raises', sets: 3, reps: 15, restSec: 45 },
    ],
  },
  {
    name: 'Upper Body Power',
    description: 'Chest, back, shoulders & arms',
    difficulty: 'intermediate' as FitnessLevel,
    estimatedDurationMin: 50,
    exercises: [
      { exerciseName: 'Bench Press', sets: 4, reps: 8, restSec: 90 },
      { exerciseName: 'Pull-ups / Lat Pulldown', sets: 3, reps: 8, restSec: 75 },
      { exerciseName: 'Overhead Press', sets: 3, reps: 10, restSec: 75 },
      { exerciseName: 'Barbell Row', sets: 3, reps: 10, restSec: 75 },
      { exerciseName: 'Bicep Curls', sets: 3, reps: 12, restSec: 45 },
    ],
  },
];

export default function WorkoutsScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const workouts = useAppStore((s) => s.workouts);
  const addWorkout = useAppStore((s) => s.addWorkout);
  const deleteWorkout = useAppStore((s) => s.deleteWorkout);
  const updateWorkout = useAppStore((s) => s.updateWorkout);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const userWorkouts = workouts.filter((w) => !w.isTemplate);
  const templates = workouts.filter((w) => w.isTemplate);

  const handleAddTemplate = (t: typeof STARTER_TEMPLATES[0]) => {
    addWorkout({
      name: t.name,
      description: t.description,
      difficulty: t.difficulty,
      estimatedDurationMin: t.estimatedDurationMin,
      isTemplate: true,
      exercises: t.exercises.map((ex, i) => ({
        id: `ex-${i}`,
        exerciseId: `lib-${ex.exerciseName.toLowerCase().replace(/\s/g, '-')}`,
        exerciseName: ex.exerciseName,
        order: i,
        restSec: ex.restSec,
        sets: Array.from({ length: ex.sets }, (_, si) => ({
          id: `set-${i}-${si}`,
          reps: (ex as any).reps,
          durationSec: (ex as any).durationSec,
          completed: false,
        })),
      })),
    });
  };

  const handleCreateCustom = () => {
    if (!newName.trim()) return;
    addWorkout({ name: newName.trim(), difficulty: 'beginner', estimatedDurationMin: 30, isTemplate: false, exercises: [] });
    setNewName('');
    setShowCreate(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Workouts</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={() => setShowCreate(true)}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.section, { color: colors.textSecondary }]}>STARTER PROGRAMS</Text>
        {STARTER_TEMPLATES.map((t) => {
          const alreadyAdded = templates.some((w) => w.name === t.name);
          return (
            <Card key={t.name} style={styles.card}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{t.name}</Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>{t.description}</Text>
              <Text style={[styles.meta, { color: colors.textTertiary }]}>{t.difficulty} · {t.estimatedDurationMin} min · {t.exercises.length} exercises</Text>
              <Button title={alreadyAdded ? 'Added' : 'Add to Library'} onPress={() => !alreadyAdded && handleAddTemplate(t)} variant={alreadyAdded ? 'secondary' : 'primary'} size="sm" disabled={alreadyAdded} style={{ marginTop: 12 }} />
            </Card>
          );
        })}
        <Text style={[styles.section, { color: colors.textSecondary, marginTop: 24 }]}>YOUR WORKOUTS</Text>
        {[...templates, ...userWorkouts].length === 0 ? (
          <Card><Text style={[styles.empty, { color: colors.textSecondary }]}>No workouts yet. Add a starter program or create your own.</Text></Card>
        ) : (
          [...templates, ...userWorkouts].map((w) => (
            <Card key={w.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{w.name}</Text>
                  <Text style={[styles.meta, { color: colors.textTertiary }]}>{w.exercises.length} exercises · ~{w.estimatedDurationMin} min{w.completedAt ? ' · Completed' : ''}</Text>
                </View>
                <TouchableOpacity onPress={() => Alert.alert('Delete workout?', w.name, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteWorkout(w.id) }])}>
                  <Ionicons name="trash-outline" size={20} color={colors.textTertiary} />
                </TouchableOpacity>
              </View>
              {!w.completedAt && <Button title="Mark Complete" onPress={() => updateWorkout(w.id, { completedAt: new Date().toISOString() })} variant="accent" size="sm" style={{ marginTop: 12 }} />}
            </Card>
          ))
        )}
      </ScrollView>
      <Modal visible={showCreate} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>New Workout</Text>
            <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} placeholder="Workout name" placeholderTextColor={colors.textTertiary} value={newName} onChangeText={setNewName} autoFocus />
            <View style={styles.modalActions}>
              <Button title="Cancel" onPress={() => setShowCreate(false)} variant="ghost" style={{ flex: 1 }} />
              <Button title="Create" onPress={handleCreateCustom} variant="primary" style={{ flex: 1 }} />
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
  section: { fontSize: 11, fontWeight: '600', letterSpacing: 1.2, marginBottom: 12 },
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  cardTitle: { fontSize: 17, fontWeight: '600', marginBottom: 4 },
  cardDesc: { fontSize: 14, marginBottom: 4 },
  meta: { fontSize: 13 },
  empty: { fontSize: 15, textAlign: 'center', paddingVertical: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16 },
  modalActions: { flexDirection: 'row', gap: 12 },
});
