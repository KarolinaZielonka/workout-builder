import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SplashBody } from '@/components/splash-body';
import { Colors, Radius } from '@/constants/theme';
import { AccentProvider } from '@/lib/accent';
import { ActiveSessionProvider } from '@/lib/active-session';
import { FigureProvider } from '@/lib/figure';
import { HistoryProvider } from '@/lib/history';
import { LanguageProvider } from '@/lib/language';
import { LaunchProvider } from '@/lib/launch';
import { RepsProvider } from '@/lib/reps';
import { WeightsProvider } from '@/lib/weights';

SplashScreen.preventAutoHideAsync().catch(() => {});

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
  const [isLaunching, setIsLaunching] = useState(true);

  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={theme}>
        <LanguageProvider>
          <AccentProvider>
            <FigureProvider>
              <WeightsProvider>
                <RepsProvider>
                  <HistoryProvider>
                    <ActiveSessionProvider>
                      <LaunchProvider>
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
                          <Stack.Screen name="summary/[id]" options={{ title: '' }} />
                          <Stack.Screen name="stretch/[id]" options={{ title: '' }} />
                          <Stack.Screen
                            name="history"
                            options={
                              Platform.OS === 'web'
                                ? { title: '' }
                                : {
                                    presentation: 'formSheet',
                                    headerShown: false,
                                    sheetAllowedDetents: [0.85],
                                    sheetCornerRadius: Radius.card,
                                    contentStyle: { backgroundColor: Colors.card },
                                  }
                            }
                          />
                          <Stack.Screen
                            name="settings"
                            options={
                              Platform.OS === 'web'
                                ? { title: '' }
                                : {
                                    presentation: 'formSheet',
                                    headerShown: false,
                                    gestureEnabled: true,
                                    sheetGrabberVisible: true,
                                    sheetAllowedDetents: [0.7],
                                    sheetCornerRadius: Radius.card,
                                    contentStyle: { backgroundColor: Colors.card },
                                  }
                            }
                          />
                        </Stack>
                        {isLaunching && <SplashBody onDone={() => setIsLaunching(false)} />}
                      </LaunchProvider>
                    </ActiveSessionProvider>
                  </HistoryProvider>
                </RepsProvider>
              </WeightsProvider>
            </FigureProvider>
          </AccentProvider>
        </LanguageProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
