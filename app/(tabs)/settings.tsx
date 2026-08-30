import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme-context';
import { spacing } from '../../lib/theme';
import { useVoltStore } from '../../lib/store';
import { Button, Card, Input, Pill, T } from '../../components/ui';

export default function Settings() {
  const { colors, mode, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const weightUnit = useVoltStore((s) => s.weightUnit);
  const setWeightUnit = useVoltStore((s) => s.setWeightUnit);
  const goals = useVoltStore((s) => s.nutritionGoals);
  const updateGoals = useVoltStore((s) => s.updateNutritionGoals);
  const resetAll = useVoltStore((s) => s.resetAll);

  const [calories, setCalories] = useState(String(goals.calories));
  const [protein, setProtein] = useState(String(goals.protein));
  const [carbs, setCarbs] = useState(String(goals.carbs));
  const [fat, setFat] = useState(String(goals.fat));

  const saveGoals = () => {
    updateGoals({
      calories: Number(calories) || goals.calories,
      protein: Number(protein) || goals.protein,
      carbs: Number(carbs) || goals.carbs,
      fat: Number(fat) || goals.fat,
    });
  };

  const onResetData = () => {
    Alert.alert('Reset all data?', 'This deletes every workout and food log permanently.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => resetAll(),
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing(5), paddingTop: insets.top + spacing(4), gap: spacing(4) }}
    >
      <T variant="display">Settings</T>

      <Card style={{ gap: spacing(3) }}>
        <T variant="label">Appearance</T>
        <View style={{ flexDirection: 'row', gap: spacing(2) }}>
          <Pill label="System" active={mode === 'system'} onPress={() => setMode('system')} />
          <Pill label="Light" active={mode === 'light'} onPress={() => setMode('light')} />
          <Pill label="Dark" active={mode === 'dark'} onPress={() => setMode('dark')} />
        </View>
      </Card>

      <Card style={{ gap: spacing(3) }}>
        <T variant="label">Weight Unit</T>
        <View style={{ flexDirection: 'row', gap: spacing(2) }}>
          <Pill label="Kilograms" active={weightUnit === 'kg'} onPress={() => setWeightUnit('kg')} />
          <Pill label="Pounds" active={weightUnit === 'lb'} onPress={() => setWeightUnit('lb')} />
        </View>
      </Card>

      <Card style={{ gap: spacing(3) }}>
        <T variant="label">Daily Nutrition Goals</T>
        <View style={{ flexDirection: 'row', gap: spacing(2) }}>
          <Input placeholder="Calories" keyboardType="numeric" value={calories} onChangeText={setCalories} style={{ flex: 1 }} />
          <Input placeholder="Protein g" keyboardType="numeric" value={protein} onChangeText={setProtein} style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing(2) }}>
          <Input placeholder="Carbs g" keyboardType="numeric" value={carbs} onChangeText={setCarbs} style={{ flex: 1 }} />
          <Input placeholder="Fat g" keyboardType="numeric" value={fat} onChangeText={setFat} style={{ flex: 1 }} />
        </View>
        <Button label="Save Goals" onPress={saveGoals} variant="secondary" />
      </Card>

      <Card style={{ gap: spacing(3) }}>
        <T variant="label">Data</T>
        <T variant="muted">
          All your data is stored privately on this device only — nothing is uploaded to any server.
        </T>
        <Button label="Reset All Data" variant="danger" onPress={onResetData} />
      </Card>

      <View style={{ alignItems: 'center', paddingVertical: spacing(6) }}>
        <T variant="heading">Volt</T>
        <T variant="muted">Strength & nutrition, tracked simply.</T>
      </View>
    </ScrollView>
  );
}
