import React, { useState } from 'react';
import { Text, StyleSheet, Alert } from 'react-native';
import { Screen, Card, Segmented, TextLink } from '../src/ui';
import { InputField, PrimaryButton } from '../src/components';
import { useSession } from '../src/session/SessionProvider';
import { createCompany, EMPTY_COMPANY } from '../src/repositories/companies';
import { redeemInvite } from '../src/repositories/invites';
import { signOut } from '../src/services/auth';
import { theme } from '../src/theme/theme';

type Mode = 'join' | 'create';

/** Primera vez: unirse a una empresa con un código, o crear la propia */
export default function Onboarding() {
  const { authUser, user } = useSession();
  const [mode, setMode] = useState<Mode>('join');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [ruc, setRuc] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uid = authUser?.uid;

  const join = async () => {
    if (!uid) return;
    if (code.trim().length < 6) return setError('Escribe el código que te dio tu empresa.');
    setBusy(true);
    setError(null);
    try {
      const invite = await redeemInvite(code, uid);
      Alert.alert('Listo', `Ya eres parte de ${invite.companyName}.`);
    } catch (e: any) {
      setError(
        /permission/i.test(e.message)
          ? 'Ese código no es para este correo. Revisa que entraste con el correo al que te invitaron.'
          : e.message
      );
    } finally {
      setBusy(false);
    }
  };

  const create = async () => {
    if (!uid) return;
    if (!name.trim()) return setError('Escribe el nombre de tu empresa.');
    setBusy(true);
    setError(null);
    try {
      await createCompany(uid, { ...EMPTY_COMPANY, name, ruc });
    } catch (e: any) {
      setError('No se pudo crear la empresa. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>Hola{user?.name ? `, ${user.name.split(' ')[0]}` : ''}</Text>
      <Text style={styles.subtitle}>Para empezar, únete a tu empresa o registra la tuya.</Text>

      <Segmented<Mode>
        label="¿Qué quieres hacer?"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError(null);
        }}
        options={[
          { value: 'join', label: 'Tengo un código' },
          { value: 'create', label: 'Registrar mi empresa' },
        ]}
      />

      <Card>
        {mode === 'join' ? (
          <>
            <Text style={styles.hint}>Pídele el código al administrador de tu empresa.</Text>
            <InputField label="Código de invitación" value={code} onChangeText={(v) => setCode(v.toUpperCase())} placeholder="Ej. K7M2PQ9X" autoCapitalize="characters" />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton label="Unirme" onPress={join} loading={busy} />
          </>
        ) : (
          <>
            <Text style={styles.hint}>Quedarás como dueño y podrás invitar a tu equipo.</Text>
            <InputField label="Nombre de la empresa" value={name} onChangeText={setName} placeholder="Ej. Fumigaciones del Pacífico" autoCapitalize="words" />
            <InputField label="RUC (opcional)" value={ruc} onChangeText={setRuc} placeholder="Ej. 0991234567001" keyboardType="number-pad" />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton label="Crear empresa" onPress={create} loading={busy} />
          </>
        )}
      </Card>

      <TextLink label="Cerrar sesión" onPress={() => signOut()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: theme.typography.sizes['2xl'], fontWeight: '700', color: theme.colors.primary, marginTop: theme.spacing.xl },
  subtitle: { fontSize: theme.typography.sizes.base, color: theme.colors.neutral.dark, marginBottom: theme.spacing.sm },
  hint: { fontSize: theme.typography.sizes.sm, color: theme.colors.neutral.dark },
  error: { color: theme.colors.status.danger, fontSize: theme.typography.sizes.sm },
});
