import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { ReportsFeature } from './src/features/reports';
import { theme } from './src/theme/theme';

export default function App() {
  return (
    <>
      <ReportsFeature />
      <StatusBar style="dark" />
    </>
  );
}

const styles = StyleSheet.create({});
