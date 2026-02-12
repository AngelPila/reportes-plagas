import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { DashboardScreen, CreateReportScreen, ReportDetailScreen } from '../../screens';
import { ReportFormData, PestReport } from '../../types/reports';
import { theme } from '../../theme/theme';
import {
  initializeFirebase,
  createReport,
  getReportsByTechnician,
  updateReport,
  signReport,
  deleteReport,
  validateFirebaseConfig,
  listenToTechnicianReports,
} from '../../services';

type AppScreen = 'dashboard' | 'createReport' | 'reportDetail';

interface ReportFlowState {
  currentScreen: AppScreen;
  selectedReportId?: string;
  reports: PestReport[];
  loading: boolean;
  error: string | null;
}

const DEFAULT_TECHNICIAN_ID = 'tech_001'; // En producción, usar ID del usuario autenticado

export const ReportsFeature: React.FC = () => {
  const [state, setState] = useState<ReportFlowState>({
    currentScreen: 'dashboard',
    selectedReportId: undefined,
    reports: [],
    loading: true,
    error: null,
  });

  // Variables para manejar listeners de Firebase
  const unsubscribeRef = React.useRef<(() => void) | null>(null);

  // Inicializar Firebase y cargar reportes
  useEffect(() => {
    const initApp = async () => {
      try {
        // Validar configuración
        const isConfigValid = validateFirebaseConfig();
        if (!isConfigValid) {
          throw new Error(
            'Configuración de Firebase incompleta. Por favor, configura tus credenciales.'
          );
        }

        // Inicializar Firebase
        initializeFirebase();

        // Cargar reportes del técnico
        // En producción, usar el ID del usuario autenticado
        const unsubscribe = listenToTechnicianReports(
          DEFAULT_TECHNICIAN_ID,
          (reports: PestReport[]) => {
            setState((prev) => ({
              ...prev,
              reports,
              loading: false,
              error: null,
            }));
          }
        );

        // Guardar la función para dejar de escuchar
        unsubscribeRef.current = unsubscribe;

        setState((prev) => ({
          ...prev,
          loading: false,
        }));
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Error inicializando la app';
        setState((prev) => ({
          ...prev,
          loading: false,
          error: errorMessage,
        }));
        Alert.alert('Error', errorMessage);
      }
    };

    initApp();

    // Cleanup: dejar de escuchar cuando se desmonta el componente
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  const handleCreateReport = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentScreen: 'createReport',
    }));
  }, []);

  const handleCancelReport = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentScreen: 'dashboard',
    }));
  }, []);

  const handleSaveReport = useCallback((formData: ReportFormData) => {
    setState((prev) => ({ ...prev, loading: true }));

    createReport(formData, DEFAULT_TECHNICIAN_ID)
      .then((reportId) => {
        setState((prev) => ({
          ...prev,
          currentScreen: 'reportDetail',
          selectedReportId: reportId,
          loading: false,
        }));

        Alert.alert(
          'Éxito',
          'El reporte ha sido guardado en Firebase correctamente.',
          [{ text: 'OK' }]
        );
      })
      .catch((error) => {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error.message,
        }));

        Alert.alert(
          'Error',
          `No se pudo guardar el reporte: ${error.message}`,
          [{ text: 'OK' }]
        );
      });
  }, []);

  const handleViewReport = useCallback((reportId: string) => {
    setState((prev) => ({
      ...prev,
      currentScreen: 'reportDetail',
      selectedReportId: reportId,
    }));
  }, []);

  const handleBackToDetail = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentScreen: 'dashboard',
    }));
  }, []);

  const handleEditReport = useCallback(() => {
    if (state.selectedReportId) {
      setState((prev) => ({
        ...prev,
        currentScreen: 'createReport',
      }));
    }
  }, [state.selectedReportId]);

  const handleDeleteReport = useCallback((reportId: string) => {
    Alert.alert(
      'Eliminar Reporte',
      '¿Estás seguro de que deseas eliminar este reporte? Esta acción no se puede deshacer.',
      [
        {
          text: 'Cancelar',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          onPress: () => {
            setState((prev) => ({ ...prev, loading: true }));

            deleteReport(reportId)
              .then(() => {
                setState((prev) => ({
                  ...prev,
                  loading: false,
                  currentScreen: 'dashboard',
                  selectedReportId: undefined,
                }));

                Alert.alert('Éxito', 'El reporte ha sido eliminado correctamente.', [
                  { text: 'OK' },
                ]);
              })
              .catch((error) => {
                setState((prev) => ({
                  ...prev,
                  loading: false,
                  error: error.message,
                }));

                Alert.alert(
                  'Error',
                  `No se pudo eliminar el reporte: ${error.message}`,
                  [{ text: 'OK' }]
                );
              });
          },
          style: 'destructive',
        },
      ]
    );
  }, []);

  const handleSignReport = useCallback(() => {
    if (state.selectedReportId) {
      setState((prev) => ({ ...prev, loading: true }));

      signReport(state.selectedReportId, 'Client Signature Data')
        .then(() => {
          setState((prev) => ({
            ...prev,
            loading: false,
          }));

          Alert.alert(
            'Reporte Firmado',
            'El reporte ha sido firmado correctamente en Firebase.',
            [{ text: 'OK' }]
          );
        })
        .catch((error) => {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: error.message,
          }));

          Alert.alert(
            'Error',
            `No se pudo firmar el reporte: ${error.message}`,
            [{ text: 'OK' }]
          );
        });
    }
  }, [state.selectedReportId]);

  const handleExportPDF = useCallback(() => {
    Alert.alert(
      'Exportar',
      'La generación de PDF está en desarrollo. Pronto podrás descargar tus reportes en formato PDF.',
      [{ text: 'OK' }]
    );
  }, []);

  const currentReport = state.selectedReportId
    ? state.reports.find((r) => r.id === state.selectedReportId)
    : undefined;

  // Pantalla de carga mientras se inicializa Firebase
  if (state.loading && state.currentScreen === 'dashboard') {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={styles.loader}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {state.currentScreen === 'dashboard' && (
        <DashboardScreen
          reports={state.reports}
          loading={state.loading}
          error={state.error}
          onCreateReport={handleCreateReport}
          onViewReport={handleViewReport}
        />
      )}

      {state.currentScreen === 'createReport' && (
        <CreateReportScreen
          onCancel={handleCancelReport}
          onSaveReport={handleSaveReport}
        />
      )}

      {state.currentScreen === 'reportDetail' && currentReport && (
        <ReportDetailScreen
          report={currentReport}
          onEdit={handleEditReport}
          onSign={handleSignReport}
          onDelete={() => handleDeleteReport(state.selectedReportId || '')}
          onExportPDF={handleExportPDF}
          onBack={handleBackToDetail}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.neutral.white,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    marginBottom: theme.spacing.md,
  },
});
