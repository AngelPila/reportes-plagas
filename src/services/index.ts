export {
  initializeFirebase,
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
  searchClientsByCedula,
  createClient,
  clearClientsCache,
} from './clientsService';
