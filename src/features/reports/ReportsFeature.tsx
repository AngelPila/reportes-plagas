import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, BackHandler } from 'react-native';
import {
  DashboardScreen,
  CreateReportScreen,
  ReportDetailScreen,
  SignatureScreen,
  CompanyScreen,
} from '../../screens';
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
  listenToAllReports,
  signOut,
  setupAutoSync,
  createReportWithOfflineSupport,
  descargarPDFReporte,
  checkConnection,
  getSyncStatus,
  syncPendingReports,
  getCompany,
} from '../../services';
import type { UserProfile } from '../../services';

type AppScreen = 'dashboard' | 'createReport' | 'reportDetail' | 'sign' | 'company';

interface ReportFlowState {
  currentScreen: AppScreen;
  selectedReportId?: string;
  isEditing: boolean;
  reports: PestReport[];
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  pendingReportsCount: number;
  refreshing: boolean;
  saving: boolean;
}

interface ReportsFeatureProps {
  profile: UserProfile;
}

export const ReportsFeature: React.FC<ReportsFeatureProps> = ({ profile }) => {
  const isAdmin = profile.role === 'admin';
  const [state, setState] = useState<ReportFlowState>({
    currentScreen: 'dashboard',
    selectedReportId: undefined,
    isEditing: false,
    reports: [],
    loading: true,
    error: null,
    isOnline: true,
    pendingReportsCount: 0,
    refreshing: false,
    saving: false,
  });

  // Variables para manejar listeners de Firebase y sincronización offline
  const unsubscribeRef = React.useRef<(() => void) | null>(null);
  const unsubscribeAutoSyncRef = React.useRef<(() => void) | null>(null);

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

        // Guardar en el teléfono los datos de la empresa (para PDF y numeración sin internet)
        getCompany().catch(() => undefined);

        // El admin ve todos los reportes; el técnico solo los suyos
        const onReports = (reports: PestReport[]) => {
          setState((prev) => ({
            ...prev,
            reports,
            loading: false,
            error: null,
          }));
        };
        const onError = (error: Error) => {
          console.error('Error escuchando reportes:', error);
          setState((prev) => ({
            ...prev,
            loading: false,
            error: 'No se pudieron cargar los reportes.',
          }));
        };
        const unsubscribe = isAdmin
          ? listenToAllReports(onReports, onError)
          : listenToTechnicianReports(profile.uid, onReports, onError);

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

    // Configurar sincronización automática cuando vuelva la conexión
    const unsubscribeAutoSync = setupAutoSync();
    unsubscribeAutoSyncRef.current = unsubscribeAutoSync;

    // Verificar estado de conexión inicialmente
    checkConnection().then((isConnected) => {
      setState((prev) => ({ ...prev, isOnline: isConnected }));
    });

    // Verificar reportes pendientes
    getSyncStatus().then((status) => {
      setState((prev) => ({ ...prev, pendingReportsCount: status.pendingCount }));
    });

    // Cleanup: dejar de escuchar cuando se desmonta el componente
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      if (unsubscribeAutoSyncRef.current) {
        unsubscribeAutoSyncRef.current();
      }
    };
  }, [profile.uid, isAdmin]);

  /**
   * 📱 Manejar botón "Atrás" de Android (hardware back button)
   * 
   * Comportamiento:
   * - Desde createReport o reportDetail → Vuelve al dashboard
   * - Desde dashboard → Muestra confirmación para salir de la app
   */
  useEffect(() => {
    const backAction = () => {
      // Si no está en el dashboard, volver al dashboard
      if (state.currentScreen !== 'dashboard') {
        setState((prev) => ({
          ...prev,
          currentScreen: 'dashboard',
          selectedReportId: undefined,
        }));
        return true; // Previene el comportamiento por defecto (salir de la app)
      }

      // Si está en el dashboard, confirmar salida
      Alert.alert(
        'Salir',
        '¿Deseas salir de la aplicación?',
        [
          {
            text: 'Cancelar',
            onPress: () => null,
            style: 'cancel',
          },
          {
            text: 'Salir',
            onPress: () => BackHandler.exitApp(),
          },
        ],
        { cancelable: false }
      );
      return true; // Previene salir inmediatamente
    };

    // Agregar listener del botón atrás
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    // Cleanup: remover listener
    return () => backHandler.remove();
  }, [state.currentScreen]); // Re-ejecutar cuando cambia la pantalla

  /**
   * 🔄 Maneja el pull-to-refresh en el Dashboard
   * Sincroniza reportes pendientes y actualiza el estado
   */
  const handleRefresh = useCallback(async () => {
    setState((prev) => ({ ...prev, refreshing: true }));

    try {
      // Verificar conexión
      const isConnected = await checkConnection();
      
      // Sincronizar reportes pendientes si hay conexión
      if (isConnected) {
        await syncPendingReports();
      }
      
      // Actualizar estado de conexión y contador de pendientes
      const status = await getSyncStatus();
      setState((prev) => ({
        ...prev,
        isOnline: isConnected,
        pendingReportsCount: status.pendingCount,
        refreshing: false,
      }));
    } catch (error) {
      console.error('Error en refresh:', error);
      setState((prev) => ({ ...prev, refreshing: false }));
    }
  }, []);

  const handleCreateReport = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentScreen: 'createReport',
      isEditing: false,
      selectedReportId: undefined,
    }));
  }, []);

  const handleCancelReport = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentScreen: prev.isEditing ? 'reportDetail' : 'dashboard',
      isEditing: false,
    }));
  }, []);

  const handleSaveReport = useCallback(async (formData: ReportFormData, reportId?: string) => {
    setState((prev) => ({ ...prev, loading: true }));

    try {
      if (reportId) {
        // Modo edición: actualizar reporte existente
        await updateReport(reportId, formData);
        
        setState((prev) => ({
          ...prev,
          currentScreen: 'reportDetail',
          isEditing: false,
          loading: false,
        }));

        Alert.alert(
          '✅ Actualizado',
          'El reporte ha sido actualizado correctamente.',
          [{ text: 'OK' }]
        );
      } else {
        // Modo creación: crear nuevo reporte
        const { id, isOffline } = await createReportWithOfflineSupport(formData, profile.uid);
        
        setState((prev) => ({
          ...prev,
          currentScreen: 'dashboard',
          selectedReportId: undefined,
          isEditing: false,
          loading: false,
        }));

        if (isOffline) {
          Alert.alert(
            '📴 Guardado Offline',
            'No hay conexión a internet. El reporte se ha guardado localmente y se sincronizará automáticamente cuando vuelva la conexión.',
            [{ text: 'Entendido' }]
          );
          // Actualizar contador de pendientes
          const status = await getSyncStatus();
          setState((prev) => ({ ...prev, pendingReportsCount: status.pendingCount }));
        } else {
          Alert.alert(
            '✅ Éxito',
            'El reporte ha sido guardado en Firebase correctamente.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error: any) {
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
    }
  }, [profile.uid]);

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
        isEditing: true,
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
    if (!state.selectedReportId) return;
    checkConnection().then((online) => {
      if (!online) {
        Alert.alert(
          'Sin conexión',
          'Para firmar y cerrar el reporte necesitas internet. Vuelve a intentarlo cuando tengas señal.'
        );
        return;
      }
      setState((prev) => ({ ...prev, currentScreen: 'sign' }));
    });
  }, [state.selectedReportId]);

  const handleSignatureComplete = useCallback(
    async (signatures: { technicianSignature: string; clientSignature: string }) => {
      if (!state.selectedReportId) return;
      setState((prev) => ({ ...prev, saving: true }));
      try {
        await signReport(state.selectedReportId, signatures);
        setState((prev) => ({ ...prev, saving: false, currentScreen: 'reportDetail' }));
        Alert.alert('Reporte firmado', 'El reporte quedó firmado y cerrado.');
      } catch (error: any) {
        setState((prev) => ({ ...prev, saving: false }));
        Alert.alert('Error', `No se pudo firmar el reporte: ${error.message}`);
      }
    },
    [state.selectedReportId]
  );

  const handleSignOut = useCallback(async () => {
    const status = await getSyncStatus();
    const warning =
      status.pendingCount > 0
        ? `Tienes ${status.pendingCount} reporte(s) sin subir. Si sales ahora no se subirán hasta que vuelvas a entrar con esta cuenta.`
        : '¿Quieres cerrar sesión?';
    Alert.alert('Cerrar sesión', warning, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => signOut() },
    ]);
  }, []);

  const handleExportPDF = useCallback(async () => {
    const reportToExport = state.selectedReportId
      ? state.reports.find((r) => r.id === state.selectedReportId)
      : undefined;

    if (!reportToExport) {
      Alert.alert(
        'Exportar PDF',
        'No se encontró el reporte para exportar.',
        [{ text: 'OK' }]
      );
      return;
    }

    await descargarPDFReporte(reportToExport);
  }, [state.selectedReportId, state.reports]);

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
          isOnline={state.isOnline}
          pendingReportsCount={state.pendingReportsCount}
          refreshing={state.refreshing}
          onRefresh={handleRefresh}
          onCreateReport={handleCreateReport}
          onViewReport={handleViewReport}
          userName={profile.name}
          isAdmin={isAdmin}
          onSignOut={handleSignOut}
          onOpenCompany={() => setState((prev) => ({ ...prev, currentScreen: 'company' }))}
        />
      )}

      {state.currentScreen === 'createReport' && (
        <CreateReportScreen
          onCancel={handleCancelReport}
          onSaveReport={handleSaveReport}
          initialReport={state.isEditing ? currentReport : undefined}
          defaultTechnicianName={profile.name}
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
          canDelete={isAdmin || currentReport.status !== 'signed'}
        />
      )}

      {state.currentScreen === 'company' && isAdmin && (
        <CompanyScreen
          onBack={() => setState((prev) => ({ ...prev, currentScreen: 'dashboard' }))}
        />
      )}

      {state.currentScreen === 'sign' && currentReport && (
        <SignatureScreen
          technicianName={currentReport.technicianName}
          clientName={currentReport.clientName}
          saving={state.saving}
          onCancel={() => setState((prev) => ({ ...prev, currentScreen: 'reportDetail' }))}
          onComplete={handleSignatureComplete}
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
