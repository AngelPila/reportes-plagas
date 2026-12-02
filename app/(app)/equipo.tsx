import React, { useState } from 'react';
import { Text, StyleSheet, Alert, Share, View } from 'react-native';
import { Screen, Card, ListItem, SectionTitle, Segmented, EmptyState, ErrorNote, TextLink, Row } from '../../src/ui';
import { InputField, PrimaryButton } from '../../src/components';
import { useReadySession } from '../../src/session/SessionProvider';
import { useLive } from '../../src/hooks/useLive';
import { watchCompanyUsers, setUserRole, setUserActive } from '../../src/repositories/users';
import { createInvite, deleteInvite, watchCompanyInvites } from '../../src/repositories/invites';
import { AppUser, Invite, ROLE_LABEL } from '../../src/domain/model';
import { theme } from '../../src/theme/theme';

type InviteRole = 'technician' | 'admin';

export default function Equipo() {
  const { user, company, companyId } = useReadySession();
  const team = useLive<AppUser[]>((on, err) => watchCompanyUsers(companyId, on, err), [companyId]);
  const invites = useLive<Invite[]>((on, err) => watchCompanyInvites(companyId, on, err), [companyId]);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InviteRole>('technician');
  const [busy, setBusy] = useState(false);

  const shareInvite = (inv: Pick<Invite, 'code' | 'email'>) =>
    Share.share({
      message:
        `Te invito a ${company.name} en la app de Control de Plagas.\n\n` +
        `1. Crea tu cuenta con el correo ${inv.email}\n` +
        `2. Escribe este código: ${inv.code}`,
    });

  const invite = async () => {
    const e = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(e)) return Alert.alert('Correo no válido', 'Revisa el correo de la persona.');
    if (team.data?.some((u) => u.email === e)) return Alert.alert('Ya está en el equipo', `${e} ya es parte de ${company.name}.`);
    setBusy(true);
    try {
      const code = await createInvite({ companyId, companyName: company.name, email: e, role, createdBy: user.uid });
      setEmail('');
      Alert.alert('Invitación creada', `Código: ${code}\n\nEnvíaselo a ${e}.`, [
        { text: 'Cerrar', style: 'cancel' },
        { text: 'Compartir', onPress: () => shareInvite({ code, email: e }) },
      ]);
    } catch {
      Alert.alert('Error', 'No se pudo crear la invitación. Revisa tu conexión.');
    } finally {
      setBusy(false);
    }
  };

  const manage = (member: AppUser) => {
    if (member.uid === user.uid || member.role === 'owner') return;
    const nextRole: InviteRole = member.role === 'admin' ? 'technician' : 'admin';
    Alert.alert(member.name, member.email, [
      {
        text: member.role === 'admin' ? 'Cambiar a técnico' : 'Hacer administrador',
        onPress: () => setUserRole(member.uid, nextRole).catch(() => Alert.alert('Error', 'No se pudo cambiar el rol.')),
      },
      {
        text: member.active === false ? 'Reactivar acceso' : 'Quitar acceso',
        style: member.active === false ? 'default' : 'destructive',
        onPress: () =>
          setUserActive(member.uid, member.active === false).catch(() =>
            Alert.alert('Error', 'No se pudo cambiar el acceso.')
          ),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <Screen>
      <Card>
        <Text style={styles.cardTitle}>Invitar a alguien</Text>
        <Text style={styles.hint}>
          Recibirá un código. Con él crea su cuenta usando este mismo correo y entra directo a {company.name}.
        </Text>
        <InputField label="Correo" value={email} onChangeText={setEmail} placeholder="tecnico@gmail.com" keyboardType="email-address" />
        <Segmented<InviteRole>
          label="Rol"
          value={role}
          onChange={setRole}
          options={[
            { value: 'technician', label: 'Técnico' },
            { value: 'admin', label: 'Administrador' },
          ]}
        />
        <PrimaryButton label="Crear invitación" onPress={invite} loading={busy} />
      </Card>

      {invites.data && invites.data.length > 0 ? (
        <>
          <SectionTitle>Invitaciones pendientes</SectionTitle>
          {invites.data.map((inv) => (
            <Card key={inv.code}>
              <Text style={styles.code}>{inv.code}</Text>
              <Text style={styles.hint}>
                {inv.email} · {ROLE_LABEL[inv.role]}
              </Text>
              <Row>
                <TextLink label="Compartir" onPress={() => shareInvite(inv)} />
                <View style={styles.flex} />
                <TextLink
                  label="Anular"
                  danger
                  onPress={() =>
                    Alert.alert('Anular invitación', `El código ${inv.code} dejará de funcionar.`, [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Anular', style: 'destructive', onPress: () => deleteInvite(inv.code) },
                    ])
                  }
                />
              </Row>
            </Card>
          ))}
        </>
      ) : null}

      <SectionTitle>Equipo</SectionTitle>
      <ErrorNote error={team.error} />
      {team.data?.length === 0 ? <EmptyState title="Todavía no hay nadie más" /> : null}
      {team.data?.map((m) => (
        <ListItem
          key={m.uid}
          title={m.uid === user.uid ? `${m.name} (tú)` : m.name}
          subtitle={m.email}
          badge={
            m.active === false
              ? { label: 'Sin acceso', tone: 'danger' }
              : { label: m.role ? ROLE_LABEL[m.role] : '—', tone: m.role === 'technician' ? 'neutral' : 'success' }
          }
          muted={m.active === false}
          onPress={m.uid !== user.uid && m.role !== 'owner' ? () => manage(m) : undefined}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  cardTitle: { fontSize: theme.typography.sizes.lg, fontWeight: '700', color: theme.colors.neutral.darker },
  hint: { fontSize: theme.typography.sizes.sm, color: theme.colors.neutral.dark },
  code: { fontSize: theme.typography.sizes.xl, fontWeight: '700', letterSpacing: 2, color: theme.colors.primary },
});
