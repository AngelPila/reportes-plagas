import React from 'react';
import { Text } from 'react-native';
import { Screen, EmptyState } from '../src/ui';
import { PrimaryButton } from '../src/components';
import { signOut } from '../src/services/auth';

export default function Inactive() {
  return (
    <Screen scroll={false}>
      <EmptyState
        title="Tu cuenta está desactivada"
        hint="Habla con el administrador de tu empresa para volver a activarla."
        action={<PrimaryButton label="Cerrar sesión" onPress={() => signOut()} />}
      />
      <Text />
    </Screen>
  );
}
