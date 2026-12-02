/**
 * Modelo de datos multiempresa.
 *
 * Firestore:
 *   users/{uid}                          perfil + empresa + rol
 *   invites/{code}                       invitación para sumarse a una empresa
 *   companies/{companyId}                datos de la empresa (PDF, numeración)
 *   companies/{companyId}/clients/{id}   clientes de la empresa
 *   companies/{companyId}/sites/{id}     locales de cada cliente (clientId)
 *   companies/{companyId}/stations/{id}  estaciones de cada local (clientId, siteId)
 *   companies/{companyId}/products/{id}  catálogo de productos
 *
 * Las colecciones van "planas" bajo la empresa y se relacionan por id
 * (clientId, siteId). Así las consultas y las reglas son simples:
 * "estaciones de este local" = where('siteId', '==', id).
 */

export type Role = 'owner' | 'admin' | 'technician';

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Dueño',
  admin: 'Administrador',
  technician: 'Técnico',
};

export const isManager = (role?: Role | null) => role === 'owner' || role === 'admin';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  companyId: string | null;
  role: Role | null;
  active?: boolean;
}

export interface Company {
  id: string;
  name: string;
  ruc: string;
  address: string;
  phone: string;
  email: string;
  /** Permiso de funcionamiento u otro registro que deba ir en el PDF */
  license: string;
  /** Logo como data URL PNG pequeño */
  logo: string;
  /** Prefijo del número de reporte, ej. "CP" */
  reportPrefix: string;
  ownerUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invite {
  code: string;
  companyId: string;
  companyName: string;
  email: string;
  role: Exclude<Role, 'owner'>;
  createdBy: string;
  createdAt: string;
  usedBy: string | null;
  usedAt: string | null;
}

export interface Client {
  id: string;
  name: string;
  /** Cédula o RUC */
  taxId: string;
  contactName: string;
  phone: string;
  /** Correo donde se envían los reportes */
  email: string;
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type VisitFrequency = 'weekly' | 'biweekly' | 'monthly' | 'bimonthly' | 'quarterly' | 'on_demand';

export interface Site {
  id: string;
  clientId: string;
  name: string;
  address: string;
  city: string;
  frequency: VisitFrequency;
  notes: string;
  active: boolean;
  /** Último número de estación usado; los códigos nunca se reutilizan */
  lastStationNumber: number;
  createdAt: string;
  updatedAt: string;
}

export type StationType =
  | 'bait_station'
  | 'snap_trap'
  | 'glue_board'
  | 'live_trap'
  | 'light_trap'
  | 'pheromone_trap'
  | 'other';

export type StationZone = 'exterior' | 'perimeter' | 'interior' | 'production' | 'storage' | 'other';

export interface Station {
  id: string;
  clientId: string;
  siteId: string;
  /** Código visible y en la etiqueta QR, ej. E-001 */
  code: string;
  type: StationType;
  zone: StationZone;
  /** Dónde está, en palabras: "puerta norte, junto al medidor" */
  location: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  activeIngredient: string;
  sanitaryRegistration: string;
  defaultDosage: string;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Datos que se crean/editan (sin id ni fechas) */
export type Draft<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;
