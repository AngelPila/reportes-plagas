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
