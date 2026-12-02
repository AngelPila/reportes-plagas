import React, { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen, TextLink } from '../src/ui';
import { InputField, PrimaryButton } from '../src/components';
import { signUp } from '../src/services/auth';
import { theme } from '../src/theme/theme';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError('Completa tu nombre, correo y contraseña.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signUp(name, email, password);
      // La sesión cambia sola y lleva a la bienvenida
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.subtitle}>
        Si tu empresa te invitó, usa el mismo correo al que te llegó la invitación.
      </Text>
      <InputField label="Nombre y apellido" value={name} onChangeText={setName} placeholder="Ej. Carlos Mendoza" autoCapitalize="words" />
      <InputField label="Correo" value={email} onChangeText={setEmail} placeholder="tucorreo@ejemplo.com" keyboardType="email-address" />
      <InputField label="Contraseña" value={password} onChangeText={setPassword} placeholder="Mínimo 6 caracteres" secureTextEntry />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label="Crear cuenta" onPress={submit} loading={loading} />
      <TextLink label="Ya tengo cuenta" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: theme.typography.sizes['2xl'], fontWeight: '700', color: theme.colors.primary, marginTop: theme.spacing.xl },
  subtitle: { fontSize: theme.typography.sizes.sm, color: theme.colors.neutral.dark, marginBottom: theme.spacing.sm },
  error: { color: theme.colors.status.danger, fontSize: theme.typography.sizes.sm },
});
