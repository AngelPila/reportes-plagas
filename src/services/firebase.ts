/**
 * Servicio Firebase para reportes
 * 
 * Maneja todas las operaciones CRUD con Firebase:
 * - Crear reportes
 * - Leer reportes
 * - Actualizar reportes
 * - Eliminar reportes
 * - Sincronización en tiempo real (opcional)
 */

import {
  initializeApp,
  getApps,
  getApp,
  FirebaseApp,
} from 'firebase/app';
import {
  getFirestore,
  Firestore,
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { firebaseConfig } from './firebase.config';
import { PestReport, ReportFormData } from '../types/reports';

// Singleton de Firebase
let firebaseApp: FirebaseApp | null = null;
let db: Firestore | null = null;

/**
 * Devuelve la app de Firebase (la crea una sola vez)
 */
export const getFirebaseApp = (): FirebaseApp => {
  if (!firebaseApp) {
    firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  }
  return firebaseApp;
};

/**
 * Inicializa Firestore (se ejecuta una sola vez)
 */
export const initializeFirebase = (): Firestore => {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db;
};

/**
 * Obtiene la instancia de Firestore
 */
export const getDb = (): Firestore => {
  if (!db) {
    return initializeFirebase();
  }
  return db;
};

/**
 * Crea un nuevo reporte en Firestore
 * @param reportData - Datos del formulario del reporte
 * @param technicianId - ID del técnico (para filtros futuros)
 * @returns ID del documento creado
 */
export const createReport = async (
  reportData: ReportFormData,
  technicianId: string
): Promise<string> => {
  try {
    const db = getDb();
    const reportsCollection = collection(db, 'reports');

    const documentData: any = {
      ...reportData,
      status: 'draft' as const,
      technicianId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Remover campos undefined - Firebase no acepta undefined
    Object.keys(documentData).forEach((key) => {
      if (documentData[key] === undefined) {
        delete documentData[key];
      }
    });

    const docRef = await addDoc(reportsCollection, documentData);

    console.log(`✅ Reporte creado: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error creando reporte:', error);
    throw new Error(
      error instanceof Error
        ? error.message
        : 'Error desconocido al crear reporte'
    );
  }
};

/**
 * Obtiene un reporte específico por ID
 * @param reportId - ID del reporte
 * @returns Datos del reporte
 */
export const getReportById = async (reportId: string): Promise<PestReport> => {
  try {
    const db = getDb();
    const docRef = doc(db, 'reports', reportId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error(`Reporte con ID ${reportId} no encontrado`);
    }

    return {
      id: reportId,
      ...docSnap.data(),
    } as PestReport;
  } catch (error) {
    console.error('❌ Error obteniendo reporte:', error);
    throw error;
  }
};

/**
 * Obtiene todos los reportes de un técnico
 * @param technicianId - ID del técnico
 * @returns Array de reportes
 */
export const getReportsByTechnician = async (
  technicianId: string
): Promise<PestReport[]> => {
  try {
    const db = getDb();
    const reportsCollection = collection(db, 'reports');
    // Sin orderBy para evitar requerir índice compuesto
    const q = query(
      reportsCollection,
      where('technicianId', '==', technicianId)
    );

    const querySnapshot = await getDocs(q);
    const reports: PestReport[] = [];

    querySnapshot.forEach((doc) => {
      reports.push({
        id: doc.id,
        ...doc.data(),
      } as PestReport);
    });

    // Ordenar en JavaScript en lugar de Firestore
    reports.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // descendente
    });

    return reports;
  } catch (error) {
    console.error('❌ Error obteniendo reportes:', error);
    throw error;
  }
};

/**
 * Obtiene todos los reportes (admin)
 * @returns Array de todos los reportes
 */
export const getAllReports = async (): Promise<PestReport[]> => {
  try {
    const db = getDb();
    const reportsCollection = collection(db, 'reports');
    // Sin orderBy para evitar requerir índice
    const q = query(reportsCollection);

    const querySnapshot = await getDocs(q);
    const reports: PestReport[] = [];

    querySnapshot.forEach((doc) => {
      reports.push({
        id: doc.id,
        ...doc.data(),
      } as PestReport);
    });

    // Ordenar en JavaScript
    reports.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // descendente
    });

    return reports;
  } catch (error) {
    console.error('❌ Error obteniendo todos los reportes:', error);
    throw error;
  }
};

/**
 * Actualiza un reporte existente
 * @param reportId - ID del reporte
 * @param updateData - Datos a actualizar
 */
export const updateReport = async (
  reportId: string,
  updateData: Partial<PestReport>
): Promise<void> => {
  try {
    const db = getDb();
    const docRef = doc(db, 'reports', reportId);

    const dataToUpdate: any = {
      ...updateData,
      updatedAt: new Date().toISOString(),
    };

    // Remover campos undefined - Firebase no acepta undefined
    Object.keys(dataToUpdate).forEach((key) => {
      if (dataToUpdate[key] === undefined) {
        delete dataToUpdate[key];
      }
    });

    await updateDoc(docRef, dataToUpdate as DocumentData);
    console.log(`✅ Reporte actualizado: ${reportId}`);
  } catch (error) {
    console.error('❌ Error actualizando reporte:', error);
    throw error;
  }
};

/**
 * Firma un reporte: guarda las firmas (imágenes PNG en base64) y lo bloquea.
 * Una vez firmado, las reglas de Firestore impiden editarlo.
 */
export const signReport = async (
  reportId: string,
  signatures: { technicianSignature: string; clientSignature: string }
): Promise<void> => {
  const db = getDb();
  const now = new Date().toISOString();
  await updateDoc(doc(db, 'reports', reportId), {
    technicianSignature: signatures.technicianSignature,
    clientSignature: signatures.clientSignature,
    status: 'signed',
    signedAt: now,
    updatedAt: now,
  });
};

/**
 * Elimina un reporte
 * @param reportId - ID del reporte
 */
export const deleteReport = async (reportId: string): Promise<void> => {
  try {
    const db = getDb();
    const docRef = doc(db, 'reports', reportId);
    await deleteDoc(docRef);
    console.log(`✅ Reporte eliminado: ${reportId}`);
  } catch (error) {
    console.error('❌ Error eliminando reporte:', error);
    throw error;
  }
};

/**
 * Escucha cambios en tiempo real de un reporte
 * @param reportId - ID del reporte
 * @param callback - Función a ejecutar cuando cambia el reporte
 * @returns Función para dejar de escuchar
 */
export const listenToReport = (
  reportId: string,
  callback: (report: PestReport) => void
): (() => void) => {
  const db = getDb();
  const docRef = doc(db, 'reports', reportId);

  const unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback({
        id: reportId,
        ...docSnap.data(),
      } as PestReport);
    }
  });

  return unsubscribe;
};

/**
 * Escucha cambios en tiempo real de reportes de un técnico
 * @param technicianId - ID del técnico
 * @param callback - Función a ejecutar cuando cambian los reportes
 * @returns Función para dejar de escuchar
 */
export const listenToTechnicianReports = (
  technicianId: string,
  callback: (reports: PestReport[]) => void,
  onError?: (error: Error) => void
): (() => void) => {
  const db = getDb();
  const reportsCollection = collection(db, 'reports');
  // Sin orderBy para evitar requerir índice compuesto
  const q = query(
    reportsCollection,
    where('technicianId', '==', technicianId)
  );

  const unsubscribe = onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
    const reports: PestReport[] = [];
    querySnapshot.forEach((doc) => {
      reports.push({
        id: doc.id,
        ...doc.data(),
      } as PestReport);
    });

    // Ordenar en JavaScript en lugar de Firestore
    reports.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // descendente
    });

    callback(reports);
  }, onError);

  return unsubscribe;
};

/**
 * Escucha todos los reportes (solo administradores)
 */
export const listenToAllReports = (
  callback: (reports: PestReport[]) => void,
  onError?: (error: Error) => void
): (() => void) => {
  const db = getDb();
  return onSnapshot(
    collection(db, 'reports'),
    (querySnapshot) => {
      const reports = querySnapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() } as PestReport)
      );
      reports.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      callback(reports);
    },
    onError
  );
};

/**
 * Valida que la configuración de Firebase sea válida
 */
export const validateFirebaseConfig = (): boolean => {
  const config = firebaseConfig;
  const requiredFields = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'appId',
  ];

  for (const field of requiredFields) {
    const value = config[field as keyof typeof config];
    if (!value || value === `TU_${field.toUpperCase()}_AQUI`) {
      console.warn(`⚠️  Campo de Firebase no configurado: ${field}`);
      return false;
    }
  }

  return true;
};
