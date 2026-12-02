import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import {
  ScreenContainer,
  InputField,
  PrimaryButton,
  SecondaryButton,
  SectionContainer,
} from '../components';
import { theme } from '../theme/theme';
import { CompanyInfo } from '../types/reports';
import { getCompany, saveCompany, EMPTY_COMPANY } from '../services';

interface CompanyScreenProps {
  onBack: () => void;
  /** Dentro de la navegación con encabezado: sin título propio ni margen superior */
  embedded?: boolean;
}

/** El logo se guarda chico (PNG de 400 px) para que el PDF cargue rápido */
const pickLogo = async (): Promise<string | null> => {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Sin permiso', 'La app necesita permiso para ver tus fotos.');
    return null;
  }
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (res.canceled) return null;
  const asset = res.assets[0];
  const resize =
    (asset.width || 0) >= (asset.height || 0) ? { width: 400 } : { height: 400 };
  const out = await manipulateAsync(asset.uri, [{ resize }], {
    format: SaveFormat.PNG,
    base64: true,
  });
  return `data:image/png;base64,${out.base64}`;
};

export const CompanyScreen: React.FC<CompanyScreenProps> = ({ onBack, embedded = false }) => {
  const [company, setCompany] = useState<CompanyInfo>(EMPTY_COMPANY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    getCompany().then((c) => {
      setCompany(c);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  const set = (field: keyof CompanyInfo) => (value: string) =>
    setCompany((prev) => ({ ...prev, [field]: value }));

  const handleLogo = async () => {
    try {
      const logo = await pickLogo();
      if (logo) setCompany((prev) => ({ ...prev, logo }));
    } catch {
      Alert.alert('Error', 'No se pudo cargar el logo.');
    }
  };

  const handleSave = async () => {
    if (!company.name.trim()) {
      Alert.alert('Falta el nombre', 'Escribe el nombre de la empresa.');
      return;
    }
    setSaving(true);
    try {
      await saveCompany(company);
      Alert.alert('Guardado', 'Los datos aparecerán en todos los PDF.', [
        { text: 'OK', onPress: onBack },
      ]);
    } catch (e: any) {
      Alert.alert('Error', `No se pudo guardar: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  // Función (no componente) para no rearmar el formulario en cada tecla
  const wrap = (children: React.ReactNode) =>
    embedded ? (
      <View style={[styles.flex, styles.embedded, { paddingBottom: insets.bottom }]}>{children}</View>
    ) : (
      <ScreenContainer scrollable={false}>{children}</ScreenContainer>
    );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {wrap(<>
        {!embedded && <Text style={styles.title}>Datos de la empresa</Text>}
        <Text style={styles.subtitle}>Salen en el encabezado de cada reporte PDF.</Text>

        <ScrollView style={styles.flex} keyboardShouldPersistTaps="handled">
          <SectionContainer title="Logo">
            <View style={styles.logoRow}>
              <View style={styles.logoBox}>
                {company.logo ? (
                  <Image source={{ uri: company.logo }} style={styles.logo} resizeMode="contain" />
                ) : (
                  <Text style={styles.logoEmpty}>Sin logo</Text>
                )}
              </View>
              <View style={styles.logoActions}>
                <SecondaryButton
                  label={company.logo ? 'Cambiar logo' : 'Elegir logo'}
                  onPress={handleLogo}
                />
                {company.logo ? (
                  <SecondaryButton
                    label="Quitar"
                    onPress={() => setCompany((prev) => ({ ...prev, logo: '' }))}
                  />
                ) : null}
              </View>
            </View>
          </SectionContainer>

          <SectionContainer title="Empresa">
            <InputField label="Nombre" value={company.name} onChangeText={set('name')} placeholder="Ej. Fumigaciones del Pacífico S.A." />
            <InputField label="RUC" value={company.ruc} onChangeText={set('ruc')} placeholder="Ej. 0991234567001" keyboardType="number-pad" />
            <InputField label="Dirección" value={company.address} onChangeText={set('address')} placeholder="Ej. Av. 9 de Octubre 100, Guayaquil" />
            <InputField label="Teléfono" value={company.phone} onChangeText={set('phone')} placeholder="Ej. 04 123 4567" keyboardType="phone-pad" />
            <InputField label="Correo" value={company.email} onChangeText={set('email')} placeholder="Ej. contacto@empresa.com" keyboardType="email-address" />
            <InputField
              label="Permiso o registro (opcional)"
              value={company.license}
              onChangeText={set('license')}
              placeholder="Ej. Permiso ARCSA N.º 12345"
            />
          </SectionContainer>

          <SectionContainer title="Numeración">
            <InputField
              label="Prefijo del número de reporte"
              value={company.reportPrefix}
              onChangeText={(v) => set('reportPrefix')(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase())}
              placeholder="CP"
              maxLength={6}
              autoCapitalize="characters"
            />
            <Text style={styles.hint}>
              Así se verá el próximo reporte: {company.reportPrefix || 'CP'}-{new Date().getFullYear()}-0001.
              El número sigue la secuencia del año aunque cambies el prefijo.
            </Text>
          </SectionContainer>
        </ScrollView>

        <View style={styles.actions}>
          <SecondaryButton label="Cancelar" onPress={onBack} style={styles.half} />
          <PrimaryButton label="Guardar" onPress={handleSave} loading={saving} style={styles.half} />
        </View>
      </>)}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  embedded: { paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.md, backgroundColor: theme.colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginBottom: theme.spacing.md,
  },
  logoRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    alignItems: 'center',
  },
  logoBox: {
    width: 110,
    height: 80,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.base,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.neutral.white,
  },
  logo: { width: 100, height: 70 },
  logoEmpty: { fontSize: theme.typography.sizes.sm, color: theme.colors.neutral.dark },
  logoActions: { flex: 1, gap: theme.spacing.sm },
  hint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  half: { flex: 1 },
});
