import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReportsFeature } from './src/features/reports';
import { LoginScreen } from './src/screens';
import { subscribeToAuth, loadProfile } from './src/services';
import type { UserProfile } from './src/services';
import { theme } from './src/theme/theme';

/**
 * App principal: muestra el inicio de sesión o el panel según la sesión.
 */
export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    return subscribeToAuth(async (user) => {
      if (user) {
        setProfile(await loadProfile(user));
      } else {
        setProfile(null);
      }
      setChecking(false);
    });
  }, []);

  return (
    <SafeAreaProvider>
      {checking ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : profile ? (
        <ReportsFeature key={profile.uid} profile={profile} />
      ) : (
        <LoginScreen />
      )}
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.neutral.white,
  },
});
