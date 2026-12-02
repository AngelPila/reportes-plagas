import React, { useState } from 'react';
import { Alert, Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Segmented } from '../../../src/ui';
import { InputField, PrimaryButton } from '../../../src/components';
import { useReadySession } from '../../../src/session/SessionProvider';
import { useLive } from '../../../src/hooks/useLive';
import { watchSite } from '../../../src/repositories/sites';
import { createStations } from '../../../src/repositories/stations';
import { Site, StationType, StationZone } from '../../../src/domain/model';
import { STATION_TYPES, STATION_ZONES, stationCode } from '../../../src/domain/catalogs';
import { theme } from '../../../src/theme/theme';

export default function NuevasEstaciones() {
  const { siteId, clientId } = useLocalSearchParams<{ siteId: string; clientId: string }>();
  const { companyId } = useReadySession();
  const site = useLive<Site | null>((on, err) => watchSite(companyId, siteId, on, err), [companyId, siteId]);

  const [type, setType] = useState<StationType>('bait_station');
  const [zone, setZone] = useState<StationZone>('perimeter');
  const [location, setLocation] = useState('');
  const [count, setCount] = useState('1');
  const [busy, setBusy] = useState(false);

  const n = Math.max(0, Math.min(100, parseInt(count, 10) || 0));
  const last = site.data?.lastStationNumber || 0;
  const preview = n <= 0 ? '' : n === 1 ? stationCode(last + 1) : `${stationCode(last + 1)} a ${stationCode(last + n)}`;

  const submit = async () => {
    if (n < 1) return Alert.alert('Cantidad', 'Escribe cuántas estaciones vas a agregar (1 a 100).');
    setBusy(true);
    try {
      await createStations(companyId, { clientId, siteId, type, zone, location, count: n });
      router.back();
    } catch {
      Alert.alert('Error', 'No se pudieron crear. Revisa tu conexión e intenta de nuevo.');
      setBusy(false);
    }
  };

  return (
    <Screen footer={<PrimaryButton label={n > 1 ? `Agregar ${n} estaciones` : 'Agregar estación'} onPress={submit} loading={busy} />}>
      <Segmented<StationType> label="Tipo" value={type} onChange={setType} options={STATION_TYPES} />
      <Segmented<StationZone> label="Zona" value={zone} onChange={setZone} options={STATION_ZONES} />
      <InputField label="Ubicación" value={location} onChangeText={setLocation} placeholder="Ej. Pared norte, junto al medidor" />
      <InputField label="Cantidad" value={count} onChangeText={(v) => setCount(v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" maxLength={3} />
      {preview ? <Text style={styles.preview}>Se crearán con los códigos {preview}.</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: { fontSize: theme.typography.sizes.sm, color: theme.colors.neutral.dark },
});
