import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme-context';
import { spacing } from '../../lib/theme';
import { useVoltStore } from '../../lib/store';
import { Button, Card, EmptyState, Pill, T } from '../../components/ui';
import { Workout } from '../../lib/types';

function groupByMonth(workouts: Workout[]) {
  const groups: Record<string, Workout[]> = {};
  for (const w of workouts) {
    const key = new Date(w.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    groups[key] = groups[key] || [];
    groups[key].push(w);
  }
  return groups;
}

export default function Train() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const workouts = useVoltStore((s) => s.workouts);
  const startWorkout = useVoltStore((s) => s.startWorkout);
  const [filter, setFilter] = useState<'all' | 'in-progress' | 'done'>('all');

  const filtered = useMemo(() => {
    if (filter === 'in-progress') return workouts.filter((w) => !w.endTime);
    if (filter === 'done') return workouts.filter((w) => !!w.endTime);
    return workouts;
  }, [workouts, filter]);

  const groups = groupByMonth(filtered);

  const onStartWorkout = () => {
    const id = startWorkout(`Workout ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`);
    router.push(`/workout/${id}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing(4) }}>
      <View style={{ paddingHorizontal: spacing(5), gap: spacing(3) }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T variant="display">Train</T>
          <Pressable onPress={onStartWorkout}>
            <View
              style={{
                backgroundColor: colors.accent,
                borderRadius: 999,
                width: 44,
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="add" size={26} color={colors.accentText} />
            </View>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing(2) }}>
          <Pill label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
          <Pill label="In progress" active={filter === 'in-progress'} onPress={() => setFilter('in-progress')} />
          <Pill label="Completed" active={filter === 'done'} onPress={() => setFilter('done')} />
        </View>
      </View>

      <FlatList
        data={Object.entries(groups)}
        keyExtractor={([month]) => month}
        contentContainerStyle={{ padding: spacing(5), gap: spacing(4), flexGrow: 1 }}
        ListEmptyComponent={
          <EmptyState
            title="No workouts yet"
            subtitle="Tap the + button to start logging your first session."
          />
        }
        renderItem={({ item: [month, items] }) => (
          <View style={{ gap: spacing(2) }}>
            <T variant="label">{month}</T>
            {items.map((w, i) => {
              const totalSets = w.exercises.reduce((s, e) => s + e.sets.length, 0);
              return (
                <Animated.View
                  key={w.id}
                  entering={FadeInDown.duration(300).delay(i * 40)}
                  layout={Layout}
                >
                  <Pressable onPress={() => router.push(`/workout/${w.id}`)}>
                    <Card style={{ gap: spacing(1) }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <T variant="heading">{w.name}</T>
                        {!w.endTime && (
                          <View
                            style={{
                              backgroundColor: colors.accent,
                              paddingHorizontal: 8,
                              paddingVertical: 2,
                              borderRadius: 999,
                            }}
                          >
                            <T style={{ fontSize: 11, color: colors.accentText }}>LIVE</T>
                          </View>
                        )}
                      </View>
                      <T variant="muted">
                        {w.date} · {w.exercises.length} exercises · {totalSets} sets
                      </T>
                    </Card>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        )}
      />
    </View>
  );
}
