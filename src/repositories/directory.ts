/**
 * Clientes y locales activos de la empresa, para elegirlos al llenar un
 * reporte. Se guarda una copia en el teléfono: sin internet se usa la última.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDocs, query, where } from 'firebase/firestore';
import { Client, Site } from '../domain/model';
import { Db, defaultDb, companyCol, byText } from './base';

export interface Directory {
  clients: Client[];
  sites: Site[];
}

export const EMPTY_DIRECTORY: Directory = { clients: [], sites: [] };

const cacheKey = (companyId: string) => `@reportes_plagas:directory:${companyId}`;

export const getCachedDirectory = async (companyId: string): Promise<Directory> => {
  try {
    const json = await AsyncStorage.getItem(cacheKey(companyId));
    return json ? (JSON.parse(json) as Directory) : EMPTY_DIRECTORY;
  } catch {
    return EMPTY_DIRECTORY;
  }
};

export const fetchDirectory = async (companyId: string, db: Db = defaultDb()): Promise<Directory> => {
  const active = where('active', '==', true);
  const [c, s] = await Promise.all([
    getDocs(query(companyCol(db, companyId, 'clients'), active)),
    getDocs(query(companyCol(db, companyId, 'sites'), active)),
  ]);
  const dir: Directory = {
    clients: c.docs.map((d) => ({ ...(d.data() as Client), id: d.id })).sort(byText((x) => x.name)),
    sites: s.docs.map((d) => ({ ...(d.data() as Site), id: d.id })).sort(byText((x) => x.name)),
  };
  await AsyncStorage.setItem(cacheKey(companyId), JSON.stringify(dir)).catch(() => undefined);
  return dir;
};

/** Datos del cliente y del local tal como quedan escritos en el reporte */
export const clientFields = (client: Client) => ({
  clientId: client.id,
  clientName: client.name,
  clientCedula: client.taxId || '',
  clientContact: [client.contactName, client.phone].filter(Boolean).join(' · '),
});

export const siteFields = (site: Site) => ({
  siteId: site.id,
  property: site.name,
  propertyAddress: [site.address, site.city].filter(Boolean).join(', '),
});
