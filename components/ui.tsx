import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewProps,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../lib/theme-context';
import { fontFamily, radius, spacing } from '../lib/theme';

export function Card({ style, ...props }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing(4),
        },
        style,
      ]}
      {...props}
    />
  );
}

type TVariant = 'title' | 'heading' | 'body' | 'label' | 'muted' | 'display' | 'stat';

export function T({
  variant = 'body',
  style,
  color,
  ...props
}: TextProps & { variant?: TVariant; color?: string }) {
  const { colors } = useTheme();
  const styles: Record<TVariant, object> = {
    display: { fontFamily: fontFamily.display, fontSize: 34, color: colors.text, letterSpacing: -0.5 },
    stat: { fontFamily: fontFamily.display, fontSize: 40, color: colors.text, letterSpacing: -0.5 },
    title: { fontFamily: fontFamily.bodyBold, fontSize: 22, color: colors.text },
    heading: { fontFamily: fontFamily.bodySemiBold, fontSize: 17, color: colors.text },
    body: { fontFamily: fontFamily.body, fontSize: 15, color: colors.text },
    label: {
      fontFamily: fontFamily.bodySemiBold,
      fontSize: 12,
      color: colors.textMuted,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
    },
    muted: { fontFamily: fontFamily.body, fontSize: 14, color: colors.textMuted },
  };
  return <Text style={[styles[variant], color ? { color } : null, style]} {...props} />;
}

export function AnimatedPressable({
  style,
  children,
  onPress,
  ...props
}: Omit<PressableProps, 'style'> & { style?: ViewProps['style']; children?: React.ReactNode }) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPressIn={() => (scale.value = withTiming(0.96, { duration: 90 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 14, stiffness: 260 }))}
      onPress={onPress}
      {...props}
    >
      <Animated.View style={[aStyle, style]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
  disabled,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: React.ReactNode;
  style?: object;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const bg = {
    primary: colors.accent,
    secondary: colors.surfaceAlt,
    ghost: 'transparent',
    danger: colors.warn,
  }[variant];
  const textColor = variant === 'primary' ? colors.accentText : variant === 'danger' ? '#fff' : colors.text;
  return (
    <AnimatedPressable
      onPress={disabled ? undefined : onPress}
      style={[
        styles.button,
        {
          backgroundColor: bg,
          opacity: disabled ? 0.5 : 1,
          borderWidth: variant === 'ghost' ? 1 : 0,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {icon}
      <Text style={{ fontFamily: fontFamily.bodySemiBold, fontSize: 15, color: textColor }}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export function Input(props: TextInputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      style={[
        {
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: spacing(4),
          paddingVertical: spacing(3),
          fontFamily: fontFamily.body,
          fontSize: 15,
          color: colors.text,
        },
        props.style,
      ]}
      {...props}
    />
  );
}

export function Pill({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable
      onPress={onPress}
      style={{
        paddingHorizontal: spacing(4),
        paddingVertical: spacing(2),
        borderRadius: radius.pill,
        backgroundColor: active ? colors.accent : colors.surfaceAlt,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.border,
      }}
    >
      <Text
        style={{
          fontFamily: fontFamily.bodyMedium,
          fontSize: 13,
          color: active ? colors.accentText : colors.text,
        }}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
}

export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: spacing(12), paddingHorizontal: spacing(6) }}>
      <T variant="heading" style={{ marginBottom: spacing(1), textAlign: 'center' }}>
        {title}
      </T>
      {subtitle ? (
        <T variant="muted" style={{ textAlign: 'center' }}>
          {subtitle}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: spacing(3.5),
    paddingHorizontal: spacing(5),
    borderRadius: radius.md,
  },
});
