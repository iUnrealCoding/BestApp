import React from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { theme } from '../../src/theme';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';

export default function ProfileScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? theme.dark : theme.light;
  const profile = useAppStore((s) => s.profile);
  const workouts = useAppStore((s) => s.workouts);
  const bodyMetrics = useAppStore((s) => s.bodyMetrics);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const themeMode = useAppStore((s) => s.themeMode);
  const completedWorkouts = workouts.filter((w) => w.completedAt).length;

  const handleReset = () => {
    Alert.alert('Reset onboarding?', 'This clears your profile and returns to onboarding.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => { useAppStore.setState({ profile: null }); router.replace('/onboarding'); } },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
        <Card style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>{(profile?.displayName || 'G')[0].toUpperCase()}</Text>
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{profile?.displayName || 'Goddess'}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>{profile?.fitnessLevel || '—'} · {profile?.primaryGoal?.replace('_', ' ') || '—'}</Text>
        </Card>
        <Card style={styles.statsCard}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.text }]}>{completedWorkouts}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Workouts</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.text }]}>{bodyMetrics.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Check-ins</Text>
          </View>
        </Card>
        <Text style={[styles.section, { color: colors.textSecondary }]}>PREFERENCES</Text>
        <Card padding={0}>
          <TouchableOpacity style={styles.row} onPress={() => {
            const next = themeMode === 'system' ? 'light' : themeMode === 'light' ? 'dark' : 'system';
            setThemeMode(next);
          }}>
            <Ionicons name="moon-outline" size={22} color={colors.primary} />
            <Text style={[styles.rowText, { color: colors.text }]}>Appearance</Text>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{themeMode}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </Card>
        <Text style={[styles.section, { color: colors.textSecondary, marginTop: 24 }]}>ABOUT</Text>
        <Card>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            Best App — The Goddess Experience{'
'}Version 1.0.0{'

'}A unified fitness & nutrition companion combining the best of openGym and Fud AI, redesigned with a luxurious feminine aesthetic.
          </Text>
        </Card>
        <Button title="Reset Onboarding" onPress={handleReset} variant="ghost" style={{ marginTop: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5, marginBottom: 20 },
  profileCard: { alignItems: 'center', marginBottom: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 28, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700' },
  meta: { fontSize: 14, marginTop: 4, textTransform: 'capitalize' },
  statsCard: { flexDirection: 'row', marginBottom: 24 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700' },
  statLabel: { fontSize: 13, marginTop: 4 },
  statDivider: { width: 1, height: '100%' },
  section: { fontSize: 11, fontWeight: '600', letterSpacing: 1.2, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  rowText: { flex: 1, fontSize: 16, fontWeight: '500' },
  rowValue: { fontSize: 14, textTransform: 'capitalize' },
  aboutText: { fontSize: 14, lineHeight: 22 },
});
