import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { ScreenContainer, InputField, PrimaryButton } from '../components';
import { theme } from '../theme/theme';
import { signIn, resetPassword } from '../services/auth';
import { router } from 'expo-router';

export const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      // El cambio de sesión lo detecta App y muestra el panel
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setError('Escribe tu correo arriba y vuelve a tocar "Olvidé mi contraseña".');
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('Revisa tu correo', 'Te enviamos un enlace para crear una nueva contraseña.');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <ScreenContainer scrollable={false}>
      <KeyboardAvoidingView
        style={styles.wrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Control de Plagas</Text>
          <Text style={styles.subtitle}>Entra con tu correo y contraseña</Text>
        </View>

        <InputField
          label="Correo"
          value={email}
          onChangeText={setEmail}
          placeholder="tecnico@empresa.com"
          keyboardType="email-address"
        />
        <InputField
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <PrimaryButton label="Entrar" onPress={handleLogin} loading={loading} />

        <TouchableOpacity onPress={handleReset} style={styles.link}>
          <Text style={styles.linkText}>Olvidé mi contraseña</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/signup')} style={styles.link}>
          <Text style={styles.linkText}>¿No tienes cuenta? Crear una</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
  },
  error: {
    color: theme.colors.status.danger,
    fontSize: theme.typography.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  link: {
    alignSelf: 'center',
    marginTop: theme.spacing.lg,
    padding: theme.spacing.sm,
  },
  linkText: {
    color: theme.colors.primary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
  },
});
