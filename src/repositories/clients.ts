import { addDoc, updateDoc } from 'firebase/firestore';
import { Client, Draft } from '../domain/model';
import { Db, defaultDb, now, clean, companyCol, companyDoc, watchQuery, watchDoc, byText } from './base';

export type ClientDraft = Draft<Client>;

export const EMPTY_CLIENT: ClientDraft = {
  name: '',
  taxId: '',
  contactName: '',
  phone: '',
  email: '',
  notes: '',
  active: true,
};

export const createClient = async (companyId: string, data: ClientDraft, db: Db = defaultDb()) => {
  const ts = now();
  const ref = await addDoc(companyCol(db, companyId, 'clients'), clean({ ...data, createdAt: ts, updatedAt: ts }));
  return ref.id;
};

export const updateClient = (companyId: string, id: string, data: Partial<ClientDraft>, db: Db = defaultDb()) =>
  updateDoc(companyDoc(db, companyId, 'clients', id), clean({ ...data, updatedAt: now() }));

export const watchClients = (
  companyId: string,
  onData: (list: Client[]) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) =>
  watchQuery<Client>(db, ['companies', companyId, 'clients'], [], (list) =>
    onData(list.sort(byText((c) => c.name))), onError);

export const watchClient = (
  companyId: string,
  id: string,
  onData: (c: Client | null) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) => watchDoc<Client>(db, ['companies', companyId, 'clients', id], onData, onError);

/** Búsqueda local por nombre, RUC/cédula o contacto, sin importar tildes */
export const matchesClient = (c: Client, text: string) => {
  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = norm(text.trim());
  if (!q) return true;
  return [c.name, c.taxId, c.contactName, c.phone].some((v) => norm(v || '').includes(q));
};
