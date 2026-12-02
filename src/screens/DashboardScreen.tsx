import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import {
  ScreenContainer,
  PrimaryButton,
  ReportSummaryCard,
  BotonGenerarPDF,
  PlusIcon,
} from '../components';
import { formatServiceDate } from '../utils/dates';
import { theme } from '../theme/theme';
import { PestReport } from '../types/reports';

interface DashboardScreenProps {
  reports: PestReport[];
  onCreateReport: () => void;
  onViewReport: (reportId: string) => void;
  loading?: boolean;
  error?: string | null;
  isOnline?: boolean;
  pendingReportsCount?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
  userName?: string;
  isAdmin?: boolean;
  onSignOut?: () => void;
  onOpenCompany?: () => void;
  onHome?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  reports,
  onCreateReport,
  onViewReport,
  loading = false,
  error = null,
  isOnline = true,
  pendingReportsCount = 0,
  refreshing = false,
  onRefresh,
  userName,
  isAdmin = false,
  onSignOut,
  onOpenCompany,
  onHome,
}) => {

  /**
   * 📄 MANEJADOR: Cuando se genera un PDF exitosamente
   */
  const handlePDFGenerado = (filePath: string) => {
    console.log('✅ PDF guardado en:', filePath);
    // Aquí puedes agregar lógica adicional si lo necesitas
  };

  return (
    <ScreenContainer scrollable refreshing={refreshing} onRefresh={onRefresh}>
      {/* Header Section */}
      <View style={styles.headerCard}>
        <View style={styles.headerContent}>
          <View style={[styles.titleSection, styles.titleRow]}>
            <View style={styles.titleText}>
              <Text style={styles.title}>Panel de Control</Text>
              <Text style={styles.subtitle}>
                {userName ? `${userName}${isAdmin ? ' · Administrador' : ''}` : 'Gestión de servicios'}
              </Text>
            </View>
            {onHome && (
              <TouchableOpacity onPress={onHome} style={styles.signOut} hitSlop={8}>
                <Text style={styles.signOutText}>‹ Inicio</Text>
              </TouchableOpacity>
            )}
            {isAdmin && onOpenCompany && (
              <TouchableOpacity onPress={onOpenCompany} style={styles.signOut} hitSlop={8}>
                <Text style={styles.signOutText}>Empresa</Text>
              </TouchableOpacity>
            )}
            {onSignOut && (
              <TouchableOpacity onPress={onSignOut} style={styles.signOut} hitSlop={8}>
                <Text style={styles.signOutText}>Salir</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Stats Bar */}
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{reports.length}</Text>
              <Text style={styles.statLabel}>Reportes</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <View style={[styles.statusDot, isOnline ? styles.statusOnline : styles.statusOfflineIndicator]} />
              <Text style={styles.statLabel}>{isOnline ? 'En Línea' : 'Sin Conexión'}</Text>
            </View>
            
            {pendingReportsCount > 0 && (
              <>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <View style={styles.pendingIndicator}>
                    <Text style={styles.pendingCount}>{pendingReportsCount}</Text>
                  </View>
                  <Text style={styles.statLabel}>Pendientes</Text>
                </View>
              </>
            )}
          </View>
        </View>
      </View>

      {/* Action Section */}
      <View style={styles.actionSection}>
        <PrimaryButton
          label="Crear Nuevo Reporte"
          onPress={onCreateReport}
          size="lg"
        />
      </View>

      {/* Reports List Section */}
      <View style={styles.listSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Historial de Servicios</Text>
          {!loading && reports.length > 0 && (
            <Text style={styles.sectionCount}>{reports.length} total</Text>
          )}
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <View style={styles.errorIcon}>
              <Text style={styles.errorIconText}>!</Text>
            </View>
            <View style={styles.errorContent}>
              <Text style={styles.errorTitle}>Error de Carga</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          </View>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Cargando información...</Text>
          </View>
        )}

        {!loading && reports.length > 0 && (
          <>
            {reports.map((item) => (
              <View key={item.id} style={styles.reportItem}>
                <ReportSummaryCard
                  clientName={item.clientName}
                  reportNumber={item.reportNumber}
                  reportDate={formatServiceDate(item.serviceDate, { day: 'numeric', month: 'numeric', year: 'numeric' })}
                  status={item.status}
                  onPress={() => onViewReport(item.id)}
                />
                
                <View style={styles.pdfButtonContainer}>
                  <BotonGenerarPDF
                    report={item}
                    onPDFGenerado={handlePDFGenerado}
                  />
                </View>
              </View>
            ))}
          </>
        )}

        {!loading && reports.length === 0 && !error && (
          <TouchableOpacity 
            style={styles.emptyState}
            onPress={onCreateReport}
            activeOpacity={0.7}
          >
            <View style={styles.emptyStateIcon}>
              <PlusIcon width={48} height={48} color={theme.colors.neutral.dark} />
            </View>
            <Text style={styles.emptyStateTitle}>Panel Vacío</Text>
            <Text style={styles.emptyStateText}>
              Comienza creando tu primer reporte de inspección
            </Text>
            <Text style={styles.emptyStateHint}>
              Toca aquí para crear un reporte
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerCard: {
    backgroundColor: theme.colors.neutral.white,
    borderRadius: theme.spacing.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerContent: {
    gap: theme.spacing.md,
  },
  titleSection: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingBottom: theme.spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  titleText: {
    flex: 1,
  },
  signOut: {
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
  },
  signOutText: {
    color: theme.colors.primary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.xs,
  },
  statItem: {
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  statValue: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.neutral.dark,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: theme.colors.border,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: theme.spacing.xs,
  },
  statusOnline: {
    backgroundColor: theme.colors.status.success,
  },
  statusOfflineIndicator: {
    backgroundColor: theme.colors.status.warning,
  },
  pendingIndicator: {
    backgroundColor: theme.colors.status.warning,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  pendingCount: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.neutral.white,
  },
  actionSection: {
    marginBottom: theme.spacing.xl,
  },
  listSection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.neutral.darker,
    letterSpacing: -0.3,
  },
  sectionCount: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.neutral.dark,
    backgroundColor: theme.colors.neutral.lighter,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.spacing.sm,
  },
  errorContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.status.dangerLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.status.danger,
    padding: theme.spacing.md,
    borderRadius: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    alignItems: 'flex-start',
  },
  errorIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.status.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  errorIconText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.neutral.white,
  },
  errorContent: {
    flex: 1,
  },
  errorTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.status.danger,
    marginBottom: theme.spacing.xs,
  },
  errorText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.darker,
    lineHeight: 20,
  },
  loadingContainer: {
    paddingVertical: theme.spacing.xl * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    marginTop: theme.spacing.md,
    fontWeight: '500',
  },
  emptyState: {
    paddingVertical: theme.spacing.xl * 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.neutral.lighter,
    borderRadius: theme.spacing.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.border,
  },
  emptyStateIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.neutral.white,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  emptyStateTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.sm,
  },
  emptyStateText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: theme.spacing.sm,
  },
  emptyStateHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    textAlign: 'center',
    fontWeight: '500',
  },
  reportItem: {
    marginBottom: theme.spacing.md,
  },
  pdfButtonContainer: {
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
});
