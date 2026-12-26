import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TextInput, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';

export default function ProgressScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const bodyMetrics = useAppStore((s) => s.bodyMetrics);
  const addBodyMetric = useAppStore((s) => s.addBodyMetric);
  const workouts = useAppStore((s) => s.workouts);
  const profile = useAppStore((s) => s.profile);
  const nutritionByDate = useAppStore((s) => s.nutritionByDate);
  const [showLog, setShowLog] = useState(false);
  const [weight, setWeight] = useState('');

  const completedWorkouts = workouts.filter((w) => w.completedAt).length;
  const daysLogged = Object.keys(nutritionByDate).length;
  const latestWeight = bodyMetrics.length ? [...bodyMetrics].sort((a, b) => b.date.localeCompare(a.date))[0] : null;
  const sortedMetrics = useMemo(() => [...bodyMetrics].sort((a, b) => a.date.localeCompare(b.date)), [bodyMetrics]);

  const handleLogWeight = () => {
    const w = parseFloat(weight);
    if (!w || w < 30 || w > 300) return;
    addBodyMetric({ date: new Date().toISOString().slice(0, 10), weightKg: w });
    setWeight('');
    setShowLog(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Progress</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={() => setShowLog(true)}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.row}>
          <Card style={styles.statCard} padding={14}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Weight</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{latestWeight?.weightKg ? `${latestWeight.weightKg} kg` : '—'}</Text>
            {profile?.targetWeightKg && <Text style={[styles.statSub, { color: colors.textTertiary }]}>Goal {profile.targetWeightKg} kg</Text>}
          </Card>
          <Card style={styles.statCard} padding={14}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Workouts</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{completedWorkouts}</Text>
            <Text style={[styles.statSub, { color: colors.textTertiary }]}>completed</Text>
          </Card>
        </View>
        <View style={styles.row}>
          <Card style={styles.statCard} padding={14}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Nutrition</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{daysLogged}</Text>
            <Text style={[styles.statSub, { color: colors.textTertiary }]}>days logged</Text>
          </Card>
          <Card style={styles.statCard} padding={14}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Check-ins</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{bodyMetrics.length}</Text>
            <Text style={[styles.statSub, { color: colors.textTertiary }]}>body metrics</Text>
          </Card>
        </View>
        <Text style={[styles.section, { color: colors.textSecondary }]}>WEIGHT HISTORY</Text>
        {sortedMetrics.length === 0 ? (
          <Card><Text style={[styles.empty, { color: colors.textSecondary }]}>No weight entries yet. Tap + to log your first check-in.</Text></Card>
        ) : (
          sortedMetrics.slice().reverse().map((m) => (
            <Card key={m.id} style={styles.historyCard} padding={14}>
              <View style={styles.historyRow}>
                <Text style={[styles.historyDate, { color: colors.textSecondary }]}>{m.date}</Text>
                <Text style={[styles.historyValue, { color: colors.text }]}>{m.weightKg} kg</Text>
              </View>
            </Card>
          ))
        )}
        <Card style={{ marginTop: 16 }}>
          <Text style={[styles.tipTitle, { color: colors.text }]}>Consistency over perfection</Text>
          <Text style={[styles.tipBody, { color: colors.textSecondary }]}>Track weight under similar conditions. Trends matter more than daily fluctuations.</Text>
        </Card>
      </ScrollView>
      <Modal visible={showLog} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Weight</Text>
            <TextInput style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} placeholder="Weight in kg" placeholderTextColor={colors.textTertiary} keyboardType="decimal-pad" value={weight} onChangeText={setWeight} autoFocus />
            <View style={styles.modalActions}>
              <Button title="Cancel" onPress={() => setShowLog(false)} variant="ghost" style={{ flex: 1 }} />
              <Button title="Save" onPress={handleLogWeight} variant="primary" style={{ flex: 1 }} />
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
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { flex: 1 },
  statLabel: { fontSize: 12, marginBottom: 4 },
  statValue: { fontSize: 24, fontWeight: '700' },
  statSub: { fontSize: 12, marginTop: 2 },
  section: { fontSize: 11, fontWeight: '600', letterSpacing: 1.2, marginTop: 16, marginBottom: 10 },
  empty: { fontSize: 15, textAlign: 'center', paddingVertical: 8 },
  historyCard: { marginBottom: 8 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyDate: { fontSize: 14 },
  historyValue: { fontSize: 17, fontWeight: '600' },
  tipTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  tipBody: { fontSize: 14, lineHeight: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16 },
  modalActions: { flexDirection: 'row', gap: 12 },
});
