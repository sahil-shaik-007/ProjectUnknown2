import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palette, ThemeColors } from './theme';

type Mode = 'light' | 'dark' | 'system';

type ThemeCtx = {
  colors: ThemeColors;
  isDark: boolean;
  mode: Mode;
  setMode: (m: Mode) => void;
};

const Ctx = createContext<ThemeCtx | null>(null);
const STORAGE_KEY = 'volt.theme-mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<Mode>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setModeState(v);
    });
  }, []);

  const setMode = (m: Mode) => {
    setModeState(m);
    AsyncStorage.setItem(STORAGE_KEY, m);
  };

  const isDark = mode === 'system' ? system !== 'light' : mode === 'dark';
  const colors = isDark ? palette.dark : palette.light;

  const value = useMemo(() => ({ colors, isDark, mode, setMode }), [colors, isDark, mode]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
