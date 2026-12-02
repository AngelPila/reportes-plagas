export {
  initializeFirebase,
  getFirebaseApp,
  getDb,
  createReport,
  getReportById,
  getReportsByTechnician,
  getAllReports,
  updateReport,
  signReport,
  deleteReport,
  listenToReport,
  listenToTechnicianReports,
  listenToAllReports,
  validateFirebaseConfig,
} from './firebase';

export { firebaseConfig } from './firebase.config';

export {
  generarPDFReporte,
  descargarPDFReporte,
  compartirPDF,
  previsualizarPDF,
} from './pdfService';

export {
  checkConnection,
  getSyncStatus,
  getPendingReports,
  savePendingReport,
  syncPendingReports,
  setupAutoSync,
  clearPendingReports,
  createReportWithOfflineSupport,
} from './offlineSync';

export {
  getAllProducts,
  searchProducts,
  createProduct,
  findProductByName,
  getOrCreateProduct,
  incrementProductUsage,
  clearProductsCache,
} from './productsService';

export {
  getAllClients,
  findClientByCedula,
  createClient,
  clearClientsCache,
} from './clientsService';

export {
  getFirebaseAuth,
  loadProfile,
  subscribeToAuth,
  signIn,
  signOut,
  resetPassword,
} from './auth';
export type { UserProfile, UserRole } from './auth';

export {
  getCompany,
  getCachedCompany,
  saveCompany,
  EMPTY_COMPANY,
} from './companyService';
