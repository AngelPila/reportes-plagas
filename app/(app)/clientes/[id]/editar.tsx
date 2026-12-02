import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ClientForm } from '../../../../src/forms/ClientForm';
import { useReadySession } from '../../../../src/session/SessionProvider';
import { useLive } from '../../../../src/hooks/useLive';
import { watchClient, updateClient } from '../../../../src/repositories/clients';
import { Client } from '../../../../src/domain/model';
import { Loading, EmptyState } from '../../../../src/ui';

export default function EditarCliente() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { companyId } = useReadySession();
  const { data, loading } = useLive<Client | null>((on, err) => watchClient(companyId, id, on, err), [companyId, id]);

  if (loading) return <Loading />;
  if (!data) return <EmptyState title="Este cliente no existe" />;

  const { id: _id, createdAt, updatedAt, ...initial } = data;
  return (
    <ClientForm
      initial={initial}
      submitLabel="Guardar cambios"
      onSubmit={async (d) => {
        await updateClient(companyId, id, d);
        router.back();
      }}
    />
  );
}
