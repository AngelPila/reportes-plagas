/**
 * Piezas de interfaz para las pantallas con navegación (Expo Router).
 * El encabezado nativo ya respeta la barra de estado, así que estas
 * pantallas solo cuidan el borde inferior.
 */
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ViewStyle,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';

const c = theme.colors;
const s = theme.spacing;
const t = theme.typography.sizes;

export const Screen: React.FC<{
  children: React.ReactNode;
  footer?: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}> = ({ children, footer, scroll = true, refreshing, onRefresh }) => {
  const insets = useSafeAreaInsets();
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.content, !footer && { paddingBottom: insets.bottom + s.lg }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.primary} /> : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.flex]}>{children}</View>
  );
  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {body}
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + s.md }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
};

export const Loading: React.FC<{ label?: string }> = ({ label }) => (
  <View style={styles.center}>
    <ActivityIndicator size="large" color={c.primary} />
    {label ? <Text style={styles.muted}>{label}</Text> : null}
  </View>
);

export const ErrorNote: React.FC<{ error: Error | null | undefined }> = ({ error }) =>
  error ? (
    <View style={styles.errorBox}>
      <Text style={styles.errorText}>
        {/permission/i.test(error.message)
          ? 'No tienes permiso para ver esto.'
          : 'No se pudo cargar. Revisa tu conexión y vuelve a intentar.'}
      </Text>
    </View>
  ) : null;

export const SectionTitle: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({
  children,
  action,
}) => (
  <View style={styles.sectionRow}>
    <Text style={styles.sectionTitle}>{children}</Text>
    {action}
  </View>
);

export const ListItem: React.FC<{
  title: string;
  subtitle?: string;
  meta?: string;
  badge?: { label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' };
  onPress?: () => void;
  muted?: boolean;
}> = ({ title, subtitle, meta, badge, onPress, muted }) => {
  const content = (
    <View style={[styles.item, muted && styles.itemMuted]}>
      <View style={styles.flex}>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.itemSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {meta ? <Text style={styles.itemMeta}>{meta}</Text> : null}
      {badge ? <Badge {...badge} /> : null}
      {onPress ? <Text style={styles.chevron}>›</Text> : null}
    </View>
  );
  return onPress ? (
    <TouchableOpacity onPress={onPress} activeOpacity={0.6} accessibilityRole="button">
      {content}
    </TouchableOpacity>
  ) : (
    content
  );
};

export const Badge: React.FC<{ label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' }> = ({
  label,
  tone = 'neutral',
}) => {
  const tones = {
    neutral: { bg: c.neutral.lighter, fg: c.neutral.darker },
    success: { bg: c.status.successLight, fg: '#05603A' },
    warning: { bg: c.status.warningLight, fg: '#8A4B00' },
    danger: { bg: c.status.dangerLight, fg: c.status.danger },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: tones.bg }]}>
      <Text style={[styles.badgeText, { color: tones.fg }]}>{label}</Text>
    </View>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: ViewStyle }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const InfoRow: React.FC<{ label: string; value?: string }> = ({ label, value }) =>
  value ? (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  ) : null;

