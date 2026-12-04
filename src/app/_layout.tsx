import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { FigureProvider } from '@/lib/figure';
import { HistoryProvider } from '@/lib/history';
import { WeightsProvider } from '@/lib/weights';

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.background,
    primary: Colors.text,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <FigureProvider>
        <WeightsProvider>
          <HistoryProvider>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShadowVisible: false,
                headerTintColor: Colors.text,
                headerStyle: { backgroundColor: Colors.background },
                contentStyle: { backgroundColor: Colors.background },
              }}>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="build" options={{ title: '' }} />
              <Stack.Screen name="workout" options={{ title: '' }} />
              <Stack.Screen name="exercise/[id]" options={{ title: '' }} />
            </Stack>
          </HistoryProvider>
        </WeightsProvider>
      </FigureProvider>
    </ThemeProvider>
  );
}
