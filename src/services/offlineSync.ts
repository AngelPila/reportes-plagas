/**
 * Servicio de Sincronización Offline
 * 
 * Maneja el almacenamiento local de reportes cuando no hay conexión
 * y sincroniza automáticamente cuando la conexión vuelve.
 * 
 * Compatible con Expo Go usando expo-network
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { ReportFormData } from '../types/reports';
import { createReport } from './firebase';

const PENDING_REPORTS_KEY = '@reportes_plagas:pending_reports';
const SYNC_STATUS_KEY = '@reportes_plagas:sync_status';

export interface PendingReport {
  id: string;
  data: ReportFormData;
  technicianId: string;
  timestamp: number;
  retryCount: number;
}

export interface SyncStatus {
  lastSyncTime: number | null;
  pendingCount: number;
  isSyncing: boolean;
}

/**
 * Verifica si hay conexión a internet
 * Compatible con Expo Go
 */
export const checkConnection = async (): Promise<boolean> => {
  try {
    const networkState = await Network.getNetworkStateAsync();
    return networkState.isConnected === true && networkState.isInternetReachable === true;
  } catch (error) {
    console.error('Error verificando conexión:', error);
    return false;
  }
};

/**
 * Obtiene el estado de sincronización actual
 */
export const getSyncStatus = async (): Promise<SyncStatus> => {
  try {
    const statusJson = await AsyncStorage.getItem(SYNC_STATUS_KEY);
    if (statusJson) {
      return JSON.parse(statusJson);
    }
    return {
      lastSyncTime: null,
      pendingCount: 0,
      isSyncing: false,
    };
  } catch (error) {
    console.error('Error obteniendo estado de sincronización:', error);
    return {
      lastSyncTime: null,
      pendingCount: 0,
      isSyncing: false,
    };
  }
};

/**
 * Actualiza el estado de sincronización
 */
const updateSyncStatus = async (status: Partial<SyncStatus>): Promise<void> => {
  try {
    const currentStatus = await getSyncStatus();
    const newStatus = { ...currentStatus, ...status };
    await AsyncStorage.setItem(SYNC_STATUS_KEY, JSON.stringify(newStatus));
  } catch (error) {
    console.error('Error actualizando estado de sincronización:', error);
  }
};

/**
 * Obtiene todos los reportes pendientes
 */
export const getPendingReports = async (): Promise<PendingReport[]> => {
  try {
    const reportsJson = await AsyncStorage.getItem(PENDING_REPORTS_KEY);
    if (reportsJson) {
      return JSON.parse(reportsJson);
    }
    return [];
  } catch (error) {
    console.error('Error obteniendo reportes pendientes:', error);
    return [];
  }
};

/**
 * Guarda un reporte para sincronizarlo más tarde
 */
export const savePendingReport = async (
  reportData: ReportFormData,
  technicianId: string = 'anonymous'
): Promise<string> => {
  try {
    const pendingReports = await getPendingReports();
    
    const newReport: PendingReport = {
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      data: reportData,
      technicianId,
      timestamp: Date.now(),
      retryCount: 0,
    };

    pendingReports.push(newReport);
    await AsyncStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(pendingReports));
    
    await updateSyncStatus({
      pendingCount: pendingReports.length,
    });

    console.log('✅ Reporte guardado offline:', newReport.id);
    return newReport.id;
  } catch (error) {
    console.error('❌ Error guardando reporte offline:', error);
    throw new Error('No se pudo guardar el reporte offline');
  }
};

/**
 * Elimina un reporte pendiente de la cola
 */
const removePendingReport = async (reportId: string): Promise<void> => {
  try {
    const pendingReports = await getPendingReports();
    const filteredReports = pendingReports.filter(r => r.id !== reportId);
    await AsyncStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(filteredReports));
    
    await updateSyncStatus({
      pendingCount: filteredReports.length,
    });
  } catch (error) {
    console.error('Error eliminando reporte pendiente:', error);
  }
};

/**
 * Incrementa el contador de reintentos de un reporte
 */
const incrementRetryCount = async (reportId: string): Promise<void> => {
  try {
    const pendingReports = await getPendingReports();
    const reportIndex = pendingReports.findIndex(r => r.id === reportId);
    
    if (reportIndex !== -1) {
      pendingReports[reportIndex].retryCount += 1;
      await AsyncStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(pendingReports));
    }
  } catch (error) {
    console.error('Error incrementando contador de reintentos:', error);
  }
};

