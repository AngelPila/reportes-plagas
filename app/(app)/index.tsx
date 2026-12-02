import React from 'react';
import { Text, StyleSheet, View, Alert } from 'react-native';
import { router } from 'expo-router';
import { Screen, ListItem, SectionTitle, TextLink } from '../../src/ui';
import { useReadySession } from '../../src/session/SessionProvider';
import { ROLE_LABEL } from '../../src/domain/model';
import { signOut } from '../../src/services/auth';
import { getSyncStatus } from '../../src/services';
import { theme } from '../../src/theme/theme';

export default function Home() {
  const { user, company, isManager } = useReadySession();

  const confirmSignOut = async () => {
    const { pendingCount } = await getSyncStatus();
    Alert.alert(
      'Cerrar sesión',
      pendingCount > 0
        ? `Tienes ${pendingCount} reporte(s) sin subir. No se subirán hasta que vuelvas a entrar con esta cuenta.`
        : '¿Quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', style: 'destructive', onPress: () => signOut() },
      ]
    );
  };

  return (
    <Screen>
      <View>
        <Text style={styles.company}>{company.name}</Text>
        <Text style={styles.user}>
          {user.name} · {user.role ? ROLE_LABEL[user.role] : ''}
        </Text>
      </View>

      <SectionTitle>Trabajo</SectionTitle>
      <ListItem title="Reportes" subtitle="Crear, firmar y exportar reportes de servicio" onPress={() => router.push('/reportes')} />
      <ListItem title="Clientes" subtitle="Clientes, locales y estaciones" onPress={() => router.push('/clientes')} />

      {isManager ? (
        <>
          <SectionTitle>Administración</SectionTitle>
          <ListItem title="Equipo" subtitle="Invitar técnicos y administrar accesos" onPress={() => router.push('/equipo')} />
          <ListItem title="Datos de la empresa" subtitle="Logo, RUC y numeración de reportes" onPress={() => router.push('/empresa')} />
        </>
      ) : null}

      <View style={styles.footer}>
        <TextLink label="Cerrar sesión" onPress={confirmSignOut} danger />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  company: { fontSize: theme.typography.sizes['2xl'], fontWeight: '700', color: theme.colors.primary },
  user: { fontSize: theme.typography.sizes.sm, color: theme.colors.neutral.dark, marginTop: 2 },
  footer: { marginTop: theme.spacing.lg, alignItems: 'center' },
});
