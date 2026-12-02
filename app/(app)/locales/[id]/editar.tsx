import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { SiteForm } from '../../../../src/forms/SiteForm';
import { useReadySession } from '../../../../src/session/SessionProvider';
import { useLive } from '../../../../src/hooks/useLive';
import { watchSite, updateSite } from '../../../../src/repositories/sites';
import { Site } from '../../../../src/domain/model';
import { Loading, EmptyState } from '../../../../src/ui';

export default function EditarLocal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { companyId } = useReadySession();
  const { data, loading } = useLive<Site | null>((on, err) => watchSite(companyId, id, on, err), [companyId, id]);

  if (loading) return <Loading />;
  if (!data) return <EmptyState title="Este local no existe" />;

  const { id: _id, createdAt, updatedAt, lastStationNumber, ...initial } = data;
  return (
    <SiteForm
      initial={initial}
      submitLabel="Guardar cambios"
      onSubmit={async ({ clientId, ...d }) => {
        await updateSite(companyId, id, d);
        router.back();
      }}
    />
  );
}
