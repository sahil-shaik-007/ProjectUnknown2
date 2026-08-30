import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, FadeOutUp, Layout } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme-context';
import { spacing } from '../../lib/theme';
import { useVoltStore } from '../../lib/store';
import { Button, Card, Divider, Input, Pill, T } from '../../components/ui';

function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  label: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(2) }}>
      <Pressable
        accessibilityLabel={`Decrease ${label}`}
        onPress={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
        style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name="remove" size={18} color={colors.text} />
      </Pressable>
      <T variant="heading" style={{ minWidth: 44, textAlign: 'center' }}>
        {value}
      </T>
      <Pressable
        accessibilityLabel={`Increase ${label}`}
        onPress={() => onChange(+(value + step).toFixed(2))}
        style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name="add" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

function ExerciseCard({ workoutId, exercise }: { workoutId: string; exercise: import('../../lib/types').WorkoutExercise }) {
  const { colors } = useTheme();
  const addSet = useVoltStore((s) => s.addSet);
  const deleteSet = useVoltStore((s) => s.deleteSet);
  const removeExercise = useVoltStore((s) => s.removeExerciseFromWorkout);
  const weightUnit = useVoltStore((s) => s.weightUnit);

  const last = exercise.sets[exercise.sets.length - 1];
  const [weight, setWeight] = useState(last?.weight ?? 10);
  const [reps, setReps] = useState(last?.reps ?? 10);

  const onAddSet = () => {
    addSet(workoutId, exercise.id, { weight, reps, unit: weightUnit });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  return (
    <Animated.View entering={FadeInDown.duration(300)} exiting={FadeOutUp.duration(200)} layout={Layout}>
      <Card style={{ gap: spacing(3) }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T variant="heading">{exercise.exerciseName}</T>
          <Pressable onPress={() => removeExercise(workoutId, exercise.id)}>
            <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        {exercise.sets.length > 0 && (
          <View style={{ gap: spacing(1.5) }}>
            <View style={{ flexDirection: 'row' }}>
              <T variant="label" style={{ width: 40 }}>Set</T>
              <T variant="label" style={{ flex: 1 }}>Weight</T>
              <T variant="label" style={{ flex: 1 }}>Reps</T>
              <View style={{ width: 28 }} />
            </View>
            {exercise.sets.map((st, i) => (
              <View key={st.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <T style={{ width: 40 }}>{i + 1}</T>
                <T variant="body" style={{ flex: 1 }}>
                  {st.weight} {st.unit}
                </T>
                <T variant="body" style={{ flex: 1 }}>{st.reps}</T>
                <Pressable onPress={() => deleteSet(workoutId, exercise.id, st.id)} style={{ width: 28 }}>
                  <Ionicons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <Divider />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <T variant="label" style={{ marginBottom: 4 }}>Weight ({weightUnit})</T>
            <Stepper value={weight} onChange={setWeight} step={2.5} min={0} label="weight" />
          </View>
          <View>
            <T variant="label" style={{ marginBottom: 4 }}>Reps</T>
            <Stepper value={reps} onChange={setReps} step={1} min={1} label="reps" />
          </View>
        </View>

        <Button label="Log Set" onPress={onAddSet} icon={<Ionicons name="checkmark" size={18} color={colors.accentText} />} />
      </Card>
    </Animated.View>
  );
}

export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const workout = useVoltStore((s) => s.workouts.find((w) => w.id === id));
  const addExercise = useVoltStore((s) => s.addExerciseToWorkout);
  const finishWorkout = useVoltStore((s) => s.finishWorkout);
  const deleteWorkout = useVoltStore((s) => s.deleteWorkout);
  const renameWorkout = useVoltStore((s) => s.renameWorkout);
  const catalog = useVoltStore((s) => s.exerciseCatalog);

  const [showPicker, setShowPicker] = useState(false);
  const [customName, setCustomName] = useState('');

  if (!workout) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <T variant="muted">Workout not found</T>
      </View>
    );
  }

  const usedNames = new Set(workout.exercises.map((e) => e.exerciseName));
  const suggestions = catalog.filter((n) => !usedNames.has(n));

  const onAddExercise = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addExercise(workout.id, trimmed);
    setCustomName('');
    setShowPicker(false);
  };

  const onFinish = () => {
    finishWorkout(workout.id);
    router.back();
  };

  const onDelete = () => {
    Alert.alert('Delete workout?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteWorkout(workout.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing(5), paddingTop: insets.top + spacing(3), gap: spacing(4) }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Pressable onPress={() => router.back()} style={{ padding: 4 }}>
            <Ionicons name="chevron-down" size={26} color={colors.text} />
          </Pressable>
          <Pressable onPress={onDelete} style={{ padding: 4 }}>
            <Ionicons name="trash-outline" size={22} color={colors.warn} />
          </Pressable>
        </View>

        <View>
          <Input
            value={workout.name}
            onChangeText={(t) => renameWorkout(workout.id, t)}
            style={{ fontFamily: 'SpaceGrotesk_700Bold', fontSize: 26, borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 0 }}
          />
          <T variant="muted">
            {workout.date} {workout.endTime ? '· Completed' : '· In progress'}
          </T>
        </View>

        {workout.exercises.map((ex) => (
          <ExerciseCard key={ex.id} workoutId={workout.id} exercise={ex} />
        ))}

        {!showPicker ? (
          <Button
            label="Add Exercise"
            variant="secondary"
            onPress={() => setShowPicker(true)}
            icon={<Ionicons name="add-circle-outline" size={18} color={colors.text} />}
          />
        ) : (
          <Animated.View entering={FadeIn.duration(200)}>
            <Card style={{ gap: spacing(3) }}>
              <Input
                placeholder="Custom exercise name"
                value={customName}
                onChangeText={setCustomName}
                onSubmitEditing={() => onAddExercise(customName)}
                returnKeyType="done"
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) }}>
                {suggestions.map((n) => (
                  <Pill key={n} label={n} onPress={() => onAddExercise(n)} />
                ))}
              </View>
              <Button label="Cancel" variant="ghost" onPress={() => setShowPicker(false)} />
            </Card>
          </Animated.View>
        )}

        {!workout.endTime && <Button label="Finish Workout" onPress={onFinish} />}
      </ScrollView>
    </View>
  );
}
