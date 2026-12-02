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
import { getCachedCompany } from './companyService';
import { getCurrentCompanyId, requireCompanyId } from './scope';

const PENDING_REPORTS_KEY = '@reportes_plagas:pending_reports';
const SYNC_STATUS_KEY = '@reportes_plagas:sync_status';

export interface PendingReport {
  id: string;
  data: ReportFormData;
  technicianId: string;
  /** Empresa en la que se creó; se sube ahí aunque cambie la sesión */
  companyId?: string;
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

// Cada reporte pendiente se guarda en su propia entrada (las fotos pesan
// y Android limita ~2 MB por entrada). El índice solo lleva los metadatos.
const PENDING_INDEX_KEY = '@reportes_plagas:pending_index';
const pendingDataKey = (id: string) => `@reportes_plagas:pending:${id}`;

type PendingMeta = Omit<PendingReport, 'data'>;

const readIndex = async (): Promise<PendingMeta[]> => {
  const json = await AsyncStorage.getItem(PENDING_INDEX_KEY);
  return json ? JSON.parse(json) : [];
};

const writeIndex = async (index: PendingMeta[]): Promise<void> => {
  await AsyncStorage.setItem(PENDING_INDEX_KEY, JSON.stringify(index));
  await updateSyncStatus({ pendingCount: index.length });
};

/** Pasa la cola del formato anterior (todo en una entrada) al nuevo */
const migrateLegacyQueue = async (): Promise<void> => {
  const legacy = await AsyncStorage.getItem(PENDING_REPORTS_KEY);
  if (!legacy) return;
  const reports: PendingReport[] = JSON.parse(legacy);
  const index = await readIndex();
  for (const r of reports) {
    await AsyncStorage.setItem(pendingDataKey(r.id), JSON.stringify(r.data));
    index.push({ id: r.id, technicianId: r.technicianId, timestamp: r.timestamp, retryCount: 0 });
  }
  await writeIndex(index);
  await AsyncStorage.removeItem(PENDING_REPORTS_KEY);
};

/**
 * Obtiene todos los reportes pendientes
 */
export const getPendingReports = async (): Promise<PendingReport[]> => {
  try {
    await migrateLegacyQueue();
    const index = await readIndex();
    const reports: PendingReport[] = [];
    for (const meta of index) {
      const json = await AsyncStorage.getItem(pendingDataKey(meta.id));
      if (json) reports.push({ ...meta, data: JSON.parse(json) });
    }
    return reports;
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
  technicianId: string
): Promise<string> => {
  try {
    await migrateLegacyQueue();
    const companyId = requireCompanyId();
    const id = `offline_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    await AsyncStorage.setItem(pendingDataKey(id), JSON.stringify(reportData));
    const index = await readIndex();
    index.push({ id, technicianId, companyId, timestamp: Date.now(), retryCount: 0 });
    await writeIndex(index);
    return id;
  } catch (error) {
    console.error('❌ Error guardando reporte offline:', error);
    throw new Error('No se pudo guardar el reporte en el teléfono');
  }
};

/**
 * Elimina un reporte pendiente de la cola
 */
const removePendingReport = async (reportId: string): Promise<void> => {
  const index = await readIndex();
  await writeIndex(index.filter((r) => r.id !== reportId));
  await AsyncStorage.removeItem(pendingDataKey(reportId));
};

/**
 * Incrementa el contador de reintentos de un reporte
 */
const incrementRetryCount = async (reportId: string): Promise<void> => {
  const index = await readIndex();
  const item = index.find((r) => r.id === reportId);
  if (item) {
    item.retryCount += 1;
    await writeIndex(index);
  }
};

/**
 * Intenta sincronizar un reporte pendiente
 */
const syncSingleReport = async (report: PendingReport): Promise<boolean> => {
  try {
    const companyId = report.companyId ?? getCurrentCompanyId();
    if (!companyId) return false;
    const { reportPrefix } = await getCachedCompany();
    await createReport(report.data, report.technicianId, reportPrefix, companyId);
    await removePendingReport(report.id);
    return true;
  } catch (error) {
    console.error(`❌ Error sincronizando reporte ${report.id}:`, error);
    await incrementRetryCount(report.id);
    return false;
  }
};

let syncInProgress: Promise<{ synced: number; failed: number; total: number }> | null = null;

/**
 * Sincroniza todos los reportes pendientes. Si ya hay una sincronización
 * en curso, espera esa misma (evita subir un reporte dos veces).
 */
export const syncPendingReports = (): Promise<{
  synced: number;
  failed: number;
  total: number;
}> => {
  if (!syncInProgress) {
    syncInProgress = doSync().finally(() => {
      syncInProgress = null;
    });
  }
  return syncInProgress;
};

const doSync = async (): Promise<{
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
  const index = await readIndex();
  await AsyncStorage.multiRemove(index.map((r) => pendingDataKey(r.id)));
  await writeIndex([]);
};

/**
 * Intenta crear un reporte (online o offline automáticamente)
 */
export const createReportWithOfflineSupport = async (
  reportData: ReportFormData,
  technicianId: string
): Promise<{ id: string; isOffline: boolean }> => {
  const isConnected = await checkConnection();

  if (isConnected) {
    try {
      const { reportPrefix } = await getCachedCompany();
      const id = await createReport(reportData, technicianId, reportPrefix);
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
