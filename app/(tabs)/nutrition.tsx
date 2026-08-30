import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme-context';
import { spacing } from '../../lib/theme';
import { mealTypeForNow, useVoltStore } from '../../lib/store';
import { Button, Card, Divider, EmptyState, Input, Pill, T } from '../../components/ui';
import { RingChart } from '../../components/RingChart';
import { MealType } from '../../lib/types';

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

function shiftDate(dateStr: string, delta: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

export default function Nutrition() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const foodEntries = useVoltStore((s) => s.foodEntries);
  const addFoodEntry = useVoltStore((s) => s.addFoodEntry);
  const deleteFoodEntry = useVoltStore((s) => s.deleteFoodEntry);
  const goals = useVoltStore((s) => s.nutritionGoals);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [showForm, setShowForm] = useState(false);
  const [mealType, setMealType] = useState<MealType>(mealTypeForNow());
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  const dayEntries = useMemo(
    () => foodEntries.filter((f) => f.date === date).sort((a, b) => a.time.localeCompare(b.time)),
    [foodEntries, date]
  );

  const totals = dayEntries.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const isToday = date === new Date().toISOString().slice(0, 10);

  const resetForm = () => {
    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  const onAdd = () => {
    if (!name.trim() || !calories) return;
    addFoodEntry({
      date,
      time: new Date().toISOString(),
      mealType,
      name: name.trim(),
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    });
    resetForm();
    setShowForm(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing(5), paddingTop: insets.top + spacing(4), gap: spacing(4) }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T variant="display">Nutrition</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(2) }}>
          <Pressable onPress={() => setDate((d) => shiftDate(d, -1))}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <T variant="muted">{isToday ? 'Today' : date}</T>
          <Pressable onPress={() => !isToday && setDate((d) => shiftDate(d, 1))}>
            <Ionicons name="chevron-forward" size={22} color={isToday ? colors.border : colors.text} />
          </Pressable>
        </View>
      </View>

      <Card style={{ gap: spacing(3) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(4) }}>
          <RingChart
            size={100}
            strokeWidth={11}
            progress={goals.calories ? totals.calories / goals.calories : 0}
            centerLabel={`${totals.calories}`}
            centerSub="kcal"
          />
          <View style={{ flex: 1, gap: spacing(2) }}>
            <MacroBar label="Protein" value={totals.protein} goal={goals.protein} color={colors.accent} />
            <MacroBar label="Carbs" value={totals.carbs} goal={goals.carbs} color="#5AB0FF" />
            <MacroBar label="Fat" value={totals.fat} goal={goals.fat} color={colors.warn} />
          </View>
        </View>
      </Card>

      {!showForm ? (
        <Button label="Log Food" onPress={() => setShowForm(true)} icon={<Ionicons name="add" size={18} color={colors.accentText} />} />
      ) : (
        <Animated.View entering={FadeInDown.duration(200)}>
          <Card style={{ gap: spacing(3) }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) }}>
              {MEAL_TYPES.map((m) => (
                <Pill key={m} label={m} active={m === mealType} onPress={() => setMealType(m)} />
              ))}
            </View>
            <Input placeholder="Food name" value={name} onChangeText={setName} />
            <View style={{ flexDirection: 'row', gap: spacing(2) }}>
              <Input placeholder="Calories" keyboardType="numeric" value={calories} onChangeText={setCalories} style={{ flex: 1 }} />
              <Input placeholder="Protein g" keyboardType="numeric" value={protein} onChangeText={setProtein} style={{ flex: 1 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing(2) }}>
              <Input placeholder="Carbs g" keyboardType="numeric" value={carbs} onChangeText={setCarbs} style={{ flex: 1 }} />
              <Input placeholder="Fat g" keyboardType="numeric" value={fat} onChangeText={setFat} style={{ flex: 1 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing(2) }}>
              <Button label="Cancel" variant="ghost" onPress={() => setShowForm(false)} style={{ flex: 1 }} />
              <Button label="Add" onPress={onAdd} style={{ flex: 1 }} />
            </View>
          </Card>
        </Animated.View>
      )}

      <View style={{ gap: spacing(2) }}>
        {MEAL_TYPES.map((meal) => {
          const items = dayEntries.filter((f) => f.mealType === meal);
          if (items.length === 0) return null;
          return (
            <View key={meal} style={{ gap: spacing(1.5) }}>
              <T variant="label">{meal}</T>
              {items.map((f) => (
                <Card key={f.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <T variant="heading">{f.name}</T>
                    <T variant="muted">
                      {f.calories} kcal · P{f.protein} C{f.carbs} F{f.fat}
                    </T>
                  </View>
                  <Pressable onPress={() => deleteFoodEntry(f.id)}>
                    <Ionicons name="close" size={18} color={colors.textMuted} />
                  </Pressable>
                </Card>
              ))}
            </View>
          );
        })}
        {dayEntries.length === 0 && (
          <EmptyState title="No meals logged" subtitle="Log a meal to start tracking today's macros." />
        )}
      </View>
    </ScrollView>
  );
}

function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const { colors } = useTheme();
  const pct = Math.min(goal ? value / goal : 0, 1);
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T variant="muted" style={{ fontSize: 12 }}>{label}</T>
        <T variant="muted" style={{ fontSize: 12 }}>
          {value}/{goal}g
        </T>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, marginTop: 4, overflow: 'hidden' }}>
        <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color, borderRadius: 3 }} />
      </View>
    </View>
  );
}
