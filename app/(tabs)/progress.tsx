import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme-context';
import { spacing } from '../../lib/theme';
import { distinctLoggedExercises, getExerciseHistory, useVoltStore } from '../../lib/store';
import { Card, EmptyState, Pill, T } from '../../components/ui';
import { LineChart } from '../../components/LineChart';

export default function Progress() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const workouts = useVoltStore((s) => s.workouts);
  const exercises = useMemo(() => distinctLoggedExercises(workouts), [workouts]);
  const [selected, setSelected] = useState<string | null>(null);

  const active = selected ?? exercises[0] ?? null;
  const history = active ? getExerciseHistory(workouts, active) : [];

  const best = history.length ? Math.max(...history.map((h) => h.maxWeight)) : 0;
  const totalSessions = history.length;
  const unit = history[0]?.unit ?? 'kg';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing(5), paddingTop: insets.top + spacing(4), gap: spacing(4) }}
    >
      <T variant="display">Progress</T>

      {exercises.length === 0 ? (
        <Card>
          <EmptyState
            title="No lifts tracked yet"
            subtitle="Log a few sets during a workout and your progress charts will appear here."
          />
        </Card>
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) }}>
            {exercises.map((n) => (
              <Pill key={n} label={n} active={n === active} onPress={() => setSelected(n)} />
            ))}
          </View>

          <Card style={{ gap: spacing(1) }}>
            <T variant="label">{active}</T>
            <T variant="stat">
              {best} <T variant="muted">{unit} PR</T>
            </T>
            <LineChart data={history.map((h) => h.maxWeight)} formatLabel={(v) => `${v}`} suffix={` ${unit}`} />
          </Card>

          <View style={{ flexDirection: 'row', gap: spacing(3) }}>
            <Card style={{ flex: 1 }}>
              <T variant="label">Sessions</T>
              <T variant="stat" style={{ fontSize: 28 }}>{totalSessions}</T>
            </Card>
            <Card style={{ flex: 1 }}>
              <T variant="label">Best Volume</T>
              <T variant="stat" style={{ fontSize: 28 }}>
                {history.length ? Math.max(...history.map((h) => h.volume)) : 0}
              </T>
            </Card>
          </View>
        </>
      )}
    </ScrollView>
  );
}