/**
 * Intenta sincronizar un reporte pendiente
 */
const syncSingleReport = async (report: PendingReport): Promise<boolean> => {
  const MAX_RETRIES = 3;
  
  try {
    if (report.retryCount >= MAX_RETRIES) {
      console.warn(`⚠️ Reporte ${report.id} ha alcanzado el máximo de reintentos`);
      return false;
    }

    const firebaseId = await createReport(report.data, report.technicianId);
    console.log(`✅ Reporte sincronizado: ${report.id} → Firebase ID: ${firebaseId}`);
    await removePendingReport(report.id);
    return true;
  } catch (error) {
    console.error(`❌ Error sincronizando reporte ${report.id}:`, error);
    await incrementRetryCount(report.id);
    return false;
  }
};

/**
 * Sincroniza todos los reportes pendientes
 */
export const syncPendingReports = async (): Promise<{
  synced: number;
  failed: number;
  total: number;
}> => {
  const isConnected = await checkConnection();
  
  if (!isConnected) {
    console.log('⚠️ No hay conexión, sincronización cancelada');
    return { synced: 0, failed: 0, total: 0 };
  }

  const pendingReports = await getPendingReports();
  
  if (pendingReports.length === 0) {
    console.log('✅ No hay reportes pendientes para sincronizar');
    return { synced: 0, failed: 0, total: 0 };
  }

  await updateSyncStatus({ isSyncing: true });

  let synced = 0;
  let failed = 0;

  console.log(`🔄 Sincronizando ${pendingReports.length} reportes pendientes...`);

  // Sincronizar reportes secuencialmente para evitar sobrecarga
  for (const report of pendingReports) {
    const success = await syncSingleReport(report);
    if (success) {
      synced++;
    } else {
      failed++;
    }
  }

  await updateSyncStatus({
    isSyncing: false,
    lastSyncTime: Date.now(),
  });

  console.log(`✅ Sincronización completada: ${synced} exitosos, ${failed} fallidos`);

  return {
    synced,
    failed,
    total: pendingReports.length,
  };
};

/**
 * Configura un listener que sincroniza automáticamente cuando vuelve la conexión
 * Compatible con Expo Go - usa polling cada 30 segundos
 */
export const setupAutoSync = (): (() => void) => {
  let intervalId: ReturnType<typeof setInterval> | null = null;
  let wasOffline = false;

  const checkAndSync = async () => {
    const isConnected = await checkConnection();
    
    if (isConnected && wasOffline) {
      console.log('🌐 Conexión detectada, iniciando sincronización...');
      syncPendingReports().catch(error => {
        console.error('Error en sincronización automática:', error);
      });
      wasOffline = false;
    } else if (!isConnected) {
      wasOffline = true;
      console.log('📡 Sin conexión a internet');
    }
  };

  // Verificar cada 30 segundos
  intervalId = setInterval(checkAndSync, 30000);
  
  // Verificar inmediatamente
  checkAndSync();

  // Retornar función para cancelar el intervalo
  return () => {
    if (intervalId) {
      clearInterval(intervalId);
    }
  };
};

/**
 * Limpia todos los reportes pendientes (usar con precaución)
 */
export const clearPendingReports = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(PENDING_REPORTS_KEY);
    await updateSyncStatus({
      pendingCount: 0,
    });
    console.log('✅ Reportes pendientes eliminados');
  } catch (error) {
    console.error('Error limpiando reportes pendientes:', error);
  }
};

/**
 * Intenta crear un reporte (online o offline automáticamente)
 */
export const createReportWithOfflineSupport = async (
  reportData: ReportFormData,
  technicianId: string = 'anonymous'
): Promise<{ id: string; isOffline: boolean }> => {
  const isConnected = await checkConnection();

  if (isConnected) {
    try {
      const id = await createReport(reportData, technicianId);
      return { id, isOffline: false };
    } catch (error) {
      console.warn('Error creando reporte online, guardando offline:', error);
      const id = await savePendingReport(reportData, technicianId);
      return { id, isOffline: true };
    }
  } else {
    const id = await savePendingReport(reportData, technicianId);
    return { id, isOffline: true };
  }
};
