import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme-context';
import { spacing } from '../../lib/theme';
import { useVoltStore } from '../../lib/store';
import { Button, Card, T } from '../../components/ui';
import { RingChart } from '../../components/RingChart';

function isThisWeek(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const day = (now.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(now);
  monday.setDate(now.getDate() - day);
  monday.setHours(0, 0, 0, 0);
  return d >= monday;
}

function computeStreak(dates: string[]) {
  const unique = Array.from(new Set(dates)).sort().reverse();
  if (unique.length === 0) return 0;
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < unique.length; i++) {
    const d = new Date(unique[i]);
    d.setHours(0, 0, 0, 0);
    const diffDays = Math.round((cursor.getTime() - d.getTime()) / 86400000);
    if (diffDays === 0 || diffDays === 1) {
      streak++;
      cursor = d;
    } else {
      break;
    }
  }
  return streak;
}

export default function Home() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const workouts = useVoltStore((s) => s.workouts);
  const foodEntries = useVoltStore((s) => s.foodEntries);
  const goals = useVoltStore((s) => s.nutritionGoals);
  const startWorkout = useVoltStore((s) => s.startWorkout);

  const today = new Date().toISOString().slice(0, 10);
  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const weekWorkouts = workouts.filter((w) => isThisWeek(w.date));
  const totalVolume = weekWorkouts.reduce(
    (sum, w) =>
      sum + w.exercises.reduce((s2, e) => s2 + e.sets.reduce((s3, st) => s3 + st.weight * st.reps, 0), 0),
    0
  );
  const streak = computeStreak(workouts.map((w) => w.date));
  const todayCalories = foodEntries
    .filter((f) => f.date === today)
    .reduce((sum, f) => sum + f.calories, 0);

  const recent = workouts.slice(0, 4);

  const onStartWorkout = () => {
    const id = startWorkout(`Workout ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`);
    router.push(`/workout/${id}`);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing(5), paddingTop: insets.top + spacing(4), gap: spacing(4) }}
    >
      <View>
        <T variant="muted">{greeting}</T>
        <T variant="display">Volt</T>
      </View>

      <Animated.View entering={FadeInDown.duration(400)}>
        <View style={{ flexDirection: 'row', gap: spacing(3) }}>
          <Button label="Start Workout" onPress={onStartWorkout} style={{ flex: 1 }} icon={<Ionicons name="flash" size={18} color={colors.accentText} />} />
          <Button
            label="Log Food"
            variant="secondary"
            onPress={() => router.push('/nutrition')}
            style={{ flex: 1 }}
            icon={<Ionicons name="restaurant" size={18} color={colors.text} />}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(80)}>
        <View style={{ flexDirection: 'row', gap: spacing(3) }}>
          <Card style={{ flex: 1 }}>
            <T variant="label">Streak</T>
            <T variant="stat">{streak}</T>
            <T variant="muted">day{streak === 1 ? '' : 's'}</T>
          </Card>
          <Card style={{ flex: 1 }}>
            <T variant="label">This Week</T>
            <T variant="stat">{weekWorkouts.length}</T>
            <T variant="muted">workout{weekWorkouts.length === 1 ? '' : 's'}</T>
          </Card>
          <Card style={{ flex: 1 }}>
            <T variant="label">Volume</T>
            <T variant="stat">{totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : totalVolume}</T>
            <T variant="muted">this week</T>
          </Card>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(140)}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(4) }}>
          <RingChart
            size={90}
            strokeWidth={10}
            progress={goals.calories ? todayCalories / goals.calories : 0}
            centerLabel={`${Math.round((todayCalories / (goals.calories || 1)) * 100)}%`}
          />
          <View style={{ flex: 1 }}>
            <T variant="label">Today's Fuel</T>
            <T variant="heading">
              {todayCalories} / {goals.calories} kcal
            </T>
            <T variant="muted">Tap Nutrition to log a meal</T>
          </View>
        </Card>
      </Animated.View>

      <View>
        <T variant="heading" style={{ marginBottom: spacing(2) }}>
          Recent Workouts
        </T>
        {recent.length === 0 ? (
          <Card>
            <T variant="muted">No workouts logged yet. Hit Start Workout to begin your first session.</T>
          </Card>
        ) : (
          <View style={{ gap: spacing(2) }}>
            {recent.map((w, i) => (
              <Animated.View key={w.id} entering={FadeInDown.duration(350).delay(180 + i * 60)}>
                <Pressable onPress={() => router.push(`/workout/${w.id}`)}>
                  <Card
                    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <View>
                      <T variant="heading">{w.name}</T>
                      <T variant="muted">
                        {w.date} · {w.exercises.length} exercise{w.exercises.length === 1 ? '' : 's'}
                      </T>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                  </Card>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
