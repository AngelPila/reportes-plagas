import React from 'react';
import { router } from 'expo-router';
import { ClientForm } from '../../../src/forms/ClientForm';
import { useReadySession } from '../../../src/session/SessionProvider';
import { createClient, EMPTY_CLIENT } from '../../../src/repositories/clients';

export default function NuevoCliente() {
  const { companyId } = useReadySession();
  return (
    <ClientForm
      initial={EMPTY_CLIENT}
      submitLabel="Guardar cliente"
      onSubmit={async (data) => {
        const id = await createClient(companyId, data);
        router.replace(`/clientes/${id}`);
      }}
    />
  );
}
