import React from 'react';
import { Stack } from 'expo-router';
import { headerOptions } from '../../src/ui';
import { useSession } from '../../src/session/SessionProvider';

export default function AppLayout() {
  const { isManager } = useSession();
  return (
    <Stack screenOptions={headerOptions}>
      <Stack.Screen name="index" options={{ title: 'Inicio' }} />
      <Stack.Screen name="reportes" options={{ headerShown: false }} />
      <Stack.Screen name="clientes/index" options={{ title: 'Clientes' }} />
      <Stack.Screen name="clientes/[id]/index" options={{ title: 'Cliente' }} />
      <Stack.Screen name="locales/[id]/index" options={{ title: 'Local' }} />
      <Stack.Protected guard={isManager}>
        <Stack.Screen name="empresa" options={{ title: 'Datos de la empresa' }} />
        <Stack.Screen name="equipo" options={{ title: 'Equipo' }} />
        <Stack.Screen name="clientes/nuevo" options={{ title: 'Nuevo cliente', presentation: 'modal' }} />
        <Stack.Screen name="clientes/[id]/editar" options={{ title: 'Editar cliente', presentation: 'modal' }} />
        <Stack.Screen name="locales/nuevo" options={{ title: 'Nuevo local', presentation: 'modal' }} />
        <Stack.Screen name="locales/[id]/editar" options={{ title: 'Editar local', presentation: 'modal' }} />
        <Stack.Screen name="estaciones/nuevas" options={{ title: 'Agregar estaciones', presentation: 'modal' }} />
        <Stack.Screen name="estaciones/[id]" options={{ title: 'Estación', presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}
