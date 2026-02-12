import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import {
  ScreenContainer,
  PrimaryButton,
  ReportSummaryCard,
  BotonGenerarPDF,
} from '../components';
import { theme } from '../theme/theme';
import { PestReport } from '../types/reports';

interface DashboardScreenProps {
  reports: PestReport[];
  onCreateReport: () => void;
  onViewReport: (reportId: string) => void;
  loading?: boolean;
  error?: string | null;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  reports,
  onCreateReport,
  onViewReport,
  loading = false,
  error = null,
}) => {

  /**
   * 📄 MANEJADOR: Cuando se genera un PDF exitosamente
   */
  const handlePDFGenerado = (filePath: string) => {
    console.log('✅ PDF guardado en:', filePath);
    // Aquí puedes agregar lógica adicional si lo necesitas
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.header}>
        <Text style={styles.title}>Reportes de Plagas</Text>
        <Text style={styles.subtitle}>
          Gestión de inspecciones técnicas
        </Text>
      </View>

      <View style={styles.newReportSection}>
        <PrimaryButton
          label="➕ Nuevo Reporte"
          onPress={onCreateReport}
          size="lg"
        />
      </View>

      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>Reportes Recientes</Text>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              ⚠️ Error al cargar reportes: {error}
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Cargando reportes...</Text>
          </View>
        )}

        {!loading && reports.length > 0 && (
          <FlatList
            data={reports}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.reportItem}>
                <ReportSummaryCard
                  clientName={item.clientName}
                  reportDate={new Date(item.serviceDate).toLocaleDateString(
                    'es-ES'
                  )}
                  status={item.status}
                  onPress={() => onViewReport(item.id)}
                />
                
                {/* Botón para generar PDF */}
                <View style={styles.pdfButtonContainer}>
                  <BotonGenerarPDF
                    report={item}
                    onPDFGenerado={handlePDFGenerado}
                  />
                </View>
              </View>
            )}
          />
        )}

        {!loading && reports.length === 0 && !error && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No hay reportes aún.{'\n'}Crea uno nuevo para comenzar.
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    fontWeight: '400',
  },
  newReportSection: {
    marginBottom: theme.spacing.xl,
  },
  listSection: {
    marginTop: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.md,
  },
  errorContainer: {
    backgroundColor: theme.colors.status.warningLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.status.warning,
    padding: theme.spacing.md,
    borderRadius: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  errorText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.status.warning,
    lineHeight: 20,
  },
  loadingContainer: {
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    marginTop: theme.spacing.md,
  },
  emptyState: {
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    textAlign: 'center',
    lineHeight: 24,
  },
  reportItem: {
    marginBottom: theme.spacing.md,
  },
  pdfButtonContainer: {
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
});
