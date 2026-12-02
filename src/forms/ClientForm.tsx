import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen } from '../ui';
import { InputField, PrimaryButton } from '../components';
import { ClientDraft } from '../repositories/clients';

interface Props {
  initial: ClientDraft;
  submitLabel: string;
  onSubmit: (data: ClientDraft) => Promise<void>;
}

export const ClientForm: React.FC<Props> = ({ initial, submitLabel, onSubmit }) => {
  const [data, setData] = useState<ClientDraft>(initial);
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const set = (k: keyof ClientDraft) => (v: string) => setData((d) => ({ ...d, [k]: v }));

  const submit = async () => {
    if (!data.name.trim()) return setError('Escribe el nombre del cliente');
    if (data.email.trim() && !/^\S+@\S+\.\S+$/.test(data.email.trim())) {
      return Alert.alert('Correo no válido', 'Revisa el correo del cliente.');
    }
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
      <InputField label="Nombre o razón social" value={data.name} onChangeText={(v) => { setError(undefined); set('name')(v); }} placeholder="Ej. Restaurante El Manglar" error={error} autoCapitalize="words" />
      <InputField label="RUC o cédula" value={data.taxId} onChangeText={set('taxId')} placeholder="Ej. 0991234567001" keyboardType="number-pad" />
      <InputField label="Persona de contacto" value={data.contactName} onChangeText={set('contactName')} placeholder="Ej. María López (jefa de cocina)" autoCapitalize="words" />
      <InputField label="Teléfono" value={data.phone} onChangeText={set('phone')} placeholder="Ej. 099 123 4567" keyboardType="phone-pad" />
      <InputField label="Correo para enviar reportes" value={data.email} onChangeText={set('email')} placeholder="Ej. calidad@elmanglar.ec" keyboardType="email-address" />
      <InputField label="Notas" value={data.notes} onChangeText={set('notes')} placeholder="Horarios, accesos, quién recibe al técnico…" multiline numberOfLines={3} />
    </Screen>
  );
};
