import React, { useLayoutEffect, useMemo } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { Screen, Card, InfoRow, ListItem, SectionTitle, EmptyState, Loading, ErrorNote, TextLink, Row, Badge } from '../../../../src/ui';
import { PrimaryButton } from '../../../../src/components';
import { useReadySession } from '../../../../src/session/SessionProvider';
import { useLive } from '../../../../src/hooks/useLive';
import { watchSite, updateSite } from '../../../../src/repositories/sites';
import { watchSiteStations } from '../../../../src/repositories/stations';
import { Site, Station } from '../../../../src/domain/model';
import { STATION_TYPES, STATION_ZONES, VISIT_FREQUENCIES, labelOf } from '../../../../src/domain/catalogs';

export default function LocalDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { companyId, isManager } = useReadySession();
  const navigation = useNavigation();
  const site = useLive<Site | null>((on, err) => watchSite(companyId, id, on, err), [companyId, id]);
  const stations = useLive<Station[]>((on, err) => watchSiteStations(companyId, id, on, err), [companyId, id]);

  useLayoutEffect(() => {
    if (site.data) navigation.setOptions({ title: site.data.name });
  }, [site.data?.name]);

  // Agrupadas por zona, en el orden del catálogo
  const groups = useMemo(() => {
    const active = (stations.data || []).filter((s) => s.active !== false);
    return STATION_ZONES.map((z) => ({ zone: z, items: active.filter((s) => s.zone === z.value) })).filter(
      (g) => g.items.length > 0
    );
  }, [stations.data]);
  const inactive = (stations.data || []).filter((s) => s.active === false);

  if (site.loading) return <Loading />;
  if (!site.data) return <EmptyState title="Este local no existe" />;
  const s = site.data;

  const toggleActive = () =>
    Alert.alert(s.active === false ? 'Reactivar local' : 'Desactivar local', s.active === false ? '' : 'Su historial se conserva.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: s.active === false ? 'Reactivar' : 'Desactivar', onPress: () => updateSite(companyId, id, { active: s.active === false }) },
    ]);

  const activeCount = (stations.data || []).length - inactive.length;

  return (
    <Screen
      footer={
        isManager ? (
          <PrimaryButton
            label="Agregar estaciones"
            onPress={() => router.push({ pathname: '/estaciones/nuevas', params: { siteId: id, clientId: s.clientId } })}
          />
        ) : undefined
      }
    >
      <Card>
        {s.active === false ? <Badge label="Inactivo" /> : null}
        <InfoRow label="Dirección" value={[s.address, s.city].filter(Boolean).join(', ')} />
        <InfoRow label="Frecuencia" value={labelOf(VISIT_FREQUENCIES, s.frequency)} />
        <InfoRow label="Notas" value={s.notes} />
        <Row>
          <TextLink label="Ver cliente" onPress={() => router.push(`/clientes/${s.clientId}`)} />
          {isManager ? <TextLink label="Editar" onPress={() => router.push(`/locales/${id}/editar`)} /> : null}
          {isManager ? <TextLink label={s.active === false ? 'Reactivar' : 'Desactivar'} onPress={toggleActive} danger={s.active !== false} /> : null}
        </Row>
      </Card>

      <SectionTitle>{`Estaciones (${activeCount})`}</SectionTitle>
      <ErrorNote error={stations.error} />
      {stations.data && activeCount === 0 ? (
        <EmptyState title="Sin estaciones" hint="Registra cebaderos y trampas para revisarlos en cada visita." />
      ) : null}

      {groups.map((g) => (
        <React.Fragment key={g.zone.value}>
          <SectionTitle>{`${g.zone.label} · ${g.items.length}`}</SectionTitle>
          {g.items.map((st) => (
            <ListItem
              key={st.id}
              title={`${st.code}  ${labelOf(STATION_TYPES, st.type)}`}
              subtitle={st.location || undefined}
              onPress={isManager ? () => router.push(`/estaciones/${st.id}`) : undefined}
            />
          ))}
        </React.Fragment>
      ))}

      {inactive.length > 0 ? (
        <>
          <SectionTitle>{`Retiradas · ${inactive.length}`}</SectionTitle>
          {inactive.map((st) => (
            <ListItem
              key={st.id}
              title={`${st.code}  ${labelOf(STATION_TYPES, st.type)}`}
              subtitle={st.location || undefined}
              muted
              onPress={isManager ? () => router.push(`/estaciones/${st.id}`) : undefined}
            />
          ))}
        </>
      ) : null}
    </Screen>
  );
}
