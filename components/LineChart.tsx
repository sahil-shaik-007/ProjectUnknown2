import React, { useEffect } from 'react';
import { View, LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../lib/theme-context';
import { T } from './ui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

function buildPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const midX = (prev.x + cur.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${cur.y}, ${cur.x} ${cur.y}`;
  }
  return d;
}

export function LineChart({
  data,
  height = 160,
  formatLabel,
  suffix = '',
}: {
  data: number[];
  height?: number;
  formatLabel?: (v: number) => string;
  suffix?: string;
}) {
  const { colors } = useTheme();
  const [width, setWidth] = React.useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [data.length]);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  if (data.length === 0) {
    return (
      <View onLayout={onLayout} style={{ height, alignItems: 'center', justifyContent: 'center' }}>
        <T variant="muted">Log more sessions to see your trend</T>
      </View>
    );
  }

  const padding = 18;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const usableW = Math.max(width - padding * 2, 1);
  const usableH = height - padding * 2;

  const points = data.map((v, i) => ({
    x: padding + (data.length === 1 ? usableW / 2 : (i / (data.length - 1)) * usableW),
    y: padding + usableH - ((v - min) / range) * usableH,
  }));

  const linePath = buildPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  const animatedLineProps = useAnimatedProps(() => {
    const len = 2000;
    return {
      strokeDasharray: [len, len],
      strokeDashoffset: len * (1 - progress.value),
    } as any;
  });

  const last = data[data.length - 1];

  return (
    <View onLayout={onLayout}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.accent} stopOpacity={0.35} />
              <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={areaPath} fill="url(#fade)" stroke="none" />
          <AnimatedPath
            d={linePath}
            stroke={colors.accent}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            animatedProps={animatedLineProps}
          />
          {points.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === points.length - 1 ? 5 : 3}
              fill={i === points.length - 1 ? colors.accent : colors.surface}
              stroke={colors.accent}
              strokeWidth={i === points.length - 1 ? 0 : 2}
            />
          ))}
        </Svg>
      )}
      <T variant="muted" style={{ marginTop: 4 }}>
        Latest: {formatLabel ? formatLabel(last) : last}
        {suffix}
      </T>
    </View>
  );
}