export const EmptyState: React.FC<{ title: string; hint?: string; action?: React.ReactNode }> = ({
  title,
  hint,
  action,
}) => (
  <View style={styles.empty}>
    <Text style={styles.emptyTitle}>{title}</Text>
    {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
    {action ? <View style={styles.emptyAction}>{action}</View> : null}
  </View>
);

export const SearchBox: React.FC<{ value: string; onChangeText: (v: string) => void; placeholder: string }> = ({
  value,
  onChangeText,
  placeholder,
}) => (
  <TextInput
    value={value}
    onChangeText={onChangeText}
    placeholder={placeholder}
    placeholderTextColor={c.neutral.medium}
    style={styles.search}
    autoCorrect={false}
    clearButtonMode="while-editing"
    accessibilityLabel={placeholder}
  />
);

/** Fila de botones de opción (segmentos), para elegir entre pocas opciones */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmentWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.segments}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <TouchableOpacity
              key={o.value}
              onPress={() => onChange(o.value)}
              style={[styles.segment, on && styles.segmentOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{o.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export const TextLink: React.FC<{ label: string; onPress: () => void; danger?: boolean }> = ({
  label,
  onPress,
  danger,
}) => (
  <TouchableOpacity onPress={onPress} hitSlop={8} accessibilityRole="button">
    <Text style={[styles.link, danger && { color: c.status.danger }]}>{label}</Text>
  </TouchableOpacity>
);

export const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.row}>{children}</View>
);

export const headerOptions = {
  headerStyle: { backgroundColor: c.neutral.white },
  headerTintColor: c.primary,
  headerTitleStyle: { fontWeight: '700' as const, color: c.neutral.darker },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: c.background },
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: c.background },
  content: { padding: s.md, gap: s.md },
  footer: {
    paddingHorizontal: s.md,
    paddingTop: s.md,
    borderTopWidth: 1,
    borderTopColor: c.border,
    backgroundColor: c.neutral.white,
    gap: s.sm,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: s.sm, padding: s.lg },
  muted: { color: c.neutral.dark, fontSize: t.sm },
  errorBox: { backgroundColor: c.status.dangerLight, padding: s.md, borderRadius: theme.borderRadius.md },
  errorText: { color: c.status.danger, fontSize: t.sm },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: s.sm },
  sectionTitle: {
    fontSize: t.sm,
    fontWeight: '700',
    color: c.neutral.dark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s.sm,
    backgroundColor: c.neutral.white,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: 14,
    paddingHorizontal: s.md,
    minHeight: 56,
  },
  itemMuted: { opacity: 0.55 },
  itemTitle: { fontSize: t.base, fontWeight: '600', color: c.neutral.darker },
  itemSubtitle: { fontSize: t.sm, color: c.neutral.dark, marginTop: 2 },
  itemMeta: { fontSize: t.sm, color: c.neutral.dark },
  chevron: { fontSize: 22, color: c.neutral.medium, marginLeft: s.xs },
  badge: { paddingHorizontal: s.sm, paddingVertical: 3, borderRadius: theme.borderRadius.base },
  badgeText: { fontSize: t.xs, fontWeight: '700' },
  card: {
    backgroundColor: c.neutral.white,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: theme.borderRadius.md,
    padding: s.md,
    gap: s.sm,
  },
  infoRow: { gap: 2 },
  infoLabel: { fontSize: t.xs, color: c.neutral.dark, fontWeight: '600', textTransform: 'uppercase' },
  infoValue: { fontSize: t.base, color: c.neutral.darker },
  empty: {
    alignItems: 'center',
    paddingVertical: s.xl,
    paddingHorizontal: s.lg,
    gap: s.xs,
  },
  emptyTitle: { fontSize: t.base, fontWeight: '600', color: c.neutral.darker, textAlign: 'center' },
  emptyHint: { fontSize: t.sm, color: c.neutral.dark, textAlign: 'center' },
  emptyAction: { marginTop: s.md, alignSelf: 'stretch' },
  search: {
    backgroundColor: c.neutral.white,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: s.md,
    height: 48,
    fontSize: t.base,
    color: c.neutral.darker,
  },
  segmentWrap: { marginBottom: s.md },
  fieldLabel: { fontSize: t.sm, fontWeight: '600', color: c.neutral.darker, marginBottom: s.sm },
  segments: { flexDirection: 'row', flexWrap: 'wrap', gap: s.sm },
  segment: {
    paddingHorizontal: s.md,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.neutral.white,
  },
  segmentOn: { backgroundColor: c.primary, borderColor: c.primary },
  segmentText: { fontSize: t.sm, color: c.neutral.darker, fontWeight: '500' },
  segmentTextOn: { color: c.neutral.white, fontWeight: '600' },
  link: { color: c.primary, fontSize: t.sm, fontWeight: '600' },
  row: { flexDirection: 'row', gap: s.md },
});
