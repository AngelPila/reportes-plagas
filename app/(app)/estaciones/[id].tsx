import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { Screen, Segmented, Loading, EmptyState, TextLink } from '../../../src/ui';
import { InputField, PrimaryButton } from '../../../src/components';
import { useReadySession } from '../../../src/session/SessionProvider';
import { useLive } from '../../../src/hooks/useLive';
import { watchStation, updateStation } from '../../../src/repositories/stations';
import { Station, StationType, StationZone } from '../../../src/domain/model';
import { STATION_TYPES, STATION_ZONES } from '../../../src/domain/catalogs';

export default function EditarEstacion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { companyId } = useReadySession();
  const navigation = useNavigation();
  const station = useLive<Station | null>((on, err) => watchStation(companyId, id, on, err), [companyId, id]);

  const [type, setType] = useState<StationType>('bait_station');
  const [zone, setZone] = useState<StationZone>('perimeter');
  const [location, setLocation] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (station.data && !loaded) {
      setType(station.data.type);
      setZone(station.data.zone);
      setLocation(station.data.location);
      setLoaded(true);
    }
  }, [station.data]);

  useLayoutEffect(() => {
    if (station.data) navigation.setOptions({ title: `Estación ${station.data.code}` });
  }, [station.data?.code]);

  if (station.loading) return <Loading />;
  if (!station.data) return <EmptyState title="Esta estación no existe" />;
  const st = station.data;

  const save = async () => {
    setBusy(true);
    try {
      await updateStation(companyId, id, { type, zone, location });
      router.back();
    } catch {
      Alert.alert('Error', 'No se pudo guardar. Revisa tu conexión.');
      setBusy(false);
    }
  };

  const toggle = () =>
    Alert.alert(
      st.active === false ? 'Reinstalar estación' : 'Retirar estación',
      st.active === false
        ? `${st.code} volverá a aparecer en las visitas.`
        : `${st.code} dejará de aparecer en las visitas. Su historial se conserva y el código no se reutiliza.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: st.active === false ? 'Reinstalar' : 'Retirar',
          style: st.active === false ? 'default' : 'destructive',
          onPress: async () => {
            await updateStation(companyId, id, { active: st.active === false });
            router.back();
          },
        },
      ]
    );

  return (
    <Screen footer={<PrimaryButton label="Guardar cambios" onPress={save} loading={busy} />}>
      <Segmented<StationType> label="Tipo" value={type} onChange={setType} options={STATION_TYPES} />
      <Segmented<StationZone> label="Zona" value={zone} onChange={setZone} options={STATION_ZONES} />
      <InputField label="Ubicación" value={location} onChangeText={setLocation} placeholder="Ej. Pared norte, junto al medidor" />
      <TextLink label={st.active === false ? 'Reinstalar estación' : 'Retirar estación'} onPress={toggle} danger={st.active !== false} />
    </Screen>
  );
}
