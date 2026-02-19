import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReportsFeature } from './src/features/reports';
import { theme } from './src/theme/theme';

/**
 * 📱 App Principal
 * 
 * SafeAreaProvider: Proporciona información sobre las áreas seguras
 * del dispositivo (notch, barra de estado, botones de navegación)
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <ReportsFeature />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({});
