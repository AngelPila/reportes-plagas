/**
 * Tipos de datos para el módulo de reportes
 */

export interface PestReport {
  id: string;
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
  
  // Sección 5: Fotografías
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
