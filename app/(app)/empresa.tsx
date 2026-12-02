import React from 'react';
import { router } from 'expo-router';
import { CompanyScreen } from '../../src/screens/CompanyScreen';

export default function Empresa() {
  return <CompanyScreen onBack={() => router.back()} embedded />;
}
