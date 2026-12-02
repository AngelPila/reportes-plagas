import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Segmented } from '../ui';
import { InputField, PrimaryButton } from '../components';
import { SiteDraft } from '../repositories/sites';
import { VISIT_FREQUENCIES } from '../domain/catalogs';
import { VisitFrequency } from '../domain/model';

interface Props {
  initial: SiteDraft;
  submitLabel: string;
  onSubmit: (data: SiteDraft) => Promise<void>;
}

export const SiteForm: React.FC<Props> = ({ initial, submitLabel, onSubmit }) => {
  const [data, setData] = useState<SiteDraft>(initial);
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const set = (k: keyof SiteDraft) => (v: string) => setData((d) => ({ ...d, [k]: v }));

  const submit = async () => {
    if (!data.name.trim()) return setError('Escribe un nombre para el local');
    setBusy(true);
    try {
      await onSubmit(data);
    } catch {
      Alert.alert('Error', 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.');
      setBusy(false);
    }
  };

  return (
    <Screen footer={<PrimaryButton label={submitLabel} onPress={submit} loading={busy} />}>
      <InputField label="Nombre del local" value={data.name} onChangeText={(v) => { setError(undefined); set('name')(v); }} placeholder="Ej. Matriz Urdesa, Bodega Pascuales" error={error} autoCapitalize="words" />
      <InputField label="Dirección" value={data.address} onChangeText={set('address')} placeholder="Ej. Av. Víctor Emilio Estrada 123" />
      <InputField label="Ciudad" value={data.city} onChangeText={set('city')} placeholder="Ej. Guayaquil" autoCapitalize="words" />
      <Segmented<VisitFrequency>
        label="Frecuencia de visita"
        value={data.frequency}
        onChange={(frequency) => setData((d) => ({ ...d, frequency }))}
        options={VISIT_FREQUENCIES}
      />
      <InputField label="Notas" value={data.notes} onChangeText={set('notes')} placeholder="Horario de acceso, a quién llamar, zonas restringidas…" multiline numberOfLines={3} />
    </Screen>
  );
};
