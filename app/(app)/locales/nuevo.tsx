import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { SiteForm } from '../../../src/forms/SiteForm';
import { useReadySession } from '../../../src/session/SessionProvider';
import { createSite, emptySite } from '../../../src/repositories/sites';

export default function NuevoLocal() {
  const { clientId } = useLocalSearchParams<{ clientId: string }>();
  const { companyId } = useReadySession();
  return (
    <SiteForm
      initial={emptySite(clientId)}
      submitLabel="Guardar local"
      onSubmit={async (data) => {
        const id = await createSite(companyId, data);
        router.replace(`/locales/${id}`);
      }}
    />
  );
}
