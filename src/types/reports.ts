/**
 * Tipos de datos para el módulo de reportes
 */

export interface PestReport {
  id: string;
  /** Número correlativo legible, ej. CP-2026-0001. Se asigna al subir el reporte. */
  reportNumber?: string;
  clientName: string;
  clientCedula?: string;
  clientContact: string;
  property: string;
  propertyAddress: string;
  
  // Detalles del servicio
  serviceDate: string;
  serviceType: string;
  technicianName: string;
  
  // Productos utilizados
  productsUsed: Product[];
  
  // Observaciones
  observations: string;
  recommendations: string;
  
  // Fotografías
  photos: string[];
  
  // Firma
  clientSignature?: string;
  technicianSignature?: string;
  
  // Estado y timestamps
  status: 'draft' | 'completed' | 'signed';
  signedAt?: string;
  technicianId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  name: string;
  activeIngredient: string;
  dosage: string;
  applicationArea: string;
  /** Registro sanitario / registro del producto (Agrocalidad, ARCSA) */
  sanitaryRegistration?: string;
  /** Lote del producto usado en este servicio */
  batch?: string;
  /** Cantidad aplicada en este servicio, ej. "500 ml" */
  quantityApplied?: string;
}

/**
 * Producto en Firebase con metadata
 */
export interface ProductDocument {
  id: string;
  name: string;
  activeIngredient: string;
  dosage: string;
  applicationArea: string;
  sanitaryRegistration?: string;
  // Metadata
  usageCount: number; // Cuántas veces se ha usado
  createdAt: string;
  updatedAt: string;
}

export interface ReportFormData {
  // Sección 1: Datos del Cliente
  clientName: string;
  clientCedula: string;
  clientContact: string;
  property: string;
  propertyAddress: string;
  
  // Sección 2: Detalles del Servicio
  serviceDate: string;
  serviceType: string;
  technicianName: string;
  
  // Sección 3: Productos Utilizados
  productsUsed: Product[];
  
  // Sección 4: Observaciones
  observations: string;
  recommendations: string;
  
  // Sección 5: Fotografías (data URLs JPEG comprimidas, máximo 4)
  photos: string[];
}

/**
 * Datos de la empresa que aparecen en el PDF (settings/company)
 */
export interface CompanyInfo {
  name: string;
  ruc: string;
  address: string;
  phone: string;
  email: string;
  /** Permiso de funcionamiento u otro registro que deba ir en el reporte */
  license: string;
  /** Logo como data URL (PNG/JPEG pequeño) */
  logo: string;
  /** Prefijo del número de reporte, ej. "CP" */
  reportPrefix: string;
  updatedAt?: string;
}

export interface Client {
  name: string;
  cedula: string;
  contact: string;
  property?: string;
  propertyAddress?: string;
}

export interface ClientDocument extends Client {
  id: string;
  createdAt: string;
  updatedAt: string;
}
