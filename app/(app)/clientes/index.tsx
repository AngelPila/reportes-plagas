import React, { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Screen, ListItem, SearchBox, EmptyState, ErrorNote, Loading } from '../../../src/ui';
import { PrimaryButton } from '../../../src/components';
import { useReadySession } from '../../../src/session/SessionProvider';
import { useLive } from '../../../src/hooks/useLive';
import { watchClients, matchesClient } from '../../../src/repositories/clients';
import { Client } from '../../../src/domain/model';

export default function Clientes() {
  const { companyId, isManager } = useReadySession();
  const { data, loading, error } = useLive<Client[]>((on, err) => watchClients(companyId, on, err), [companyId]);
  const [q, setQ] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const list = useMemo(
    () => (data || []).filter((c) => (showInactive || c.active !== false) && matchesClient(c, q)),
    [data, q, showInactive]
  );
  const inactiveCount = (data || []).filter((c) => c.active === false).length;

  if (loading) return <Loading />;

  return (
    <Screen footer={isManager ? <PrimaryButton label="Nuevo cliente" onPress={() => router.push('/clientes/nuevo')} /> : undefined}>
      <ErrorNote error={error} />
      {data && data.length > 0 ? (
        <SearchBox value={q} onChangeText={setQ} placeholder="Buscar por nombre, RUC o contacto" />
      ) : null}

      {data && data.length === 0 ? (
        <EmptyState
          title="Todavía no hay clientes"
          hint={isManager ? 'Registra el primero con el botón de abajo.' : 'El administrador todavía no registra clientes.'}
        />
      ) : null}

      {data && data.length > 0 && list.length === 0 ? <EmptyState title="Ningún cliente coincide" /> : null}

      {list.map((c) => (
        <ListItem
          key={c.id}
          title={c.name}
          subtitle={[c.taxId, c.contactName].filter(Boolean).join(' · ') || undefined}
          badge={c.active === false ? { label: 'Inactivo', tone: 'neutral' } : undefined}
          muted={c.active === false}
          onPress={() => router.push(`/clientes/${c.id}`)}
        />
      ))}

      {inactiveCount > 0 ? (
        <ListItem
          title={showInactive ? 'Ocultar inactivos' : `Ver inactivos (${inactiveCount})`}
          onPress={() => setShowInactive((v) => !v)}
        />
      ) : null}
    </Screen>
  );
}
