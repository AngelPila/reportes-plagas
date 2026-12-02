import React from 'react';
import { ReportsFeature } from '../../src/features/reports';
import { useReadySession } from '../../src/session/SessionProvider';

/** Pantalla de reportes de la versión anterior, mientras se construyen las visitas */
export default function Reportes() {
  const { user, isManager } = useReadySession();
  return (
    <ReportsFeature
      key={user.uid}
      profile={{
        uid: user.uid,
        email: user.email,
        name: user.name,
        role: isManager ? 'admin' : 'technician',
      }}
    />
  );
}
