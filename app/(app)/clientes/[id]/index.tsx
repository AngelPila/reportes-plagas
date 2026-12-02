import React, { useLayoutEffect } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { Screen, Card, InfoRow, ListItem, SectionTitle, EmptyState, Loading, ErrorNote, TextLink, Badge, Row } from '../../../../src/ui';
import { PrimaryButton } from '../../../../src/components';
import { useReadySession } from '../../../../src/session/SessionProvider';
import { useLive } from '../../../../src/hooks/useLive';
import { watchClient, updateClient } from '../../../../src/repositories/clients';
import { watchClientSites } from '../../../../src/repositories/sites';
import { Client, Site } from '../../../../src/domain/model';
import { VISIT_FREQUENCIES, labelOf } from '../../../../src/domain/catalogs';

export default function ClienteDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { companyId, isManager } = useReadySession();
  const navigation = useNavigation();
  const client = useLive<Client | null>((on, err) => watchClient(companyId, id, on, err), [companyId, id]);
  const sites = useLive<Site[]>((on, err) => watchClientSites(companyId, id, on, err), [companyId, id]);

  useLayoutEffect(() => {
    if (client.data) navigation.setOptions({ title: client.data.name });
  }, [client.data?.name]);

  if (client.loading) return <Loading />;
  if (!client.data) return <EmptyState title="Este cliente no existe" />;
  const c = client.data;

  const toggleActive = () =>
    Alert.alert(
      c.active === false ? 'Reactivar cliente' : 'Desactivar cliente',
      c.active === false
        ? 'Volverá a aparecer en la lista.'
        : 'Ya no aparecerá en la lista. Su historial se conserva.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: c.active === false ? 'Reactivar' : 'Desactivar', onPress: () => updateClient(companyId, id, { active: c.active === false }) },
      ]
    );

  const activeSites = (sites.data || []).filter((s) => s.active !== false);
  const inactiveSites = (sites.data || []).filter((s) => s.active === false);

  return (
    <Screen
      footer={isManager ? <PrimaryButton label="Agregar local" onPress={() => router.push({ pathname: '/locales/nuevo', params: { clientId: id } })} /> : undefined}
    >
      <Card>
        {c.active === false ? <Badge label="Inactivo" /> : null}
        <InfoRow label="RUC / cédula" value={c.taxId} />
        <InfoRow label="Contacto" value={c.contactName} />
        <InfoRow label="Teléfono" value={c.phone} />
        <InfoRow label="Correo para reportes" value={c.email} />
        <InfoRow label="Notas" value={c.notes} />
        {isManager ? (
          <Row>
            <TextLink label="Editar datos" onPress={() => router.push(`/clientes/${id}/editar`)} />
            <TextLink label={c.active === false ? 'Reactivar' : 'Desactivar'} onPress={toggleActive} danger={c.active !== false} />
          </Row>
        ) : null}
      </Card>

      <SectionTitle>Locales</SectionTitle>
      <ErrorNote error={sites.error} />
      {sites.data && activeSites.length === 0 ? (
        <EmptyState
          title="Sin locales"
          hint="Un local es cada lugar donde se da el servicio: matriz, sucursal, bodega…"
        />
      ) : null}
      {[...activeSites, ...inactiveSites].map((s) => (
        <ListItem
          key={s.id}
          title={s.name}
          subtitle={[s.address, labelOf(VISIT_FREQUENCIES, s.frequency)].filter(Boolean).join(' · ')}
          meta={`${s.lastStationNumber || 0} est.`}
          muted={s.active === false}
          badge={s.active === false ? { label: 'Inactivo' } : undefined}
          onPress={() => router.push(`/locales/${s.id}`)}
        />
      ))}
    </Screen>
  );
}
